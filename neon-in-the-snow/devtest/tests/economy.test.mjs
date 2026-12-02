import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load} from '../state.mjs';
import {scavenge,receive,offer,haggle,sell,purchase,money} from '../economy.mjs';

test('finite storefront salvage, persistent unit offer, correct cash and quantity',()=>{
 const player={...fresh(),inside:true,location:'113'};
 assert.match(scavenge(player),/Electric Guitar/);
 assert.match(scavenge(player),/nothing left/);
 assert.equal(player.inventory.length,2);
 const guitar=player.inventory.find(x=>x.id==='guitar');
 assert.equal(haggle(player,guitar.uid,()=>0),false);
 player.era='past';player.location='107';
 assert.ok(haggle(player,guitar.uid,()=>.9));
 assert.equal(offer(guitar),5850);
 assert.equal(haggle(player,guitar.uid,()=>0),false);
 const saved=load({getItem:()=>JSON.stringify(player)});
 assert.equal(offer(saved.inventory.find(x=>x.uid===guitar.uid)),5850);
 assert.match(sell(saved,guitar.uid),/\$58\.50/);
 assert.equal(saved.cash,5850);
 assert.equal(sell(saved,guitar.uid),'This item is no longer available to sell here.');
 saved.location='106';
 assert.match(purchase(saved,'paint-pink',2),/\$16\.00/);
 assert.equal(money(saved.cash),'$42.50');
 assert.equal(saved.inventory.find(x=>x.id==='paint-pink').quantity,2);
 assert.match(purchase(saved,'tools',3),/You need/);assert.equal(saved.cash,4250);
 saved.era='future';saved.location='113';assert.match(scavenge(saved),/nothing left/);
});
test('one negotiation per unit and precious metal eligibility',()=>{
 const p={...fresh(),inside:true,location:'107',era:'past'};
 receive(p,'guitar',2);receive(p,'coins');
 const [a,b,c]=p.inventory;
 haggle(p,a.uid,()=>.149);haggle(p,b.uid,()=>.15);
 assert.equal(offer(a),9100);assert.equal(offer(b),7800);
 p.location='108';
 assert.match(sell(p,a.uid),/no longer available/);
 assert.match(sell(p,c.uid),/\$50.00/);
 assert.equal(p.cash,5000);
});
test('Phase 2 dollar saves migrate to cents once without dropping the pizza',()=>{
 const legacy={...fresh(),cash:12.5,inventory:['Slice of pizza']};
 delete legacy.economyRevision;
 const get=value=>load({getItem:()=>JSON.stringify(value)});
 const migrated=get(legacy);
 assert.equal(migrated.cash,1250);assert.equal(get(migrated).cash,1250);
 assert.deepEqual(migrated.inventory,legacy.inventory);
});

import {items,retailers,salvage} from '../data/items.mjs';
import {projects,colors,hasMaterials,restore,quantity} from '../restoration.mjs';
test('every retail listing honors its cents price and bundle size',()=>{
 for(const item of Object.values(items).filter(item=>item.price)){
  assert.ok(retailers[item.shop]);
  const state={...fresh(),cash:item.price*2,era:'past',location:item.shop,inside:true};
  for(const invalid of [-1,0,1.5,Infinity,Number.MAX_SAFE_INTEGER])assert.match(purchase(state,item.id,invalid),/valid/);
  assert.equal(state.cash,item.price*2);assert.deepEqual(state.inventory,[]);
  assert.match(purchase(state,item.id,2),/Purchased/);
  assert.equal(state.cash,0);assert.equal(quantity(state,item.product||item.id),2*(item.size||1));
  assert.match(purchase(state,item.id,1),/You need/);
  assert.equal(quantity(state,item.product||item.id),2*(item.size||1));
 }
});
test('all six salvage locations fund all eight projects; repairs persist and award 185 RP once',()=>{
 const state={...fresh(),inside:true};
 for(const location of Object.keys(salvage)){state.location=location;scavenge(state);assert.match(scavenge(state),/nothing left/);}
 assert.equal(state.inventory.length,12);state.era='past';state.location='107';
 for(const entry of [...state.inventory])sell(state,entry.uid);
 for(const [id,count] of Object.entries({cleaning:1,remover:2,'paint-white':3,brush:1,lumber:2,hardware:1,tools:1,glass:2})){
  state.location=items[id].shop;
  assert.match(purchase(state,id,count),/Purchased/);
 }
 for(const project of Object.values(projects)){
  state.location=project.location;
  assert.match(restore(state,project.id,'paint-white'),/unavailable/);
  state.era='future';
  assert.ok(hasMaterials(state,project,'paint-white'));
  assert.match(restore(state,project.id,'paint-white'),/complete/);
  assert.match(restore(state,project.id,'paint-white'),/already complete/);
  state.era='past';
 }
 assert.equal(state.points,185);
 assert.equal(quantity(state,'tools'),1);assert.equal(quantity(state,'brush'),1);
 for(const id of ['cleaning','remover','paint-white','lumber','hardware','glass'])assert.equal(quantity(state,id),0);
 assert.deepEqual(load({getItem:()=>JSON.stringify(state)}).projects,state.projects);
});
test('all five colors save independently and failed requirements do not consume supplies',()=>{
 for(const color of colors){
  const state={...fresh(),location:'food'};
  receive(state,color.id,2);
  assert.match(restore(state,'food-paint',color.id),/missing/);assert.equal(quantity(state,color.id),2);
  receive(state,'brush');
  assert.match(restore(state,'food-paint',''),/Select a paint color/);assert.equal(state.points,0);
  assert.match(restore(state,'food-paint',color.id),/complete/);
  assert.equal(quantity(state,color.id),0);assert.equal(quantity(state,'brush'),1);
  assert.equal(state.projects['food-paint'].color,color.id);assert.equal(state.points,25);
 }
});
