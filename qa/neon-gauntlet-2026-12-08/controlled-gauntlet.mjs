import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fresh,key,load,serialize} from './state.mjs';
import {phase,roomState,cleaningKeys,communityResources,foodRate,waterRate,restroomHygiene,arrivals,memberNames} from './campaign.mjs';
import {repairKeys} from './infrastructure.mjs';
import {receive,stock,purchase} from './economy.mjs';
import {items,retailers} from './data/items.mjs';
import {completeProject,projectDefinitions,projectRequirementsComplete} from './major-projects.mjs';
import {quantity,toolQuantity} from './restoration.mjs';
import {centralHeatingActive,powerCoverage} from './utilities.mjs';
const copy=s=>load({getItem:id=>id===key?serialize(s):null});
const fixture=fresh();
const rows=[];
function prepare(p){
 for(const row of p.materials)receive(fixture,row.id,row.count);
 for(const id of p.tools||[])if(!toolQuantity(fixture,id))receive(fixture,id);
}
for(const p of projectDefinitions){
 assert.equal(completeProject(fixture,p.id).ok,false);
 prepare(p);
 const rest=p.location==='maintenance'?'service':p.location;
 for(const k of cleaningKeys(rest))roomState(fixture,rest).done[k]=true;
 for(const k of repairKeys(p.location))roomState(fixture,p.location).done[k]=true;
 if(p.id==='mall-accessibility'){
  for(const id of ['westescalator','eastescalator'])roomState(fixture,id).done['escalator-repair']=true;
 }
 if(p.id==='central-generator')receive(fixture,'fuel',5);
 assert.ok(projectRequirementsComplete(fixture,p),p.id);
 const opening=Object.fromEntries(p.materials.map(r=>[r.id,quantity(fixture,r.id)]));
 const result=completeProject(fixture,p.id);
 assert.equal(result.awardedRp,p.rp);
 assert.equal(completeProject(fixture,p.id).ok,false);
 for(const r of p.materials){
  assert.equal(quantity(fixture,r.id),opening[r.id]-(r.reserve?0:r.count));
  const shops=Object.keys(retailers).filter(loc=>stock({...fresh(),era:'past',inside:true,location:loc}).some(item=>item.id===r.id));
  assert.ok(shops.length,r.id);
 }
 for(const id of p.tools||[])assert.equal(toolQuantity(fixture,id),1);
 assert.equal(phase(copy(fixture)).majorProjects[p.id].completed,true);
 rows.push({id:p.id,location:p.location,pointReward:p.rp,materials:p.materials,tools:p.tools||[],recipeCash:p.materials.reduce((sum,r)=>sum+r.count*items[r.id].price,0),benefit:p.benefit});
}
const full={food:foodRate(fixture),water:waterRate(fixture),hygiene:restroomHygiene(fixture),warmth:communityResources(fixture).warmth,power:powerCoverage(fixture)};
const unpowered=copy(fixture);
const fuel=unpowered.inventory.find(entry=>entry?.id==='fuel');
unpowered.inventory=unpowered.inventory.filter(entry=>entry!==fuel);
phase(unpowered).generators.east1={enabled:true};
assert.equal(centralHeatingActive(unpowered),false);
assert.equal(powerCoverage(unpowered).supplied,0);
receive(unpowered,'fuel',1);
assert.equal(powerCoverage(unpowered).supplied,full.power.total);
phase(unpowered).generators.loadingDocks.enabled=false;
assert.equal(powerCoverage(unpowered).supplied,1);
assert.equal(centralHeatingActive(unpowered),false);
assert.equal(purchase({...fixture,location:'106',era:'past',inside:true,cash:10000},'tools',1),'You already own Basic Tool Kit.');
assert.deepEqual(full,{food:50,water:64,hygiene:50,warmth:26,power:{supplied:7,total:7}});
const rosterFixture=fresh();rosterFixture.points=5000;arrivals(rosterFixture);
const roster=phase(rosterFixture).offers.flatMap(memberNames);
assert.equal(roster.length,32);
fs.writeFileSync('gauntlet-output/controlled.json',JSON.stringify({full,roster,projects:rows},null,2));
console.log('Controlled checks passed for '+rows.length+' projects and '+roster.length+' residents.');
