import test from 'node:test';
import assert from 'node:assert/strict';
import {mall,opening} from '../data/mall.mjs';
import {lighting} from '../data/lighting.mjs?v=2';
import {restorable,repairKeys,lightingMaterials,bulbTarget} from '../infrastructure.mjs?v=pixel-prototype-1';
import {newCampaign,load,serialize} from '../state.mjs';
import {task,startWork} from '../work.mjs?v=pixel-prototype-1';

test('every existing lighting repair has explicit fixture art and a material recipe',()=>{
 const rooms=Object.keys(mall).filter(id=>restorable(id)&&repairKeys(id).includes('bulb'));
 assert.deepEqual(Object.keys(lighting).sort(),rooms.sort());
 for(const [id,{materials,fixtures}] of Object.entries(lighting)){
  assert.ok(bulbTarget(id)>1);
  assert.deepEqual(lightingMaterials(id,0,bulbTarget(id)),materials);
  assert.ok(fixtures.every(([x,y])=>x>0&&x<100&&y>0&&y<100));
 }
});

test('mixed fixture repair batches honor saved progress and an old completed repair remains complete',()=>{
 const state={...newCampaign(),location:'108',inside:true,intro:opening.length,setupActive:false};
 state.phase.rooms['108']={done:{debris:true,garbage:true,graffiti:true,sanitize:true},installed:{},bulbsInstalled:3};
 assert.deepEqual(task(state,'108','bulb',undefined,3).materials,{tube:1,bulb:2});
 state.phase.rooms['108'].done.bulb=true;
 const loaded=load({getItem:()=>serialize(state)});
 assert.equal(task(loaded,'108','bulb').remaining,0);
 const rp=loaded.points;
 assert.match(startWork(loaded,'108','bulb'),/later restoration stage/);
 assert.equal(loaded.points,rp);
});
