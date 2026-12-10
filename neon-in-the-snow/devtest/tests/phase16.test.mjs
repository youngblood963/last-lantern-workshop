import assert from 'node:assert/strict';
import test from 'node:test';
import {fresh,load,key} from '../state.mjs';
import {quantity} from '../restoration.mjs';
import {validateCloudState} from '../cloud-state.mjs';
import {stock,purchase,scavenge,receive,eligible,offer,previewHaggle,sell} from '../economy.mjs';
import {rules,cleanKeys,roomState,capacity,resolveDay,nextDay,waterRate,restroomHygiene} from '../campaign.mjs';
import {changeRecreation,useMerchandise,startWork,manageGenerator} from '../work.mjs';
import {repairKeys} from '../infrastructure.mjs';
import {roomRecreation} from '../recreation.mjs';

const reload=state=>load({getItem:id=>id===key?validateCloudState(state):null});
const clean=(state,id)=>Object.assign(roomState(state,id).done,Object.fromEntries(cleanKeys.map(key=>[key,true])));
const has=(state,id)=>stock(state).some(item=>item.id===id);

test('bookstores offer opposite sections on the same persistent game day',()=>{
 let state={...fresh(),era:'past',inside:true,location:'115'};
 assert.ok(has(state,'paperbacks'));
 assert.ok(!has(state,'handyman-guide'));
 state.location='210';
 assert.ok(has(state,'handyman-guide'));
 assert.ok(!has(state,'paperbacks'));
 state=reload(state);
 assert.ok(has(state,'handyman-guide'));
 state.day++;
 assert.ok(has(state,'paperbacks'));
 assert.ok(!has(state,'handyman-guide'));
 state.location='209';
 assert.ok(has(state,'comic-collection'));
});

test('Comic buyer pays a fixed premium on finite salvage and refuses retail comics',()=>{
 const state={...fresh(),inside:true,location:'209',cash:1000};
 assert.match(scavenge(state),/Collectible Comic/);
 assert.match(scavenge(state),/nothing left/);
 state.era='past';
 assert.match(purchase(state,'comic-collection',1),/^Purchased/);
 const collectible=state.inventory.find(item=>item.id==='salvaged-comic');
 const retail=state.inventory.find(item=>item.id==='comic-collection');
 assert.equal(eligible(state,retail),false);
 assert.equal(offer(collectible,state),1150);
 state.location='107';
 const before=JSON.stringify(state);
 const quote=previewHaggle(state,collectible.uid);
 assert.equal(JSON.stringify(state),before);
 assert.deepEqual(previewHaggle(reload(state),collectible.uid),quote);
 assert.match(sell(state,collectible.uid,true),/negotiation.*sold/i);
 assert.equal(state.cash,650+quote.value);
});

test('security equipment counts globally without room occupancy or duplicate credits',()=>{
 const state={...fresh(),inside:true,location:'208'};
 clean(state,'208');
 receive(state,'baseball-bat',2);
 receive(state,'battery-lantern');
 receive(state,'battery-pack');
 assert.match(changeRecreation(state,'208','baseball-bat',true),/Placement complete/);
 assert.match(changeRecreation(state,'208','baseball-bat',true),/already has/);
 assert.match(changeRecreation(state,'208','battery-lantern',true),/Placement complete/);
 assert.equal(capacity(state,'208').security,1,'a baseball bat adds Security in an unoccupied room');
 assert.match(changeRecreation(state,'208','battery-pack',true),/Placement complete/);
 assert.equal(capacity(state,'208').security,2);
 assert.equal(capacity(reload(state),'208').security,2,'legacy player room assignment does not change resource totals');
 assert.match(changeRecreation(state,'208','battery-pack',false),/Removed/);
 assert.equal(capacity(state,'208').security,1);
});

test('legacy puzzles and cinema purchases survive recovery and grant only daily happiness',()=>{
 let state={...fresh(),era:'past',inside:true,location:'cinema',cash:1000};
 roomState(state,'food').recreation={'jigsaw-puzzle':1};
 state=reload(state);
 assert.equal(quantity(state,'jigsaw-puzzle'),1);
 assert.equal(quantity(reload(state),'jigsaw-puzzle'),1);
 assert.match(purchase(state,'popcorn-combo',2),/^Purchased/);
 assert.match(purchase(state,'burger-meal-4',1),/^Purchased/);
 assert.equal(state.cash,400);
 const minute=state.phase.minute;
 assert.match(useMerchandise(state,'jigsaw-puzzle'),/\+2 Happiness/);
 assert.equal(state.phase.minute-minute,0);
 assert.equal(quantity(state,'jigsaw-puzzle'),0);
 assert.equal(useMerchandise(state,'popcorn-combo'),false);
 assert.equal(quantity(state,'food'),4);
 assert.equal(quantity(state,'water'),3);
 assert.equal(reload(state).phase.dailyHappiness,5);
 state.era='future';
 state.phase.minute=rules.end;
 assert.equal(resolveDay(state),true);
 nextDay(state);
 assert.equal(state.phase.dailyHappiness??0,0);
});

test('restroom repairs add benefits after cleaning and plumbing, independent of mains',()=>{
 const state=fresh();
 const fixtures=roomState(state,'restrooms2').done;
 Object.assign(fixtures,{'drinking-fountains':true,sinks:true,toilets:true,bulb:true});
 assert.equal(restroomHygiene(state),0);
 clean(state,'restrooms2');
 assert.equal(waterRate(state),0);
 fixtures.plumbing=true;
 assert.equal(waterRate(reload(state)),0);
 fixtures.electrical=true;fixtures.walls=true;
 assert.equal(waterRate(reload(state)),5);
 assert.equal(restroomHygiene(state),5);
 assert.equal(capacity(state,'restrooms2').security,0);
});

test('public structures require entrance crews while enclosed service areas gain wall repairs',()=>{
 for(const [id,key,materials,minutes] of [
  ['entrance','entrance-doors',{hardware:2,lumber:2},240],
  ['entrance','entrance-windows',{glass:2,hardware:1},180],
  ['eastescalator','escalator-repair',{hardware:4,'electrical-kit':2},120],
  ['westescalator','escalator-repair',{hardware:2,'electrical-kit':1},60]
 ]){
  const state={...fresh(),location:id};
  assert.match(startWork(state,id,key),/clean/i);
  clean(state,id);
  state.phase.accomplished[id+':cleaned']=true;
  if(id==='eastescalator'){clean(state,'westescalator');state.phase.accomplished['westescalator:cleaned']=true;}
  receive(state,'tools');
  for(const [item,count] of Object.entries(materials))receive(state,item,count);
  const before=state.phase.minute;
  if(id==='entrance')state.phase.workers.Frank={name:'Frank',profession:'Carpenter',shortages:{}};
  assert.match(startWork(state,id,key),/complete/i);
  assert.equal(state.phase.minute-before,minutes);
  assert.equal(state.points,id==='eastescalator'?20:10);
  assert.equal(quantity(state,'tools'),1);
  for(const item of Object.keys(materials))assert.equal(quantity(state,item),0);
  assert.ok(reload(state).phase.rooms[id].done[key]);
 }
 const state={...fresh(),location:'balcony'};
 for(const id of ['balcony','service2','corridor2']){
  state.location=id;
  assert.deepEqual(repairKeys(id),id==='balcony'?[]:['walls']);
  state.phase.minute=rules.start;
  assert.match(startWork(state,id,'debris'),/complete/i);
  assert.match(startWork(state,id,'electrical'),/cleaning only/);
 }
 state.location='balcony';
 receive(state,'generator');
 assert.match(manageGenerator(state,'balcony'),/installed/);
});

test('audio upgrades use a room’s existing power and media requirements',()=>{
 const state={...fresh(),inside:true,location:'204'};
 clean(state,'204');
 for(const id of ['boombox','home-stereo','cassettes','battery-pack'])receive(state,id);
 assert.match(changeRecreation(state,'204','boombox',true),/Placement complete/);
 assert.match(changeRecreation(state,'204','home-stereo',true),/Placement complete/);
 const content=()=>roomRecreation(state,'204').map(entry=>[entry.item.id,entry.points]);
 assert.deepEqual(content(),[['boombox',0],['home-stereo',0]]);
 assert.match(changeRecreation(state,'204','cassettes',true),/Placement complete/);
 assert.match(changeRecreation(state,'204','battery-pack',true),/Placement complete/);
 assert.deepEqual(content().slice(0,2),[['boombox',3],['home-stereo',0]]);
 roomState(state,'204').done.electrical=true;
 state.phase.generators={west2:{enabled:true}};
 receive(state,'fuel');
 assert.deepEqual(content().slice(0,2),[['boombox',3],['home-stereo',5]]);
});
