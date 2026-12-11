import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,serialize} from '../state.mjs';
import {arrivals,assessment,bulkRecruitmentPlan,capacity,cleaningKeys,nextDay,population,recruit,resolveDay,roomState,rules,scoutExpedition} from '../campaign.mjs';
import {purchase,receive,stock} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {recreationCapacity} from '../recreation.mjs';
import {advanceClock,changeRecreation,processHourlyScavenging} from '../work.mjs';
import {operatingGenerators} from '../utilities.mjs';

const reload=s=>load({getItem:()=>serialize(s)});
const dayEnd=s=>{s.phase.minute=rules.end;return resolveDay(s);};
const residents=(s,n)=>{
 for(let i=0;i<n;i++)s.phase.workers['Resident '+i]={name:'Resident '+i,shortages:{}};
};

test('late-game Happiness per resident includes dependents and agrees with every shortage flag',()=>{
 const s={...fresh(),day:25};
 residents(s,4);
 s.phase.workers.Margaret={name:'Margaret',child:'Lucy',shortages:{}};
 receive(s,'hygiene',5);
 s.phase.dailyHappiness=16;
 const result=assessment(s);
 assert.equal(result.required.happiness,30);
 assert.equal(result.happiness.available,15);
 assert.equal(result.balance.happiness,-15);
 assert.equal(result.provided.happiness,3);
 assert.equal(result.people.filter(person=>person.reasons.happiness).length,3);
});

test('personal Hygiene charges only additional Water demand for consumable points actually used',()=>{
 let s=fresh();
 residents(s,3);receive(s,'broom-dustpan');receive(s,'hygiene',10);
 receive(s,'water',4);
 const forecast=assessment(s);
 assert.equal(forecast.personalHygiene,2);
 assert.equal(forecast.required.water,5);
 assert.equal(forecast.balance.water,-1);
 assert.equal(forecast.provided.water,2);
 assert.equal(quantity(s,'water'),4);
 assert.equal(dayEnd(s),true);
 assert.equal(s.phase.results.consumed.Water,4);
 assert.equal(s.phase.results.consumed['Hygiene supplies'],2);
 s=reload(s);
 assert.equal(dayEnd(s),false);
 assert.equal(quantity(s,'hygiene'),8);
 nextDay(s);
 assert.equal(assessment(s).balance.water,-5);
 assert.equal(quantity(s,'water'),0);
});

test('bulk recruitment skips groups that cannot fit without splitting them or changing previews',()=>{
 const s={...fresh(),day:25};
 residents(s,49);s.points=150;arrivals(s);
 const plan=bulkRecruitmentPlan(s);
 assert.deepEqual(plan.accepted.map(offer=>offer.name),['Frank']);
 assert.deepEqual(plan.blocked.map(offer=>offer.name),['Steve','Margaret']);
 assert.equal(assessment(s,plan.accepted).required.happiness,250);
 assert.equal(population(s),49);
 assert.equal(recruit(s,'Margaret',true),false);
 assert.equal(recruit(s,plan.accepted[0].name,true),true);
 assert.equal(population(s),50);
 assert.equal(bulkRecruitmentPlan(s).accepted.length,0);
});

test('temporary survival supplies and lighting follow their approved power and expiration rules',()=>{
 const s={...fresh(),cash:10000,era:'past',inside:true,location:'205'};
 assert.equal(stock(s).some(item=>item.id==='insulated-bag'),false);
 assert.match(purchase(s,'thermal-blanket',2),/\+2 Warmth today/);
 s.location='106';assert.match(purchase(s,'barricade-supplies',2),/\+2 Security today/);
 const room=roomState(s,'101');
 room.installed={heater:1,lamp:2,blanket:1,'insulated-bag':1};
 room.lampBulbs={bulb:1,'colored-bulb':1};
 Object.assign(room.done,{electrical:true,bulb:true,lock:true,paint:true,ceiling:true,flooring:'tile'});
 assert.deepEqual(capacity(s,'101'),{shelter:1,warmth:0,security:1,happiness:3});
 s.phase.generators={west1:{enabled:true}};receive(s,'fuel',2);
 assert.deepEqual(capacity(s,'101'),{shelter:1,warmth:5,security:1,happiness:6});
 assert.equal(assessment(s).stock.warmth,12);
 assert.equal(assessment(s).stock.security,3);
 dayEnd(s);nextDay(s);
 assert.equal(assessment(s).stock.warmth,10);
 assert.equal(assessment(s).stock.security,1);
});

test('electronic and non-electronic duplicates remain owned but score once and remove safely',()=>{
 let s={...fresh(),cash:5000,era:'past',inside:true,location:'208'};
 receive(s,'playing-cards',2);
 assert.match(purchase(s,'playing-cards',1),/already own/i);
 assert.equal(recreationCapacity(s),1);
 s.era='future';s.location='101';
 const room=roomState(s,'101');
 for(const key of cleaningKeys('101'))room.done[key]=true;
 room.recreation={'playing-cards':3};
 const before=quantity(s,'playing-cards')+room.recreation['playing-cards'];
 assert.match(changeRecreation(s,'101','playing-cards',false),/Removed/);
 s=reload(s);
 assert.equal(quantity(s,'playing-cards')+s.phase.rooms['101'].recreation['playing-cards'],before);
 assert.equal(recreationCapacity(s),1);
});

test('expedition quantity boundaries and independent rarity rolls preserve one hourly Center draw',()=>{
 for(const [roll,count] of [[0,1],[.25,2],[.5,3],[.75,4]]){
  const s=fresh();
  const draws=[roll,0,.55,.85,.97];
  scoutExpedition(s,()=>draws.shift());
  assert.equal(Object.values(s.phase.dockStorage).reduce((a,b)=>a+b,0),count);
  assert.equal(Object.keys(s.phase.dockStorage).length,count);
 }
 const s=fresh();
 s.phase.majorProjects={'repurpose:arcade':{completed:true,startedDay:1,startedMinute:480}};
 assert.equal(processHourlyScavenging(s,480,1320,()=>.99),14);
 assert.equal(s.phase.dockStorage.fuel,14);
 assert.equal(Object.entries(s.phase.dockStorage).find(([id])=>id!=='fuel')[1],14);
});

test('a resolved midday shortage breaks the departure streak and a persistent family shortage ends the game',()=>{
 let s=fresh();
 s.points=150;arrivals(s);recruit(s,'Margaret',true);
 roomState(s,'food').installed={'double-bag':1};
 roomState(s,'101').done.lock=true;roomState(s,'102').done.lock=true;
 receive(s,'food',12);receive(s,'water',30);receive(s,'hygiene',12);
 dayEnd(s);nextDay(s);
 s.phase.dailyHappiness=10;
 dayEnd(s);
 assert.deepEqual(s.phase.results.departures,[]);
 nextDay(s);dayEnd(s);nextDay(s);
 s=reload(s);dayEnd(s);
 assert.deepEqual(s.phase.results.departures,[]);
 assert.ok(s.phase.notices.some(notice=>notice.message.startsWith('URGENT')));
 nextDay(s);dayEnd(s);
 assert.deepEqual(s.phase.results.departures,['Margaret','Lucy']);
 assert.equal(s.phase.results.abandonment.causes.includes('happiness'),true);
 assert.equal(nextDay(s),false);
});

test('seven regional generators are mutually exclusive with operating central supply',()=>{
 const s=fresh();
 s.phase.generators={};
 for(const id of ['atrium','west1','east1','food','west2','east2','balcony'])s.phase.generators[id]={enabled:true};
 receive(s,'fuel',8);
 assert.equal(operatingGenerators(s).length,7);
 s.phase.majorProjects={'central-generator':{completed:true}};
 s.phase.generators.loadingDocks={enabled:true};
 assert.deepEqual(operatingGenerators(s),['central']);
 advanceClock(s,840);
 assert.equal(quantity(s,'fuel'),7);
});

test('a 50-resident powered mall has sufficient renewable coverage and exposes an outage immediately',async()=>{
 const {mall}=await import('../data/mall.mjs');
 const {cosmeticKeys}=await import('../cosmetic-labor.mjs');
 const {repairKeys,bulbTarget,restorable}=await import('../infrastructure.mjs');
 const {circuitFor}=await import('../utilities.mjs');
 const s={...fresh(),day:25};
 residents(s,50);
 for(const id of Object.keys(mall)){
  if(!restorable(id))continue;
  const room=roomState(s,id);
  for(const key of [...cleaningKeys(id),...repairKeys(id),...cosmeticKeys(id)])room.done[key]=true;
  if(!bulbTarget(id)||!circuitFor(id))delete room.done.bulb;
 }
 s.phase.majorProjects=Object.fromEntries(['central-generator','central-hvac','grand-fountain','repurpose:food','repurpose:cinema','repurpose:supermarket','repurpose:restrooms1','repurpose:restrooms2','repurpose:rink','repurpose:entrance'].map(id=>[id,{completed:true}]));
 s.phase.generators={loadingDocks:{enabled:true}};
 roomState(s,'food').installed={'dining-set':5};
 roomState(s,'rink').installed['family-tent']=7;
 roomState(s,'202').recreation={'color-tv':1,vcr:1,'vhs-movies':1,'game-console':1,'game-cartridge':1,'electronic-keyboard':1,'home-computer':1,'computer-software':1};
 for(const id of ['playing-cards','board-game','tabletop-games','acoustic-guitar','broom-dustpan','mop-bucket','scrub-brush'])receive(s,id);
 receive(s,'fuel',2);
 const normal=assessment(s);
 assert.equal(normal.renewableHygiene,53);
 assert.equal(normal.required.happiness,250);
 assert.equal(normal.provided.happiness,50);
 assert.ok(Object.values(normal.provided).every(count=>count===50));
 s.phase.generators.loadingDocks.enabled=false;
 const outage=assessment(s);
 assert.ok(outage.balance.happiness<0);
 assert.ok(outage.provided.warmth<50);
 assert.equal(outage.renewableHygiene,13);
});
