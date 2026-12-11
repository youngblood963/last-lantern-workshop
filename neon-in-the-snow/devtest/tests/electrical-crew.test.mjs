import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,serialize,move} from '../state.mjs';
import {mall} from '../data/mall.mjs';
import {locationScale} from '../data/location-scale.mjs';
import {advanceClock,minutesFor,startWork,task,workCrewPlan} from '../work.mjs';
import {cleaningKeys,recruit,rules} from '../campaign.mjs';
import {restorable,repairKeys} from '../infrastructure.mjs';
import {receive} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {requiresOvernightRest} from '../labor.mjs';

const room=location=>({...fresh(),inventory:[{id:'work-gloves',quantity:1}],location,inside:true});
function add(s,name,extra={}){s.phase.workers[name]={name,profession:'General laborer',shortages:{},...extra};}
function clean(s,id){s.phase.rooms[id]={done:Object.fromEntries(cleaningKeys(id).map(key=>[key,true])),installed:{}};}
function give(s,items){for(const [id,n] of Object.entries(items))receive(s,id,n);}
const plan=(s,id,key,count)=>workCrewPlan(s,id,task(s,id,key,undefined,count));
const workshop=s=>{s.phase.majorProjects={'repurpose:department':{completed:true}};};

test('every standard wiring record has an approved size and mandatory large gate',()=>{
 const s=room('atrium');
 for(const id of Object.keys(mall).filter(id=>restorable(id)&&repairKeys(id).includes('electrical'))){
  const size=locationScale[id],spec=plan(s,id,'electrical');
  assert.equal(spec.mandatory,size==='large',id);
  assert.equal(spec.minutes,{small:120,medium:480,large:null}[size],id);
 }
 add(s,'Frank');add(s,'Steve');
 for(const [id,base,discounted] of [['101',120,60],['restrooms1',240,120],['atrium',360,180]]){
  assert.equal(plan(s,id,'electrical').minutes,base);
  workshop(s);
  assert.equal(plan(s,id,'electrical').minutes,discounted);
  delete s.phase.majorProjects;
 }
});

test('mandatory crew and time checks precede materials, and electrical helpers accrue actual labor',()=>{
 let s=room('atrium');clean(s,'atrium');give(s,{'electrical-kit':3,wire:1});
 add(s,'Frank');add(s,'Lucy',{dependent:true});
 assert.match(startWork(s,'atrium','electrical'),/requires two eligible/i);
 assert.equal(quantity(s,'wire'),1);
 add(s,'Steve',{job:{room:'food',key:'scout-fuel',spec:task(s,'food','scout-fuel'),left:12,materials:[]}});
 assert.match(startWork(s,'atrium','electrical'),/requires two eligible/i);
 advanceClock(s,12);
 s.phase.minute=rules.end-359;
 assert.match(startWork(s,'atrium','electrical'),/not enough time/i);
 assert.equal(quantity(s,'electrical-kit'),3);
 assert.equal(s.phase.workers.Frank.laborMinutes,undefined);
 s.phase.minute=rules.start;
 assert.match(startWork(s,'atrium','electrical'),/complete/i);
 assert.equal(s.phase.minute,840);
 assert.equal(quantity(s,'electrical-kit'),0);
 s=load({getItem:()=>serialize(s)});
 assert.equal(s.phase.workers.Frank.laborMinutes,360);
 assert.equal(s.phase.workers.Steve.laborMinutes,372);
 assert.equal(requiresOvernightRest(s.phase.workers.Frank),true);
});

test('mixed overhead batches honor material order, Workshop unit rounding and solo fallback',()=>{
 let s=room('cinema');clean(s,'cinema');give(s,{tube:4,bulb:4,ballast:1,wire:1});
 assert.equal(plan(s,'cinema','bulb',5).minutes,90);
 add(s,'Frank');
 assert.equal(plan(s,'cinema','bulb',5).minutes,45);
 workshop(s);
 assert.equal(plan(s,'cinema','bulb',5).minutes,23);
 assert.match(startWork(s,'cinema','bulb',{count:5}),/5\/8 lights installed/i);
 assert.equal(s.phase.workers.Frank.laborMinutes,23);
 assert.equal(quantity(s,'tube'),0);
 assert.equal(quantity(s,'bulb'),3);
 s=load({getItem:()=>serialize(s)});
 assert.equal(s.phase.rooms.cinema.bulbsInstalled,5);
 assert.equal(plan(s,'cinema','bulb',3).minutes,24);
 assert.match(startWork(s,'cinema','bulb',{count:3}),/complete/i);
 assert.equal(s.phase.rooms.cinema.done.bulb,true);
 assert.equal(s.phase.workers.Frank.laborMinutes,47);
 assert.equal(minutesFor(s,'cinema',task(s,'cinema','lamp:bulb')),5);
});

test('a fresh player can reach two recruits through lower storefront cleaning before mandatory wiring',()=>{
 const s=room('atrium');give(s,{remover:4,'garbage-bag':4,cleaning:4,'electrical-kit':3,wire:1});
 assert.equal(move(s,'west1-0'),true);
 const bank=s.location;
 const stores=mall[bank].links.filter(id=>/^\d+$/.test(id)&&mall[id].parent===bank).slice(0,4);
 assert.equal(stores.length,4);
 for(const id of stores){
  assert.equal(move(s,id),true);
  s.inside=true;
  for(const key of cleaningKeys(id))assert.match(startWork(s,id,key),/complete/i);
  assert.equal(move(s,bank),true);
 }
 assert.ok(s.points>=100);
 assert.equal(recruit(s,'Frank',true),true);
 assert.equal(recruit(s,'Steve',true),true);
 assert.equal(move(s,'atrium'),true);
 clean(s,'atrium');
 assert.match(startWork(s,'atrium','electrical'),/complete/i);
});
