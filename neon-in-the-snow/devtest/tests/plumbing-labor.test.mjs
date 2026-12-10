import {kitchenReady} from '../room-equipment.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,serialize} from '../state.mjs';
import {cleaningKeys,rules,waterRate,restroomHygiene} from '../campaign.mjs';
import {plumbing,kitchenSite,repairKeys} from '../infrastructure.mjs';
import {installUtilityEquipment,startWork,task,workCrewPlan} from '../work.mjs';
import {receive} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {requiresOvernightRest} from '../labor.mjs';
import {majorProjectProgress} from '../major-projects.mjs';

const vendors=['burger','citrus','pizza','taco','kitchen','sandwich'];
const room=location=>({...fresh(),location,inside:true});
function add(s,name){s.phase.workers[name]={name,profession:'General laborer',shortages:{}};}
function clean(s,id){s.phase.rooms[id]={done:Object.fromEntries(cleaningKeys(id).map(k=>[k,true])),installed:{}};}
function kit(s,count=1){receive(s,'pipe',count);receive(s,'plumbing-kit',count);receive(s,'plumbing-tools');}
const plan=(s,id,key='plumbing')=>workCrewPlan(s,id,task(s,id,key));
const workshop=s=>{s.phase.majorProjects={'repurpose:department':{completed:true}};};
const giveKitchen=s=>{receive(s,'hardware',2);receive(s,'tools');};

test('standard plumbing scope and durations use the shared utility crew rules',()=>{
 const s=room('atrium');
 for(const id of vendors)assert.equal(plumbing(id),false,id);
 for(const [id,solo,standard,discount] of [['118',120,120,60],['restrooms1',480,240,120],['service',480,240,120],['atrium',null,360,180],['supermarket',null,360,180]]){
  s.phase.workers={};
  delete s.phase.majorProjects;
  assert.equal(plumbing(id),true,id);
  assert.equal(plan(s,id).minutes,solo);
  add(s,'Frank');add(s,'Steve');
  assert.equal(plan(s,id).minutes,standard);
  workshop(s);
  assert.equal(plan(s,id).minutes,discount);
  delete s.phase.majorProjects;
 }
});

test('fixtures require main plumbing and remain solo with the approved times and yields',()=>{
 const s=room('restrooms1');clean(s,'restrooms1');add(s,'Frank');add(s,'Steve');kit(s,5);for(const item of ['replacement-sink','replacement-toilet','wax-ring','electrical-kit'])receive(s,item);
 assert.match(startWork(s,'restrooms1','sinks'),/complete its plumbing first/);
 assert.match(startWork(s,'restrooms1','plumbing'),/complete/i);
 assert.equal(s.phase.workers.Frank.laborMinutes,240);
 assert.equal(requiresOvernightRest(s.phase.workers.Frank),true);
 for(const [key,base,discount] of [['sinks',60,30],['toilets',120,60],['drinking-fountains',180,90]]){
  delete s.phase.majorProjects;
  assert.equal(plan(s,'restrooms1',key).minutes,base);
  assert.deepEqual(plan(s,'restrooms1',key).helpers,[]);
  workshop(s);
  assert.equal(plan(s,'restrooms1',key).minutes,discount);
  assert.match(startWork(s,'restrooms1',key),/complete/i);
 }
 Object.assign(s.phase.rooms.restrooms1.done,{electrical:true,bulb:true,walls:true});
 assert.equal(s.phase.workers.Frank.laborMinutes,240);
 assert.equal(s.phase.workers.Steve.laborMinutes,undefined);
 assert.equal(waterRate(s),5);
 assert.equal(restroomHygiene(s),5);
});

test('Atrium plumbing blocks safely and feeds the existing major-project prerequisites',()=>{
 let s=room('atrium');clean(s,'atrium');kit(s,4);add(s,'Frank');
 s.phase.rooms.atrium.done.electrical=true;
 s.phase.rooms.atrium.done.bulb=true;
 s.phase.generators={atrium:{enabled:true}};receive(s,'fuel');
 assert.match(startWork(s,'atrium','plumbing'),/requires two eligible/i);
 assert.equal(quantity(s,'pipe'),4);
 add(s,'Steve');
 s.phase.minute=rules.end-359;
 assert.match(startWork(s,'atrium','plumbing'),/not enough time/i);
 assert.equal(quantity(s,'plumbing-kit'),4);
 s.phase.minute=rules.start;
 assert.match(startWork(s,'atrium','plumbing'),/complete/i);
 assert.equal(majorProjectProgress(s,'mall-accessibility').find(r=>r.id==='restored:atrium').complete,true);
 s=load({getItem:()=>serialize(s)});
 assert.equal(s.phase.workers.Frank.laborMinutes,360);
 assert.equal(s.phase.rooms.atrium.done.plumbing,true);
});

test('vendor kitchens use equipment, and keep ordinary restoration water',()=>{
 for(const id of vendors){
  const s=room(id);clean(s,id);receive(s,'commercial-cookware-set');
  assert.equal(kitchenSite(id),true);
  assert.ok(!repairKeys(id).includes('plumbing'));
  assert.match(startWork(s,id,'facility:kitchen'),/Unknown task/i);
  assert.equal(installUtilityEquipment(s,id,'commercial-cookware-set'),true);
  assert.equal(kitchenReady(s.phase.rooms[id],id),true);
  for(const key of repairKeys(id))s.phase.rooms[id].done[key]=true;
  assert.equal(waterRate(s),rules.waterYield);
 }
 const s=room('118');clean(s,'118');receive(s,'commercial-cookware-set');
 assert.equal(installUtilityEquipment(s,'118','commercial-cookware-set'),true);
 assert.equal(kitchenReady(s.phase.rooms['118'],'118'),false);
 s.phase.rooms['118'].done.plumbing=true;
 assert.equal(kitchenReady(s.phase.rooms['118'],'118'),true);
});

test('obsolete vendor plumbing work refunds reserved materials once while valid work survives reload',()=>{
 let s=room('pizza');
 add(s,'Frank');add(s,'Steve');
 s.phase.workers.Frank.job={key:'plumbing',room:'pizza',spec:task(s,'pizza','plumbing'),left:42,materials:[['pipe',1],['plumbing-kit',1]]};
 s.phase.workers.Steve.job={key:'plumbing',room:'restrooms1',spec:task(s,'restrooms1','plumbing'),left:28,materials:[['pipe',1],['plumbing-kit',1]]};
 for(let i=0;i<2;i++)s=load({getItem:()=>serialize(s)});
 assert.equal(s.phase.workers.Frank.job,undefined);
 assert.equal(s.phase.workers.Steve.job.left,28);
 assert.equal(quantity(s,'pipe'),1);
 assert.equal(quantity(s,'plumbing-kit'),1);
});
