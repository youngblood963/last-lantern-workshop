import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key} from '../state.mjs';
import {receive} from '../economy.mjs';
import {quantity,restore} from '../restoration.mjs';
import {rules,phase,assessment,arrivals,recruit,house,capacity,cleaned,nextDay,resolveDay,waterRate} from '../campaign.mjs?v=2';
import {startWork,advanceClock,timed,removeFurnishing,recordLegacy,forecast,repairComplete} from '../work.mjs?v=2';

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
 assert.match(timed(s,5,()=>false),/unavailable/);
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
 stock(s,{remover:1,cleaning:1,'garbage-bag':1,'double-bag':2,lumber:2,hardware:1,tools:1});
 assert.match(startWork(s,'101','install:double-bag'),/Finish cleaning/);
 for(const task of ['debris','garbage','graffiti','sanitize'])startWork(s,'101',task);
 assert.equal(phase(s).minute,600);
 assert.equal(cleaned(s,'101'),true);
 assert.equal(s.points,30);
 assert.equal(quantity(s,'garbage-bag'),0);
 assert.equal(phase(s).offers.length,0);
 assert.match(startWork(s,'101','facility:dormitory'),/required repairs/);
 s.points=50;arrivals(s);
 assert.equal(recruit(s,'Frank',true),true);
 assert.equal(house(s,'Frank','101'),false);
 startWork(s,'101','install:double-bag');
 assert.equal(house(s,'Frank','101'),true);
 assert.equal(capacity(s,'101').shelter,2);
 startWork(s,'101','facility:dormitory',{devtest:true});
 assert.equal(capacity(s,'101').shelter,4);
 removeFurnishing(s,'101','double-bag');
 assert.equal(capacity(s,'101').shelter,0);
 startWork(s,'101','install:double-bag');
 assert.equal(s.points,70);
 assert.equal(phase(s).offers.length,0);
});
test('family recruitment, consecutive per-need shortages and departure survive reloads',()=>{
 let s=ready();
 completeCleaning(s);
 completeCleaning(s,'102');
 s.points=150;arrivals(s);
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
 s.points=200;arrivals(s);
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
 s.points=300;arrivals(s);
 recruit(s,'Nora',true);recruit(s,'Margaret',true);recruit(s,'Frank',true);
 stock(s,{planter:1,lumber:2,hardware:2,tools:1,seeds:1,ingredients:1,food:20,water:20});
 startWork(s,'101','install:planter');startWork(s,'101','facility:garden',{devtest:true});startWork(s,'101','plant');
 assert.match(startWork(s,'101','harvest'),/Ready on day 4/);
 assert.match(startWork(s,'101','plumbing'),/no plumbing/);
 completeCleaning(s,'restrooms1');
 startWork(s,'restrooms1','plumbing',{devtest:true});
 assert.equal(waterRate(s),4);
 startWork(s,'food','cook',{name:'Margaret'});
 startWork(s,'food','scout',{name:'Frank'});
 const estimate=forecast(s);
 assert.equal(estimate.production.food,4);
 assert.equal(estimate.production.water,4);
 assert.equal(quantity(s,'food'),20);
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

test('recruitment uses cumulative RP and offers expire without returning',()=>{
 const s=ready();
 s.points=49;arrivals(s);
 assert.equal(phase(s).offers.length,0);
 s.points=150;arrivals(s);arrivals(s);
 assert.deepEqual(phase(s).offers.map(o=>[o.name,o.expires]),[['Frank',3],['Steve',3],['Margaret',3]]);
 assert.equal(recruit(s,'Steve',false),true);
 assert.equal(recruit(s,'Margaret',true),true);
 advanceClock(s,840);nextDay(s);advanceClock(s,840);nextDay(s);
 assert.equal(phase(s).offers.length,0);
 arrivals(s);assert.equal(phase(s).offers.length,0);
 assert.match(phase(reload(s)).events.map(e=>e.message).join(' '),/recruitment window expired/);
});
test('a Phase 5 save preserves workers, materials and capacity while retiring illegal plumbing',()=>{
 const s=ready();
 s.points=100;
 const p=phase(s);
 delete p.recruitment;
 p.milestones=[3];
 p.workers.Frank={name:'Frank',shortages:{},job:{key:'plumbing',room:'101',materials:[['hardware',2]]}};
 p.offers=[{name:'Steve',profession:'General laborer'}];
 p.rooms['101']={done:{plumbing:true},installed:{'sleeping-bag':1}};
 const saved=reload(s);
 assert.equal(waterRate(saved),0);
 assert.equal(quantity(saved,'hardware'),2);
 assert.equal(phase(saved).workers.Frank.job,undefined);
 assert.equal(capacity(saved,'101').shelter,1);
 arrivals(saved);assert.deepEqual(phase(saved).offers.map(o=>o.name),['Steve']);
 assert.equal(phase(saved).offers[0].expires,3);
});
test('placement and cross-room furnishing reuse cannot duplicate items or RP',async()=>{
 const {placements,placePosition}=await import('../placement.mjs?v=1');
 const s=ready('109');
 completeCleaning(s);
 stock(s,{'sleeping-bag':1});
 assert.match(startWork(s,'109','install:sleeping-bag',{position:{x:.01,y:.1}}),/free, marked/);
 assert.equal(quantity(s,'sleeping-bag'),1);
 startWork(s,'109','install:sleeping-bag',{position:{x:.51,y:.92}});
 const minutes=phase(s).minute;
 assert.equal(placePosition(s,'109',0,{x:.56,y:.90}),true);
 assert.equal(phase(s).minute,minutes);
 assert.deepEqual(placements(reload(s),'109'),[{item:'sleeping-bag',x:.56,y:.90}]);
 const points=s.points;
 assert.equal(removeFurnishing(s,'109','sleeping-bag',0),true);
 assert.equal(removeFurnishing(s,'109','sleeping-bag',0),false);
 s.location='101';completeCleaning(s);
 const cleanedPoints=s.points;
 startWork(s,'101','install:sleeping-bag');
 assert.equal(s.points,cleanedPoints);
 assert.equal(cleanedPoints,points+30);
});
test('all thirty days persist once, and daily production agrees with the dashboard',()=>{
 let s=ready('restrooms1');
 completeCleaning(s);
 startWork(s,'restrooms1','plumbing',{devtest:true});
 stock(s,{food:30});
 for(let day=1;day<=30;day++){
  assert.equal(s.day,day);
  const expected=forecast(s);
  advanceClock(s,840);
  assert.deepEqual(phase(s).results.provided,expected.provided);
  s=reload(s);
  assert.equal(resolveDay(s),false);
  assert.equal(nextDay(s),day<30);
 }
 assert.equal(quantity(s,'water'),90);
 assert.equal(quantity(s,'food'),0);
 assert.equal(phase(s).history.length,30);
 assert.equal(phase(s).results.final,true);
});
