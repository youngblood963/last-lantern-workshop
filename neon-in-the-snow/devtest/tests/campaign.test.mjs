import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,cross} from '../state.mjs';
import {receive} from '../economy.mjs';
import {quantity,restore} from '../restoration.mjs';
import {rules,phase,assessment,arrivals,recruit,capacity,communitySecurity,cleaned,nextDay,resolveDay,waterRate,roomState} from '../campaign.mjs?v=pixel-prototype-1';
import {startWork,advanceClock,timed,removeFurnishing,recordLegacy,forecast,repairComplete,collectDockStorage} from '../work.mjs?v=pixel-prototype-1';

const ready=(id='101')=>({...fresh(),inventory:[{id:'work-gloves',quantity:1}],intro:12,location:id,inside:true});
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
 assert.match(startWork(s,'101','facility:dormitory'),/Unknown task/);
 s.points=50;arrivals(s);
 assert.equal(recruit(s,'Frank',true),true);
 receive(s,'double-bag',2);
 startWork(s,'101','install:double-bag');
 assert.equal(capacity(s,'101').shelter,2);
 assert.equal(assessment(s).available.shelter,5);
 removeFurnishing(s,'101','double-bag');
 assert.equal(capacity(s,'101').shelter,0);
 assert.equal(assessment(s).available.shelter,5);
 startWork(s,'101','install:double-bag');
 assert.equal(s.points,55);
 assert.equal(phase(s).offers.length,0);
});
test('family recruitment, consecutive per-need shortages and departure survive reloads',()=>{
 let s=ready();
 completeCleaning(s);
 completeCleaning(s,'102');
 s.points=150;arrivals(s);
 assert.equal(recruit(s,'Margaret',true),true);
 assert.equal(assessment(s).needed,2);
 stock(s,{water:20,hygiene:10,'family-tent':1});
 startWork(s,'101','install:family-tent',{devtest:true});
 roomState(s,'101').done.lock=true;roomState(s,'102').done.lock=true;
 for(let day=1;day<=5;day++){
  phase(s).dailyHappiness=10;
  if(day===2)stock(s,{food:2});
  advanceClock(s,840);
  s=reload(s);
  const r=phase(s).results;
  assert.equal(r.people.find(p=>p.name==='Lucy').streaks.food,day===2?undefined:day>=3?day-2:1);
  assert.deepEqual(r.departures,day===5?['Margaret','Lucy']:[]);
  if(day<5)assert.equal(nextDay(s),true);
 }
});
test('concurrent legacy work reserves materials and carries across days at standard durations',()=>{
 let s=ready();
 completeCleaning(s);
 completeCleaning(s,'102');
 s.points=200;arrivals(s);
 recruit(s,'Frank',true);
 recruit(s,'Rosa',true);
 stock(s,{'electrical-kit':1,wire:1,cleaning:1,food:9,water:9});
 phase(s).minute=1310;
 assert.match(startWork(s,'101','electrical',{name:'Frank'}),/assigned/);
 assert.equal(phase(s).workers.Frank.job.left,120);
 assert.equal(quantity(s,'wire'),1);
 assert.match(startWork(s,'103','debris',{name:'Rosa'}),/assigned/);
 assert.equal(phase(s).workers.Rosa.job.left,30);
 advanceClock(s,10);
 assert.equal(phase(s).workers.Frank.job.left,110);
 assert.equal(phase(s).workers.Rosa.job.left,20);
 s=reload(s);nextDay(s);advanceClock(s,110);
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
 completeCleaning(s,'supermarket');
 const originalLocation=s.location;
 s.location='supermarket';
 Object.assign(roomState(s,'supermarket').done,{electrical:true,bulb:true,lock:true,plumbing:true,walls:true});
 startWork(s,'supermarket','install:planter');startWork(s,'supermarket','plant');
 assert.match(startWork(s,'supermarket','harvest'),/Ready on day 4/);
 s.location=originalLocation;
 assert.match(startWork(s,'101','plumbing'),/no plumbing/);
 completeCleaning(s,'restrooms1');
 startWork(s,'restrooms1','plumbing',{devtest:true});
 startWork(s,'restrooms1','drinking-fountains',{devtest:true});
 startWork(s,'restrooms1','sinks',{devtest:true});
 startWork(s,'restrooms1','toilets',{devtest:true});
 roomState(s,'restrooms1').done.electrical=true;roomState(s,'restrooms1').done.bulb=true;roomState(s,'restrooms1').done.walls=true;
 assert.equal(waterRate(s),9);
 startWork(s,'food','cook',{name:'Margaret'});
 startWork(s,'food','scout',{name:'Frank'});
 const estimate=forecast(s);
 assert.equal(estimate.production.food,4);
 assert.equal(estimate.production.water,9);
 assert.equal(quantity(s,'food'),20);
 const original=Math.random;
 try{Math.random=()=>0;advanceClock(s,840);}finally{Math.random=original;}
 assert.equal(phase(s).results.log.produced.food,4);
 assert.equal(phase(s).results.log.produced.water,9);
 assert.equal(quantity(s,'wristwatch'),0);
 assert.equal(phase(s).dockStorage.wristwatch,1);
 assert.equal(resolveDay(s),false);
 s.day=3;nextDay(s);
 startWork(s,'supermarket','harvest',{name:'Nora'});advanceClock(s,30);
 assert.equal(quantity(s,'produce'),6);
 s.location='supermarket';
 assert.match(startWork(s,'supermarket','harvest'),/Plant a crop/);
});

test('recruitment uses cumulative RP and offers expire without returning',()=>{
 const s=ready();
 s.points=49;arrivals(s);
 assert.equal(phase(s).offers.length,0);
 s.points=150;arrivals(s);arrivals(s);
 assert.deepEqual(phase(s).offers.map(o=>[o.name,o.expires]),[['Frank',3],['Steve',3],['Margaret',3]]);
 assert.equal(recruit(s,'Steve',false),true);
 assert.equal(recruit(reload(s),'Margaret',true),true);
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
 const {placements,placePosition}=await import('../placement.mjs?v=pixel-prototype-1');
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
 phase(s).workers.Frank={name:'Frank',profession:'Electrician',room:'food',shortages:{}};
 roomState(s,'101').done.lock=true;
 roomState(s,'101').done.paint=true;
 stock(s,{'board-game':1,'playing-cards':1});
 completeCleaning(s);
 startWork(s,'restrooms1','plumbing',{devtest:true});
 startWork(s,'restrooms1','drinking-fountains',{devtest:true});
 startWork(s,'restrooms1','sinks',{devtest:true});
 startWork(s,'restrooms1','toilets',{devtest:true});
 roomState(s,'restrooms1').done.electrical=true;roomState(s,'restrooms1').done.bulb=true;roomState(s,'restrooms1').done.walls=true;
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
 assert.equal(quantity(s,'water'),120);
 assert.equal(quantity(s,'food'),0);
 assert.equal(phase(s).history.length,30);
 assert.equal(phase(s).results.final,true);
});

test('fresh campsite keeps its existing allowances and accepts furnishings before cleaning',()=>{
 const s={...fresh(),intro:12,location:'food'};
 s.inside=false;
 const initial=assessment(s);
 assert.equal(initial.needed,0);
 assert.deepEqual(initial.provided,{food:0,water:0,shelter:0,warmth:0,security:0,happiness:0,hygiene:0});
 assert.deepEqual(s.inventory,[]);
 assert.equal(s.cash,0);
 assert.equal(s.points,0);
 assert.equal(cleaned(s,'food'),false);
 stock(s,{heater:2,'double-bag':1});
 startWork(s,'food','install:heater');
 startWork(s,'food','install:heater');
 startWork(s,'food','install:double-bag');
 assert.equal(capacity(s,'food').warmth,5);
 assert.equal(capacity(s,'food').shelter,3);
});

test('partial lighting persists and only completed projects contribute global Happiness',()=>{
 let s=ready('109');
 completeCleaning(s);
 stock(s,{tube:4,fuel:1,ballast:1,wire:1});
 phase(s).generators={west1:{enabled:true}};
 phase(s).rooms['109'].done.electrical=true;
 assert.match(startWork(s,'109','plumbing'),/no plumbing/);
 assert.ok(repairComplete(s,'109')===false);
 const start=phase(s).minute;
 assert.match(startWork(s,'109','bulb'),/1\/4 lights/);
 assert.equal(phase(s).minute,start+10);
 assert.equal(assessment(s).stock.security,0);
 s=reload(s);
 assert.equal(phase(s).rooms['109'].bulbsInstalled,1);
 assert.match(startWork(s,'109','bulb',{count:3}),/complete/);
 assert.equal(phase(s).minute,start+70);
 assert.equal(assessment(s).stock.happiness,1);
 assert.equal(assessment(s).available.happiness,1);
 assert.equal(assessment(s).provided.security,0);
 assert.deepEqual(assessment(s).people,[]);
 assert.equal(forecast(s).available.happiness,1);
 startWork(s,'109','lock',{devtest:true});
 advanceClock(s,840);
 assert.equal(phase(s).results.stock.security,1);
 assert.equal(phase(s).results.provided.security,0);
});

test('community Bedding and Warmth count equipment across rooms without survivor assignments',()=>{
 const s=ready('101');
 const p=phase(s);
 completeCleaning(s,'101');
 completeCleaning(s,'102');
 stock(s,{'family-tent':1,'double-bag':1,heater:2});
 startWork(s,'101','install:family-tent');
 startWork(s,'101','install:heater');
 startWork(s,'101','install:heater');
 s.location='102';
 startWork(s,'102','install:double-bag');
 p.workers.Frank={name:'Frank',room:null,shortages:{}};
 p.workers.Margaret={name:'Margaret',child:'Lucy',room:null,shortages:{}};
 p.workers.Steve={name:'Steve',room:null,shortages:{}};
 assert.equal(assessment(s).available.warmth,7);
 const before=assessment(s).provided;
 p.workers.Frank.room='102';p.workers.Margaret.room='food';p.workers.Steve.room='atrium';
 assert.deepEqual(assessment(s).provided,before);
});

test('survivors return in 210 minutes in 1986 and pending Community Chest loot survives reload',()=>{
 let s=ready('food');
 phase(s).workers.Frank={name:'Frank',profession:'Electrician',room:null,shortages:{}};
 assert.match(startWork(s,'food','scout',{name:'Frank'}),/assigned/);
 assert.equal(phase(s).workers.Frank.job.left,210);
 s.era='past';s.location='107';
 advanceClock(s,209);
 assert.equal(phase(s).dockStorage,undefined);
 const random=Math.random;
 try{Math.random=()=>0;advanceClock(s,6);}finally{Math.random=random;}
 assert.deepEqual(phase(s).dockStorage,{wristwatch:1});
 assert.match(phase(s).notices[0].message,/Community Chest.*Loading Docks.*11:30 AM/);
 assert.equal(quantity(s,'wristwatch'),0);
 s=reload(s);
 advanceClock(s,10);
 assert.equal(phase(s).dockStorage.wristwatch,1);
 assert.equal(collectDockStorage(s),false);
 s.era='future';s.location='docks';s.inside=false;
 assert.equal(collectDockStorage(s),false);
 s.location='service';
 assert.equal(collectDockStorage(s),false);
 s.location='docks';roomState(s,'docks').done.debris=true;
 const minute=phase(s).minute;
 assert.ok(collectDockStorage(s));
 assert.equal(quantity(s,'wristwatch'),1);
 assert.deepEqual(phase(s).dockStorage,{});
 assert.equal(phase(s).minute,minute);
 assert.equal(quantity(reload(s),'wristwatch'),1);
});

test('save migration removes survivor room assignments while preserving installed equipment',()=>{
 const s=ready('storage');
 Object.assign(s,{portal:true,points:72,cash:200,salvaged:{109:true},inventory:['Slice of pizza']});
 const p=phase(s);
 p.rooms.food={done:{bulb:true},installed:{'family-tent':1}};
 p.dockStorage={wristwatch:2};
 for(const name of ['Frank','Rosa','Steve','June'])p.workers[name]={name,room:'food',shortages:{}};
 const restored=reload(s);
 assert.equal(assessment(restored).stock.security,0);
 assert.equal(phase(restored).rooms.food.done.bulb,true);
 assert.equal(assessment(restored).provided.food,1);
 assert.ok(Object.values(phase(restored).workers).every(worker=>!Object.hasOwn(worker,'room')));
 assert.equal(Object.hasOwn(phase(restored),'playerRoom'),false);
 assert.deepEqual(phase(restored).rooms.food.installed,{'family-tent':1});
 assert.equal(restored.points,72);
 assert.equal(restored.cash,200);
 assert.deepEqual(restored.salvaged,{109:true});
 assert.equal(cross(restored),true);
 advanceClock(restored,840);
 assert.equal(nextDay(restored),true);
 assert.equal(cross(restored),true);
 assert.deepEqual(phase(restored).dockStorage,{wristwatch:2});
});


test('lock repairs consume a Lockset and preserve the clock, reward and legacy work',()=>{
 let s=ready();
 completeCleaning(s);
 stock(s,{hardware:2});
 const time=phase(s).minute,rp=s.points;
 assert.match(startWork(s,'101','lock'),/lockset/i);
 assert.equal(phase(s).minute,time);
 stock(s,{lockset:1});
 assert.match(startWork(s,'101','lock'),/complete/);
 assert.equal(quantity(s,'hardware'),2);
 assert.equal(quantity(s,'lockset'),0);
 assert.equal(phase(s).minute,time+rules.duration.lock);
 assert.equal(s.points,rp+5);
 assert.equal(communitySecurity(reload(s)),1);
 // Old worker jobs reserved their materials when the job began.
 const legacy=ready();
 completeCleaning(legacy);
 phase(legacy).workers.Frank={name:'Frank',profession:'Carpenter',shortages:{},
  job:{room:'101',key:'lock',left:1,materials:[['hardware',1]],
   spec:{key:'lock',label:'Replace the door lock',materials:{hardware:1}}}};
 s=reload(legacy);
 advanceClock(s,1);
 assert.equal(phase(s).rooms['101'].done.lock,true);
 assert.equal(communitySecurity(s),1);
});
