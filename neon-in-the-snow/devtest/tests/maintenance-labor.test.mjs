import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,serialize} from '../state.mjs';
import {cleaningKeys,rules} from '../campaign.mjs';
import {repairKeys,wallRepair} from '../infrastructure.mjs';
import {quantity,projects} from '../restoration.mjs';
import {receive} from '../economy.mjs';
import {task,workCrewPlan,minutesFor,startWork,restorationAvailable} from '../work.mjs';
import {majorProjectProgress,locationRestored,locationCompleted} from '../major-projects.mjs';

const room=id=>({...fresh(),location:id,inside:true});
const clean=(s,id)=>s.phase.rooms[id]={done:Object.fromEntries(cleaningKeys(id).map(k=>[k,true])),installed:{}};
const recruit=(s,name)=>s.phase.workers[name]={name,profession:'General laborer',shortages:{}};
const plan=(s,id,key='walls')=>workCrewPlan(s,id,task(s,id,key));
const replay=s=>load({getItem:()=>serialize(s)});

test('walls use the approved scope, crew sizes, materials and Workshop timings',()=>{
 const s=room('101');
 for(const id of ['101','211','pizza','cinema','service','service2','corridor2','maintenance','entrance','food','restrooms1','restrooms2']){
  assert.equal(repairKeys(id).filter(k=>k==='walls').length,1,id);
 }
 for(const id of ['atrium','balcony','docks','east1','west1-0','eastescalator','storage']){
  assert.equal(wallRepair(id),false,id);
  assert.ok(!repairKeys(id).includes('walls'),id);
 }
 assert.equal(plan(s,'101').minutes,120);
 assert.equal(plan(s,'service').minutes,480);
 assert.equal(plan(s,'cinema').minutes,null);
 recruit(s,'Frank');recruit(s,'Steve');
 for(const [id,count,base,discount] of [['101',1,120,60],['service',2,240,120],['cinema',4,360,180]]){
  assert.deepEqual(task(s,id,'walls').materials,{'joint-compound':count,'drywall-sheet':count});
  assert.equal(plan(s,id).minutes,base);
  s.phase.majorProjects={'repurpose:department':{completed:true}};
  assert.equal(plan(s,id).minutes,discount);
  delete s.phase.majorProjects;
 }
});

test('walls gate major site readiness and reject blocked work before taking inputs',()=>{
 const s=room('entrance');clean(s,'entrance');receive(s,'joint-compound',4);receive(s,'drywall-sheet',4);receive(s,'tools');
 for(const key of repairKeys('entrance').filter(k=>k!=='walls'))s.phase.rooms.entrance.done[key]=true;
 assert.equal(majorProjectProgress(s,'repurpose:entrance')[0].complete,false);
 assert.match(startWork(s,'entrance','walls'),/requires two eligible/i);
 recruit(s,'Frank');recruit(s,'Steve');
 s.phase.minute=rules.end-359;
 assert.match(startWork(s,'entrance','walls'),/not enough time/i);
 assert.equal(quantity(s,'joint-compound'),4);
 s.phase.minute=rules.start;
 assert.match(startWork(s,'entrance','walls'),/complete/i);
 assert.equal(majorProjectProgress(s,'repurpose:entrance')[0].complete,true);
 assert.equal(quantity(s,'tools'),1);
 assert.equal(s.phase.workers.Frank.laborMinutes,360);
});

test('entrance repair crews are mandatory and lockset replacements remain solo',()=>{
 const s=room('entrance');clean(s,'entrance');
 assert.equal(plan(s,'entrance','entrance-doors').minutes,null);
 assert.equal(plan(s,'entrance','entrance-windows').minutes,null);
 recruit(s,'Frank');
 assert.equal(plan(s,'entrance','entrance-doors').minutes,240);
 assert.equal(plan(s,'entrance','entrance-windows').minutes,180);
 assert.equal(minutesFor(s,'101',task(s,'101','lock')),30);
 s.phase.majorProjects={'repurpose:department':{completed:true}};
 assert.equal(plan(s,'entrance','entrance-doors').minutes,120);
 assert.equal(plan(s,'entrance','entrance-windows').minutes,90);
 assert.equal(minutesFor(s,'101',task(s,'101','lock')),15);
 assert.match(startWork(room('pizza'),'pizza','pizza-glass'),/Unknown task/i);
 assert.match(startWork(room('pizza'),'pizza','entrance-windows'),/only available at the Main Entrance/i);
 assert.equal(projects['food-seating'],undefined);
});

test('existing restored rooms and facilities keep completion and retired orders refund once',()=>{
 let s=room('pizza');delete s.phase.maintenanceRevision;clean(s,'pizza');clean(s,'101');clean(s,'211');clean(s,'department');
 for(const key of repairKeys('pizza',{walls:false}))s.phase.rooms.pizza.done[key]=true;
 s.phase.rooms['101'].facility='storage';
 s.phase.rooms['211'].done.walls=true;
 s.phase.majorProjects={'repurpose:department':{completed:true}};
 s.projects['pizza-glass']={visual:'glass-repaired'};
 s.points=92;
 recruit(s,'Frank');recruit(s,'Steve');
 s.phase.workers.Frank.job={key:'food-seating',room:'food',spec:{label:'Repair Food Court Seating'},materials:[['lumber',2],['hardware',1]],left:15};
 s.phase.workers.Steve.job={key:'pizza-glass',room:'pizza',spec:{label:'Repair Pizza Palace Storefront Glass'},materials:[['glass',2]],left:20};
 s=replay(replay(s));
 assert.equal(s.points,92);
 assert.deepEqual(s.projects['pizza-glass'],{visual:'glass-repaired'});
 assert.equal(locationRestored(s,'pizza'),true);
 assert.equal(s.phase.rooms['101'].done.walls,true);
 assert.equal(s.phase.rooms['211'].done.walls,true);
 assert.equal(locationCompleted(s,'department'),true);
 assert.equal(s.phase.rooms.department.done.walls,true);
 assert.equal(s.phase.workers.Frank.job,undefined);
 assert.equal(s.phase.workers.Steve.job,undefined);
 assert.equal(quantity(s,'lumber'),2);
 assert.equal(quantity(s,'hardware'),1);
 assert.equal(quantity(s,'glass'),2);
 assert.equal(restorationAvailable(s,'department'),false);
});
