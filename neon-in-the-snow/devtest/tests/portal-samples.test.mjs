import test from 'node:test';
import assert from 'node:assert/strict';
import {mall,opening} from '../data/mall.mjs';
import {fresh,load,serialize,move,back,cross,advance} from '../state.mjs';
import {availableSample,claimSample,samples} from '../samples.mjs';
import {quantity} from '../restoration.mjs';
import {validateCloudState} from '../cloud-state.mjs';

const restore=value=>load({getItem:()=>typeof value==='string'?value:JSON.stringify(value)});

test('daily samples add to reserves once per store and survive save and era changes',()=>{
 const state=fresh();
 state.era='past';
 for(const [id,[,resource]] of Object.entries(samples)){
  assert.ok(mall[id]?.store);
  Object.assign(state,{location:id,inside:false});
  assert.equal(availableSample(state),null);
  state.inside=true;
  const before=quantity(state,resource);
  assert.ok(claimSample(state));
  assert.equal(quantity(state,resource),before+1);
  assert.equal(claimSample(state),false);
 }
 let saved=restore(validateCloudState(JSON.parse(serialize(state))));
 Object.assign(saved,{location:'storage',portal:true});
 assert.ok(cross(saved));
 Object.assign(saved,{location:'pizza',inside:true});
 assert.equal(claimSample(saved),false);
 Object.assign(saved,{location:'storage'});
 assert.ok(cross(saved));
 assert.ok(move(saved,'pizza',{jump:true}));
 saved.inside=true;
 assert.equal(claimSample(saved),false);
 saved.day++;
 assert.ok(claimSample(saved));
 assert.equal(quantity(saved,'food'),8);
 assert.equal(quantity(saved,'water'),1);
});

test('Tony’s opening slice consumes the same retailer allowance',()=>{
 let state=fresh();
 while(opening[state.intro]?.stage!=='sample')advance(state);
 state=restore(serialize(state));
 assert.ok(advance(state));
 assert.equal(quantity(state,'food'),1);
 assert.equal(state.phase.sampleDays.pizza,1);
 Object.assign(state,{location:'pizza',inside:true});
 assert.equal(claimSample(state),false);
});

test('old room saves keep progress and exit upstairs in either era',()=>{
 for(const era of ['future','past']){
  const old={...fresh(),intro:12,location:'storage',era,portal:true,history:['food','pizza','service'],cash:90,points:200,tastedPizza:true};
  delete old.portalLayout;
  old.phase.rooms.storage={done:{debris:true},installed:{heater:1}};
  old.inventory=[{id:'tools',quantity:1}];
  old.restoration.storage='cleaned';
  const state=restore(old);
  assert.equal(state.intro,opening.length);
  assert.equal(state.era,era);
  assert.equal(state.cash,90);
  assert.equal(state.points,200);
  assert.equal(state.restoration.storage,'cleaned');
  assert.deepEqual(state.phase.rooms.storage,old.phase.rooms.storage);
  assert.deepEqual(state.inventory,old.inventory);
  assert.equal(state.phase.sampleDays.pizza,1);
  for(const id of ['corridor2','service2','balcony']){
   assert.ok(back(state));
   assert.equal(state.location,id);
  }
 }
});

test('expanded opening and new corridor stay compatible with the deployed save wire format',()=>{
 const state=fresh();
 while(opening[state.intro]?.stage!=='pastCorridor')advance(state);
 const wire=JSON.parse(serialize(state));
 assert.equal(wire.introRevision,2);
 assert.ok(wire.intro<12);
 assert.equal(wire.location,'service2');
 const saved=restore(validateCloudState(wire));
 assert.equal(saved.location,'corridor2');
 assert.equal(saved.intro,state.intro);
 assert.equal(saved.era,'past');
});
