import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,newCampaign,load,serialize} from '../state.mjs';
import {arrivals,recruitmentPoints,roomState,rules} from '../campaign.mjs';
import {projectById,projectMaterialProgress,freeMovementUnlocked} from '../major-projects.mjs';
import {quantity,toolQuantity} from '../restoration.mjs';
import {advanceClock,startWork} from '../work.mjs';
import {purchase,receive,scavenge,stock} from '../economy.mjs';
import {setAllocation} from '../labor-allocation.mjs';

const reload=state=>load({getItem:()=>serialize(state)});

test('completion RP survives reload without unlocking more recruitment',()=>{
 const s={...fresh(),location:'docks'};
 s.points=rules.arrivalStep-20;
 assert.match(startWork(s,'docks','debris'),/gloves/i);
 receive(s,'work-gloves');
 assert.match(startWork(s,'docks','debris'),/LOCATION FULLY RESTORED — \+100 RP/);
 assert.equal(s.points,rules.arrivalStep+95);
 assert.equal(recruitmentPoints(s),rules.arrivalStep-5);
 const saved=reload(s);
 arrivals(saved);
 assert.equal(saved.phase.offers.length,0);
 assert.match(startWork(saved,'docks','debris'),/completed/i);
 assert.equal(saved.phase.locationBonusRp,100);
 assert.equal(toolQuantity(saved,'work-gloves'),1);
});

test('independent janitors wait for shared gloves, which are not consumed',()=>{
 const s=fresh();
 s.phase.workers.Frank={name:'Frank',age:36,shortages:{}};
 setAllocation(s,{clean:100});
 advanceClock(s,10);
 assert.deepEqual(s.phase.labor.jobs,{});
 receive(s,'work-gloves');
 advanceClock(s,10);
 assert.ok(Object.values(s.phase.labor.jobs).some(job=>job.category==='clean'));
 assert.equal(quantity(s,'work-gloves'),1);
});

test('Scavenging Operations keeps a separate janitorial pair',()=>{
 const s=fresh(),project=projectById['repurpose:arcade'];
 const available=()=>projectMaterialProgress(s,project).find(row=>row.id==='work-gloves').have;
 receive(s,'work-gloves',5);
 assert.equal(available(),4);
 receive(s,'work-gloves');
 assert.equal(available(),5);
 s.phase.projectCommitted={'work-gloves':5};
 assert.equal(toolQuantity(s,'work-gloves'),1);
 assert.equal(available(),0);
});

test('an existing mechanical repair unlocks free movement once with no Atrium work or power',()=>{
 const s=fresh();
 roomState(s,'eastescalator').done['escalator-repair']=true;
 const saved=reload(s);
 assert.equal(freeMovementUnlocked(saved),true);
 assert.equal(saved.points,100);
 assert.equal(saved.phase.generators?.loadingDocks,undefined);
 assert.equal(reload(saved).points,100);
});

test('lighting and battery packs unpack into existing inventory at the listed prices',()=>{
 const s={...fresh(),era:'past',location:'110',inside:true,cash:20000};
 for(const [item,units,price] of [['bulb',4,400],['tube',30,8500],['battery-pack',4,1200]]){
  const pack=stock(s).find(entry=>entry.product===item&&entry.size===units);
  assert.equal(pack.price,price);
  const before=s.cash;
  assert.match(purchase(s,pack.id,1),/Purchased/);
  assert.equal(s.cash,before-price);
  assert.equal(quantity(s,item),units);
 }
});

test('Day 0 never advances the clock or starts labor and scavenging',()=>{
 const s={...newCampaign(),location:'docks'};
 receive(s,'work-gloves');
 assert.match(startWork(s,'docks','debris'),/Begin Day 1/);
 assert.equal(advanceClock(s,120),false);
 assert.equal(scavenge(s),false);
 assert.equal(s.phase.minute,rules.start);
});
