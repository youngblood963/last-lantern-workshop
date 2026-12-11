import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,serialize} from '../state.mjs';
import {assessment,needs,nextDay,resolveDay,rules,phase,roomState,restroomHygiene,waterRate} from '../campaign.mjs';
import {advanceClock,restorationAvailable,autoPlacePurchasedFurnishings} from '../work.mjs';
import {purchase,receive} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {recreationCapacity} from '../recreation.mjs';
import {validateCloudState} from '../cloud-state.mjs';
import {items} from '../data/items.mjs';

const sixSurvivors=()=>{
 const state={...fresh(),day:25};
 for(let n=1;n<=6;n++)phase(state).workers['Survivor '+n]={name:'Survivor '+n,room:'101',shortages:{}};
 roomState(state,'101').installed={bed:6};
 phase(state).dailySecurity=6;
 phase(state).dailyWarmth=6;
 phase(state).dailyHappiness=31;
 receive(state,'food',6);receive(state,'water',12);receive(state,'hygiene',6);
 return state;
};
const setAvailable=(state,need,count)=>{
 if(need==='food'||need==='water'||need==='hygiene'){
  state.inventory=state.inventory.filter(entry=>entry.id!==need);
  if(count)receive(state,need,count);
 }else if(need==='shelter')roomState(state,'101').installed.bed=count;
 else if(need==='warmth')phase(state).dailyWarmth=count;
 else if(need==='security')phase(state).dailySecurity=count;
 else if(need==='happiness')phase(state).dailyHappiness=count*5;
};

test('all seven resources report 0, 3, 6 and 7 against six survivor requirements',()=>{
 for(const need of needs)for(const target of [0,3,6,7]){
  const state=sixSurvivors();setAvailable(state,need,target);
  const summary=assessment(state);
  assert.equal(summary.needed,6,need+' population');
  const baseline=need==='shelter'?1:need==='warmth'?5:0;
  const points=need==='happiness'?target*5:target+baseline;
  assert.equal(summary.available[need],points,need+' available');
  const covered=need==='water'?Math.max(0,target-6):Math.min(6,target+baseline);
  assert.equal(summary.provided[need],covered,need+' assigned');
  assert.equal(summary.people.filter(person=>person.reasons[need]).length,6-covered);
 }
});

test('31 available Happiness points meet six residents with one point spare, and the net Happiness calculation matches daily review',()=>{
 const state=sixSurvivors();
 receive(state,'hygiene',1);
 const projected=assessment(state);
 assert.equal(projected.available.happiness,31);
 assert.equal(projected.provided.happiness,6);
 assert.equal(projected.available.hygiene,7);
 assert.equal(projected.provided.hygiene,6);
 phase(state).minute=rules.end;
 assert.equal(resolveDay(state),true);
 assert.deepEqual(phase(state).results.provided,projected.provided);
 assert.equal(phase(state).results.stock.hygiene,7);
 assert.equal(phase(state).results.consumed['Hygiene supplies'],6);
 assert.equal(quantity(state,'hygiene'),1);
});

test('insulated bedding and powered lighting contribute globally once and match daily review',()=>{
 const state=fresh();
 roomState(state,'pizza').installed={'sleeping-bag':1,'insulated-bag':1};
 roomState(state,'102').installed.heater=1;
 roomState(state,'102').done.electrical=true;
 roomState(state,'101').done={electrical:true,bulb:true};
 phase(state).generators={west1:{enabled:true}};
 receive(state,'fuel',2);
 phase(state).workers.Frank={name:'Frank',profession:'Electrician',shortages:{}};
 assert.match(items['sleeping-bag'].description,/\+1 community Bedding/);
 assert.match(items['insulated-bag'].description,/\+1 community Bedding/);
 const before=assessment(state);
 assert.equal(before.available.shelter,3);
 assert.equal(before.available.warmth,10);
 assert.equal(before.available.security,0);
 phase(state).minute=rules.end;
 assert.equal(resolveDay(state),true);
 assert.deepEqual(phase(state).results.provided,before.provided);
 const restored=load({getItem:id=>id===key?validateCloudState(JSON.parse(serialize(state))):null});
 assert.deepEqual(assessment(restored).available,before.available);
 assert.equal(assessment(restored).available.shelter,3,'installed bedding is not credited twice after save migration');
});

test('restroom Hygiene capacity combines with purchased supplies and is not consumed as stock',()=>{
 const state=sixSurvivors();
 state.inventory=state.inventory.filter(entry=>entry.id!=='hygiene');
 receive(state,'hygiene',2);
 roomState(state,'restrooms1').done={debris:true,garbage:true,graffiti:true,sanitize:true,plumbing:true,'drinking-fountains':true,sinks:true,toilets:true,electrical:true,bulb:true,walls:true};
 assert.equal(restroomHygiene(state),5);
 assert.equal(assessment(state).available.hygiene,7);
 assert.equal(assessment(state).provided.hygiene,6);
 phase(state).minute=rules.end;resolveDay(state);
 assert.equal(phase(state).results.consumed['Hygiene supplies'],1);
 assert.equal(quantity(state,'hygiene'),1);
});

test('baseball bats grant no Security and remain saved for projects',()=>{
 const state={...fresh(),era:'past',location:'212',inside:true,cash:10000};
 assert.match(purchase(state,'baseball-bat',7),/Purchased/);
 assert.equal(quantity(state,'baseball-bat'),7);
 assert.equal(assessment(state).available.security,0);
 assert.equal(assessment(state).provided.security,0,'zero survivors means zero required');
 phase(state).workers.Frank={name:'Frank',room:'101',shortages:{}};
 assert.equal(assessment(state).needed,1);
 assert.equal(assessment(state).provided.security,0);
 const restored=load({getItem:id=>id===key?validateCloudState(JSON.parse(serialize(state))):null});
 assert.equal(assessment(restored).available.security,0);
 assert.equal(phase(restored).rooms['101']?.recreation?.['baseball-bat'],undefined);
});

test('no survivors means no requirements, penalties, or daily consumption; later recruitment activates needs',()=>{
 const state=fresh();
 receive(state,'food',5);receive(state,'water',5);receive(state,'hygiene',5);
 assert.equal(assessment(state).needed,0);
 assert.deepEqual(assessment(state).people,[]);
 assert.deepEqual(assessment(state).provided,Object.fromEntries(needs.map(need=>[need,0])));
 phase(state).minute=rules.end;assert.equal(resolveDay(state),true);
 assert.deepEqual(phase(state).results.consumed,{});
 assert.equal(quantity(state,'food'),5);assert.equal(quantity(state,'water'),5);assert.equal(quantity(state,'hygiene'),5);
 nextDay(state);
 phase(state).workers.Margaret={name:'Margaret',child:'Lucy',room:'101',shortages:{}};
 assert.equal(assessment(state).needed,2);
 assert.equal(assessment(state).provided.food,2);
 assert.equal(assessment(state).provided.water,2);
});

test('persistent and temporary recreational happiness survive saves and expire on their proper schedule',()=>{
 const state={...fresh(),era:'past',location:'208',inside:true,cash:10000};
 assert.match(purchase(state,'board-game',2),/valid/);
 purchase(state,'board-game',1);
 assert.equal(recreationCapacity(state),3);
 const saved=load({getItem:id=>id===key?validateCloudState(JSON.parse(serialize(state))):null});
 assert.equal(recreationCapacity(saved),3);
 assert.equal(phase(saved).dailyHappiness,0);
 phase(saved).results={final:false,people:[]};nextDay(saved);
 assert.equal(recreationCapacity(saved),3);
 state.location='208';purchase(state,'jigsaw-puzzle',2);
 assert.equal(phase(state).dailyHappiness,4);
 phase(state).results={final:false,people:[]};nextDay(state);
 assert.equal(phase(state).dailyHappiness,0);
 assert.equal(recreationCapacity(state),3);
});

test('available Water includes repaired production in the forecast without charging the player',()=>{
 const state=fresh();
 roomState(state,'restrooms1').done={debris:true,garbage:true,graffiti:true,sanitize:true,plumbing:true,'drinking-fountains':true,sinks:true,toilets:true,electrical:true,bulb:true,walls:true};
 assert.equal(waterRate(state),5);
 assert.equal(assessment(state).needed,0);
 assert.equal(assessment(state).provided.water,0);
 advanceClock(state,rules.end-phase(state).minute);
 assert.equal(quantity(state,'water'),5);
});

test('restoration access retires by location, while unfinished repairs remain despite missing materials',()=>{
 const state=fresh();
 roomState(state,'service').done={debris:true,garbage:true,graffiti:true,sanitize:true,walls:true};
 assert.equal(restorationAvailable(state,'service'),true);
 roomState(state,'101').done={debris:true,garbage:true,graffiti:true,sanitize:true};
 assert.equal(restorationAvailable(state,'101'),true,'unfinished repairs remain even when materials and tools are absent');
 const rooms=phase(state).rooms;
 rooms['101'].done={...rooms['101'].done,bulb:true,electrical:true,lock:true,paint:true};
 assert.equal(restorationAvailable(state,'101'),true,'repeatable repainting remains available');
 assert.equal(restorationAvailable(state,'service'),true,'the corridor still has Laundry site repairs');
});

test('purchased furnishings auto-place in any cleaned compatible room without moving the clock',()=>{
 const state={...fresh(),era:'past',location:'department',inside:true,cash:100000};
 roomState(state,'102').done={debris:true,garbage:true,graffiti:true,sanitize:true};
 receive(state,'heater',1);
 const before=phase(state).minute;
 const rooms=autoPlacePurchasedFurnishings(state,'heater',1);
 assert.deepEqual(rooms,['Walkaway Shoes']);
 assert.equal(quantity(state,'heater'),0);
 assert.equal(roomState(state,'102').installed.heater,1);
 assert.equal(phase(state).minute,before);
});

test('automatic bedding skips the Loading Docks without losing inventory or capacity',()=>{
 const state={...fresh(),intro:6};
 roomState(state,'docks').done.debris=true;
 receive(state,'sleeping-bag',1);
 assert.deepEqual(autoPlacePurchasedFurnishings(state,'sleeping-bag',1),[]);
 assert.equal(roomState(state,'docks').installed['sleeping-bag'],undefined);
 assert.equal(assessment(state).available.shelter,2);
});
