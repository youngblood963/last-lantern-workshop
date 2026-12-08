import {circuits,fountainActive} from './utilities.mjs?v=self-sufficiency-1';
import {restrooms,restorable,plumbing,repairKeys,rewards,bulbTarget,lightingMaterials,restroomFixtures,cleaningOnly,downstairsConcourse,publicStructure,openFloor,needsEntry,retailPrototype,retailRestored,retailRepairs,retailFinishes} from './infrastructure.mjs?v=self-sufficiency-1';
import {placements,rememberPlacement,validPosition,positionOccupied,placementBounds} from './placement.mjs?v=pixel-prototype-1';
import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {items,salvage} from './data/items.mjs?v=self-sufficiency-1';
import {receive} from './economy.mjs?v=pixel-prototype-1';
import {projects,projectList,quantity,toolQuantity,requirements,locationAllowed} from './restoration.mjs?v=pixel-prototype-1';
import {rules,phase,formatTime,roomState,cleaned,cleanKeys,cleaningKeys,furnishings,take,produce,notice,arrivals,actionAllowed,canFurnish,canPlaceBedding,resolveDay,scouted,assessment,foodRate,waterRate,restroomHygiene,capacity,logEvent,population} from './campaign.mjs?v=self-sufficiency-1';
import {completeMajorProjects,locationCompleted,locationProjects} from './major-projects.mjs?v=self-sufficiency-1';

const taskRows=[
 ['debris','Clear debris','Janitor',{}],['garbage','Remove garbage','Janitor',{'garbage-bag':1}],
 ['graffiti','Remove graffiti','Janitor',{remover:1}],['sanitize','Sanitize interior','Janitor',{cleaning:1}],
 ['bulb','Restore overhead lighting','Electrician',{tube:1}],['electrical','Repair electrical wiring','Electrician',{'electrical-kit':1,wire:1}],
 ['walls','Repair Walls','Carpenter',{'joint-compound':1},['tools']],
 ['clear-room','Clear Room','General laborer',{}],
 ['ceiling','Replace Ceiling Tiles','Carpenter',{'ceiling-tile':1},['tools']],
 ['flooring','Install Flooring','Carpenter',{flooring:1},['tools']],
 ['lock','Replace the door lock','Carpenter',{lockset:1}],['paint','Paint walls','Painter',{'paint-white':1,brush:1}],
 ['plumbing','Repair plumbing','Plumber',{pipe:1,'plumbing-kit':1}],['fountain','Restore the fountain','Plumber',{hardware:1},['tools']],
 ...Object.entries(restroomFixtures).map(([key,fixture])=>[key,fixture.label,'Plumber',{pipe:1,'plumbing-kit':1}]),
 ['entrance-doors','Repair entrance doors','Carpenter',{hardware:2,lumber:2},['tools']],
 ['entrance-windows','Repair entrance windows','Carpenter',{glass:2,hardware:1},['tools']],
 ['escalator-repair','Repair escalator steps and rails','Mechanic',{hardware:2,'electrical-kit':1},['tools']],
 ['bed','Build and install bed','Carpenter',{lumber:3,hardware:1},['tools']],['bunk','Build and install bunk bed','Carpenter',{lumber:5,hardware:2},['tools']],
 ['plant','Plant seeds','Farmer',{seeds:1}],['harvest','Harvest crop','Farmer',{}],['cook','Prepare food','Cook',{}],
 ['guard','Stand security watch','Security guard',{}],['scout','Scavenge outside the mall','General laborer',{}],['scout-fuel','Salvage Fuel outside the mall','General laborer',{}]
];
export const facilities={
 residential:['Residential quarters',{lumber:1},'Repaired room',()=>true],
 dormitory:['Dormitory',{lumber:2,hardware:1},'Installed bedding', (state,id)=>Object.keys(roomState(state,id).installed).some(item=>furnishings[item]?.[0]==='shelter'&&furnishings[item][1]>0)],
 kitchen:['Community kitchen',{hardware:2},'Repaired plumbing',(state,id)=>plumbing(id)&&roomState(state,id).done.plumbing],
 garden:['Indoor garden',{lumber:2},'Installed planter',(state,id)=>roomState(state,id).installed.planter],
 recreation:['Recreation room',{lumber:2},'Installed entertainment',(state,id)=>roomState(state,id).installed.entertainment],
 workshop:['Workshop',{lumber:2,hardware:1},'Working electrical service',(state,id)=>roomState(state,id).done.electrical],
 security:['Security station',{hardware:2},'Repaired lock',(state,id)=>roomState(state,id).done.lock],
 storage:['Storage facility',{lumber:2},'Clean and sanitized room',()=>true]
};
const base=Object.fromEntries(taskRows.map(([key,label,profession,materials,tools=[]])=>[key,{key,label,profession,materials,tools,duration:key}]));
const legacyDuration={'food-debris':'debris','food-tables':'sanitize','food-graffiti':'graffiti','food-paint':'paint','food-seating':'furniture','pizza-glass':'furniture','pizza-graffiti':'graffiti','pizza-paint':'paint'};
export function task(state,id,key,color,count=1){
 if(projects[key]?.location===id){
  const project=projects[key];
  const rows=requirements(state,project,color);
  const duration=legacyDuration[key];
  const profession=base[duration]?.profession||'Carpenter';
  return {key,label:project.name,profession,duration,project,color,materials:Object.fromEntries(rows.filter(r=>r.consumed&&r.id).map(r=>[r.id,r.count])),tools:rows.filter(r=>!r.consumed).map(r=>r.id)};
 }
 if(key.startsWith('study:')){
  const book=key.slice(6);
  if(items[book]?.skill)return {key,book,label:'Read '+items[book].name,duration:'study',materials:{},tools:[book]};
 }
 if(key.startsWith('lamp:')){
  const bulb=key.slice(5);
  if(['bulb','colored-bulb'].includes(bulb))return {key,bulb,label:'Fit '+items[bulb].name,duration:'bulb',materials:{[bulb]:1},tools:[]};
 }
 if(key.startsWith('install:')){
  const item=key.slice(8);
  if(furnishings[item]){
   const materials={[item]:1};
   if(items[item]?.installWater)materials.water=items[item].installWater;
   return {key,label:'Install '+items[item].name,duration:furnishings[item][2],materials,item,tools:[]};
  }
 }
 if(key.startsWith('facility:')){
  const facility=key.slice(9),entry=facilities[facility];
  if(entry)return {key,label:'Establish '+entry[0],profession:'Carpenter',duration:'facility',materials:entry[1],facility,tools:['tools']};
 }
 if(key==='bulb'){
  const room=phase(state).rooms[id];
  const target=bulbTarget(id);
  const installed=room?.done.bulb?target:Math.min(target,room?.bulbsInstalled||0);
  return {...base.bulb,label:'Lighting restoration · '+installed+'/'+target+' lights installed',count,remaining:target-installed,materials:lightingMaterials(id,installed,count)};
 }
 if(key==='cook')return {...base.cook,materials:{[quantity(state,'produce')?'produce':'ingredients']:1}};
 if(key==='flooring')return {...base.flooring,color};
 if(key==='paint'&&color?.startsWith('paint-'))return {...base.paint,materials:{[color]:1,brush:1},color};
 return base[key];
}
export const usableStore=id=>restorable(id);
export const repairComplete=(state,id)=>repairKeys(id).every(key=>phase(state).rooms[id]?.done[key]||(key==='paint'&&state.projects[id+'-paint']));
export function restorationAvailable(state,id){
 if(locationCompleted(state,id))return false;
 if(retailPrototype(id))return !retailRestored(state,id);
 const room=phase(state).rooms[id]||{done:{},facility:null};
 if(!restorable(id)&&id!=='atrium')return projectList(id).some(project=>!state.projects[project.id]);
 if(id==='maintenance')return cleaned(state,'service')&&(!repairComplete(state,id)||!phase(state).majorProjects?.['central-hvac']?.completed);
 const unfinishedCleaning=cleaningKeys(id).some(key=>{
  const legacy=id==='food'&&key==='debris'?'food-debris':id==='food'&&key==='sanitize'?'food-tables':id+'-graffiti';
  const legacyTask=(key==='graffiti'||id==='food'&&['debris','sanitize'].includes(key))&&projects[legacy];
  return !room.done[key]&&!(legacyTask&&state.projects[legacy]);
 });
 const unfinishedRepair=repairKeys(id).some(key=>!room.done[key]&&!(key==='paint'&&state.projects[id+'-paint']));
 const unfinishedProject=projectList(id).some(project=>!state.projects[project.id]);
 const ongoingFacility=Boolean(room.facility);
 const repeatablePaint=Boolean(room.done.paint||state.projects[id+'-paint']);
 const ownedFurnishing=Object.keys(furnishings).some(item=>quantity(state,item)>0);
 const installedFurnishing=Object.values(room.installed||{}).some(count=>count>0);
 const furnishingOpportunity=canFurnish(state,id)&&(ownedFurnishing||installedFurnishing);
 const majorProjectOpportunity=Boolean(locationProjects[id]&&!locationCompleted(s