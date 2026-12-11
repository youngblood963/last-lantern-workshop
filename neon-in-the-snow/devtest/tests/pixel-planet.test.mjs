import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,serialize,move,back} from '../state.mjs';
import {cleaningKeys,roomState,rules,assessment} from '../campaign.mjs';
import {purchase,receive,stock} from '../economy.mjs';
import {quantity,colors} from '../restoration.mjs';
import {bulbTarget,retailRestored} from '../infrastructure.mjs';
import {startWork,task,minutesFor,repairComplete,restorationAvailable,autoPlaceCommunityGoods,removeFurnishing} from '../work.mjs';
import {powered} from '../utilities.mjs';

const id='211';
const setup=()=>({...fresh(),inventory:[{id:'work-gloves',quantity:1}],location:id,inside:true});
const clean=s=>{for(const key of cleaningKeys(id))roomState(s,id).done[key]=true;};
const repair=s=>{clean(s);Object.assign(roomState(s,id).done,{bulb:true,electrical:true,lock:true,walls:true});};
const supplies=(state,items)=>Object.entries(items).forEach(([item,count])=>receive(state,item,count));
const reload=state=>load({getItem:name=>name===key?serialize(state):null});

test('hardware sells Joint Compound and uses historical finish prices',()=>{
 const s={...fresh(),era:'past',inside:true,location:'106',cash:10000};
 for(const [id,price] of [['joint-compound',450],['ceiling-tile',1100],['flooring',2500]]){
  assert.equal(stock(s).find(item=>item.id===id).price,price);
  assert.match(purchase(s,id,1),/purchas|bought/i);
  assert.equal(quantity(s,id),1);
 }
 assert.equal(colors.length,5);
});

test('Pixel Planet repair gates and costs preserve power-independent lighting and lock security',()=>{
 const s=setup();
 supplies(s,{'joint-compound':1,'drywall-sheet':1,tools:1,ballast:2,'electrical-kit':1,wire:1,lockset:1,tube:bulbTarget(id),paint:1,brush:1});
 assert.match(startWork(s,id,'walls'),/cleaning/i);
 clean(s);
 assert.match(startWork(s,id,'paint',{color:'paint-white'}),/clear/i);
 assert.match(startWork(s,id,'clear-room'),/repair/i);
 const before=s.phase.minute;
 assert.match(startWork(s,id,'walls'),/complete/);
 assert.equal(s.phase.minute-before,120);
 assert.equal(quantity(s,'joint-compound'),0);
 assert.equal(quantity(s,'tools'),1);
 assert.match(startWork(s,id,'electrical'),/complete/);
 assert.match(startWork(s,id,'bulb',{count:bulbTarget(id)}),/complete/);
 assert.match(startWork(s,id,'lock'),/complete/);
 assert.equal(powered(s,id),false);
 assert.equal(assessment(s).available.security,1);
 assert.equal(repairComplete(s,id),false);
 assert.match(startWork(s,id,'clear-room'),/complete/);
 assert.equal(repairComplete(s,id),true);
 assert.equal(retailRestored(s,id),true);
 assert.equal(minutesFor(s,id,task(s,id,'clear-room')),30);
 assert.equal(restorationAvailable(s,id),true);
 s.phase.majorProjects={'repurpose:department':{completed:true}};
 assert.equal(minutesFor(s,id,task(s,id,'walls')),60);
 s.phase.generators={east2:{enabled:true}};
 receive(s,'fuel');
 assert.equal(powered(s,id),true);
 assert.equal(assessment(s).available.security,1);
 assert.equal(assessment(s).available.happiness,1);
});

test('each floor and paint choice restores independently and persists, with optional furnishings',()=>{
 for(const {id:paint} of colors)for(const flooring of ['tile','carpet']){
  let s=setup();
  repair(s);
  s.phase.majorProjects={'repurpose:department':{completed:true}};
  s.phase.workers.Frank={name:'Frank',profession:'Carpenter',shortages:{}};
  supplies(s,{flooring:5,'ceiling-tile':4,paint:2,brush:1,tools:1,lamp:1,'flooring-tools':1});
  assert.match(startWork(s,id,'install:lamp'),/complete functional restoration/i);
  startWork(s,id,'clear-room');
  assert.match(startWork(s,id,'flooring',{color:flooring}),/complete/i);
  assert.match(startWork(s,id,'flooring',{color:flooring==='tile'?'carpet':'tile'}),/Completed/);
  assert.match(startWork(s,id,'paint',{color:paint}),/complete/i);
  assert.equal(retailRestored(s,id),true);
  assert.match(startWork(s,id,'ceiling'),/complete/i);
  assert.equal(restorationAvailable(s,id),true);
  assert.equal(retailRestored(s,id),true);
  assert.equal(roomState(s,id).done.flooring,flooring);
  assert.equal(roomState(s,id).done.paint,paint);
  assert.equal(roomState(s,id).done.ceiling,true);
  assert.equal(Object.keys(roomState(s,id).installed).length,0);
  assert.match(startWork(s,id,'install:lamp'),/complete/);
  assert.equal(removeFurnishing(s,id,'lamp'),true);
  autoPlaceCommunityGoods(s);
  assert.equal(roomState(s,id).installed.lamp,undefined);
  assert.equal(quantity(s,'lamp'),1);
  assert.match(startWork(s,id,'install:lamp'),/complete/);
  assert.equal(roomState(s,id).installed.lamp,1);
  s.inside=false;
  assert.equal(back(s),true);
  assert.equal(move(s,id),true);
  s=reload(s);
  assert.equal(retailRestored(s,id),true);
  assert.equal(roomState(s,id).done.flooring,flooring);
  assert.equal(roomState(s,id).done.paint,paint);
 }
});

test('the prototype tasks stay local and the former room heating action is unavailable',()=>{
 const s={...fresh(),location:'101',inside:true};
 assert.match(startWork(s,'101','clear-room'),/only at Pixel Planet/);
 assert.match(startWork(s,'101','heating'),/Unknown task/);
 assert.match(startWork(s,id,'heating'),/Unknown task/);
});
