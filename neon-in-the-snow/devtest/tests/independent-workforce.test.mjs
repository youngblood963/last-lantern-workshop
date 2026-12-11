import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,serialize} from '../state.mjs';
import {laborSummary,setAllocation} from '../labor-allocation.mjs';
import {advanceClock,assistWork,autoPlaceCommunityGoods,startWork,workforceOverview,chooseFinish} from '../work.mjs';
import {cleaningKeys,communityCapacity,nextDay,rules,recruit,waterRate,restroomHygiene} from '../campaign.mjs';
import {repairKeys} from '../infrastructure.mjs';
import {projectById,projectMaterialProgress} from '../major-projects.mjs';
import {receive} from '../economy.mjs';
import {quantity} from '../restoration.mjs';

function setup(n,allocation){
 const s={...fresh(),inventory:[{id:'work-gloves',quantity:1}],location:'101',inside:true,starterLoot:{}};
 for(let i=0;i<n;i++)s.phase.workers['Crew '+i]={name:'Crew '+i,profession:'Laborer',shortages:{}};
 assert.equal(setAllocation(s,allocation),true);
 return s;
}
function restore(s,id){
 s.phase.rooms[id]={done:Object.fromEntries([...cleaningKeys(id),...repairKeys(id)].map(key=>[key,true])),installed:{}};
}
const stored=s=>load({getItem:()=>serialize(s)});

test('5, 10, 25 and 50 available workers scale labor without changing campaign time',()=>{
 for(const workers of [5,10,25,50]){
  const s=setup(workers,{clean:50,scout:25});
  assert.deepEqual(laborSummary(s),{workers,total:840*workers,remaining:840*workers,allocated:630*workers,projected:25200*workers});
  assert.equal(setAllocation(s,{clean:51,scout:50}),false);
  const dependent={name:'Child',age:15};s.phase.workers.Child=dependent;
  assert.equal(laborSummary(s).workers,workers);
  advanceClock(s,30);
  const assigned=Object.values(s.phase.labor.jobs).flatMap(job=>job.workers);
  const scavengers=Object.values(s.phase.workers).filter(w=>w.job).map(w=>w.name);
  assert.equal(new Set([...assigned,...scavengers]).size,assigned.length+scavengers.length);
  assert.ok(scavengers.length>0);
  assert.ok(Object.values(s.phase.dayLog.assignments).some(message=>message.includes('complete'))||assigned.length>0);
  if(workers===50){
   s.phase.offers.push({name:'Next',expires:4});
   assert.equal(recruit(s,'Next',true),false);
   assert.ok(s.phase.offers.some(offer=>offer.name==='Next'));
  }
 }
});

test('independent crews work concurrently with a personal action, honor priorities and charge once',()=>{
 const s=setup(5,{clean:40,electric:30,maintenance:20});
 s.phase.labor.priority='supermarket';
 restore(s,'101'); restore(s,'102');
 delete s.phase.rooms['101'].done.lock;
 delete s.phase.rooms['102'].done.electrical;
 receive(s,'electrical-kit');receive(s,'wire');receive(s,'lockset');
 assert.match(startWork(s,'101','lock'),/complete/i);
 assert.equal(s.phase.minute,510);
 assert.equal(s.phase.rooms['101'].done.lock,true);
 assert.equal(s.phase.labor.jobs['102:electrical'].remaining,90);
 assert.equal(s.phase.labor.jobs['supermarket:debris'].remaining,270);
 assert.equal(quantity(s,'electrical-kit'),0);
 assert.equal(s.phase.labor.spent.electric,30);
 assert.equal(Object.values(s.phase.workers).reduce((sum,w)=>sum+(w.laborMinutes||0),0),150);
 advanceClock(s,90);
 assert.equal(s.phase.rooms['102'].done.electrical,true);
 assert.equal(s.phase.labor.jobs['supermarket:debris'],undefined);
 assert.equal(quantity(s,'electrical-kit'),0);
});

test('four HVAC survivors plus the player deliver 20 person-hours in a four-hour shift across reload',()=>{
 let s=setup(5,{major:80,clean:20});
 restore(s,'service');restore(s,'maintenance');
 s.phase.majorProjects={'central-generator':{completed:true}};
 s.phase.generators={loadingDocks:{enabled:true}};
 receive(s,'fuel',8);receive(s,'tools');
 const project=projectById['central-hvac'];
 for(const row of project.materials)receive(s,row.id,row.count);
 advanceClock(s,30);
 const id='major:central-hvac';
 assert.equal(s.phase.labor.jobs[id].remaining,10080-120);
 s=stored(s);s.location='maintenance';
 assert.match(assistWork(s,id,240),/paused/i);
 assert.equal(s.phase.labor.jobs[id].remaining,10080-1320);
 assert.equal(s.phase.labor.spent.major,1080);
 assert.equal(s.phase.labor.jobs[id].workers.length,4);
 assert.equal(s.phase.majorProjects['central-hvac'],undefined);
 assert.equal(s.phase.installations['central-hvac'].remainingCrewMinutes,8760);
 assert.equal(s.phase.minute,rules.start+270);
});

test('mandatory crews never reserve materials when understaffed',()=>{
 const s=setup(1,{electric:100});restore(s,'department');delete s.phase.rooms.department.done.electrical;
 receive(s,'electrical-kit');receive(s,'wire');advanceClock(s,60);
 assert.equal(quantity(s,'electrical-kit'),1);
 assert.equal(s.phase.labor.jobs['department:electrical'],undefined);
 assert.ok(workforceOverview(s).categories.find(row=>row.key==='electric').blocked.length>0);
});

test('salvage rolls 1–4 and fuel still yields two while running together',()=>{
 const s=setup(10,{scout:50,'scout-fuel':50});
 advanceClock(s,209);assert.equal(Object.keys(s.phase.dockStorage||{}).length,0);
 advanceClock(s,1);
 assert.equal(s.phase.dockStorage.fuel,10);
 assert.ok(Object.values(s.phase.dockStorage).reduce((sum,n)=>sum+n,0)>=15);
 advanceClock(s,630);
 assert.ok(Object.values(s.phase.dockStorage).reduce((sum,n)=>sum+n,0)>=60);
 assert.equal(s.phase.dockStorage.fuel,40);
 assert.equal(s.phase.labor.spent.scout,4200);
 assert.equal(s.phase.labor.spent['scout-fuel'],4200);
});

test('furnishing benefits arrive on completion and survive save',()=>{
 let s=setup(1,{furnishing:100});restore(s,'101');
 receive(s,'small-tent');
 autoPlaceCommunityGoods(s);
 assert.equal(communityCapacity(s).shelter,0);
 advanceClock(s,3);
 assert.equal(communityCapacity(s).shelter,0);
 assert.equal(s.phase.labor.jobs['101:install:small-tent'].remaining,2);
 s=stored(s);advanceClock(s,2);
 assert.equal(communityCapacity(s).shelter,2);
 assert.equal(s.phase.rooms['101'].installed['small-tent'],1);
 advanceClock(s,5);
 assert.equal(s.phase.rooms['101'].installed['small-tent'],1);
});

test('an obsolete laundry toilet work order refunds once and other fixture benefits remain',()=>{
 let s=setup(1,{plumbing:100});restore(s,'service');
 s.phase.workers['Crew 0'].job={room:'service',key:'toilets',spec:{label:'Repair Toilets'},left:24,materials:[['pipe',1]]};
 s=stored(s);
 assert.equal(s.phase.workers['Crew 0'].job,undefined);
 assert.equal(quantity(s,'pipe'),1);
 assert.equal(quantity(stored(s),'pipe'),1);
 assert.equal(waterRate(s),5);
 assert.equal(restroomHygiene(s),5);
});

test('paid work pauses at closing and stays with the site if a worker leaves',()=>{
 let s=setup(3,{maintenance:100});s.phase.labor.priority='department';
 restore(s,'department');delete s.phase.rooms.department.done.walls;
 receive(s,'joint-compound',4);receive(s,'drywall-sheet',4);receive(s,'tools');
 s.phase.minute=rules.end-30;
 advanceClock(s,30);
 assert.equal(s.phase.labor.jobs['department:walls'].remaining,990);
 assert.equal(s.phase.labor.jobs['department:walls'].status,'paused');
 assert.equal(quantity(s,'joint-compound'),0);
 s=stored(s);delete s.phase.workers['Crew 2'];
 assert.equal(nextDay(s),true);
 advanceClock(s,60);
 assert.equal(s.phase.labor.jobs['department:walls'].remaining,990);
 s.phase.workers.Replacement={name:'Replacement',shortages:{}};
 advanceClock(s,330);
 assert.equal(s.phase.rooms.department.done.walls,true);
 assert.equal(s.phase.labor.jobs['department:walls'],undefined);
 assert.equal(quantity(s,'joint-compound'),0);
});

test('single-worker fixture jobs support a player handoff without doubling the approved crew',()=>{
 const s=setup(2,{plumbing:100});
 s.location='restrooms1';
 restore(s,'restrooms1');delete s.phase.rooms.restrooms1.done.sinks;
 receive(s,'replacement-sink');receive(s,'plumbing-kit');receive(s,'plumbing-tools');
 advanceClock(s,20);
 const id='restrooms1:sinks';
 assert.equal(s.phase.labor.jobs[id].remaining,40);
 assert.match(assistWork(s,id,15),/one worker/i);
 assert.match(assistWork(s,id,40,{personally:true}),/complete/i);
 assert.equal(s.phase.rooms.restrooms1.done.sinks,true);
 assert.equal(s.phase.labor.spent.plumbing,20);
 assert.equal(quantity(s,'pipe'),0);
});

test('the player can lead two survivors to resume a paid three-person repair after a departure',()=>{
 const s=setup(3,{maintenance:100});s.location='department';s.phase.labor.priority='department';
 restore(s,'department');delete s.phase.rooms.department.done.walls;
 receive(s,'joint-compound',4);receive(s,'drywall-sheet',4);receive(s,'tools');
 advanceClock(s,30);
 delete s.phase.workers['Crew 2'];
 setAllocation(s,{});
 assert.match(assistWork(s,'department:walls',Infinity,{personally:true}),/complete/i);
 assert.equal(s.phase.rooms.department.done.walls,true);
 assert.equal(s.phase.minute,840);
 assert.equal(s.phase.labor.spent.maintenance,90);
 assert.equal(quantity(s,'joint-compound'),0);
});

test('automatic crews use white and tile defaults, then honor saved room preferences without colored stock',()=>{
 for(const [color,flooring] of [['paint-white','tile'],['paint-pink','carpet']]){
  let s=setup(2,{cosmetic:100});restore(s,'101');
  s.phase.majorProjects={'repurpose:department':{completed:true}};
  receive(s,'paint',2);receive(s,'brush');receive(s,'flooring',5);receive(s,'ceiling-tile',4);receive(s,'tools');receive(s,'flooring-tools');
  if(color!=='paint-white'){
   assert.equal(chooseFinish(s,'101','paint',color),true);
   assert.equal(chooseFinish(s,'101','flooring',flooring),true);
   assert.equal(chooseFinish(s,'101','flooring','wood'),false);
  }
  s=stored(s);
  advanceClock(s,800);
  assert.equal(s.phase.rooms['101'].done.paint,color);
  assert.equal(s.phase.rooms['101'].done.flooring,flooring);
  assert.equal(quantity(s,'paint'),0);
  assert.equal(quantity(s,'flooring'),0);
 }
});

test('old paint and planter saves migrate once and only the greenhouse gets new planters',()=>{
 let s=setup(2,{furnishing:100});restore(s,'101');restore(s,'supermarket');
 s.inventory.push({id:'paint-pink',quantity:3},{id:'paint-cream',quantity:1});
 s.phase.rooms['101'].stock={'paint-yellow':2};
 s.phase.rooms['101'].done.paint='paint-pink';
 s.phase.rooms['101'].installed.planter=1;
 s.phase.rooms['101'].placements=[{item:'planter',x:.4,y:.8}];
 s.phase.rooms['101'].crop={ready:4};
 s.phase.labor.jobs['102:install:planter']={location:'102',spec:{item:'planter',materials:{planter:1}}};
 receive(s,'coffee-table');
 s=stored(s);
 assert.equal(s.phase.rooms['101'].stock.paint,2);
 assert.equal(s.phase.rooms['101'].done.paint,'paint-pink');
 assert.equal(s.phase.rooms['101'].installed.planter,undefined);
 assert.deepEqual(s.phase.rooms['101'].placements,[]);
 assert.deepEqual(s.phase.rooms.supermarket.crop,{ready:4});
 assert.equal(quantity(s,'paint'),4);
 assert.equal(quantity(s,'planter'),2);
 s=stored(s);assert.equal(quantity(s,'planter'),2);
 assert.match(startWork(s,'101','install:planter'),/only at the Indoor Greenhouse/);
 autoPlaceCommunityGoods(s);
 advanceClock(s,4);
 assert.equal(s.phase.rooms['101'].installed['coffee-table'],undefined);
 assert.equal(s.phase.rooms.supermarket.installed.planter,undefined);
 advanceClock(s,1);
 assert.equal(s.phase.rooms['101'].installed['coffee-table'],1);
 assert.equal(s.phase.rooms.supermarket.installed.planter,1);
 advanceClock(s,5);
 assert.equal(s.phase.rooms.supermarket.installed.planter,2);
 assert.equal(quantity(s,'planter'),0);
 assert.equal(s.phase.majorProjects?.['repurpose:supermarket'],undefined);
 assert.equal(projectById['repurpose:supermarket'].materials.find(m=>m.id==='planter').count,5);
 assert.equal(projectMaterialProgress(s,'repurpose:supermarket').find(m=>m.id==='planter').have,2);
});

test('four missions fit only a full allocation and new missions are never dispatched past the closing gate',()=>{
 const solo=setup(1,{scout:100});advanceClock(solo,840);
 assert.ok(Object.values(solo.phase.dockStorage).reduce((sum,n)=>sum+n,0)>=4);
 assert.equal(solo.phase.labor.spent.scout,840);
 const fuel=setup(1,{'scout-fuel':100});advanceClock(fuel,840);
 assert.equal(fuel.phase.dockStorage.fuel,8);
 const late=setup(2,{scout:50,clean:50});late.phase.minute=rules.end-209;
 advanceClock(late,209);
 assert.equal(late.phase.dockStorage,undefined);
 assert.equal(late.phase.labor.spent.scout,undefined);
 assert.ok(late.phase.dayLog.assignments.length>0);
 const mixed=setup(2,{scout:50,clean:50});
 advanceClock(mixed,210);
 assert.ok(Object.values(mixed.phase.dockStorage).reduce((sum,n)=>sum+n,0)>=1);
 assert.ok(mixed.phase.dayLog.assignments.length>1);
});
