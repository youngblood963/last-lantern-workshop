import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,serialize,newCampaign,discoverAtm,beginDay,move} from '../state.mjs';
import {purchase,receive} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {rules,phase,cleaned,communitySecurity,assessment,nextDay} from '../campaign.mjs';
import {advanceClock,timed,startWork,autoPlacePurchasedFurnishings} from '../work.mjs';

const storage=value=>({getItem:name=>name===key?value:null});
const reload=state=>load(storage(serialize(state)));

test('new campaigns start in a persistent paused setup; legacy campaigns stay in normal play',()=>{
 let state=load({getItem:()=>null});
 assert.equal(state.setupActive,true);
 assert.equal(phase(state).minute,rules.start);
 advanceClock(state,840);
 assert.equal(state.day,1);
 assert.equal(phase(state).minute,rules.start);
 assert.equal(phase(state).results,null);
 assert.match(startWork(state,'food','debris'),/Begin Day 1/);
 timed(state,rules.duration.travel,()=>move(state,'atrium'));
 assert.equal(state.location,'atrium');
 assert.equal(phase(state).minute,rules.start);
 state=reload(state);
 assert.equal(state.setupActive,true);
 assert.equal(beginDay(state).startsWith('Day 1 begins'),true);
 assert.equal(beginDay(state),false);
 assert.equal(reload(state).setupActive,false);
 const afterStart=phase(state).minute;
 timed(state,5,()=>true);
 assert.equal(phase(state).minute,afterStart+5);

 const legacy={...fresh(),cash:4321};
 delete legacy.setupVersion;delete legacy.setupActive;delete legacy.atmCashAwarded;
 const loaded=load(storage(JSON.stringify(legacy)));
 assert.equal(loaded.setupActive,false);
 assert.equal(loaded.cash,4321);
 assert.equal(discoverAtm(loaded),false);

 const cleanedLegacy={...legacy,phase:{...legacy.phase,rooms:{food:{done:{debris:true,garbage:true,graffiti:true,sanitize:true},installed:{}}}}};
 delete cleanedLegacy.setupVersion;delete cleanedLegacy.setupActive;delete cleanedLegacy.atmCashAwarded;
 const migrated=load(storage(JSON.stringify(cleanedLegacy)));
 assert.equal(migrated.phase.accomplished['food:cleaned-happiness'],true);
 assert.equal(migrated.phase.dailyHappiness,0);
});

test('abandoned ATM awards exactly $1,000 once and saves the claim',()=>{
 let state=newCampaign();
 assert.match(discoverAtm(state),/usable physical currency/);
 assert.equal(state.cash,100000);
 assert.equal(discoverAtm(state),false);
 state=reload(state);
 assert.equal(state.cash,100000);
 assert.equal(discoverAtm(state),false);
});

test('bulk food, water, hygiene, recreation and bats apply shared benefits directly',()=>{
 const state={...fresh(),era:'past',location:'supermarket',inside:true,cash:100000};
 assert.equal(rules.duration.trade,0);
 assert.match(purchase(state,'food-bundle',2),/\+20 Food/);
 assert.match(purchase(state,'water-bundle',3),/\+30 Water/);
 assert.equal(quantity(state,'food'),20);
 assert.equal(quantity(state,'water'),30);
 assert.equal(quantity(state,'food-bundle'),0);

 state.location='116';
 assert.match(purchase(state,'hygiene-kit',2),/\+10 Hygiene/);
 assert.equal(quantity(state,'hygiene'),10);
 state.location='208';
 assert.match(purchase(state,'jigsaw-puzzle',3),/\+6 Happiness today/);
 assert.equal(phase(state).dailyHappiness,6);
 assert.equal(quantity(state,'jigsaw-puzzle'),0);
 state.location='212';
 assert.match(purchase(state,'baseball-bat',2),/\+2 Security/);
 assert.equal(communitySecurity(state),2);
 assert.equal(assessment(state).stock.security,2);
 assert.equal(quantity(state,'baseball-bat'),0);
 phase(state).results={final:false,people:[]};
 nextDay(state);
 assert.equal(phase(state).dailyHappiness,0);
 assert.equal(communitySecurity(state),2);
});

test('first room cleaning grants one current-day Happiness per existing survivor',()=>{
 const state={...fresh(),location:'food'};
 phase(state).workers.Frank={name:'Frank',room:null};
 for(const task of ['debris','garbage','graffiti','sanitize'])startWork(state,'food',task,{devtest:true});
 assert.equal(cleaned(state,'food'),true);
 assert.equal(phase(state).dailyHappiness,2);
 assert.equal(startWork(state,'food','debris',{devtest:true}), 'Completed');
 assert.equal(phase(state).dailyHappiness,2);
 phase(state).results={final:false,people:[]};
 nextDay(state);
 assert.equal(phase(state).dailyHappiness,0);
});

test('automatic furnishing uses only a cleaned designated room and retains the item otherwise',()=>{
 const state={...fresh(),location:'food'};
 receive(state,'sleeping-bag',1);
 assert.deepEqual(autoPlacePurchasedFurnishings(state,'sleeping-bag',1),[]);
 assert.equal(quantity(state,'sleeping-bag'),1);
 for(const task of ['debris','garbage','graffiti','sanitize'])startWork(state,'food',task,{devtest:true});
 assert.deepEqual(autoPlacePurchasedFurnishings(state,'sleeping-bag',1),['Food Court']);
 assert.equal(quantity(state,'sleeping-bag'),0);
 assert.equal(phase(state).rooms.food.installed['sleeping-bag'],1);
 assert.equal(phase(state).rooms.food.placements.filter(item=>item.item==='sleeping-bag').length,1);
});
