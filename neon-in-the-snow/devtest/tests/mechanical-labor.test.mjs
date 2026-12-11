import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,serialize,move,cross} from '../state.mjs';
import {roomState,rules,happinessPerResident,assessment,nextDay,resolveDay} from '../campaign.mjs';
import {repairKeys} from '../infrastructure.mjs';
import {projectById} from '../major-projects.mjs';
import {quantity} from '../restoration.mjs';
import {receive} from '../economy.mjs';
import {advanceClock,assistWork,forecast,startWork,timed} from '../work.mjs';
import {setAllocation} from '../labor-allocation.mjs';

const replay=s=>load({getItem:()=>serialize(s)});

test('ordinary movement and portal travel are free in both eras and do not dispatch or progress crews',()=>{
 for(const era of ['past','future']){
  const s={...fresh(),location:'atrium',era,portal:true};
  s.phase.workers.Frank={name:'Frank',profession:'Laborer',shortages:{}};
  setAllocation(s,{scout:100});
  for(const id of ['eastescalator','balcony','service2','corridor2','storage']){
   assert.equal(timed(s,rules.duration.travel,()=>move(s,id)),'');
   assert.equal(s.location,id);
  }
  assert.equal(timed(s,rules.duration.portal,()=>cross(s)),'');
  assert.notEqual(s.era,era);
  assert.equal(s.phase.minute,rules.start);
  assert.equal(s.phase.workers.Frank.job,undefined);
  advanceClock(s,30);
  assert.equal(s.phase.workers.Frank.job.left,180);
 }
});

test('retired repairs release legacy and independent workers and refund paid supplies only once',()=>{
 const s={...fresh(),location:'eastescalator'};
 s.points=140;
 s.phase.majorProjects={'mall-accessibility':{completed:true}};
 const key='escalator-repair';
 const legacy={key,label:'Old mechanical repair',duration:key,materials:{hardware:2}};
 s.phase.workers.Frank={name:'Frank',shortages:{},job:{room:'westescalator',key,spec:legacy,left:325,materials:[['hardware',2]]}};
 roomState(s,'westescalator').done.electrical=true;
 setAllocation(s,{maintenance:100});
 s.phase.labor.jobs['eastescalator:'+key]={location:'eastescalator',spec:{...legacy,materials:{lubricant:2}},workers:['Steve'],title:legacy.label,total:2160,remaining:1800};
 const saved=replay(s);
 assert.equal(projectById['mall-accessibility'],undefined);
 assert.equal(saved.phase.majorProjects['mall-accessibility'],undefined);
 assert.equal(saved.phase.workers.Frank.job,undefined);
 assert.deepEqual(saved.phase.labor.jobs,{});
 assert.equal(saved.phase.rooms.eastescalator.done.electrical,true);
 assert.equal(saved.points,140);
 assert.equal(quantity(saved,'hardware'),2);
 assert.equal(quantity(saved,'lubricant'),2);
 assert.equal(quantity(replay(saved),'hardware'),2);
 assert.equal(quantity(replay(saved),'lubricant'),2);
 assert.deepEqual(repairKeys('eastescalator'),['electrical','bulb']);
 assert.match(startWork(saved,'eastescalator',key),/unknown task/i);
});

test('Happiness changes at each six-day boundary and covers dependents at the same rate',()=>{
 for(let tier=1;tier<=5;tier++){
  const s={...fresh(),day:6*tier-5};
  s.phase.workers.Margaret={name:'Margaret',child:'Lucy',shortages:{}};
  receive(s,'hygiene',2);
  s.phase.dailyHappiness=tier;
  const result=assessment(s);
  assert.equal(result.happiness.perResident,tier);
  assert.equal(result.required.happiness,tier*2);
  assert.equal(result.provided.happiness,1);
  assert.equal(result.people[1].name,'Lucy');
  assert.ok(result.people[1].reasons.happiness);
  assert.equal(result.happiness.nextIncrease,tier<5?6*tier+1:null);
  assert.equal(happinessPerResident(s.day+5),tier);
  s.day+=5;
  s.phase.minute=rules.end;
  assert.equal(resolveDay(s),true);
  if(tier<5){
   assert.equal(nextDay(s),true);
   assert.ok(s.phase.notices.find(notice=>notice.id==='happiness-requirement'));
   assert.equal(assessment(s).required.happiness,(tier+1)*2);
  }
 }
});

test('solo Atrium wiring carries the full remaining person-minutes across a save',()=>{
 let s={...fresh(),location:'atrium'};
 const room=roomState(s,'atrium');
 for(const key of ['debris','garbage','graffiti','sanitize'])room.done[key]=true;
 receive(s,'wire');
 receive(s,'electrical-kit',3);
 assert.match(startWork(s,'atrium','electrical'),/240 person-min remaining/);
 assert.equal(quantity(s,'electrical-kit'),0);
 assert.equal(room.done.electrical,undefined);
 s=replay(s);
 assert.equal(nextDay(s),true);
 assert.match(assistWork(s,'atrium:electrical',Infinity,{personally:true}),/complete/i);
 assert.equal(s.phase.minute,rules.start+240);
 assert.equal(s.phase.rooms.atrium.done.electrical,true);
 assert.equal(quantity(s,'wire'),1);
});

test('a recruitment forecast applies the current requirement to every incoming resident',()=>{
 const s={...fresh(),day:19};
 const offer={name:'Margaret',child:'Lucy'};
 receive(s,'hygiene',2);
 s.phase.dailyHappiness=7;
 const preview=forecast(s,offer);
 assert.equal(preview.required.happiness,8);
 assert.equal(preview.happiness.available,7);
 assert.equal(preview.provided.happiness,1);
 assert.equal(preview.happiness.nextIncrease,25);
 assert.equal(assessment(s).required.happiness,0);
});
