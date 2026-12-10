import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,serialize,newCampaign,discoverAtm,beginDay,move,advance} from '../state.mjs';
import {purchase,receive,starterFinds,scavengeStarterLoot} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {rules,phase,cleaned,communitySecurity,assessment,nextDay} from '../campaign.mjs';
import {opening} from '../data/mall.mjs';
import {advanceClock,timed,startWork,autoPlacePurchasedFurnishings} from '../work.mjs';

const storage=value=>({getItem:name=>name===key?value:null});
const reload=state=>load(storage(serialize(state)));

test('new campaigns start in a persistent paused setup; legacy campaigns stay in normal play',()=>{
 let state=load({getItem:()=>null});
 assert.equal(state.setupActive,true);
 assert.equal(phase(state).minute,rules.start);
 assert.equal(advanceClock(state,840),false);
 assert.equal(state.day,1);
 assert.equal(phase(state).minute,rules.start);
 assert.equal(phase(state).results,null);
 assert.match(startWork(state,'food','debris'),/Begin Day 1/);
 timed(state,rules.duration.travel,()=>move(state,'fountain'));
 assert.equal(state.location,'fountain');
 assert.equal(phase(state).minute,rules.start);
 state=reload(state);
 assert.equal(state.setupActive,true);
 assert.equal(beginDay(state),false,'the setup action cannot be triggered before the opening is complete');
 state.intro=opening.length;state.startingCashEligible=false;state.atmCashAwarded=true;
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

test('new campaigns reach the ATM only after the fire is lit and award exactly $1,000 once across reloads',()=>{
 let state=newCampaign();
 for(let i=0;i<6;i++)advance(state);
 assert.equal(state.intro,6);
 assert.equal(state.cash,0,'the mandatory ATM story beat has not been reached before the fire is lit');
 assert.equal(advance(state),undefined);
 assert.equal(state.openingBeat,1);
 assert.equal(state.cash,0);
 state=reload(state);
 assert.equal(state.openingBeat,1);
 const reward=advance(state);
 assert.match(reward,/take \$1,000/);
 assert.doesNotMatch(reward,/1986|portal/i);
 assert.equal(state.cash,100000);
 assert.equal(state.startingCashEligible,false);
 assert.equal(state.atmCashAwarded,true);
 state=reload(state);
 assert.equal(state.cash,100000);
 assert.equal(discoverAtm(state),false);
 state.intro=6;state.openingBeat=1;
 assert.equal(discoverAtm(state),false);
 assert.equal(state.cash,100000);
});

test('an in-progress older ATM beat migrates forward to the post-fire position',()=>{
 const oldSetup={...newCampaign(),intro:3,openingBeat:1};
 let state=reload(oldSetup);
 assert.equal(state.intro,3);
 assert.equal(state.openingBeat,1);
 for(let i=0;i<3;i++)advance(state);
 assert.equal(state.intro,6);
 assert.equal(state.cash,0);
 const notice=advance(state);
 assert.match(notice,/\$1,000/);
 assert.doesNotMatch(notice,/1986|portal/i);
 assert.equal(state.cash,100000);
});

test('legacy campaigns never become eligible for introductory cash',()=>{
 const legacy={...fresh(),setupActive:true,setupVersion:1,intro:3,cash:4321};
 delete legacy.startingCashEligible;
 let state=load(storage(JSON.stringify(legacy)));
 assert.equal(state.setupActive,true);
 assert.equal(state.startingCashEligible,false);
 advance(state);
 assert.equal(state.cash,4321);
});

test('the complete new campaign opening reaches 1986 with the ATM cash ready',()=>{
 const state=newCampaign();
 let steps=0;
 while(state.intro<opening.length&&steps++<opening.length+3)advance(state);
 assert.equal(state.intro,opening.length);
 assert.equal(state.location,'food');
 assert.equal(state.era,'past');
 assert.equal(state.setupActive,true);
 assert.equal(phase(state).minute,rules.start);
 assert.equal(state.cash,100000);
 assert.equal(state.atmCashAwarded,true);
 assert.match(beginDay(state),/^Day 1 begins/);
 assert.equal(phase(state).minute,rules.start);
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
 assert.equal(quantity(state,'baseball-bat'),2,'Purchased bats remain available for the approved security projects.');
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
 assert.equal(phase(state).dailyHappiness,1);
 assert.equal(startWork(state,'food','debris',{devtest:true}), 'Completed');
 assert.equal(phase(state).dailyHappiness,1);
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
 assert.deepEqual(autoPlacePurchasedFurnishings(state,'sleeping-bag',1),[]);
 assert.equal(quantity(state,'sleeping-bag'),0);
 assert.equal(phase(state).rooms.food.installed['sleeping-bag'],1);
 assert.equal(phase(state).rooms.food.placements.filter(item=>item.item==='sleeping-bag').length,1);
});


test('new campaigns earn fire warmth and each free starter resource once',()=>{
 let state=newCampaign();
 assert.deepEqual(Object.values(assessment(state).available),[0,0,0,0,0,0,0]);
 assert.equal(assessment(state).needed,0);
 for(let n=0;n<6;n++)advance(state);
 assert.equal(assessment(state).available.warmth,1);
 assert.equal(assessment(state).available.shelter,0);
 const initial=Object.entries(state.starterLoot);
 assert.equal(initial.length,6);
 assert.equal(state.starterLoot['sleeping-bag'],'205');
 state=reload(state);
 assert.deepEqual(Object.entries(state.starterLoot),initial);
 const time=phase(state).minute;
 for(const room of new Set(initial.map(([,room])=>room))){
  Object.assign(state,{location:room,inside:true,era:'past'});
  assert.equal(scavengeStarterLoot(state),false);
  state.era='future';
  assert.ok(starterFinds(state).length);
  assert.ok(scavengeStarterLoot(state));
  state=reload(state);
  assert.equal(scavengeStarterLoot(state),false);
 }
 assert.deepEqual(Object.values(assessment(state).available),[1,1,1,1,1,1,1]);
 assert.equal(phase(state).minute,time);
 assert.equal(state.cash,0);
});
