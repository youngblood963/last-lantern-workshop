import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,serialize} from '../state.mjs';
import {phase,arrivals,rules,roomState} from '../campaign.mjs';
import {startWork} from '../work.mjs';
import {completeMajorProjects,majorProjectProgress,freeMovementUnlocked,movementDuration} from '../major-projects.mjs';
import {panels} from '../community-ui.mjs';

function restoreAtrium(state){
 for(const id of ['debris','garbage','graffiti','sanitize','electrical','bulb','plumbing','fountain'])roomState(state,'atrium').done[id]=true;
}
function completeEscalator(state,id){roomState(state,id).done['escalator-repair']=true;}
const reload=state=>load({getItem:name=>name===key?serialize(state):null});

test('Central Atrium project remains incomplete until all three requirements are met',()=>{
 const neither=fresh();restoreAtrium(neither);
 assert.deepEqual(majorProjectProgress(neither).map(item=>item.complete),[true,false,false]);
 assert.deepEqual(completeMajorProjects(neither),[]);
 const one=fresh();restoreAtrium(one);completeEscalator(one,'westescalator');
 assert.deepEqual(majorProjectProgress(one).map(item=>item.complete),[true,true,false]);
 assert.deepEqual(completeMajorProjects(one),[]);
 const incompleteAtrium=fresh();completeEscalator(incompleteAtrium,'westescalator');completeEscalator(incompleteAtrium,'eastescalator');
 assert.deepEqual(majorProjectProgress(incompleteAtrium).map(item=>item.complete),[false,true,true]);
 assert.deepEqual(completeMajorProjects(incompleteAtrium),[]);
 restoreAtrium(incompleteAtrium);
 assert.deepEqual(majorProjectProgress(incompleteAtrium).map(item=>item.complete),[true,true,true]);
});

test('finishing the final repair awards 100 RP once and advances RP recruitment',()=>{
 const s=fresh();s.intro=12;s.setupActive=false;s.location='eastescalator';
 restoreAtrium(s);completeEscalator(s,'westescalator');
 roomState(s,'eastescalator').done.electrical=true;
 roomState(s,'eastescalator').done.bulb=true;
 phase(s).recruitment.cursor=0;phase(s).recruitment.seen=[];
 const result=startWork(s,'eastescalator','escalator-repair',{devtest:true});
 assert.match(result,/MAJOR PROJECT COMPLETED/);
 assert.equal(s.points,120); // 10 repair + 10 completed-room bonus + 100 project bonus
 assert.equal(phase(s).dayLog.rp,120);
 assert.equal(phase(s).majorProjects['central-atrium-restoration'].completed,true);
 assert.equal(freeMovementUnlocked(s),true);
 assert.ok(phase(s).offers.length>=2);
 assert.equal(phase(s).notices.filter(notice=>notice.id==='major-project:central-atrium-restoration').length,1);
 completeMajorProjects(s);
 assert.equal(s.points,120);
 assert.equal(phase(s).dayLog.rp,120);
});

test('qualifying legacy saves migrate and persist the project without duplicate RP',()=>{
 const legacy=fresh();restoreAtrium(legacy);completeEscalator(legacy,'westescalator');completeEscalator(legacy,'eastescalator');
 legacy.points=40;
 let s=reload(legacy);
 assert.equal(freeMovementUnlocked(s),true);
 assert.equal(s.points,140);
 assert.equal(phase(s).dayLog.rp,100);
 assert.equal(phase(s).majorProjects['central-atrium-restoration'].bonusAwarded,true);
 s=reload(s);
 assert.equal(s.points,140);
 assert.equal(phase(s).dayLog.rp,100);
 assert.equal(phase(s).notices.filter(notice=>notice.id==='major-project:central-atrium-restoration').length,1);
});

test('Free Movement removes travel and entry time only, including after generator changes',()=>{
 const s=fresh();
 assert.equal(movementDuration(s,'travel',rules),5);
 assert.equal(movementDuration(s,'entry',rules),5);
 assert.equal(movementDuration(s,'salvage',rules),15);
 assert.equal(movementDuration(s,'portal',rules),0);
 assert.equal(movementDuration(s,'trade',rules),0);
 assert.equal(movementDuration({...s,setupActive:true},'travel',rules),0);
 s.phase.freeMovement=true;
 assert.equal(movementDuration(s,'travel',rules),0);
 assert.equal(movementDuration(s,'entry',rules),0);
 assert.equal(movementDuration(s,'furniture',rules),15);
 assert.equal(movementDuration(s,'salvage',rules),15);
 assert.equal(freeMovementUnlocked(s),true);
});

test('Major Projects panel shows outstanding requirements and completed achievement',()=>{
 const s=fresh(),root={children:[]};
 const text=(parent,value,tag='p')=>{const node={value,tag,children:[]};parent.children.push(node);return node;};
 const ui=panels({getState:()=>s,text,openPanel:()=>root});
 ui.majorProjects();
 assert.ok(root.children.some(node=>node.value==='○ Central Atrium fully restored'));
 assert.ok(root.children.some(node=>node.value==='○ West Escalator mechanical repair'));
 assert.ok(root.children.some(node=>node.value==='+100 RP'));
 restoreAtrium(s);completeEscalator(s,'westescalator');completeEscalator(s,'eastescalator');completeMajorProjects(s);
 root.children=[];ui.majorProjects();
 assert.ok(root.children.some(node=>node.value==='Central Atrium Restoration · COMPLETED'));
 assert.ok(root.children.some(node=>node.value==='Completed achievement · reward already claimed.'));
});

test('the arcade connects to the west concourse in both eras without changing travel time',async()=>{
 const {move,back}=await import('../state.mjs');
 const {mall}=await import('../data/mall.mjs');
 for(const era of ['future','past']){
  const s={...fresh(),era,location:'east2'};
  assert.equal(move(s,'arcade'),false);
  assert.equal(mall.east2.links.includes('cinema'),true);
  s.location='west2';
  assert.equal(movementDuration(s,'travel',rules),5);
  assert.equal(move(s,'arcade'),true);
  assert.equal(back(s),true);
  assert.equal(s.location,'west2');
  s.phase.freeMovement=true;
  assert.equal(movementDuration(s,'travel',rules),0);
 }
});

test('all eight location projects complete once, retire restoration, and preserve unrelated progress',async()=>{
 const {locationCompleted,locationProjects}=await import('../major-projects.mjs');
 const {repairKeys}=await import('../infrastructure.mjs');
 const {assessment,cleanKeys,waterRate}=await import('../campaign.mjs');
 const {receive}=await import('../economy.mjs');
 const {minutesFor,task,restorationAvailable}=await import('../work.mjs');
 const s=fresh();
 for(const [id,project] of Object.entries(locationProjects)){
  assert.equal(locationCompleted(s,id),false);
  if(id==='fountain'||id==='maintenance')continue;
  const local=roomState(s,id);
  for(const key of [...cleanKeys,...repairKeys(id)])local.done[key]=true;
  assert.equal(locationCompleted(s,id),false);
  if(project.facility)local.facility=project.facility;
 }
 roomState(s,'rink').installed['family-tent']=1;
 for(const id of ['cinema','arcade'])roomState(s,id).installed.entertainment=1;
 s.projects['food-seating']=true;
 restoreAtrium(s);
 const waterBaseline=waterRate(s);
 const heatingBaseline=assessment(s).available.warmth;
 assert.equal(completeMajorProjects(s).length,7);
 assert.equal(locationCompleted(s,'fountain'),false);
 phase(s).generators={atrium:{enabled:true}};
 receive(s,'fuel',1);
 assert.equal(completeMajorProjects(s).length,2);
 assert.equal(waterRate(s),waterBaseline+5);
 assert.equal(assessment(s).available.warmth,heatingBaseline);
 assert.ok(assessment(s).available.security>=5);
 assert.equal(assessment(s).available.shelter,10); // Four tent slots, five Tent City slots, camp.
 assert.ok(assessment(s).available.happiness>=8);
 assert.equal(minutesFor(s,'101',task(s,'101','electrical')),30);
 assert.equal(minutesFor(s,'101',task(s,'101','debris')),30);
 assert.equal(freeMovementUnlocked(s),false);
 for(const id of Object.keys(locationProjects).filter(id=>id!=='maintenance')){
  assert.equal(locationCompleted(s,id),true);
  assert.equal(restorationAvailable(s,id),false);
  assert.equal(phase(s).notices.filter(n=>n.id==='major-project:repurpose:'+id).length,1);
 }
 phase(s).generators.atrium.enabled=false;
 assert.equal(waterRate(s),waterBaseline);
 assert.equal(locationCompleted(s,'fountain'),true);
 assert.equal(s.points,900);
 assert.deepEqual(completeMajorProjects(s),[]);
 assert.equal(reload(s).points,900);
});

test('a designated conversion consumes existing requirements and awards only major completion RP',async()=>{
 const {locationCompleted}=await import('../major-projects.mjs');
 const {repairKeys}=await import('../infrastructure.mjs');
 const {cleanKeys}=await import('../campaign.mjs');
 const {receive}=await import('../economy.mjs');
 const s={...fresh(),location:'department',inside:true};
 const local=roomState(s,'department');
 Object.assign(phase(s).accomplished,{'department:cleaned':true,'department:repaired':true});
 for(const key of [...cleanKeys,...repairKeys('department')])local.done[key]=true;
 assert.match(startWork(s,'department','facility:storage'),/designated project/);
 assert.match(startWork(s,'department','facility:workshop'),/Missing/);
 receive(s,'lumber',2);receive(s,'hardware');receive(s,'tools');
 assert.match(startWork(s,'department','facility:workshop'),/MAJOR PROJECT COMPLETED/);
 assert.equal(phase(s).minute,rules.start+rules.duration.facility);
 assert.equal(locationCompleted(s,'department'),true);
 assert.equal(s.points,100);
 assert.match(startWork(s,'department','facility:workshop'),/complete/);
 assert.equal(s.points,100);
});

test('purchased project furnishings reach cleaned venues before repairs finish',async()=>{
 const {cleanKeys}=await import('../campaign.mjs');
 const {receive}=await import('../economy.mjs');
 const {autoPlacePurchasedFurnishings}=await import('../work.mjs');
 const s=fresh();
 for(const id of ['101','supermarket','rink','cinema','arcade']){
  for(const key of cleanKeys)roomState(s,id).done[key]=true;
 }
 receive(s,'entertainment',2);
 assert.deepEqual(autoPlacePurchasedFurnishings(s,'entertainment',2),['Sunnyside Cinema','Sunnyside Video Arcade']);
 receive(s,'planter');
 assert.deepEqual(autoPlacePurchasedFurnishings(s,'planter'),['Sunnyside Supermarket']);
 receive(s,'double-bag');
 assert.deepEqual(autoPlacePurchasedFurnishings(s,'double-bag'),['Sunnyside Roller Rink']);
 assert.equal(s.phase.minute,rules.start);
});

test('central generation powers wired rooms mall-wide for one Fuel and never repeats its award',async()=>{
 const {centralPowerActive,powered,operatingGenerators,powerCoverage}=await import('../utilities.mjs');
 const {receive}=await import('../economy.mjs');
 const {advanceClock,manageGenerator}=await import('../work.mjs');
 const {nextDay}=await import('../campaign.mjs');
 const s={...fresh(),location:'atrium'};
 phase(s).generators={west1:{enabled:true}, east2:{enabled:true}};
 for(const id of ['101','120','arcade','storage','209'])roomState(s,id).done.electrical=true;
 receive(s,'generator');receive(s,'fuel');
 assert.match(manageGenerator(s,'atrium'),/Central Generator installed/);
 assert.equal(s.points,100);
 assert.equal(centralPowerActive(s),true);
 assert.deepEqual(powerCoverage(s),{supplied:7,total:7});
 assert.deepEqual(operatingGenerators(s),['atrium']);
 for(const id of ['101','120','arcade','storage','209'])assert.equal(powered(s,id),true);
 assert.equal(powered(s,'102'),false);
 assert.equal(roomState(s,'101').done.bulb,undefined);
 advanceClock(s,rules.end);
 assert.equal(phase(s).results.consumed.Fuel,1);
 assert.equal(centralPowerActive(s),false);
 assert.deepEqual(powerCoverage(s),{supplied:0,total:7});
 assert.equal(phase(s).majorProjects['central-generator'].completed,true);
 assert.equal(nextDay(s),true);
 receive(s,'fuel');
 assert.equal(powered(s,'209'),true);
 assert.deepEqual(completeMajorProjects(s),[]);
 assert.equal(reload(s).points,100);
});

test('completed Food Court and greenhouse produce once at resolution without mutating forecast stock',async()=>{
 const {foodRate,resolveDay,nextDay,assessment}=await import('../campaign.mjs');
 const {forecast}=await import('../work.mjs');
 const {quantity}=await import('../restoration.mjs');
 const s=fresh();
 const completed={completed:true};
 phase(s).majorProjects={'repurpose:food':completed,'repurpose:supermarket':completed};
 assert.equal(foodRate(s),10);
 assert.equal(forecast(s).production.food,10);
 assert.equal(assessment(s).available.food,10);
 assert.equal(quantity(s,'food'),0);
 phase(s).minute=rules.end;
 assert.equal(resolveDay(s),true);
 assert.equal(resolveDay(s),false);
 assert.equal(quantity(s,'food'),10);
 assert.equal(phase(s).results.log.produced.food,10);
 assert.equal(nextDay(s),true);
 phase(s).minute=rules.end;
 assert.equal(resolveDay(s),true);
 assert.equal(quantity(s,'food'),20);
});

test('central heating replaces room repairs and meets the full Warmth demand only while powered',async()=>{
 const {mall}=await import('../data/mall.mjs');
 const {repairKeys}=await import('../infrastructure.mjs');
 const {locationCompleted}=await import('../major-projects.mjs');
 const {assessment,cleanKeys}=await import('../campaign.mjs');
 const {receive}=await import('../economy.mjs');
 const {restorationAvailable}=await import('../work.mjs');
 const s={...fresh(),location:'maintenance'};
 for(const venue of Object.values(mall).filter(room=>room.store||room.id==='food'))assert.ok(!repairKeys(venue.id).includes('heating'));
 assert.match(startWork(s,'101','central-heating'),/Maintenance Center/);
 assert.equal(restorationAvailable(s,'maintenance'),false);
 assert.match(startWork(s,'maintenance','electrical'),/Service Corridor/);
 for(const k of cleanKeys)roomState(s,'service').done[k]=true;
 assert.equal(restorationAvailable(s,'maintenance'),true);
 assert.match(startWork(s,'maintenance','central-heating'),/wiring first/);
 for(const [id,n] of [['electrical-kit',2],['wire',1],['hardware',2],['tools',1]])receive(s,id,n);
 assert.match(startWork(s,'maintenance','electrical'),/complete/);
 assert.match(startWork(s,'maintenance','central-heating'),/complete/);
 assert.equal(phase(s).minute,rules.start+240);
 assert.equal(restorationAvailable(s,'maintenance'),false);
 assert.equal(locationCompleted(s,'maintenance'),false);
 for(let i=0;i<11;i++)phase(s).workers['Resident '+i]={name:'Resident '+i,shortages:{}};
 assert.equal(assessment(s).provided.warmth,1);
 phase(s).generators={atrium:{enabled:true}};
 receive(s,'fuel');
 assert.equal(completeMajorProjects(s).length,2);
 assert.equal(locationCompleted(s,'maintenance'),true);
 assert.equal(assessment(s).provided.warmth,11);
 assert.equal(assessment(s,{name:'New resident'}).provided.warmth,12);
 const points=s.points;
 phase(s).generators.atrium.enabled=false;
 assert.equal(assessment(s).provided.warmth,1);
 phase(s).generators.atrium.enabled=true;
 assert.equal(assessment(s).provided.warmth,11);
 assert.equal(locationCompleted(s,'maintenance'),true);
 assert.deepEqual(completeMajorProjects(s),[]);
 assert.equal(reload(s).points,points);
});
