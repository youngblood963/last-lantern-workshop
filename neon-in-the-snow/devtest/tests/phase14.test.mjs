import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,serialize} from '../state.mjs';
import {items,restaurantMenus} from '../data/items.mjs';
import {dailySpecial,haggle,offer,purchase,purchasePrice,receive,scavenge,sell,stock} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {assessment,capacity,cleanKeys,nextDay,roomState,rules,scouted,waterRate} from '../campaign.mjs';
import {advanceClock,collectDockStorage,manageGenerator,minutesFor,startWork,task,useMerchandise} from '../work.mjs';
import {circuitFor,fountainActive,operatingGenerators,powered} from '../utilities.mjs';
import {validateCloudState} from '../cloud-state.mjs';
const clean=(s,id)=>Object.assign(roomState(s,id).done,Object.fromEntries(cleanKeys.map(k=>[k,true])));
const saved=s=>load({getItem:id=>id===key?validateCloudState(JSON.parse(serialize(s))):null});
const end=s=>advanceClock(s,rules.end-s.phase.minute);
const give=(s,items)=>{for(const [id,count] of Object.entries(items))receive(s,id,count);};

test('specialists pay an unhaggled premium on obtainable salvage and reject retail media',()=>{
 const s={...fresh(),location:'113',inside:true,cash:10000};
 assert.match(scavenge(s),/Collectible Record/);
 const record=s.inventory.find(e=>e.id==='record');
 s.era='past';s.location='107';
 assert.ok(haggle(s,record.uid,()=>.99));
 assert.equal(offer(record,s),650);
 s.location='113';
 assert.equal(offer(record,s),900);
 assert.equal(haggle(s,record.uid),false);
 assert.match(purchase(s,'vinyl-records',1),/Purchased/);
 assert.match(sell(s,record.uid),/9.00/);
 assert.equal(quantity(s,'vinyl-records'),1);
 assert.match(sell(s,954),/no longer available/);
 for(const [source,shop,item] of [['109','109','camera'],['111','111','diamond-ring'],['206','108','coins']]){
  s.era='future';s.location=source;scavenge(s);
  s.era='past';s.location=shop;
  const entry=s.inventory.find(e=>e.id===item);
  assert.match(sell(s,entry.uid),/Sold/);
 }
});

test('shared batteries and furniture maintain one stocked item and one price',()=>{
 const s={...fresh(),era:'past',inside:true,cash:50000};
 for(const shop of ['110','department','202','208','120']){
  s.location=shop;assert.ok(stock(s).some(item=>item.id===items['battery-pack'].id));
  assert.match(purchase(s,'battery-pack',2),/6.00/);
 }
 assert.equal(quantity(s,'battery-pack'),10);
 assert.equal(s.inventory.filter(i=>i.id==='battery-pack').length,1);
 for(const shop of ['department','119']){
  s.location=shop;assert.match(purchase(s,'sofa',1),/130.00/);
 }
 assert.equal(quantity(s,'sofa'),2);
 s.location='106';assert.match(purchase(s,'pipe',1),/\$5.00/);
});

test('regional generators remain available while Grand Fountain waterworks are a separate major project',()=>{
 let s={...fresh(),inventory:[{id:'work-gloves',quantity:1}],location:'docks'};
 assert.match(scavenge(s),/5 Fuel/);assert.match(scavenge(s),/nothing left/);
 assert.equal(quantity(s,'fuel'),5);
 assert.equal(circuitFor('109'),'west1');assert.equal(circuitFor('120'),'east1');
 assert.equal(circuitFor('restrooms1'),'food');assert.equal(circuitFor('storage'),'balcony');
 give(s,{generator:1,tools:1,wire:1,'electrical-kit':3,pipe:4,'plumbing-kit':3,'plumbing-tools':1});
 s.location='atrium';clean(s,'atrium');
 for(const name of ['Frank','Steve'])s.phase.workers[name]={name,profession:'General laborer',shortages:{}};
 assert.equal(startWork(s,'atrium','fountain'),'Unknown task.');
 assert.equal(fountainActive(s),false);
 assert.equal(waterRate(s),0);
 assert.match(startWork(s,'atrium','plumbing'),/complete/);
 assert.match(startWork(s,'atrium','electrical'),/complete/);
 assert.equal(collectDockStorage(s),false);
 scouted(s,()=>0);
 s.location='docks';
 assert.match(startWork(s,'docks','debris'),/complete/);
 assert.equal(nextDay(s),true);
 s.location='service';
 clean(s,'service');
 assert.equal(collectDockStorage(s),false);
 s.location='docks';
 assert.equal(collectDockStorage(s),true);
 s.location='west1';assert.match(manageGenerator(s,'west1'),/installed/);
 s=saved(s);assert.deepEqual(operatingGenerators(s),['west1']);
 assert.equal(powered(s,'109'),false);
 assert.equal(waterRate(s),0);
});

test('Hygiene uses available restroom capacity before supplies and shortages reduce Happiness',()=>{
 const s={...fresh(),location:'116',era:'past',inside:true,cash:9999,day:25};
 s.phase.workers.Frank={name:'Frank',profession:'Electrician',room:'food',shortages:{}};
 give(s,{food:3,water:6,'board-game':1,'playing-cards':1,'trading-cards':1});
 roomState(s,'101').done.lock=true;
 assert.match(purchase(s,'soap',2),/Purchased/);
 assert.equal(quantity(s,'hygiene'),2);
 {
  const state=s;
  state.era='future';
  Object.assign(roomState(state,'food').done,{paint:true});
  assert.equal(assessment(state).provided.happiness,1);
  end(state);assert.equal(quantity(state,'hygiene'),1);
  nextDay(state);end(state);nextDay(state);
  assert.equal(assessment(state).provided.happiness,0);
  clean(state,'service');Object.assign(roomState(state,'service').done,{plumbing:true,'drinking-fountains':true,sinks:true,toilets:true,electrical:true,bulb:true,walls:true});
  assert.equal(assessment(state).provided.hygiene,1);
  assert.equal(assessment(state).provided.happiness,1);
  end(state);assert.equal(state.phase.results.consumed['Hygiene supplies'],undefined);
 }
});

test('legacy study completes and preserves learned skills without changing work duration',()=>{
 let s={...fresh(),location:'food'};
 give(s,{'electrical-guide':1,food:6,water:6,hygiene:6});
 for(const [name,profession] of [['Steve','General laborer'],['Frank','Electrician'],['Nora','Farmer']]){
  s.phase.workers[name]={name,room:'food',profession,shortages:{}};
 }
 assert.match(startWork(s,'food','study:electrical-guide',{name:'Frank'}),/already has/);
 assert.match(startWork(s,'food','study:electrical-guide',{name:'Steve'}),/assigned/);
 assert.match(startWork(s,'food','study:electrical-guide',{name:'Nora'}),/available copy/);
 s=saved(s);advanceClock(s,90);
 assert.deepEqual(s.phase.workers.Steve.skills,['Electrician']);
 assert.equal(quantity(s,'electrical-guide'),1);
 assert.equal(minutesFor(s,'food',task(s,'food','electrical'),s.phase.workers.Steve),360);
 assert.equal(minutesFor(s,'food',task(s,'food','electrical'),s.phase.workers.Frank),360);
 assert.match(startWork(s,'food','scout-fuel',{name:'Nora'}),/assigned/);
 advanceClock(s,210);
 assert.equal(quantity(s,'fuel'),0);
 assert.equal(s.phase.dockStorage.fuel,2);
 assert.equal(s.phase.dayLog.produced.fuel,2);
});

test('restaurant purchases apply shared meals and temporary Happiness immediately; installed books move to inventory',()=>{
 let s={...fresh(),location:'pizza',era:'past',inside:true,cash:50000};
 let happiness=0;
 for(const shop of Object.keys(restaurantMenus)){
  s.location=shop;
  const id=dailySpecial(s),item=items[id];
  assert.equal(stock(s).length,6);
  assert.ok(purchasePrice(s,item)<item.price);
  assert.equal(purchasePrice(s,item)%50,0);
  assert.match(purchase(s,id,2),/Purchased/);
  happiness+=item.temporaryHappiness*2;
  const after=saved(s);
  assert.equal(dailySpecial(after),id);
  assert.equal(after.phase.dailyHappiness,happiness);
  assert.equal(quantity(after,id),0);
 }
 s={...fresh(),location:'pizza',era:'past',inside:true,cash:50000};
 const pizza=items['pizza-meal-5'];
 assert.match(purchase(s,'pizza-meal-5',1),/Purchased/);
 assert.equal(s.phase.dailyHappiness,pizza.temporaryHappiness);
 assert.equal(quantity(s,'food'),pizza.meal.food);
 assert.equal(quantity(s,'pizza-meal-5'),0);
 roomState(s,'food').recreation={'community-books':1,'playing-cards':1};
 s=saved(s);assert.equal(quantity(s,'community-books'),1);assert.equal(s.phase.rooms.food.recreation['playing-cards'],1);
 assert.match(useMerchandise(s,'community-books'),/1 Happiness/);assert.equal(s.phase.dailyHappiness,pizza.temporaryHappiness+1);
 const special=dailySpecial(s);end(s);nextDay(s);
 assert.equal(s.phase.dailyHappiness,0);assert.notEqual(dailySpecial(s),special);
});

test('repainting reuses brushes without repeating permanent gains; fitted lights require power',()=>{
 const s={...fresh(),location:'101',inside:true};
 s.phase.majorProjects={'repurpose:department':{completed:true}};
 s.phase.workers.Frank={name:'Frank',profession:'Painter',shortages:{}};
 clean(s,'101');give(s,{paint:4,brush:1,lamp:1,bulb:1,fuel:1});
 assert.match(startWork(s,'101','paint',{color:'paint-pink'}),/complete/);
 const rp=s.points;
 assert.match(startWork(s,'101','paint',{color:'paint-yellow'}),/complete/);
 assert.equal(quantity(s,'brush'),1);assert.equal(capacity(s,'101').happiness,1);assert.equal(s.points,rp);
 assert.match(startWork(s,'101','install:lamp'),/complete/);
 assert.match(startWork(s,'101','lamp:bulb'),/complete/);
 assert.equal(capacity(s,'101').security,0);
 roomState(s,'101').done.electrical=true;s.phase.generators={west1:{enabled:true}};
 assert.equal(capacity(s,'101').security,0);
 assert.equal(capacity(s,'101').happiness,2);
});
