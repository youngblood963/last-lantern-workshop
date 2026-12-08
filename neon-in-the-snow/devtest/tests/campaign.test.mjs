import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,cross} from '../state.mjs';
import {receive} from '../economy.mjs';
import {quantity,restore} from '../restoration.mjs';
import {rules,phase,assessment,arrivals,recruit,capacity,communitySecurity,cleaned,nextDay,resolveDay,waterRate,roomState} from '../campaign.mjs?v=pixel-prototype-1';
import {startWork,advanceClock,timed,removeFurnishing,recordLegacy,forecast,repairComplete,collectDockStorage} from '../work.mjs?v=pixel-prototype-1';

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
 assert.equal(assessment(s).needed,0);
 s.day=30;
 advanceClock(s,840);
 assert.equal(quantity(s,'food'),3);
 assert.equal(quantity(s,'water'),3);
 s=reload(s);
 assert.equal(resolveDay(s),false);
 assert.equal(nextDay(s),false);
 assert.equal(quantity(s,'food'),3);
 assert.equal(phase(s).history.length,1);
});
test('cleaned locations accept bedding and installed capacity counts community-wide',()=>{
 const s=ready();
 stock(s,{remover:1,cleaning:1,'garbage-bag':1,lumber:2,hardware:1,tools:1});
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
 receive(s,'double-bag',2);
 startWork(s,'101','install:double-bag');
 assert.equal(capacity(s,'101').shelter,2);
 assert.equal(assessment(s).available.shelter,5);
 startWork(s,'101','facility:dormitory',{devtest:true});
 assert.equal(capacity(s,'101').shelter,4);
 assert.equal(assessment(s).available.shelter,7);
 removeFurnishing(s,'101','double-bag');
 assert.equal(capacity(s,'101').shelter,0);
 assert.equal(assessment(s).available.shelter,5);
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
 assert.equal(assessment(s).needed,2);
 stock(s,{water:10,'family-tent':1});
 phase(s).purchasedSecurity=2;
 for(let day=1;day<=4;day++){
  if(day===2)stock(s,{food:2});
  advanceClock(s,840);
  s=reload(s);
  const r=phase(s).results;
  assert.equal(r.people.find(p=>p.name==='Lucy').streaks.food,day===2?undefined:day===4?2:1);
  assert.deepEqual(r.departures,day===4?['Margaret','Lucy']:[]);
  if(day<4)assert.equal(nextDay(s),true);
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
 startWork(s,'restrooms1','drinking-fountains',{devtest:true});
 startWork(s,'restrooms1','sinks',{devtest:true});
 startWork(s,'restrooms1','toilets',{devtest:true});
 roomState(s,'restrooms1').done.electrical=true;roomState(s,'restrooms1').done.bulb=true;
 assert.equal(waterRate(s),5);
 startWork(s,'food','cook',{name:'Margaret'});
 startWork(s,'food','scout',{name:'Frank'});
 const estimate=forecast(s);
 assert.equal(estimate.production.food,4);
 assert.equal(estimate.production.water,5);
 assert.equal(quantity(s,'food'),20);
 const original=Math.random;
 try{Math.random=()=>0;advanceClock(s,840);}finally{Math.random=original;}
 assert.equal(phase(s).results.log.produced.food,4);
 assert.equal(phase(s).results.log.produced.water,5);
 assert.equal(quantity(s,'wristwatch'),0);
 assert.equal(phase(s).dockStorage.wristwatch,1);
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
 asse