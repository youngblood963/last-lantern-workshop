import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key} from '../state.mjs';
import {receive} from '../economy.mjs';
import {quantity,restore} from '../restoration.mjs';
import {rules,phase,assessment,arrivals,recruit,house,capacity,cleaned,nextDay,resolveDay,waterRate} from '../campaign.mjs?v=1';
import {startWork,advanceClock,timed,removeFurnishing,recordLegacy} from '../work.mjs?v=1';

const ready=(id='101')=>({...fresh(),intro:12,location:id,inside:true});
const reload=s=>load({getItem:name=>name===key?JSON.stringify(s):null});
function stock(s,resources){
 for(const [id,count] of Object.entries(resources))receive(s,id,count);
}
function completeCleaning(s,id=s.location){
 for(const key of ['debris','garbage','graffiti','sanitize'])startWork(s,id,key,{devtest:true});
}
test('clock charges only successful actions and cannot cross its daily limit',()=>{
 const s=ready();
 assert.equal(phase(s).minute,480);
 assert.equal(timed(s,5,()=>false),'');
 assert.equal(phase(s).minute,480);
 timed(s,5,()=>{s.cash+=600;});
 assert.equal(phase(s).dayLog.earned,600);
 assert.equal(phase(s).minute,485);
 phase(s).minute=1318;
 assert.match(timed(s,5,()=>assert.fail('ran after curfew')),/not enough time/);
 advanceClock(s,2);
 assert.equal(phase(s).results.day,1);
 assert.equal(resolveDay(reload(s)),false);
});
test('requirements are consumed once, legacy projects count, and Day 30 stays final',()=>{
 let s=ready('food');
 stock(s,{food:3,water:3});
 restore(s,'food-debris',null,{devtest:true});
 delete s.phase;
 s=reload(s);
 recordLegacy(s);
 assert.equal(s.points,20);
 assert.equal(phase(s).accomplished['food-debris'],true);
 assert.equal(assessment(s).needed,1);
 s.day=30;
 advanceClock(s,840);
 assert.equal(quantity(s,'food'),2);
 assert.equal(quantity(s,'water'),2);
 s=reload(s);
 assert.equal(resolveDay(s),false);
 assert.equal(nextDay(s),false);
 assert.equal(quantity(s,'food'),2);
 assert.equal(phase(s).history.length,1);
});
test('cleaning unlocks housing, furnishing removal withdraws capacity, milestones do not retrigger',()=>{
 const s=ready();
 stock(s,{remover:1,cleaning:1,'double-bag':2,lumber:2,hardware:1,tools:1});
 assert.match(startWork(s,'101','install:double-bag'),/Finish cleaning/);
 for(const task of ['debris','garbage','graffiti','sanitize'])startWork(s,'101',task);
 assert.equal(phase(s).minute,600);
 assert.equal(cleaned(s,'101'),true);
 assert.equal(phase(s).offers.length,2);
 assert.equal(recruit(s,'Frank',true),true);
 assert.equal(house(s,'Frank','101'),false);
 startWork(s,'101','install:double-bag');
 assert.equal(house(s,'Frank','101'),true);
 assert.equal(capacity(s,'101').shelter,2);
 startWork(s,'101','facility:dormitory');
 assert.equal(capacity(s,'101').shelter,4);
 removeFurnishing(s,'101','double-bag');
 assert.equal(capacity(s,'101').shelter,0);
 startWork(s,'101','install:double-bag');
 assert.equal(Object.keys(phase(s).accomplished).length,5);
 assert.equal(phase(s).offers.length,1);
});
test('family recruitment, consecutive per-need shortages and departure survive reloads',()=>{
 let s=ready();
 completeCleaning(s);
 completeCleaning(s,'102');
 arrivals(s);
 assert.equal(recruit(s,'Margaret',true),true);
 assert.equal(assessment(s).needed,3);
 for(let day=1;day<=3;day++){
  if(day===2)stock(s,{food:3});
  advanceClock(s,840);
  s=reload(s);
  const r=phase(s).results;
  assert.equal(r.people.find(p=>p.name==='Lucy').streaks.food,day===2?undefined:1);
  assert.deepEqual(r.departures,day===3?['Margaret','Lucy']:[]);
  if(day<3)assert.equal(nextDay(s),true);
 }
});
test('concurrent work reserves materials, uses profession durations and carries across days',()=>{
 let s=ready();
 completeCleaning(s);
 completeCleaning(s,'102');
 recruit(s,'Frank',true);
 recruit(s,'Rosa',true);
 stock(s,{'electrical-kit':1,wire:1,cleaning:1,food:9,water:9});
 phase(s).minute=1310;
 assert.match(startWork(s,'101','electrical',{name:'Frank'}),/assigned/);
 assert.equal(phase(s).workers.Frank.job.left,30);
 assert.equal(quantity(s,'wire'),0);
 assert.match(startWork(s,'103','debris',{name:'Rosa'}),/assigned/);
 assert.equal(phase(s).workers.Rosa.job.left,15);
 advanceClock(s,10);
 assert.equal(phase(s).workers.Frank.job.left,20);
 assert.equal(phase(s).workers.Rosa.job.left,5);
 s=reload(s);nextDay(s);advanceClock(s,20);
 assert.equal(phase(s).rooms['101'].done.electrical,true);
 assert.equal(phase(s).rooms['103'].done.debris,true);
 assert.equal(phase(s).dayLog.assignments.length,2);
});
test('renewable garden, cooking, plumbing and outside scavenging produce once',()=>{
 const s=ready();
 completeCleaning(s);completeCleaning(s,'102');completeCleaning(s,'103');
 recruit(s,'Nora',true);recruit(s,'Margaret',true);recruit(s,'Frank',true);
 stock(s,{planter:1,lumber:2,hardware:2,tools:1,seeds:1,ingredients:1,food:20,water:20});
 startWork(s,'101','install:planter');startWork(s,'101','facility:garden');startWork(s,'101','plant');
 assert.match(startWork(s,'101','harvest'),/Ready on day 4/);
 startWork(s,'101','plumbing');
 assert.equal(waterRate(s),4);
 startWork(s,'101','cook',{name:'Margaret'});
 startWork(s,'food','scout',{name:'Frank'});
 const original=Math.random;
 try{Math.random=()=>0;advanceClock(s,840);}finally{Math.random=original;}
 assert.equal(phase(s).results.log.produced.food,4);
 assert.equal(phase(s).results.log.produced.water,4);
 assert.equal(quantity(s,'wristwatch'),1);
 assert.equal(resolveDay(s),false);
 s.day=3;nextDay(s);
 startWork(s,'101','harvest',{name:'Nora'});advanceClock(s,30);
 assert.equal(quantity(s,'produce'),6);
 assert.match(startWork(s,'101','harvest'),/Plant a crop/);
});
