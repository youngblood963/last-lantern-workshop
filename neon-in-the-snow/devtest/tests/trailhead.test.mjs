import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {mall,opening} from '../data/mall.mjs';
import {additionalStock,items} from '../data/items.mjs';
import {purchase,stock} from '../economy.mjs';
import {fresh,key,load,move} from '../state.mjs';
import {validateCloudState} from '../cloud-state.mjs';

test('Trailhead retains storefront 205, its entrance and its save data in both eras',()=>{
 assert.equal(mall['205'].name,'Trailhead Outfitters');
 assert.equal(mall['205'].floor,2);
 assert.deepEqual(mall['205'].links,['west2-0']);
 assert.ok(mall['west2-0'].links.includes('205'));
 for(const era of ['past','future']){
  const s={...fresh(),location:'west2-0',era,intro:opening.length};
  assert.ok(move(s,'205'));
  s.inside=true;s.phase.rooms['205']={done:{paint:true},installed:{heater:1}};
  const restored=load({getItem:id=>id===key?validateCloudState(s):null});
  assert.equal(restored.location,'205');
  assert.equal(restored.era,era);
  assert.deepEqual(restored.phase.rooms['205'],s.phase.rooms['205']);
  for(const view of ['exterior','interior']){
   const source=mall['205'].eras[era].art[view];
   assert.match(source,/trailhead-outfitters/);
   assert.ok(existsSync(fileURLToPath(source)));
  }
 }
});
test('Trailhead shares canonical prices and specialty work gloves are discounted and Basic Tool Kit ownership remains single-copy',()=>{
 const s={...fresh(),location:'205',era:'past',inside:true,cash:50000};
 assert.deepEqual(stock(s).map(item=>item.id).sort(),[...additionalStock['205'],'battery-lantern','binoculars','thermal-blanket'].sort());
 for(const id of additionalStock['205']){
  const balance=s.cash;
  assert.match(purchase(s,id,1),/^Purchased/);
  assert.equal(balance-s.cash,id==='work-gloves'?450:items[id].price);
 }
 s.location='106';assert.ok(!stock(s).some(item=>item.id==='tools'));
 assert.match(purchase(s,'tools',1),/already own/i);
 s.location='department';assert.ok(!stock(s).some(item=>item.id==='sleeping-bag'));
 s.location='205';s.era='future';assert.deepEqual(stock(s),[]);
});
