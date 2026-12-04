import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,serialize} from '../state.mjs';
import {items} from '../data/items.mjs';
import {receive,scavenge} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {assessment,cleanKeys,habitable,housing,house,nextDay,restroomHygiene,roomState,rules,waterRate} from '../campaign.mjs';
import {advanceClock,collectDockStorage,manageGenerator,startWork} from '../work.mjs';
import {repairKeys,residentialLimit,restroomFixtures} from '../infrastructure.mjs';
import {validateCloudState} from '../cloud-state.mjs';
const clean=(s,id)=>Object.assign(roomState(s,id).done,Object.fromEntries(cleanKeys.map(k=>[k,true])));
const save=s=>load({getItem:k=>k===key?validateCloudState(JSON.parse(serialize(s))):null});
const end=s=>advanceClock(s,rules.end-s.phase.minute);

test('room limits cap real bedding and count the player and dependent children',()=>{
 for(const id of ['food','atrium','kitchen','101','department','supermarket','rink','cinema','arcade','203']){
  const s=fresh();
  const limit=['food','atrium','kitchen','department','supermarket','rink','cinema'].includes(id)?6:4;
  assert.equal(residentialLimit(id),limit);
  assert.equal(habitable(s,id),id==='food');
  clean(s,id);
  assert.equal(housing(s,id,'Player').available,id==='food'?1:0);
  roomState(s,id).installed['family-tent']=2;
  s.phase.workers.A={name:'A',child:'Child',room:id,shortages:{}};
  s.phase.workers.B={name:'B',room:id,shortages:{}};
  assert.ok(house(s,'Player',id));
  s.phase.workers.C={name:'C',child:'Second child',room:null,shortages:{}};
  assert.equal(house(s,'C',id),limit===6);
  s.phase.workers.D={name:'D',room:null,shortages:{}};
  assert.equal(house(s,'D',id),false);
  assert.equal(housing(s,id).occupied,limit);
 }
});

test('restricted legacy room occupants and work survive reload and can move',()=>{
 let s=fresh();
 const restricted=['pizza','burger','citrus','taco','sandwich','west1','east1-0','west2','service','corridor2','restrooms1','restrooms2','docks','maintenance'];
 for(const id of restricted){
  clean(s,id);roomState(s,id).installed.bed=2;
  assert.equal(residentialLimit(id),0);
  assert.equal(house(s,'Player',id),false);
 }
 s.phase.playerRoom='pizza';
 s.phase.workers.Steve={name:'Steve',room:'pizza',profession:'General laborer',shortages:{}};
 s.phase.rooms.pizza.done.electrical=true;
 s=save(s);
 assert.equal(s.phase.playerRoom,'pizza');assert.equal(s.phase.workers.Steve.room,'pizza');
 assert.equal(s.phase.rooms.pizza.installed.bed,2);
 assert.equal(s.phase.rooms.pizza.done.electrical,true);
 assert.ok(s.phase.notices.some(n=>n.message.includes('Housing reassignment required')&&n.message.includes('2/0')));
 assert.match(startWork(s,'pizza','bulb',{name:'Steve',devtest:true}),/assigned/);
 end(s);assert.ok(nextDay(s));
 assert.ok(s.phase.workers.Steve);
 assert.ok(s.phase.notices.some(n=>n.id==='housing-reassignment-pizza'));
 assert.ok(house(s,'Player','food'));
 clean(s,'atrium');roomState(s,'atrium').installed.bed=1;
 assert.ok(house(s,'Steve','atrium'));
 assert.ok(!s.phase.notices.some(n=>n.id==='housing-reassignment-pizza'));
});

test('downstairs plumbing alone no longer supplies water or Hygiene; fixtures contribute once',()=>{
 let s={...fresh(),location:'restrooms1',inside:true};
 roomState(s,'restrooms1').done.plumbing=true;
 s=save(s);
 assert.equal(waterRate(s),0);assert.equal(restroomHygiene(s),0);
 assert.match(startWork(s,'restrooms1','sinks'),/clean/i);
 clean(s,'restrooms1');
 for(const id of Object.keys(restroomFixtures)){
  receive(s,'pipe');receive(s,'plumbing-kit');
  assert.match(startWork(s,'restrooms1',id),/complete/);
  assert.match(startWork(s,'restrooms1',id),/Completed/);
 }
 assert.equal(quantity(s,'pipe'),0);assert.equal(quantity(s,'plumbing-kit'),0);
 assert.equal(s.points,25);
 assert.equal(restroomHygiene(s),4);assert.equal(waterRate(s),2);
 receive(s,'hygiene',5);end(s);s=save(s);
 assert.equal(s.phase.results.log.produced.water,2);
 assert.equal(quantity(s,'hygiene'),5);
 assert.equal(assessment(s).stock.hygiene,9);
 clean(s,'restrooms2');roomState(s,'restrooms2').done.plumbing=true;
 assert.equal(restroomHygiene(s),4);assert.equal(waterRate(s),2);
 Object.assign(roomState(s,'restrooms2').done,{'drinking-fountains':true,sinks:true,toilets:true});
 assert.equal(restroomHygiene(s),8);assert.equal(waterRate(s),4);
});

test('first-floor passages restore without residential functions and docks retain chest and one-time Fuel',()=>{
 const s=fresh();
 for(const id of ['west1','east1','west1-0','east1-1']){
  s.location=id;
  assert.match(startWork(s,id,'electrical'),/Finish cleaning/);
  clean(s,id);
  assert.deepEqual(repairKeys(id),['electrical','bulb','paint']);
  assert.match(startWork(s,id,'electrical',{devtest:true}),/complete/);
  assert.match(startWork(s,id,'facility:dormitory',{devtest:true}),/concourse/);
 }
 s.location='service';assert.deepEqual(repairKeys(s.location),[]);
 for(const k of cleanKeys){receive(s,'garbage-bag');receive(s,'remover');receive(s,'cleaning');assert.match(startWork(s,'service',k),/complete/);}
 assert.match(startWork(s,'service','electrical'),/cleaning only/);
 s.location='docks';s.phase.dockStorage={wristwatch:1};
 assert.match(startWork(s,'docks','electrical'),/cleaning only/);
 assert.equal(collectDockStorage(s),false);
 assert.match(startWork(s,'docks','debris'),/complete/);
 assert.equal(collectDockStorage(s),true);assert.equal(quantity(s,'wristwatch'),1);
 assert.match(scavenge(s),/5 Fuel/);assert.match(scavenge(s),/nothing left/);
 s.location='atrium';receive(s,'generator');assert.ok(items.generator);
 assert.match(manageGenerator(s,'atrium'),/installed/);
 assert.equal(quantity(s,'fuel'),5);
});

test('restaurant repairs stay available to workers and the atrium accepts bedding without designation',()=>{
 const s=fresh();
 for(const id of ['burger','citrus','pizza','taco','sandwich','kitchen']){
  s.location=id;s.inside=true;
  assert.match(startWork(s,id,'plumbing'),/Finish cleaning/);
  clean(s,id);
  for(const k of ['electrical','bulb','plumbing','lock','paint','heating'])assert.ok(repairKeys(id).includes(k));
  assert.match(startWork(s,id,'plumbing',{devtest:true}),/complete/);
  if(id!=='kitchen')assert.match(startWork(s,id,'install:single-bed',{devtest:true}),/requires? a location/i);
 }
 s.location='atrium';s.inside=false;
 clean(s,'atrium');receive(s,'single-bed');
 assert.match(startWork(s,'atrium','install:single-bed'),/complete/);
 assert.ok(house(s,'Player','atrium'));
 assert.equal(s.phase.rooms.atrium.facility,undefined);
});
