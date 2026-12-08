import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {fresh,load,key,serialize} from '../state.mjs';
import {phase,roomState,rules,cleanKeys,foodRate,waterRate,restroomHygiene,assessment,communityResources,nextDay} from '../campaign.mjs';
import {receive} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {advanceClock,minutesFor} from '../work.mjs';
import {centralHeatingActive,centralPowerActive,fountainActive,powerCoverage} from '../utilities.mjs';
import {circuits} from '../utilities.mjs';
import {completeMajorProjects,completeInfrastructureProject,completeRepurpose,freeMovementUnlocked,infrastructureMaterials,locationCompleted,locationProjects,majorProjectProgress,majorProjects,movementDuration,repurposeMaterials} from '../major-projects.mjs';
import {repairKeys} from '../infrastructure.mjs';
import {completedArtwork} from '../repurposed-art.mjs';
import {task} from '../work.mjs';

const reload=state=>load({getItem:name=>name===key?serialize(state):null});
const restoreRoom=(state,id)=>{
 const room=roomState(state,id);
 Object.assign(room.done,Object.fromEntries(cleanKeys.map(k=>[k,true])));
 Object.assign(room.done,Object.fromEntries(repairKeys(id).map(k=>[k,true])));
 return room;
};
const provide=(state,recipe)=>{for(const [id,count] of Object.entries(recipe))receive(state,id,count);};
const completed=(state,id)=>{phase(state).majorProjects??={};phase(state).majorProjects[id]={completed:true,completedDay:state.day,bonusAwarded:true};};
const setupGenerator=(state,{fuel=2}={})=>{
 roomState(state,'docks').done.debris=true;
 provide(state,infrastructureMaterials['central-generator']);receive(state,'tools');receive(state,'fuel',fuel);
 assert.match(completeInfrastructureProject(state,'central-generator'),/complete/);
};

test('Mall Accessibility requires only both escalators and preserves the 100 RP reward',()=>{
 const s=fresh();
 assert.deepEqual(majorProjectProgress(s,majorProjects[0]).map(x=>x.complete),[false,false]);
 roomState(s,'westescalator').done['escalator-repair']=true;
 assert.equal(freeMovementUnlocked(s),false);
 roomState(s,'eastescalator').done['escalator-repair']=true;
 assert.equal(freeMovementUnlocked(s),true);
 assert.equal(movementDuration(s,'travel',rules),0);
 assert.equal(movementDuration(s,'entry',rules),0);
 assert.equal(movementDuration(s,'salvage',rules),15);
 assert.equal(completeMajorProjects(s).find(p=>p.id==='mall-accessibility').awardedRp,100);
 assert.equal(s.points,100);
 assert.deepEqual(completeMajorProjects(s),[]);
});

test('generator consumes the industrial recipe once and dynamically supplies all current mall circuits',()=>{
 const s=fresh();setupGenerator(s,{fuel:1});
 assert.equal(s.points,100);
 assert.equal(centralPowerActive(s),true);
 assert.deepEqual(powerCoverage(s),{supplied:Object.keys(circuits).length,total:Object.keys(circuits).length});
 assert.equal(quantity(s,'industrial-electrical-kit'),0);
 assert.match(completeInfrastructureProject(s,'central-generator'),/already complete/);
 assert.equal(quantity(s,'fuel'),1);
 const saved=reload(s);
 assert.equal(centralPowerActive(saved),true);
 assert.equal(saved.points,100);
});

test('Central HVAC requires the restored Maintenance Center and generator, suspends warmth on fuel loss',()=>{
 const s=fresh();setupGenerator(s,{fuel:2});restoreRoom(s,'maintenance');
 provide(s,infrastructureMaterials['central-hvac']);receive(s,'tools');
 assert.match(completeInfrastructureProject(s,'central-hvac'),/complete/);
 assert.equal(centralHeatingActive(s),true);
 assert.equal(communityResources(s).warmth,26); // +25 Central HVAC plus the existing starter warmth point.
 s.inventory=s.inventory.filter(row=>row.id!=='fuel');
 assert.equal(centralHeatingActive(s),false);
 assert.equal(phase(s).majorProjects['central-hvac'].completed,true);
 receive(s,'fuel');
 assert.equal(centralHeatingActive(s),true);
 assert.equal(s.points,200);
});

test('Grand Fountain is a Central Atrium water project with +25 daily water and +2 powered Happiness',()=>{
 const s=fresh();setupGenerator(s,{fuel:2});restoreRoom(s,'atrium');
 provide(s,infrastructureMaterials.fountain);
 assert.match(completeInfrastructureProject(s,'fountain'),/complete/);
 assert.equal(fountainActive(s),true);
 assert.equal(waterRate(s),25);
 assert.equal(communityResources(s).happiness,2);
 s.inventory=s.inventory.filter(row=>row.id!=='fuel');
 assert.equal(fountainActive(s),false);
 assert.equal(waterRate(s),0);
 assert.equal(phase(s).majorProjects['repurpose:fountain'].completed,true);
});

test('all approved major repurpose projects expose their requested recipes and one-time material consumption',()=>{
 assert.deepEqual(Object.keys(locationProjects),['entrance','fountain','rink','supermarket','department','food','cinema','arcade','restrooms1','restrooms2']);
 assert.equal(Object.keys(repurposeMaterials).length,10);
 const s=fresh();
 setupGenerator(s,{fuel:2});restoreRoom(s,'maintenance');
 provide(s,infrastructureMaterials['central-hvac']);receive(s,'tools');completeInfrastructureProject(s,'central-hvac');
 restoreRoom(s,'rink');provide(s,repurposeMaterials.rink);
 const before=quantity(s,'small-tent');
 assert.match(completeRepurpose(s,'rink'),/complete/);
 assert.equal(locationCompleted(s,'rink'),true);
 assert.equal(quantity(s,'small-tent'),before-5);
 assert.match(completeRepurpose(s,'rink'),/already complete/);
 assert.equal(quantity(s,'small-tent'),before-5);
 assert.equal(s.points,300);
 assert.equal(reload(s).phase.majorProjects['repurpose:rink'].completed,true);
});

test('approved endgame production reaches 50 Food, 60 Water, 50 Hygiene, and 52 Happiness',()=>{
 const s=fresh();s.intro=6;setupGenerator(s,{fuel:5});restoreRoom(s,'maintenance');
 provide(s,infrastructureMaterials['central-hvac']);receive(s,'tools');completeInfrastructureProject(s,'central-hvac');
 restoreRoom(s,'atrium');completed(s,'repurpose:fountain');
 for(const id of ['entrance','rink','supermarket','department','food','cinema','arcade','restrooms1','restrooms2'])completed(s,'repurpose:'+id);
 for(const id of ['restrooms1','restrooms2'])restoreRoom(s,id);
 roomState(s,'cinema').done.electrical=true;
 roomState(s,'food').installed['dining-set']=5;
 roomState(s,'entrance').done={...roomState(s,'entrance').done,electrical:true};
 assert.equal(foodRate(s),50);
 assert.equal(waterRate(s),60);
 assert.equal(restroomHygiene(s),50);
 assert.equal(communityResources(s).happiness,52);
 for(let n=0;n<50;n++)phase(s).workers['Survivor '+n]={name:'Survivor '+n,shortages:{}};
 const result=assessment(s);
 for(const need of ['food','water','hygiene','happiness'])assert.equal(result.available[need],{food:50,water:60,hygiene:50,happiness:52}[need]);
 assert.equal(result.provided.food,50);
 assert.equal(result.provided.water,50);
 assert.equal(result.provided.hygiene,50);
 assert.equal(result.provided.happiness,50);
});

test('daily facility production deposits once and pauses when central power and heating fail',async()=>{
 const {resolveDay}=await import('../campaign.mjs');
 const s=fresh();s.setupActive=false;setupGenerator(s,{fuel:1});
 restoreRoom(s,'maintenance');provide(s,infrastructureMaterials['central-hvac']);receive(s,'tools');
 completeInfrastructureProject(s,'central-hvac');restoreRoom(s,'atrium');completed(s,'repurpose:fountain');
 for(const id of ['supermarket','food','restrooms1','restrooms2'])completed(s,'repurpose:'+id);
 restoreRoom(s,'restrooms1');restoreRoom(s,'restrooms2');
 assert.equal(foodRate(s),50);assert.equal(waterRate(s),60);assert.equal(restroomHygiene(s),50);
 phase(s).minute=rules.end;
 assert.equal(resolveDay(s),true);
 assert.equal(quantity(s,'food'),50);assert.equal(quantity(s,'water'),60);
 assert.equal(phase(s).results.log.produced.food,50);assert.equal(phase(s).results.log.produced.water,60);
 assert.equal(resolveDay(s),false);
 const saved=reload(s);
 assert.equal(quantity(saved