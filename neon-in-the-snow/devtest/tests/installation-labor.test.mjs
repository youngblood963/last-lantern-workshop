import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,serialize,move} from '../state.mjs';
import {rules,cleaningKeys,nextDay,waterRate,restroomHygiene} from '../campaign.mjs';
import {receive} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {projectById,projectDefinitions,prepareProjectShift,recordProjectShift,communityLaundryActive,centralGeneratorInstalled} from '../major-projects.mjs';
import {repairKeys,restorable} from '../infrastructure.mjs';
import {workProjectShift,startWork} from '../work.mjs';

function restored(state,id){
 const done=Object.fromEntries([...cleaningKeys(id),...repairKeys(id)].map(k=>[k,true]));
 state.phase.rooms[id]={done,installed:{}};
}
function supplies(s,id){
 if(id==='repurpose:arcade')receive(s,'work-gloves');
 for(const row of projectById[id].materials)receive(s,row.id,row.count);
 for(const tool of projectById[id].tools||[])receive(s,tool);
}
function crew(s,count){
 for(let i=0;i<count;i++)s.phase.workers['Crew '+i]={name:'Crew '+i,profession:'General laborer',shortages:{}};
}
const replay=s=>load({getItem:()=>serialize(s)});

test('approved installation durations and crew labor reconcile to 329 elapsed and 1,029 combined hours',()=>{
 assert.equal(projectDefinitions.length,12);
 assert.equal(projectDefinitions.reduce((sum,p)=>sum+(p.minutes||0),0),19740);
 assert.equal(projectDefinitions.reduce((sum,p)=>sum+(p.minutes||0)*(p.crew||0),0),61740);
 assert.deepEqual(projectDefinitions.filter(p=>p.crew===1).map(p=>p.id),['repurpose:arcade']);
});

test('generator installation pauses at closing and survives reload, missing workers and material reservation',()=>{
 const id='central-generator';let s={...fresh(),location:'docks'};
 restored(s,'docks');supplies(s,id);crew(s,2);
 assert.match(workProjectShift(s,id),/3 available survivors/);
 assert.equal(quantity(s,'hardware'),10);
 crew(s,3);
 receive(s,'food',20);receive(s,'water',20);
 s.phase.minute=rules.end-120;
 assert.match(workProjectShift(s,id),/paused/);
 assert.equal(s.phase.installations[id].remaining,1560);
 assert.equal(s.phase.installations[id].status,'paused');
 assert.equal(quantity(s,'hardware'),0);
 assert.equal(s.phase.workers['Crew 0'].laborMinutes,120);
 assert.equal(s.points,0);
 assert.equal(centralGeneratorInstalled(s),false);
 s=replay(s);
 delete s.phase.workers['Crew 2'];
 assert.equal(nextDay(s),true);
 assert.match(workProjectShift(s,id),/3 available survivors/);
 assert.equal(s.phase.installations[id].remaining,1560);
 crew(s,3);
 s.phase.workforce={scout:0,'scout-fuel':1};
 assert.match(workProjectShift(s,id),/paused/);
 assert.equal(s.phase.installations[id].remaining,720);
 assert.equal(s.phase.workers['Crew 0'].job,undefined);
 assert.equal(s.phase.dockStorage?.fuel||0,0);
 assert.equal(nextDay(s),true);
 assert.match(workProjectShift(s,id),/complete/i);
 assert.equal(s.phase.installations[id].status,'completed');
 assert.equal(s.points,100);
 assert.equal(centralGeneratorInstalled(s),true);
 assert.equal(replay(s).points,100);
 assert.match(workProjectShift(s,id),/visit the project site/);
});

test('one installation shift cannot coexist with a second active project',()=>{
 const s={...fresh(),location:'docks'};restored(s,'docks');supplies(s,'central-generator');crew(s,3);
 assert.equal(prepareProjectShift(s,'central-generator').ok,true);
 assert.equal(prepareProjectShift(s,'central-generator').ok,false);
 assert.equal(recordProjectShift(s,'central-generator',60),false);
 assert.equal(s.phase.installations['central-generator'].remaining,1620);
});

test('old Laundry Wing completion and equipment migrate once into the loading corridor',()=>{
 let s={...fresh(),location:'atrium'};
 assert.equal(move(s,'service'),true);
 assert.equal(move(s,'docks'),true);
 assert.equal(move(s,'service'),true);
 assert.equal(move(s,'maintenance'),true);
 assert.equal(restorable('restrooms2'),false);
 restored(s,'restrooms1');
 s.phase.rooms.restrooms2={done:{plumbing:true},installed:{'washing-machine':3},stock:{lumber:2}};
 restored(s,'maintenance');
 s.phase.majorProjects={'repurpose:restrooms2':{completed:true},'central-generator':{completed:true},'central-hvac':{completed:true}};
 s.phase.generators={loadingDocks:{enabled:true}};
 receive(s,'fuel');
 s.points=400;
 s=replay(replay(s));
 assert.equal(s.phase.rooms.restrooms2,undefined);
 assert.equal(s.phase.rooms.service.installed['washing-machine'],3);
 assert.equal(s.phase.rooms.service.stock.lumber,2);
 assert.equal(communityLaundryActive(s),true);
 assert.equal(waterRate(s),20);
 assert.equal(restroomHygiene(s),30);
 assert.equal(s.points,400);
 assert.equal(s.phase.installations,undefined);
 s.location='service';
 assert.match(startWork(s,'service','facility:storage'),/Unknown task/i);
});

test('every major installation remains reachable through the current dependency order',()=>{
 const s=fresh();
 crew(s,3);
 receive(s,'fuel',50);
 s.phase.majorProjects={'mall-accessibility':{completed:true}};
 for(const p of projectDefinitions.filter(project=>project.minutes)){
  restored(s,p.location);
  for(const key of p.prerequisites){
   if(key.startsWith('restored:'))restored(s,key.slice('restored:'.length));
  }
 }
 // The pre-existing Atrium completion gate still requires power.
 for(const p of projectDefinitions.filter(project=>project.minutes)){
  s.location=p.location;s.inside=true;
  supplies(s,p.id);
  const shift=prepareProjectShift(s,p.id);
  assert.equal(shift.ok,true,p.id+' '+shift.reason);
  assert.equal(recordProjectShift(s,p.id,p.minutes),true,p.id);
  assert.equal(s.phase.majorProjects[p.id].completed,true);
 }
 assert.equal(s.points,1200);
 assert.equal(Object.values(s.phase.installations).filter(job=>job.status==='completed').length,12);
});
