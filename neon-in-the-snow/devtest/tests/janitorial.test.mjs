import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,serialize} from '../state.mjs';
import {mall} from '../data/mall.mjs';
import {locationScale} from '../data/location-scale.mjs';
import {restorable} from '../infrastructure.mjs';
import {assistWork,advanceClock,minutesFor,workCrewPlan,startWork,task} from '../work.mjs';
import {nextDay,rules} from '../campaign.mjs';
import {requiresOvernightRest} from '../labor.mjs';
import {receive} from '../economy.mjs';
import {quantity} from '../restoration.mjs';

const room=location=>({...fresh(),inventory:[{id:'work-gloves',quantity:1}],location,inside:true});
const worker=(name,fields={})=>({name,profession:'General laborer',shortages:{},...fields});
const add=(state,...crew)=>crew.forEach(w=>state.phase.workers[w.name]=w);
const preview=(state,id,key)=>workCrewPlan(state,id,task(state,id,key));

test('each restorable record has a size and shared views do not add cleaning records',()=>{
 for(const id of Object.keys(mall).filter(restorable))assert.ok(locationScale[id],id);
 for(const [id,size] of [['pizza','small'],['restrooms2','medium'],['east1-0','medium'],['east1','large'],['balcony','large']])
  assert.equal(locationScale[id],size);
 assert.equal(restorable('east2-0'),false);
 const s=room('east1-0');
 assert.match(startWork(s,'east1','debris'),/complete/i);
 assert.equal(s.phase.minute-rules.start,360);
 assert.match(startWork(s,'east1','debris'),/completed/i);
 assert.equal(s.phase.rooms['east1-0'],undefined);
 const docks=room('docks');
 assert.match(startWork(docks,'docks','garbage'),/Clear debris/i);
 assert.match(startWork(docks,'docks','debris'),/complete/i);
 assert.equal(docks.phase.minute-rules.start,360);
});

test('cleaning uses approved full, partial and solo values, including scripted variants',()=>{
 const s=room('food');
 assert.equal(preview(s,'pizza','pizza-graffiti').minutes,30);
 assert.equal(preview(s,'restrooms1','sanitize').minutes,120);
 assert.equal(preview(s,'food','food-debris').minutes,360);
 add(s,worker('Frank'));
 assert.equal(preview(s,'restrooms1','sanitize').minutes,60);
 assert.equal(preview(s,'food','food-debris').minutes,180);
 add(s,worker('Rosa'),worker('Nora'));
 assert.deepEqual(['food-debris','garbage','food-graffiti','food-tables'].map(key=>preview(s,'food',key).minutes),[120,120,60,120]);
 assert.deepEqual(['debris','garbage','graffiti','sanitize'].map(key=>preview(s,'restrooms1',key).minutes),[60,60,45,60]);
 assert.equal(preview(s,'food','food-debris').helpers.length,2);
 s.phase.majorProjects={'repurpose:department':{completed:true}};
 assert.equal(minutesFor(s,'food',task(s,'food','food-debris')),120);
 assert.equal(minutesFor(s,'food',task(s,'food','electrical')),180);
});

test('helpers exclude dependents, active missions and guard duty and remain reserved during the action',()=>{
 const s=room('food');
 const active=worker('Steve',{job:{room:'food',key:'scout-fuel',spec:task(s,'food','scout-fuel'),left:27,materials:[]}});
 add(s,active,worker('Lucy'),worker('June',{guard:'101'}),worker('Margaret',{child:'Lucy'}),worker('Rosa'),worker('Nora'));
 s.phase.workforce={scout:0,'scout-fuel':2};
 assert.deepEqual(preview(s,'food','food-debris').helpers.map(w=>w.name),['Margaret','Rosa']);
 assert.match(startWork(s,'food','food-debris'),/complete/i);
 assert.equal(s.phase.workers.Margaret.laborMinutes,120);
 assert.equal(s.phase.workers.Rosa.laborMinutes,120);
 assert.equal(s.phase.workers.Margaret.job,undefined);
 assert.equal(s.phase.workers.Rosa.job,undefined);
 assert.equal(active.laborMinutes,27);
 assert.equal(s.phase.dockStorage.fuel,2);
});

test('daily labor restores from saves, reaches the threshold at 240, and resets on next day',()=>{
 const s=room('food');
 add(s,worker('Frank',{laborMinutes:119}),worker('Rosa',{laborMinutes:120}));
 receive(s,'garbage-bag',4);
 assert.match(startWork(s,'food','food-debris'),/complete/i);
 let saved=load({getItem:()=>serialize(s)});
 assert.equal(saved.phase.workers.Frank.laborMinutes,239);
 assert.equal(saved.phase.workers.Rosa.laborMinutes,240);
 assert.equal(requiresOvernightRest(saved.phase.workers.Frank),false);
 assert.equal(requiresOvernightRest(saved.phase.workers.Rosa),true);
 assert.match(startWork(saved,'food','garbage'),/complete/i);
 assert.equal(saved.phase.workers.Rosa.laborMinutes,360);
 // The remaining clock still runs and resolves normally, including new daytime missions.
 saved.phase.workforce={scout:0,'scout-fuel':1};
 advanceClock(saved,rules.end-saved.phase.minute);
 assert.equal(saved.phase.dockStorage.fuel,2);
 assert.equal(nextDay(saved),true);
 assert.equal(saved.phase.workers.Rosa.laborMinutes,undefined);
 assert.equal(requiresOvernightRest(saved.phase.workers.Rosa),false);
});

test('solo cleaning can reserve materials once and resume after closing and reload',()=>{
 let s=room('food');
 receive(s,'garbage-bag',4);
 s.phase.minute=rules.end-359;
 assert.match(startWork(s,'food','garbage'),/1 person-min remaining/i);
 assert.equal(quantity(s,'garbage-bag'),0);
 assert.equal(s.phase.rooms.food?.done.garbage,undefined);
 s=load({getItem:()=>serialize(s)});
 assert.equal(nextDay(s),true);
 assert.match(assistWork(s,'food:garbage',Infinity,{personally:true}),/complete/i);
 assert.equal(s.phase.rooms.food.done.garbage,true);
 assert.equal(s.phase.minute-rules.start,1);
 assert.match(startWork(s,'food','food-debris'),/complete/i);
 assert.equal(s.phase.minute-rules.start,361);
});

test('legacy queued janitorial work resumes unchanged and blocks an equivalent scripted task',()=>{
 const s=room('food');
 add(s,worker('Frank',{job:{room:'food',key:'debris',spec:task(s,'food','debris'),left:30,materials:[]}}));
 const saved=load({getItem:()=>serialize(s)});
 assert.match(startWork(saved,'food','food-debris'),/already assigned/i);
 advanceClock(saved,30);
 assert.equal(saved.phase.workers.Frank.laborMinutes,30);
 assert.equal(saved.phase.rooms.food.done.debris,true);
});
