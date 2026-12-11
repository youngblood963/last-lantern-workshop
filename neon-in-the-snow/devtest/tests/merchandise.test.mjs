import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,newCampaign,load,serialize,key} from '../state.mjs';
import {stock,purchase} from '../economy.mjs';
import {items,retailers} from '../data/items.mjs';
import {projectDefinitions} from '../data/major-projects.mjs';
import {merchandiseCategories} from '../merchandise.mjs';

const shop=(state,location)=>({...state,location,era:'past',inside:true,cash:1000000});
const ids=state=>stock(state).map(item=>item.id);
const restored={done:{debris:true,garbage:true,graffiti:true,sanitize:true},installed:{}};
test('specialized stock unlocks with project readiness while early supplies and existing saves keep access',()=>{
 const state=newCampaign();
 assert.ok(ids(shop(state,'106')).includes('tools'));
 assert.ok(ids(shop(state,'110')).includes('generator'));
 assert.ok(!ids(shop(state,'106')).includes('fuel-pump'));
 assert.match(purchase(shop(state,'106'),'fuel-pump',1),/unavailable/i);
 assert.ok(ids(shop(fresh(),'106')).includes('fuel-pump'));
 state.phase.rooms.docks=restored;
 assert.ok(ids(shop(state,'106')).includes('fuel-pump'));
 assert.ok(!ids(shop(state,'106')).includes('hvac-filter'));
 state.phase.rooms.service=restored;
 state.phase.majorProjects={'central-generator':{completed:true}};
 const reloaded=load({getItem:k=>k===key?serialize(state):null});
 assert.ok(ids(shop(reloaded,'106')).includes('hvac-filter'));
 assert.ok(ids(shop(reloaded,'106')).includes('fuel-pump'));
});

test('each project can buy its full recipe before that project is completed',()=>{
 for(const project of projectDefinitions){
  const state=newCampaign();
  state.phase.rooms[project.location==='maintenance'?'service':project.location]=restored;
  state.phase.majorProjects=Object.fromEntries(project.prerequisites.filter(r=>!r.startsWith('restored:')).map(r=>[r,{completed:true}]));
  for(const id of [...project.materials.map(r=>r.id),...project.tools||[]]){
   assert.ok(Object.keys(retailers).some(location=>stock(shop(state,location)).some(item=>item.id===id)),project.id+' · '+items[id]?.name);
  }
 }
});

test('stock groups the individual fluorescent tube next to its bulk pack',()=>{
 const lights=merchandiseCategories(stock(shop(newCampaign(),'110'))).find(([name])=>name==='Electrical Supplies')[1].map(item=>item.id);
 assert.deepEqual(lights.filter(id=>id.startsWith('tube')),['tube','tube-pack','tube-case']);
});

test('cosmetic packs can be bought before Pixel Planet and permanent tools stay visible as owned',()=>{
 const s=shop(newCampaign(),'106');
 assert.ok(ids(s).includes('ceiling-tile'));
 assert.ok(ids(s).includes('flooring'));
 assert.match(purchase(s,'wire',1),/^Purchased/);
 assert.ok(!ids(s).includes('wire'));
 assert.ok(stock(s,{includeOwned:true}).some(item=>item.id==='wire'));
 assert.match(purchase(shop(s,'110'),'wire',1),/already own/i);
});

test('Hardware and lighting shops group Heavy-Duty Wiring with electrical stock',()=>{
 for(const id of ['106','110']){
  const groups=merchandiseCategories(stock(shop(fresh(),id)));
  const items=groups.find(([name])=>name==='Electrical Supplies')[1];
  assert.ok(items.some(item=>item.id==='heavy-duty-wiring'));
  assert.ok(items.some(item=>item.id==='electrical-kit'));
 }
});
