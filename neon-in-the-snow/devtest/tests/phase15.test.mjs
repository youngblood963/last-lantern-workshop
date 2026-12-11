import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,serialize} from '../state.mjs';
import {items} from '../data/items.mjs';
import {receive,scavenge} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {assessment,cleanKeys,nextDay,restroomHygiene,roomState,rules,waterRate} from '../campaign.mjs';
import {advanceClock,collectDockStorage,manageGenerator,startWork} from '../work.mjs';
import {repairKeys,restroomFixtures} from '../infrastructure.mjs';
import {validateCloudState} from '../cloud-state.mjs';
const clean=(s,id)=>Object.assign(roomState(s,id).done,Object.fromEntries(cleanKeys.map(k=>[k,true])));
const save=s=>load({getItem:k=>k===key?validateCloudState(JSON.parse(serialize(s))):null});
const end=s=>advanceClock(s,rules.end-s.phase.minute);

test('Bedding and Warmth pool across rooms regardless of legacy survivor assignments',()=>{
 let s=fresh();
 clean(s,'pizza');clean(s,'101');
 roomState(s,'pizza').installed['single-bed']=2;
 roomState(s,'101').installed.heater=2;
 s.phase.workers.Steve={name:'Steve',room:'pizza',profession:'General laborer',shortages:{}};
 const before=assessment(s);
 assert.equal(before.available.shelter,3);
 assert.equal(before.available.warmth,5);
 s=save(s);
 assert.equal(s.phase.workers.Steve.room,undefined);
 assert.equal(s.phase.rooms.pizza.installed['single-bed'],2);
 assert.deepEqual([assessment(s).available.shelter,assessment(s).available.warmth],[3,5]);
 assert.ok(!s.phase.notices.some(n=>n.id.startsWith('housing-reassignment-')));
 assert.match(startWork(s,'pizza','bulb',{name:'Steve',devtest:true}),/assigned/);
 end(s);assert.ok(nextDay(s));
 assert.ok(s.phase.workers.Steve);
});

test('downstairs plumbing alone no longer supplies water or Hygiene; fixtures contribute once',()=>{
 let s={...fresh(),location:'restrooms1',inside:true};
 roomState(s,'restrooms1').done.plumbing=true;
 s=save(s);
 assert.equal(waterRate(s),0);assert.equal(restroomHygiene(s),0);
 assert.match(startWork(s,'restrooms1','sinks'),/clean/i);
 clean(s,'restrooms1');
 receive(s,'plumbing-tools');
 for(const item of ['replacement-sink','replacement-toilet','wax-ring','electrical-kit'])receive(s,item);
 for(const id of Object.keys(restroomFixtures)){
  receive(s,'plumbing-kit');
  assert.match(startWork(s,'restrooms1',id),/complete/);
  assert.match(startWork(s,'restrooms1',id),/Completed/);
 }
 assert.equal(quantity(s,'pipe'),0);assert.equal(quantity(s,'plumbing-kit'),0);
 assert.equal(s.points,25);
 roomState(s,'restrooms1').done.electrical=true;roomState(s,'restrooms1').done.bulb=true;roomState(s,'restrooms1').done.walls=true;
 assert.equal(restroomHygiene(s),5);assert.equal(waterRate(s),5);
 receive(s,'hygiene',5);end(s);s=save(s);
 assert.equal(s.phase.results.log.produced.water,5);
 assert.equal(quantity(s,'hygiene'),5);
 assert.equal(assessment(s).stock.hygiene,10);
 clean(s,'service');roomState(s,'service').done.plumbing=true;
 Object.assign(roomState(s,'service').done,{'drinking-fountains':true,sinks:true,toilets:true,electrical:true,bulb:true,walls:true});
 assert.equal(restroomHygiene(s),10);assert.equal(waterRate(s),10);
});

test('first-floor passages restore without residential functions and the single Community Chest remains at the Loading Docks',()=>{
 const s=fresh();
 for(const id of ['west1','east1','west1-0','east1-1']){
  s.location=id;
  assert.match(startWork(s,id,'electrical'),/Finish cleaning/);
  clean(s,id);
  assert.deepEqual(repairKeys(id),['electrical','bulb']);
  assert.match(startWork(s,id,'electrical',{devtest:true}),/complete/);
  assert.match(startWork(s,id,'facility:dormitory',{devtest:true}),/Unknown task/);
 }
 receive(s,'work-gloves');
 s.location='service';assert.deepEqual(repairKeys(s.location),['electrical','bulb','plumbing','drinking-fountains','sinks','walls']);
 for(const k of cleanKeys){receive(s,'garbage-bag');receive(s,'remover');receive(s,'cleaning');assert.match(startWork(s,'service',k),/complete/);}
 assert.match(startWork(s,'service','electrical'),/Missing.*electrical kit/i);
 s.location='docks';s.phase.dockStorage={wristwatch:1};
 assert.match(startWork(s,'docks','electrical'),/cleaning only/);
 assert.equal(collectDockStorage(s),false);
 assert.match(startWork(s,'docks','debris'),/complete/);
 s.location='service';
 assert.equal(collectDockStorage(s),false);assert.equal(quantity(s,'wristwatch'),0);
 s.location='docks';
 assert.equal(collectDockStorage(s),true);assert.equal(quantity(s,'wristwatch'),1);
 assert.match(scavenge(s),/5 Fuel/);assert.match(scavenge(s),/nothing left/);
 s.location='docks';
 assert.equal(s.phase.dockStorage.wristwatch||0,0);
 assert.equal(quantity(s,'fuel'),5);
 assert.ok(!s.phase.rooms.docks?.facility,'Loading Docks remain an infrastructure location, not a new facility.');
});

test('restaurant repair lists omit plumbing and the atrium accepts bedding without designation',()=>{
 const s=fresh();
 for(const id of ['burger','citrus','pizza','taco','sandwich','kitchen']){
  s.location=id;s.inside=true;
  assert.match(startWork(s,id,'plumbing'),/no plumbing/i);
  clean(s,id);
  assert.deepEqual(repairKeys(id),['bulb','electrical','lock','walls']);
  if(id!=='kitchen')assert.match(startWork(s,id,'install:single-bed',{devtest:true}),/complete/);
 }
 s.location='atrium';s.inside=false;
 clean(s,'atrium');receive(s,'single-bed');
 assert.match(startWork(s,'atrium','install:single-bed'),/complete/);
 assert.equal(s.phase.rooms.atrium.facility,undefined);
});
