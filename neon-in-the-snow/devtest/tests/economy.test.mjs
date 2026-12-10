import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,cross} from '../state.mjs';
import {scavenge,receive,offer,haggle,sell,purchase,money,stock,purchasePrice} from '../economy.mjs';

test('finite storefront salvage, persistent unit offer, correct cash and quantity',()=>{
 const player={...fresh(),inside:true,location:'113'};
 assert.match(scavenge(player),/Electric Guitar/);
 assert.match(scavenge(player),/nothing left/);
 assert.equal(player.inventory.length,2);
 const guitar=player.inventory.find(x=>x.id==='guitar');
 assert.equal(haggle(player,guitar.uid,()=>0),false);
 player.era='past';player.location='107';
 assert.ok(haggle(player,guitar.uid,()=>.9));
 assert.equal(offer(guitar),2700);
 assert.equal(haggle(player,guitar.uid,()=>0),false);
 const saved=load({getItem:()=>JSON.stringify(player)});
 assert.equal(offer(saved.inventory.find(x=>x.uid===guitar.uid)),2700);
 assert.match(sell(saved,guitar.uid),/\$27\.00/);
 assert.equal(saved.cash,2700);
 assert.equal(sell(saved,guitar.uid),'This item is no longer available to sell here.');
 saved.location='106';
 assert.deepEqual(stock(saved).filter(item=>item.id==='paint'||item.color).map(item=>[item.id,item.price]),[['paint',1300]]);
 assert.match(purchase(saved,'paint',2),/\$26\.00/);
 assert.equal(money(saved.cash),'$1.00');
 assert.equal(saved.inventory.find(x=>x.id==='paint').quantity,2);
 assert.match(purchase(saved,'tools',3),/valid/);assert.equal(saved.cash,100);
 saved.era='future';saved.location='113';assert.match(scavenge(saved),/nothing left/);
});
test('one negotiation per unit and precious metal eligibility',()=>{
 const p={...fresh(),inside:true,location:'107',era:'past'};
 receive(p,'guitar',2);receive(p,'coins');
 const [a,b,c]=p.inventory;
 haggle(p,a.uid,()=>.149);haggle(p,b.uid,()=>.15);
 assert.equal(offer(a),4200);assert.equal(offer(b),3600);
 p.location='108';
 assert.match(sell(p,a.uid),/no longer available/);
 assert.match(sell(p,c.uid),/\$20.00/);
 assert.equal(p.cash,2000);
});
test('Phase 2 dollar saves migrate to cents once without dropping the pizza',()=>{
 const legacy={...fresh(),cash:12.5,inventory:['Slice of pizza']};
 delete legacy.economyRevision;
 const get=value=>load({getItem:()=>JSON.stringify(value)});
 const migrated=get(legacy);
 assert.equal(migrated.cash,1250);assert.equal(get(migrated).cash,1250);
 assert.deepEqual(migrated.inventory,legacy.inventory);
});

import {uniqueRecreation} from '../economy.mjs';
import {items,retailers,salvage} from '../data/items.mjs';
import {projects,colors,hasMaterials,restore,quantity,toolQuantity} from '../restoration.mjs';
import {nextDay,rules} from '../campaign.mjs';
import {advanceClock,startWork} from '../work.mjs';
test('every retail listing honors its cents price and bundle size',()=>{
 for(const item of Object.values(items).filter(item=>item.price&&item.shop&&item.purchaseClass!=='permanent')){
  assert.ok(retailers[item.shop]);
  const state={...fresh(),era:'past',location:item.shop,inside:true};
  if(!stock(state).some(entry=>entry.id===item.id))state.day++;
  const count=uniqueRecreation(item)?1:2;
  const price=purchasePrice(state,item);state.cash=price*count;
  for(const invalid of [-1,0,1.5,Infinity,Number.MAX_SAFE_INTEGER])assert.match(purchase(state,item.id,invalid),/valid/);
  assert.equal(state.cash,price*count);assert.deepEqual(state.inventory,[]);
  assert.match(purchase(state,item.id,count),/Purchased/);
  assert.equal(state.cash,0);
  const consumedAtPurchase=Boolean(item.meal||item.temporaryHappiness||item.dailyResource);
  assert.equal(quantity(state,item.product||item.id),consumedAtPurchase?0:count*(item.size||1));
  assert.match(purchase(state,item.id,1),uniqueRecreation(item)?/already own/:/You need/);
  assert.equal(quantity(state,item.product||item.id),consumedAtPurchase?0:count*(item.size||1));
 }
});
test('all seven salvage locations fund remaining scripted projects; repairs persist and award 115 RP once',()=>{
 const state={...fresh(),inside:true};
 for(const location of Object.keys(salvage)){state.location=location;scavenge(state);assert.match(scavenge(state),/nothing left/);}
 assert.equal(state.inventory.length,13);state.era='past';state.location='107';
 for(const entry of [...state.inventory])sell(state,entry.uid);
 for(const [id,count] of Object.entries({cleaning:4,remover:4,paint:12,brush:1,tools:1})){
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
 assert.equal(state.points,115);
 assert.equal(quantity(state,'tools'),1);assert.equal(quantity(state,'brush'),1);
 for(const id of ['cleaning','remover','paint'])assert.equal(quantity(state,id),0);
 assert.deepEqual(load({getItem:()=>JSON.stringify(state)}).projects,state.projects);
});
test('all five colors save independently and failed requirements do not consume supplies',()=>{
 for(const color of colors){
  const state={...fresh(),location:'food'};
  receive(state,'paint',10);
  assert.match(restore(state,'food-paint',color.id),/missing/);assert.equal(quantity(state,'paint'),10);
  receive(state,'brush');
  assert.match(restore(state,'food-paint',''),/Select a paint color/);assert.equal(state.points,0);
  assert.match(restore(state,'food-paint',color.id),/complete/);
  assert.equal(quantity(state,'paint'),0);assert.equal(quantity(state,'brush'),1);
  assert.equal(state.projects['food-paint'].color,color.id);assert.equal(state.points,25);
 }
});

test('permanent tools cost one unit and stay available for repeat repairs through travel and reload',()=>{
 const state={...fresh(),cash:10000,location:'106',era:'past',inside:true,portal:true};
 assert.equal(items.tools.price,2000);
 assert.equal(stock(state).some(item=>item.id==='tools'),true);
 assert.match(purchase(state,'tools',2),/quantity of one/);
 assert.equal(state.cash,10000);
 assert.match(purchase(state,'tools',1),/×1 for \$20\.00/);
 assert.equal(state.cash,8000);
 assert.equal(quantity(state,'tools'),1);
 assert.equal(stock(state).some(item=>item.id==='tools'),false);
 assert.match(purchase(state,'tools',1),/already own/);
 assert.equal(state.cash,8000);
 assert.equal(items.heater.purchaseClass,'installable');
 assert.equal(items['sleeping-bag'].purchaseClass,'installable');
 assert.equal(items.lumber.purchaseClass,'consumable');
 state.location='storage';
 assert.equal(cross(state),true);
 for(const id of ['101','102']){
  state.location=id;
  state.phase.rooms[id]={done:{debris:true,garbage:true,graffiti:true,sanitize:true},installed:{}};
  receive(state,'joint-compound');receive(state,'drywall-sheet');
  assert.match(startWork(state,id,'walls'),/complete/);
  assert.equal(quantity(state,'tools'),1);
 }
 state.phase.workers.Frank={name:'Frank',profession:'Carpenter',room:null,shortages:{}};
 receive(state,'lumber',3);
 receive(state,'hardware');
 assert.match(startWork(state,'food','bed',{name:'Frank'}),/assigned/);
 advanceClock(state,rules.end-state.phase.minute);
 assert.equal(state.phase.rooms.food.installed.bed,1);
 assert.equal(nextDay(state),true);
 const saved=load({getItem:()=>JSON.stringify(state)});
 Object.assign(saved,{location:'storage'});
 assert.equal(cross(saved),true);
 Object.assign(saved,{location:'106',inside:true});
 assert.equal(stock(saved).some(item=>item.id==='tools'),false);
 assert.equal(quantity(saved,'tools'),1);
});

test('legacy duplicate and stored toolkits retain ownership without modifying the save',()=>{
 const state={...fresh(),cash:4000,location:'106',era:'past',inside:true};
 receive(state,'tools',2);
 receive(state,'heater');
 state.phase.rooms['109']={done:{},installed:{},facility:'storage',stock:{tools:1}};
 let saved=load({getItem:()=>JSON.stringify(state)});
 assert.deepEqual(saved.inventory,state.inventory);
 assert.deepEqual(saved.phase.rooms,state.phase.rooms);
 assert.equal(toolQuantity(saved,'tools'),3);
 assert.match(purchase(saved,'tools',1),/already own/);
 assert.equal(saved.cash,4000);
 saved.inventory=saved.inventory.filter(entry=>entry.id!=='tools');
 assert.equal(stock(saved).some(item=>item.id==='tools'),false);
 assert.equal(toolQuantity(saved,'tools'),1);
});
