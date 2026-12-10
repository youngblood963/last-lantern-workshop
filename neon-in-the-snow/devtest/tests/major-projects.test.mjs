import {repairKeys} from '../infrastructure.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,serialize,newCampaign} from '../state.mjs';
import {phase,roomState,rules,assessment,communityResources,foodRate,waterRate,restroomHygiene,nextDay} from '../campaign.mjs';
import {receive,purchase} from '../economy.mjs';
import {quantity,toolQuantity} from '../restoration.mjs';
import {projectDefinitions,projectById,completeMajorProjects,prepareProjectShift,recordProjectShift,majorProjectProgress,projectMaterialProgress,projectRequirementsComplete,freeMovementUnlocked,movementDuration} from '../major-projects.mjs';
import {centralPowerActive,centralHeatingActive,operatingGenerators,powerCoverage,circuits,powered,fountainActive} from '../utilities.mjs';
import {advanceClock,processHourlyScavenging} from '../work.mjs';
import {circuits as powerCircuits} from '../utilities.mjs';
import {items,additionalStock} from '../data/items.mjs';

const copy=s=>load({getItem:id=>id===key?serialize(s):null});
const cleanAll=(s,id)=>Object.assign(roomState(s,id).done,{debris:true,garbage:true,graffiti:true,sanitize:true});
function restoreLocation(s,id){
 const cleanId=id==='maintenance'?'service':id;
 cleanAll(s,cleanId);
 for(const key of ['debris','garbage','graffiti','sanitize'])roomState(s,cleanId).done[key]=true;
 if(id==='docks')roomState(s,id).done.debris=true;
 for(const key of repairKeys(id))roomState(s,id).done[key]=true;
}
function supplyProject(s,id){
 const project=projectById[id];
 for(const row of project.materials)receive(s,row.id,row.count);
 for(const item of project.tools||[])if(!toolQuantity(s,item))receive(s,item,1);
}
// Unit-test completion through the project engine; the gameplay suite exercises the day clock.
function completeProject(s,id){
 const project=projectById[id];
 s.location=project.location;s.era='future';s.inside=true;
 for(let i=1;i<project.crew;i++)s.phase.workers['Crew '+i]??={name:'Crew '+i,shortages:{}};
 const shift=prepareProjectShift(s,id);
 if(!shift.ok)return shift;
 recordProjectShift(s,id,shift.job.remaining);
 return {ok:true};
}
function completeWithMaterials(s,id){supplyProject(s,id);return completeProject(s,id);}
function setupCentralPower(s){
 phase(s).majorProjects??={};
 phase(s).majorProjects['central-generator']={completed:true};
 phase(s).generators={loadingDocks:{enabled:true}};
 receive(s,'fuel',100);
 for(const id of ['atrium','maintenance','cinema','restrooms1','service'])roomState(s,id).done.electrical=true;
}
function restoreAllRestrooms(s){for(const id of ['restrooms1','service']){cleanAll(s,id);for(const key of repairKeys(id))roomState(s,id).done[key]=true;}}

test('the catalog contains four infrastructure projects and exactly nine repurposing locations',()=>{
 assert.equal(projectDefinitions.length,13);
 assert.equal(projectDefinitions.filter(p=>p.id.startsWith('repurpose:')).length,9);
 assert.equal(projectById['repurpose:arcade'].title,'Scavenging Operations Center');
 assert.equal(projectById['repurpose:arcade'].title.includes('Gym'),false);
 assert.equal(projectById['grand-fountain'].location,'atrium');
 for(const project of projectDefinitions)for(const row of project.materials)assert.ok(items[row.id],`${project.id} references missing item ${row.id}`);
 for(const project of projectDefinitions)for(const id of project.tools||[])assert.ok(items[id],`${project.id} references missing reusable tool ${id}`);
});

test('Mall Accessibility unlocks from restored atrium and the consolidated escalator and awards its established 100 RP once',()=>{
 const s=fresh();
 assert.deepEqual(completeMajorProjects(s),[]);
 roomState(s,'eastescalator').done['escalator-repair']=true;
 assert.deepEqual(completeMajorProjects(s),[]);
 setupCentralPower(s);restoreLocation(s,'atrium');
 const completed=completeMajorProjects(s);
 assert.equal(completed.length,1);
 assert.equal(completed[0].id,'mall-accessibility');
 assert.equal(s.points,100);
 assert.equal(freeMovementUnlocked(s),true);
 assert.equal(movementDuration(s,'travel',rules),0);
 assert.equal(movementDuration(s,'salvage',rules),15);
 assert.deepEqual(completeMajorProjects(s),[]);
 assert.equal(s.points,100);
});

test('the Central Generator consumes the approved industrial recipe, retains its reusable kit, and covers current circuits',()=>{
 const s=fresh();restoreLocation(s,'docks');receive(s,'fuel',1);
 supplyProject(s,'central-generator');
 assert.equal(projectRequirementsComplete(s,'central-generator'),true);
 const result=completeProject(s,'central-generator');
 assert.equal(result.ok,true);
 assert.equal(quantity(s,'hardware'),0);
 assert.equal(quantity(s,'industrial-electrical-kit'),0);
 assert.equal(quantity(s,'tools'),1);
 assert.equal(toolQuantity(s,'tools'),1);
 assert.equal(centralPowerActive(s),true);
 assert.deepEqual(powerCoverage(s),{supplied:Object.keys(circuits).length,total:Object.keys(circuits).length});
 for(const id of Object.keys(circuits))for(const room of circuits[id].rooms)roomState(s,room).done.electrical=true;
 roomState(s,'101').done.electrical=true;
 assert.ok(powered(s,'101'));
 const old=powerCircuits.testCircuit;
 try{
  powerCircuits.testCircuit={rooms:['test-location']};
  assert.deepEqual(powerCoverage(s),{supplied:Object.keys(powerCircuits).length,total:Object.keys(powerCircuits).length});
 }finally{if(old)powerCircuits.testCircuit=old;else delete powerCircuits.testCircuit;}
});

test('Central HVAC requires the live Central Generator and adds 50 Warmth only while central power is operational',()=>{
 const s=fresh();restoreLocation(s,'docks');receive(s,'fuel',10);supplyProject(s,'central-generator');assert.equal(completeProject(s,'central-generator').ok,true);
 restoreLocation(s,'maintenance');supplyProject(s,'central-hvac');
 assert.equal(majorProjectProgress(s,'central-hvac').find(x=>x.id==='central-generator').complete,true);
 const baselineWarmth=communityResources(s).warmth;
 assert.equal(completeProject(s,'central-hvac').ok,true);
 assert.equal(centralHeatingActive(s),true);
 assert.equal(communityResources(s).warmth,baselineWarmth+50);
 s.phase.generators.loadingDocks.enabled=false;
 assert.equal(centralHeatingActive(s),false);
 assert.equal(communityResources(s).warmth,baselineWarmth);
 assert.equal(phase(s).majorProjects['central-hvac'].completed,true);
});

test('a failed project completion is atomic and committed equipment cannot be counted twice',()=>{
 let s=fresh();setupCentralPower(s);restoreLocation(s,'atrium');restoreLocation(s,'entrance');
 roomState(s,'westescalator').done['escalator-repair']=true;roomState(s,'eastescalator').done['escalator-repair']=true;completeMajorProjects(s);
 receive(s,'baseball-bat',10);receive(s,'lumber',10);receive(s,'hardware',5);receive(s,'lockset',2);receive(s,'security-camera',4);receive(s,'security-monitor');receive(s,'electrical-kit',2);
 const project=projectById['repurpose:entrance'];
 assert.equal(projectRequirementsComplete(s,project),true);
 receive(s,'hardware',1); // extra stock makes the post-check failure path observable
 const before=s.inventory.map(row=>[row.id,row.quantity]);
 // Fail on the final locksets after prevalidation by using a deliberately incomplete material set in a copy.
 const short=copy(s);short.inventory=short.inventory.filter(row=>row.id!=='lockset');
 const failed=completeProject(short,project.id);
 assert.equal(failed.ok,false);
 assert.deepEqual(short.inventory.filter(row=>['lumber','hardware','baseball-bat'].includes(row.id)).map(row=>[row.id,row.quantity]).sort(),before.filter(row=>['lumber','hardware','baseball-bat'].includes(row[0])).sort());
 const result=completeProject(s,project.id);assert.equal(result.ok,true);
 assert.equal(quantity(s,'baseball-bat'),10);
 assert.equal(phase(s).projectCommitted['baseball-bat'],5);
 assert.equal(projectMaterialProgress(s,'repurpose:arcade').find(row=>row.id==='baseball-bat').have,5);
 assert.equal(s.points,200);
 assert.equal(completeProject(s,project.id).ok,false);
 assert.equal(s.points,200);
});

test('the Community Chest collects hourly arcade output through the existing Collect All interface',async()=>{
 let s=fresh();setupCentralPower(s);restoreLocation(s,'atrium');restoreLocation(s,'entrance');
 roomState(s,'westescalator').done['escalator-repair']=true;roomState(s,'eastescalator').done['escalator-repair']=true;completeMajorProjects(s);
 supplyProject(s,'repurpose:entrance');assert.equal(completeProject(s,'repurpose:entrance').ok,true);
 restoreLocation(s,'arcade');supplyProject(s,'repurpose:arcade');assert.equal(completeProject(s,'repurpose:arcade').ok,true);
 assert.equal(processHourlyScavenging(s,480,510,()=>0),0);
 s=copy(s);
 assert.equal(processHourlyScavenging(s,510,540,()=>0),1);
 assert.equal(s.phase.dockStorage.fuel,1);
 const loot=Object.keys(s.phase.dockStorage).filter(id=>id!=='fuel');assert.equal(loot.length,1);
 s.location='docks';roomState(s,'docks').done.debris=true;
 const {collectDockStorage}=await import('../work.mjs');
 const startingFuel=quantity(s,'fuel');
 assert.equal(collectDockStorage(s),true);
 assert.equal(quantity(s,'fuel'),startingFuel+1);
 assert.equal(quantity(s,loot[0]),1);
 assert.deepEqual(s.phase.dockStorage,{});
});

test('hourly Scavenging Operations Center production keeps partial hours, caps at 14/day, pauses during setup, and never runs overnight',()=>{
 const setup=newCampaign();setup.phase.majorProjects={'repurpose:arcade':{completed:true,startedDay:1,startedMinute:rules.start}};
 assert.equal(advanceClock(setup,840),false);
 assert.equal(setup.phase.dockStorage,undefined);
 let s=fresh();phase(s).majorProjects={'repurpose:arcade':{completed:true,startedDay:1,startedMinute:480,projectVersion:2}};
 assert.equal(advanceClock(s,30),true);
 assert.equal(s.phase.scavengingProgressMinutes,30);
 s=copy(s);assert.equal(advanceClock(s,30),true);
 assert.equal(s.phase.dockStorage.fuel,1);
 assert.equal(s.phase.scavengingProgressMinutes,0);
 assert.equal(advanceClock(s,780),true);
 assert.equal(s.phase.dockStorage.fuel,14);
 assert.equal(s.phase.results.day,1);
 const before=structuredClone(s.phase.dockStorage);
 assert.equal(nextDay(s),true);
 assert.deepEqual(s.phase.dockStorage,before);
 assert.equal(advanceClock(s,840),true);
 assert.equal(s.phase.dockStorage.fuel,28);
});

test('Grand Fountain output is credited once across reloads and requires central power and Atrium wiring',()=>{
 const s=fresh();restoreLocation(s,'atrium');restoreLocation(s,'docks');receive(s,'fuel',3);supplyProject(s,'central-generator');assert.equal(completeProject(s,'central-generator').ok,true);
 supplyProject(s,'grand-fountain');
 assert.equal(completeProject(s,'grand-fountain').ok,true);
 assert.equal(fountainActive(s),true);
 assert.equal(waterRate(s),25);
 const saved=copy(copy(s));
 assert.equal(saved.points,s.points);
 assert.equal(waterRate(saved),25);
 assert.equal(assessment(saved).happiness.renewable,16); // Fountain 15 and powered Atrium lighting 1.
 saved.phase.generators.loadingDocks.enabled=false;
 assert.equal(waterRate(saved),0);
 assert.equal(assessment(saved).happiness.renewable,0);
 saved.phase.generators.loadingDocks.enabled=true;
 roomState(saved,'atrium').done.electrical=false;
 assert.equal(waterRate(saved),0);
 assert.equal(assessment(saved).happiness.renewable,0);
 roomState(saved,'atrium').done.electrical=true;
 saved.phase.workers={};
 advanceClock(saved,rules.end-saved.phase.minute);
 assert.equal(saved.phase.results.log.produced.water,25);
 assert.equal(saved.phase.results.happiness.renewable,16);
 const closed=copy(saved);
 advanceClock(closed,60);
 assert.equal(quantity(closed,'water'),25);
 assert.equal(closed.phase.results.log.produced.water,25);
});

test('the Community Workshop reuses one permanent Basic Tool Kit and grants one nonstacking 50% restoration reduction',async()=>{
 const s={...fresh(),era:'past',location:'205',inside:true,cash:10000};
 assert.match(purchase(s,'tools',1),/Purchased/);
 assert.equal(quantity(s,'tools'),1);
 s.location='106';assert.match(purchase(s,'tools',1),/already own/i);
 restoreLocation(s,'docks');receive(s,'fuel');supplyProject(s,'central-generator');assert.equal(completeProject(s,'central-generator').ok,true);
 restoreLocation(s,'department');supplyProject(s,'repurpose:department');assert.equal(completeProject(s,'repurpose:department').ok,true);
 assert.equal(quantity(s,'tools'),1);
 const {minutesFor,task}=await import('../work.mjs');
 assert.equal(minutesFor(s,'101',task(s,'101','electrical')),60);
 assert.equal(minutesFor(s,'101',task(s,'101','paint')),240);
 assert.equal(minutesFor(s,'101',task(s,'101','clear-room')),30);
 assert.equal(minutesFor(s,'101',task(s,'101','guard')),0);
});

test('completed projects support the approved 50-survivor daily resource benchmark',()=>{
 const s=fresh();setupCentralPower(s);phase(s).majorProjects['central-hvac']={completed:true};
 for(const id of ['grand-fountain','repurpose:supermarket','repurpose:food','repurpose:cinema','repurpose:restrooms1','repurpose:restrooms2'])phase(s).majorProjects[id]={completed:true};
 restoreAllRestrooms(s);
 roomState(s,'food').installed['dining-set']=5;
 phase(s).workers={};
 for(let i=0;i<50;i++)phase(s).workers['Resident '+i]={name:'Resident '+i,shortages:{}};
 assert.equal(foodRate(s),50);
 assert.equal(waterRate(s),60);
 assert.equal(restroomHygiene(s),50);
 const resources=assessment(s).available;
 assert.equal(resources.food,50);
 assert.equal(resources.water,60);
 assert.equal(resources.hygiene,50);
 assert.equal(resources.happiness,117);
 assert.equal(resources.warmth,55); // Central HVAC +50 and the existing fire +5.
 assert.equal(resources.shelter,1); // Existing introductory bedding remains accounted for.
});

test('installing a regional Atrium generator never completes the Central Generator recipe',async()=>{
 const {manageGenerator}=await import('../work.mjs');
 const {locationRestored}=await import('../major-projects.mjs');
 const s={...fresh(),location:'atrium'};
 restoreLocation(s,'atrium');
 receive(s,'generator');
 receive(s,'fuel',3);
 assert.equal(locationRestored(s,'atrium'),false);
 assert.equal(manageGenerator(s,'atrium'),'Regional generator installed.');
 assert.deepEqual(powerCoverage(s),{supplied:1,total:7});
 assert.equal(locationRestored(s,'atrium'),true);
 assert.equal(phase(s).majorProjects?.['central-generator'],undefined);
});

test('reloading removes only the false legacy central installation and retains regional power and fuel',()=>{
 const s=fresh();
 phase(s).generators={atrium:{enabled:true},loadingDocks:{enabled:true}};
 phase(s).majorProjects={'central-generator':{completed:true,migrated:true}};
 receive(s,'fuel',2);
 const repaired=copy(s);
 assert.deepEqual(phase(repaired).generators,{atrium:{enabled:true}});
 assert.deepEqual(powerCoverage(repaired),{supplied:1,total:7});
 assert.equal(quantity(repaired,'fuel'),2);
 assert.equal(phase(repaired).majorProjects['central-generator'],undefined);
});

test('earned accessibility and an already repaired escalator survive the revised mall layout',async()=>{
 const {startWork,task}=await import('../work.mjs');
 const s={...fresh(),location:'eastescalator'};
 phase(s).majorProjects={'mall-accessibility':{completed:true}};
 s.points=100;
 cleanAll(s,'eastescalator');cleanAll(s,'westescalator');
 roomState(s,'westescalator').done['escalator-repair']=true;
 phase(s).accomplished['eastescalator:escalator-repair']=true;
 for(const id of ['eastescalator','westescalator'])phase(s).accomplished[id+':cleaned']=true;
 const saved=copy(s);
 assert.equal(freeMovementUnlocked(saved),true);
 assert.deepEqual(task(saved,'eastescalator','escalator-repair').materials,{hardware:4,'electrical-kit':2,'heavy-duty-wiring':2,lubricant:2,'drive-belt':1});
 receive(saved,'tools',1);receive(saved,'hardware',2);receive(saved,'electrical-kit',1);
 assert.match(startWork(saved,'eastescalator','escalator-repair'),/Completed/i);
 assert.equal(saved.phase.rooms.westescalator,undefined);
 assert.equal(roomState(saved,'eastescalator').done['escalator-repair'],true);
 assert.equal(saved.points,100);
 assert.deepEqual(completeMajorProjects(saved),[]);
});
