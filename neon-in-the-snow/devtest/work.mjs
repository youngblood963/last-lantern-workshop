import {cosmeticKeys,cosmeticStandards} from './cosmetic-labor.mjs';
import {furnishingLabor} from './furnishing-labor.mjs';
import {utilityEquipment,gardenReady,kitchenReady,workshopReady,storageReady,securityReady} from './room-equipment.mjs';
import {locationScale} from './data/location-scale.mjs';
import {availableHelpers,restorationCrewPlan,recordLabor} from './labor.mjs';
import {powerControlLocation,relatedRestoration} from './mall-routes.mjs';
import {circuits,fountainActive} from './utilities.mjs?v=pixel-prototype-1';
import {restrooms,washroomFixtures,restorable,escalatorRepair,plumbing,foodCourtVendor,wallRepair,repairKeys,rewards,bulbTarget,lightingMaterials,restroomFixtures,cleaningOnly,downstairsConcourse,publicStructure,openFloor,needsEntry,retailPrototype,retailRestored,retailRepairs} from './infrastructure.mjs?v=pixel-prototype-1';
import {placements,rememberPlacement,validPosition,positionOccupied,placementBounds} from './placement.mjs?v=pixel-prototype-1';
import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {items} from './data/items.mjs?v=pixel-prototype-1';
import {receive} from './economy.mjs?v=pixel-prototype-1';
import {projects,projectList,quantity,toolQuantity,requirements,locationAllowed} from './restoration.mjs?v=pixel-prototype-1';
import {rules,phase,formatTime,roomState,cleaned,cleanKeys,cleaningKeys,furnishings,take,produce,notice,arrivals,actionAllowed,canFurnish,canPlaceBedding,resolveDay,scouted,depositScavengedSupplies,assessment,foodRate,waterRate,restroomHygiene,capacity,logEvent,population} from './campaign.mjs?v=pixel-prototype-1';
import {prepareProjectShift,recordProjectShift,completeMajorProjects,locationCompleted,locationProjects,projectDefinitions,locationRestored} from './major-projects.mjs?v=self-sufficiency-1';

const taskRows=[
 ['debris','Clear debris','Janitor',{}],['garbage','Remove garbage','Janitor',{'garbage-bag':1}],
 ['graffiti','Remove graffiti','Janitor',{remover:1}],['sanitize','Sanitize interior','Janitor',{cleaning:1}],
 ['bulb','Restore overhead lighting','Electrician',{tube:1}],['electrical','Repair electrical wiring','Electrician',{'electrical-kit':1,wire:1}],
 ['walls','Repair Walls','Carpenter',{'joint-compound':1},['tools']],
 ['clear-room','Clear Room','General laborer',{}],
 ['ceiling','Replace Ceiling Tiles','Carpenter',{'ceiling-tile':1},['tools']],
 ['flooring','Install Flooring','Carpenter',{flooring:1},['tools']],
 ['lock','Replace the door lock','Carpenter',{lockset:1}],['paint','Paint walls','Painter',{'paint-white':1,brush:1}],
 ['plumbing','Repair plumbing','Plumber',{pipe:1,'plumbing-kit':1}],
 ...Object.entries(restroomFixtures).map(([key,fixture])=>[key,fixture.label,'Plumber',{pipe:1,'plumbing-kit':1}]),
 ['entrance-doors','Repair entrance doors','Carpenter',{hardware:2,lumber:2},['tools']],
 ['entrance-windows','Repair entrance windows','Carpenter',{glass:2,hardware:1},['tools']],
 ['escalator-repair','Rehabilitate Escalator','Mechanic',escalatorRepair.materials,['tools']],
 ['bed','Build and install bed','Carpenter',{lumber:3,hardware:1},['tools']],['bunk','Build and install bunk bed','Carpenter',{lumber:5,hardware:2},['tools']],
 ['plant','Plant seeds','Farmer',{seeds:1}],['harvest','Harvest crop','Farmer',{}],['cook','Prepare food','Cook',{}],
 ['guard','Stand security watch','Security guard',{}],['scout','Scavenge outside the mall','General laborer',{}],['scout-fuel','Salvage Fuel outside the mall','General laborer',{}]
];
const base=Object.fromEntries(taskRows.map(([key,label,profession,materials,tools=[]])=>[key,{key,label,profession,materials,tools,duration:key}]));
const legacyDuration={'food-debris':'debris','food-tables':'sanitize','food-graffiti':'graffiti','food-paint':'paint','pizza-graffiti':'graffiti','pizza-paint':'paint'};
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
 if(key==='bulb'){
  const room=phase(state).rooms[id];
  const target=bulbTarget(id);
  const installed=room?.done.bulb?target:Math.min(target,room?.bulbsInstalled||0);
  return {...base.bulb,label:'Lighting restoration · '+installed+'/'+target+' lights installed',count,remaining:target-installed,materials:lightingMaterials(id,installed,count)};
 }
 if(key==='cook')return {...base.cook,materials:{[quantity(state,'produce')?'produce':'ingredients']:1}};
 if(key==='walls'&&wallRepair(id))
  return {...base.walls,materials:{'joint-compound':{small:1,medium:2,large:4}[locationScale[id]]}};
 if(key==='flooring')return {...base.flooring,color};
 if(key==='paint'&&color?.startsWith('paint-'))return {...base.paint,materials:{[color]:1,brush:1},color};
 return base[key];
}
export const usableStore=id=>restorable(id);
export const repairComplete=(state,id)=>repairKeys(id).every(key=>phase(state).rooms[id]?.done[key]);
export function restorationAvailable(state,id){
 if(locationCompleted(state,id))return false;
 if(retailPrototype(id))return !retailRestored(state,id)||cosmeticKeys(id).length>0;
 const room=phase(state).rooms[id]||{done:{},facility:null};
 const majorProject=projectDefinitions.find(project=>project.location===id&&project.id!=='mall-accessibility'&&!phase(state).majorProjects?.[project.id]?.completed);
 if(!restorable(id)&&id!=='atrium')return projectList(id).some(project=>!state.projects[project.id])||Boolean(majorProject&&locationRestored(state,id));
 if(id==='maintenance')return cleaned(state,'service')&&(cosmeticKeys(id).length>0||!repairComplete(state,id)||Boolean(majorProject&&locationRestored(state,id)));
 const unfinishedCleaning=cleaningKeys(id).some(key=>{
  const legacy=id==='food'&&key==='debris'?'food-debris':id==='food'&&key==='sanitize'?'food-tables':id+'-graffiti';
  const legacyTask=(key==='graffiti'||id==='food'&&['debris','sanitize'].includes(key))&&projects[legacy];
  return !room.done[key]&&!(legacyTask&&state.projects[legacy]);
 });
 const unfinishedRepair=repairKeys(id).some(key=>!room.done[key]);
 const unfinishedProject=projectList(id).some(project=>!state.projects[project.id]);
 const ongoingFacility=Boolean(room.facility);
 const cosmeticAccess=cosmeticKeys(id).length>0;
 const ownedFurnishing=Object.keys(furnishings).some(item=>quantity(state,item)>0);
 const installedFurnishing=Object.values(room.installed||{}).some(count=>count>0);
 const furnishingOpportunity=canFurnish(state,id)&&(ownedFurnishing||installedFurnishing);
 return unfinishedCleaning||unfinishedRepair||unfinishedProject||ongoingFacility||cosmeticAccess||furnishingOpportunity||Boolean(majorProject&&(locationRestored(state,id)||id==='atrium'&&cleaned(state,id)&&repairComplete(state,id)));
}
const fittedLamps=room=>Object.values(room.lampBulbs||{}).reduce((sum,count)=>sum+count,0);
const pendingLamps=(state,id)=>Object.values(phase(state).workers).filter(w=>w.job?.room===id&&w.job.spec.bulb).length;
const repeatable=new Set(['plant','harvest','cook','scout','scout-fuel','guard','bed','bunk','paint']);
function tradeTimeRate(state,spec){
 if(!['Electrician','Plumber','Mechanic','Carpenter','Painter'].includes(spec.profession))return 1;
 if(locationCompleted(state,'department'))return .5;
 return Object.values(phase(state).rooms).some(workshopReady) ? .8 : 1;
}

export function workCrewPlan(state,id,spec,{solo=false}={}){
 return restorationCrewPlan(state,id,spec,{solo,tradeRate:tradeTimeRate(state,spec)});
}

export function minutesFor(state,id,spec){
 const cosmetic=cosmeticWorkPlan(state,id,spec);
 if(cosmetic)return cosmetic.minutes;
 const crew=workCrewPlan(state,id,spec);
 if(crew)return crew.minutes;
 if(spec.item&&furnishingLabor[spec.item])return furnishingLabor[spec.item][0];
 let duration=rules.duration[spec.duration]*tradeTimeRate(state,spec);
 if(spec.key==='cook'&&(roomState(state,id).facility==='kitchen'||roomState(state,id).installed?.['commercial-cookware-set']))duration*=.75;
 return duration===0?0:Math.max(1,Math.ceil(duration))*(spec.count||1);
}
export function cosmeticWorkPlan(state,id,spec){
 const key=spec?.duration,standard=cosmeticStandards[key]?.[locationScale[id]];
 if(!standard||!cosmeticKeys(id).includes(key))return null;
 const [base,standardCrew]=standard,helpers=availableHelpers(state,standardCrew-1);
 const stored=phase(state).cosmeticWork?.[id]?.[key];
 const remaining=stored?.remaining??Math.ceil(base*tradeTimeRate(state,spec))*standardCrew;
 return {key,standardCrew,helpers,remaining,stored,minutes:Math.ceil(remaining/(helpers.length+1))};
}

function cosmeticProblem(state,id,spec,plan){
 if(!plan)return 'This improvement is not available at this location.';
 if(!cleaned(state,id==='maintenance'?'service':id))return 'Finish cleaning this room first.';
 if(retailPrototype(id)&&!retailRestored(state,id))return 'Clear the room before restoring the finishes.';
 if(Object.values(phase(state).workers).some(worker=>worker.job?.room===id&&worker.job.spec?.duration===plan.key))
  return 'An older work order is still in progress.';
 if(plan.stored)return '';
 if(plan.key==='paint'&&!items[spec.color]?.color)return 'Choose a paint color.';
 if(plan.key==='flooring'&&!['tile','carpet'].includes(spec.color))return 'Choose tile or carpet.';
 if((plan.key!=='paint'||retailPrototype(id))&&phase(state).rooms[id]?.done?.[plan.key])return 'Completed';
 const missing=Object.entries(spec.materials).filter(([item,n])=>quantity(state,item)<n).map(([item])=>items[item].name);
 for(const tool of spec.tools)if(!toolQuantity(state,tool))missing.push(items[tool].name);
 return missing.length?'Missing supplies: '+missing.join(', ')+'.':'';
}

export function problem(state,id,spec,name,{devtest=false}={}){
 if(!spec)return 'Unknown task.';
 if(id==='maintenance'&&!repairKeys(id).includes(spec.key)&&!cosmeticKeys(id).includes(spec.duration))return 'Use the Employee Service Corridor for cleaning and the Maintenance Center for infrastructure repairs.';
 if(id==='maintenance'&&!cleaned(state,'service'))return 'Clean the Employee Service Corridor first.';
 const p=phase(state),worker=p.workers[name];
 if(p.results)return 'Review daily results first.';
 if(name&&(!worker||worker.job||worker.guard))return 'That worker is unavailable.';
 if(!name&&!devtest&&(state.era!=='future'||(state.location!==id&&!relatedRestoration(state.location).includes(id))||(needsEntry(id)&&!state.inside)))return 'Go inside this location in the future.';
 if(['scout','scout-fuel','guard'].includes(spec.key)&&!name)return 'Assign a survivor.';
 if(['scout','scout-fuel'].includes(spec.key))return '';
 if(spec.book){
  if(!worker)return 'Choose a survivor to read the book.';
  const skill=items[spec.book].skill;
  if(worker.profession===skill||worker.skills?.includes(skill)||(skill==='Gardener'&&worker.profession==='Farmer'))return 'This survivor already has the skill.';
  const inUse=Object.values(p.workers).filter(w=>w.job?.spec.book===spec.book).length;
  return quantity(state,spec.book)>inUse?'':'Bring an available copy of the book.';
 }
 if(spec.key==='plumbing'&&!plumbing(id))return 'This location has no plumbing. Restore a restroom or a plumbed shop for running water.';
 if(Object.hasOwn(cosmeticStandards,spec.duration)&&!devtest){
  if(name)return 'Lead this optional project at the site.';
  return cosmeticProblem(state,id,spec,cosmeticWorkPlan(state,id,spec));
 }
 if(!spec.project&&!usableStore(id)&&!(id==='food'&&spec.key==='cook'))return 'Choose an existing restoration location.';
 if(spec.project&&!name&&!devtest&&!locationAllowed(state,spec.project))return 'Visit the project location first.';
 const room=roomState(state,id);
 if(spec.key==='clear-room'&&!retailPrototype(id))return 'This task is currently available only at Pixel Planet.';
 if(retailPrototype(id)){
  if(['bed','bunk'].includes(spec.key))return 'This room is reserved for the restoration and furnishings prototype.';
  if(spec.key==='clear-room'&&!retailRepairs.every(key=>room.done[key]))return 'Complete the lighting, wiring, lock and wall repairs first.';
  if(spec.key==='flooring'&&!['tile','carpet'].includes(spec.color))return 'Choose tile or carpet.';
  if(spec.item&&!retailRestored(state,id))return 'Complete functional restoration before placing furnishings manually.';
  if(spec.key==='paint'&&!items[spec.color]?.color)return 'Choose a paint color.';
  if(spec.item&&placements(state,id).length>=9)return 'Remove a furnishing before placing another.';
 }
 if(['entrance-doors','entrance-windows'].includes(spec.key)&&id!=='entrance')return 'This repair is only available at the Main Entrance.';
 if(spec.key==='walls'&&!wallRepair(id))return 'This location has no wall repair task.';
 if(cleaningOnly(id)&&!cleanKeys.includes(spec.key)&&spec.key!=='walls')return 'This location supports cleaning only.';
 if(id==='docks'&&spec.key!=='debris')return 'Clear debris to open the Loading Docks storage area.';
 if(publicStructure(id)&&!cleanKeys.includes(spec.key)&&!repairKeys(id).includes(spec.key))return 'This public structure supports cleaning and its listed repairs.';
 if(downstairsConcourse(id)&&!cleanKeys.includes(spec.key)&&!repairKeys(id).includes(spec.key))return 'This concourse supports cleaning, overhead lighting, wiring and paint.';
 if(restroomFixtures[spec.key]&&(!washroomFixtures(id)||!cleaned(state,id)||!room.done.plumbing))return 'Clean this restroom and complete its plumbing first.';
 if(spec.key==='bulb'&&(!Number.isSafeInteger(spec.count)||spec.count<1||spec.count>spec.remaining))return spec.remaining?'Choose a valid number of lights.':'Completed';
 if(spec.key==='fountain'&&(id!=='atrium'||!room.done.plumbing))return 'Complete the atrium plumbing repair first.';
 if(spec.bulb&&fittedLamps(room)+pendingLamps(state,id)>=(room.installed.lamp||0))return 'Install an empty floor lamp first.';
 if(restrooms(id)&&(spec.item||(!cleanKeys.includes(spec.key)&&!repairKeys(id).includes(spec.key))))return 'Restrooms support cleaning and infrastructure repairs only.';
 if(!devtest&&locationCompleted(state,id)&&(spec.project||repairKeys(id).includes(spec.key)||cleanKeys.includes(spec.key)))return 'This major project is complete.';
 if(!devtest&&!spec.project&&id!=='food'&&id!=='maintenance'&&!cleanKeys.includes(spec.key)&&!cleaned(state,id))return 'Finish cleaning this room first.';
 if(spec.project&&(state.projects[spec.key]||(spec.key===id+'-graffiti'&&room.done.graffiti)||(spec.key===id+'-paint'&&room.done.paint))||(!repeatable.has(spec.key)&&!spec.item&&room.done[spec.key])||(spec.key==='graffiti'&&state.projects[id+'-graffiti']))return 'Completed';
 if(spec.project?.paint&&!spec.color)return 'Choose a paint color.';
 if(spec.key==='cook'&&!kitchenReady(room,id))return 'Install cooking equipment and restore the required utilities first.';
 if(spec.key==='guard'&&!securityReady(room))return 'Establish a security station first.';
 const cleaningKey=cleanKeys.includes(spec.duration)?spec.duration:null;
 if(Object.values(p.workers).some(w=>w.job?.room===id&&(
   (cleaningKey&&(w.job.spec?.duration===cleaningKey||w.job.key===cleaningKey))||w.job.key===spec.key||(['graffiti','paint'].some(root=>[spec.key,w.job.key].every(k=>k===root||k===id+'-'+root))))))return 'Already assigned.';
 if(spec.key==='plant'&&(!room.installed.planter||room.crop))return room.crop?'A crop is already growing.':'Install a planter first.';
 if(spec.key==='harvest'&&(!room.crop||state.day<room.crop.ready))return room.crop?'Ready on day '+room.crop.ready+'.':'Plant a crop first.';
 if(['plant','harvest'].includes(spec.key)&&!gardenReady(room))return 'Install a planter first.';
 const crew=workCrewPlan(state,id,spec,{solo:Boolean(worker)});
 if((!devtest||worker)&&crew?.blocked){
  if(crew.standardCrew===2)return 'This entrance repair requires one eligible survivor to assist you.';
  const labels={electrical:'wiring',plumbing:'plumbing',walls:'wall'};
  if(spec.key==='escalator-repair')return 'Escalator rehabilitation requires two eligible survivors to assist you.';
  return 'Large '+labels[spec.key]+' repair requires two eligible survivors to assist you.';
 }
 if(!devtest&&spec.item&&(furnishingLabor[spec.item]?.[1]||1)>1&&!availableHelpers(state,1).length)
  return 'This placement requires one available survivor to assist you.';
 if(!devtest){
  const missing=Object.entries(spec.materials).map(([item,count])=>[item,count-quantity(state,item)]);
  for(const tool of spec.tools)missing.push([tool,1-toolQuantity(state,tool)]);
  const requirements=missing.filter(([,count])=>count>0);
  if(requirements.length)return 'Missing '+requirements.map(([item,count])=>count+' '+item.replaceAll('-',' ')).join(', ')+'. Bring the required supplies before starting.';
 }
 return '';
}
export function recordLegacy(state){
 const p=phase(state);
 for(const key of Object.keys(state.projects)){
  if(projects[key])p.accomplished[key==='pizza-graffiti'?'pizza:graffiti':key==='pizza-paint'?'pizza:paint':key]=true;
 }
 arrivals(state);
}
function award(state,key,value){
 const p=phase(state);
 if(!value||p.accomplished[key])return 0;
 p.accomplished[key]=true;
 state.points+=value;
 p.dayLog.rp+=value;
 return value;
}
function finish(state,id,spec,worker){
 const p=phase(state),room=roomState(state,id);
 const {key,item,project}=spec;
 const before=capacity(state,id);
 let rp=0;
 if(spec.book){
  (worker.skills??=[]).push(items[spec.book].skill);
  return worker.name+' learned '+items[spec.book].skill+'.';
 }else if(spec.bulb){
  const lamps=room.lampBulbs??={};
  lamps[spec.bulb]=(lamps[spec.bulb]||0)+1;
 }else if(project){
  state.projects[key]={visual:project.visual,color:spec.color||null};
  rp+=award(state,key.startsWith('pizza-')&&['graffiti','paint'].includes(key.slice(6))?'pizza:'+key.slice(6):key,project.reward);
 }else if(item||key==='bed'||key==='bunk'){
  const installed=item||key;
  rememberPlacement(state,id,installed,spec.position);
  room.installed[installed]=(room.installed[installed]||0)+1;
  rp+=award(state,'furnish:'+installed,rewards[installed]||rewards.furnishing);
 }else if(key==='plant')room.crop={ready:state.day+rules.cropDays};
 else if(key==='harvest'){
  delete room.crop;
  produce(state,'produce',rules.harvestYield*(worker?.profession==='Farmer'?rules.farmMultiplier:1));
 }else if(key==='cook')produce(state,'food',worker?.profession==='Cook'?rules.cookYield:rules.foodYield);
 else if(key==='scout')return scouted(state);
 else if(key==='scout-fuel'){depositScavengedSupplies(state,'fuel',2);return 'Recovered 2 Fuel from the wasteland. Deposited in the Community Chest at the Loading Docks.';}
 else if(key==='bulb'){
  room.bulbsInstalled=(room.bulbsInstalled||0)+(spec.count||1);
  if(room.bulbsInstalled<bulbTarget(id)){
   const progress='Lighting restoration: '+room.bulbsInstalled+'/'+bulbTarget(id)+' lights installed.';
   p.dayLog.restored.push(mall[id].name+' · '+progress);
   return progress;
  }
  room.done.bulb=true;
  rp+=award(state,id+':bulb',rewards.bulb);
 }
 else{
  room.done[key]=spec.color||true;
  const awardKey=id==='food'&&key==='paint'?'food-paint':id+':'+key;
  rp+=award(state,awardKey,(restroomFixtures[key]?.rp||rewards[key]));
 }
 const restoration=project||item||rewards[key]||restroomFixtures[key];
 const effects=[];
 if(restoration){
  if(id!=='maintenance'&&cleaned(state,id)&&!p.accomplished[id+':cleaned']){
   rp+=award(state,id+':cleaned',rewards.cleaned);
   effects.push('Cleaning complete. Repair phase unlocked.');
   logEvent(state,'Completed cleaning '+mall[id].name+'.');
   if(!p.accomplished[id+':cleaned-happiness']){
    p.accomplished[id+':cleaned-happiness']=true;
    const reward=population(state);
    p.dailyHappiness=(p.dailyHappiness||0)+reward;
    effects.push('+'+reward+' Happiness today for the community.');
   }
  }
  if(retailRestored(state,id)&&!p.accomplished[id+':restored']){
   rp+=award(state,id+':restored',rewards.repaired);
   effects.push('Room fully restored. Furnishings unlocked.');
  }
  if(id!=='maintenance'&&restorable(id)&&repairKeys(id).length&&repairComplete(state,id)&&!p.accomplished[id+':repaired']){
   rp+=award(state,id+':repaired',rewards.repaired);
   effects.push('Repairs complete.');
   logEvent(state,'Completed repairs at '+mall[id].name+'.');
  }
  for(const completed of completeMajorProjects(state)){
   rp+=completed.awardedRp;
   effects.push('MAJOR PROJECT COMPLETED · '+completed.title+' · +'+completed.awardedRp+' RP.');
  }
  const after=capacity(state,id);
  for(const need of ['shelter','warmth','security','happiness'])if(after[need]>before[need])effects.push('+'+(after[need]-before[need])+' '+(need==='shelter'?'bedding':need));
  if(key==='plumbing'&&id!=='atrium'&&!washroomFixtures(id))effects.push('+'+rules.waterYield+' Water/day');
  if(washroomFixtures(id)&&cleaned(state,id)&&repairKeys(id).every(required=>room.done[required]))effects.push('+5 Water/day · +5 Hygiene/day');
  if(key==='fountain')effects.push(fountainActive(state)?'+25 Water/day · +2 Happiness':'Requires the Central Generator to operate.');
  if(rp)effects.push('+'+rp+' RP');
  p.dayLog.restored.push(mall[id].name+' · '+spec.label+(rp?' · +'+rp+' RP':''));
  if(['plumbing','electrical','bulb'].includes(key))logEvent(state,mall[id].name+' · '+spec.label+' completed.');
  arrivals(state);
 }
 if(cleaningKeys(id).includes(key)||spec.project||key==='cook'||key==='harvest')autoPlaceCommunityGoods(state);
 return spec.label+' complete.'+(effects.length?' '+effects.join(' · '):'');
}
export function forecast(state){
 const simulated=structuredClone(state),p=phase(simulated);
 const minutes=rules.end-p.minute;
 for(const worker of Object.values(p.workers)){
  const job=worker.job;
  if(job&&job.left<=minutes&&job.key!=='scout')finish(simulated,job.room,job.spec,worker);
 }
 const summary=assessment(simulated);
 const production={food:foodRate(simulated)+quantity(simulated,'food')-quantity(state,'food'),water:waterRate(simulated),hygiene:restroomHygiene(simulated)};
 const scheduled=Object.values(p.workers).filter(w=>w.job&&['harvest','cook','scout','scout-fuel','plumbing','fountain'].includes(w.job.key)).map(w=>w.name+' · '+w.job.spec.label+' · '+w.job.left+' min remaining');
 for(const [id,room] of Object.entries(p.rooms))if(room.crop)scheduled.push(mall[id].name+' · Harvest Day '+room.crop.ready);
 const available={...summary.available};
 return {...summary,available,production,scheduled};
}
const workforceMissions=['scout','scout-fuel'];
export function setWorkforce(state,valuables,fuel){
 const p=phase(state);
 if(state.setupActive||p.results||![valuables,fuel].every(n=>Number.isSafeInteger(n)&&n>=0)||
    valuables+fuel>Object.keys(p.workers).length)return false;
 p.workforce={scout:valuables,'scout-fuel':fuel};
 scheduleWorkforce(state);
 return true;
}

export function scheduleWorkforce(state,helpers=[]){
 const p=phase(state);
 if(!p.workforce||p.results||state.setupActive||p.minute>=rules.end)return;
 const workers=Object.values(p.workers);
 if(p.workforceShift?.day!==state.day){
  const active=workers.filter(worker=>workforceMissions.includes(worker.job?.key));
  p.workforceShift={day:state.day,assigned:Object.fromEntries(active.map(worker=>[worker.name,worker.job.key]))};
 }
 const assigned=p.workforceShift.assigned;
 let remaining=p.workforce.scout+p.workforce['scout-fuel']-Object.keys(assigned).length;
 const ready=workers.filter(worker=>!worker.job&&!worker.guard&&!helpers.includes(worker)&&!Object.hasOwn(assigned,worker.name));
 for(const key of workforceMissions){
  const already=Object.values(assigned).filter(mission=>mission===key).length;
  const count=Math.min(p.workforce[key]-already,remaining,ready.length);
  for(let i=0;i<count;i++){
   const worker=ready.shift();
   const spec=task(state,'food',key);
   if(problem(state,'food',spec,worker.name))continue;
   startWork(state,'food',key,{name:worker.name});
   assigned[worker.name]=key;
   remaining--;
  }
 }
}
export function advanceClock(state,minutes,helpers=[],projectId,applyWork){
 const p=phase(state);
 if(state.setupActive||p.results||!Number.isFinite(minutes)||minutes<0)return false;
 const startMinute=p.minute;
 const elapsed=Math.min(rules.end-p.minute,Math.floor(minutes));
 const target=p.minute+elapsed;
 if(elapsed>0)scheduleWorkforce(state,helpers);
 const active=Object.values(p.workers).filter(worker=>worker.job);
 for(const worker of helpers)recordLabor(worker,elapsed);
 for(const worker of active)recordLabor(worker,Math.min(worker.job.left,elapsed));
 const completed=active.filter(worker=>worker.job.left<=elapsed).sort((a,b)=>a.job.left-b.job.left);
 for(const worker of completed){
  const job=worker.job;
  p.minute=target-elapsed+job.left;
  delete worker.job;
  const message=worker.name+' · '+finish(state,job.room,job.spec,worker)+' ('+formatTime(p.minute)+')';
  p.dayLog.assignments.push(message);
  notice(state,'job-'+state.day+'-'+p.dayLog.assignments.length,message);
 }
 for(const worker of active)if(worker.job)worker.job.left-=elapsed;
 p.minute=target;
 if(applyWork)applyWork(elapsed);
 if(projectId&&recordProjectShift(state,projectId,elapsed))arrivals(state);
 processHourlyScavenging(state,startMinute,target);
 if(p.minute===rules.end)resolveDay(state);
 return true;
}
export function processHourlyScavenging(state,startMinute,endMinute,random=Math.random){
 const p=phase(state),project=p.majorProjects?.['repurpose:arcade'];
 if(state.setupActive||p.results||!project?.completed||endMinute<=startMinute)return 0;
 const dayStart=rules.start,dayEnd=rules.end;
 const start=Math.max(startMinute,dayStart,project.startedDay===state.day?project.startedMinute??dayStart:dayStart);
 const end=Math.min(endMinute,dayEnd);
 if(end<=start)return 0;
 p.scavengingProgressMinutes??=0;
 const elapsed=end-start,combined=p.scavengingProgressMinutes+elapsed,hours=Math.floor(combined/60);
 p.scavengingProgressMinutes=combined%60;
 for(let n=0;n<hours;n++){
  scouted(state,random);
  depositScavengedSupplies(state,'fuel',1);
 }
 return hours;
}
export function workProjectShift(state,id){
 const available=rules.end-phase(state).minute;
 if(available<=0)return 'Installation resumes during the next working day.';
 const shift=prepareProjectShift(state,id);
 if(!shift.ok)return shift.reason;
 const elapsed=Math.min(available,shift.job.remaining);
 advanceClock(state,elapsed,shift.helpers,id);
 return shift.job.remaining?'Installation paused · '+shift.job.remaining+' min remaining.':'Installation complete.';
}
export function timed(state,duration,action){
 if(!state.setupActive){const blocked=actionAllowed(state,duration);if(blocked)return blocked;}
 const cash=state.cash;
 const result=action();
 if(result===false)return 'Action unavailable here. Check the current location and requirements.';
 const delta=state.cash-cash;
 if(delta)phase(state).dayLog[delta>0?'earned':'spent']+=Math.abs(delta);
 advanceClock(state,duration);
 return typeof result==='string'?result:'';
}
function workCosmeticShift(state,id,spec,plan){
 const p=phase(state);
 const available=rules.end-p.minute;
 if(available<=0)return 'Continue during the next working day.';
 const jobs=(p.cosmeticWork??={})[id]??={};
 const job=plan.stored;
 if(!job){
  for(const [item,count] of Object.entries(spec.materials))take(state,item,count);
  jobs[plan.key]={spec,remaining:plan.remaining};
 }
 const work=jobs[plan.key];
 advanceClock(state,Math.min(available,plan.minutes),plan.helpers,undefined,elapsed=>{
  work.remaining=Math.max(0,work.remaining-elapsed*(1+plan.helpers.length));
  if(!work.remaining){
   delete jobs[plan.key];
   finish(state,id,work.spec,null);
  }
 });
 return work.remaining?'Work paused · '+work.remaining+' crew-min remaining.':'Improvement complete.';
}

export function startWork(state,id,key,{name,color,count,position,devtest=false}={}){
 if(state.setupActive&&!devtest)return 'Begin Day 1 before starting restoration or repairs.';
 const spec=task(state,id,key,color,count);
 const blocked=problem(state,id,spec,name,{devtest});
 if(blocked)return blocked;
 if(position){
  if(!spec.item||!validPosition(id,position)||positionOccupied(placements(state,id),position)||Object.values(phase(state).workers).some(w=>w.job?.room===id&&w.job.spec.position&&positionOccupied([w.job.spec.position],position)))return 'Choose a free, marked floor position.';
  spec.position=position;
 }
 const cosmetic=cosmeticWorkPlan(state,id,spec);
 if(cosmetic&&!devtest)return workCosmeticShift(state,id,spec,cosmetic);
 const worker=phase(state).workers[name];
 const crew=workCrewPlan(state,id,spec,{solo:Boolean(worker)});
 const duration=crew?crew.minutes:minutesFor(state,id,spec);
 const furnishingCrew=availableHelpers(state,(furnishingLabor[spec.item]?.[1]||1)-1);
 if(!worker&&!devtest){
  const blockedTime=actionAllowed(state,duration);
  if(blockedTime)return blockedTime;
 }
 const materials=devtest?[]:Object.entries(spec.materials);
 for(const [item,count] of materials)take(state,item,count);
 if(worker){
  if(key==='guard')worker.guard=id;
  else worker.job={room:id,key,spec,left:duration,materials};
  logEvent(state,worker.name+' began '+spec.label.toLowerCase()+'.');
  return worker.name+' assigned.';
 }
 const message=finish(state,id,spec,null);
 if(!devtest)advanceClock(state,duration,crew?.helpers??furnishingCrew);
 return message;
}

export function autoPlaceCommunityGoods(state){
 for(const entry of [...state.inventory]){
  const item=items[entry?.id];
  if(!item)continue;
  if(furnishings[item.id]){
   autoPlacePurchasedFurnishings(state,item.id,entry.quantity);
   continue;
  }
  if(!item.recreation||item.id==='baseball-bat')continue;
  // Keep related recreation equipment together where practical.
  const eligible=Object.keys(mall).filter(id=>canFurnish(state,id));
  const destination=eligible.find(id=>Object.keys(phase(state).rooms[id]?.recreation||{}).length)||eligible[0];
  const count=entry.quantity;
  if(!destination||!take(state,item.id,count))continue;
  const installed=roomState(state,destination).recreation??={};
  installed[item.id]=(installed[item.id]||0)+count;
 }
}

export function autoPlacePurchasedFurnishings(state,id,count=1){
 if(!furnishings[id]||!Number.isSafeInteger(count)||count<1)return [];
 const p=phase(state),placed=[];
 const entry=state.inventory.find(entry=>entry?.id===id);
 count=Math.min(count,(entry?.quantity||0)-(entry?.manualQuantity||0));
 const bedding=furnishings[id][0]==='shelter';
 const projectRooms=id==='planter'?['supermarket']:id==='entertainment'?['cinema','arcade']:bedding?['rink']:[];
 const cleanedRooms=Object.keys(mall).filter(roomId=>cleaned(state,roomId)&&(!retailPrototype(roomId)||bedding||id==='heater'));
 for(let n=0;n<count;n++){
  const pending=projectRooms.filter(roomId=>cleanedRooms.includes(roomId)&&!locationCompleted(state,roomId)&&
   !Object.keys(p.rooms[roomId]?.installed||{}).some(item=>bedding?furnishings[item]?.[0]==='shelter':item===id));
  const destinations=[...new Set([...pending,...cleanedRooms])];
  const destination=destinations.find(roomId=>{
   const list=placements(state,roomId);
   if(!cleaned(state,roomId)||!(bedding?canPlaceBedding(state,roomId):!locationCompleted(state,roomId)&&canFurnish(state,roomId))||list.length>=9)return false;
   const [left,right,top,bottom]=placementBounds(roomId);
   const points=[bottom,(top+bottom)/2,top].flatMap(y=>[left,(left+right)/2,right].map(x=>({x,y})));
   return points.some(point=>validPosition(roomId,point)&&!positionOccupied(list,point));
  });
  if(!destination||!take(state,id,1))break;
  const room=roomState(state,destination);
  if(items[id]?.installWater&&!take(state,'water',items[id].installWater)){
   // Preserve the purchase when its contextual installation requirement cannot be met.
   const inventory=state.inventory.find(entry=>entry?.id===id);
   if(inventory)inventory.quantity++;
   else state.inventory.push({id,quantity:1});
   break;
  }
  rememberPlacement(state,destination,id);
  room.installed[id]=(room.installed[id]||0)+1;
  const rp=award(state,'furnish:'+id,rewards[id]||rewards.furnishing);
  if(rp)p.dayLog.restored.push(mall[destination].name+' · Auto-placed '+items[id].name+' · +'+rp+' RP');
  if(rp)arrivals(state);
  placed.push(mall[destination].name);
 }
 return placed;
}
export function removeFurnishing(state,id,item,index){
 const room=roomState(state,id);
 if((retailPrototype(id)&&!retailRestored(state,id))||phase(state).results||state.era!=='future'||state.location!==id||(!state.inside&&!openFloor(id))||!room.installed[item]||(item==='planter'&&room.crop))return false;
 const list=placements(state,id);
 const slot=index??list.findIndex(entry=>entry.item===item);
 if(list[slot]?.item!==item)return false;
 if(item==='lamp'&&pendingLamps(state,id)&&fittedLamps(room)+pendingLamps(state,id)>=room.installed.lamp)return false;
 list.splice(slot,1);
 if(item==='lamp'&&fittedLamps(room)>=room.installed.lamp){
  const bulb=Object.keys(room.lampBulbs).find(key=>room.lampBulbs[key]>0);
  if(bulb)room.lampBulbs[bulb]--;
 }
 if(--room.installed[item]===0)delete room.installed[item];
 receive(state,item);
 if(retailPrototype(id)){
  const entry=state.inventory.find(entry=>entry?.id===item);
  entry.manualQuantity=(entry.manualQuantity||0)+1;
 }
 return true;
}

export function installUtilityEquipment(state,id,item){
 if(!utilityEquipment.includes(item)||state.era!=='future'||state.location!==id||!cleaned(state,id)||
   (needsEntry(id)&&!state.inside)||phase(state).results||state.setupActive)return false;
 const room=roomState(state,id);
 if(room.installed[item]||!take(state,item,1))return false;
 room.installed[item]=1;
 return true;
}

export function transferSupply(state,id,item,toStorage){
 const room=roomState(state,id);
 if(phase(state).results||state.era!=='future'||state.location!==id||(needsEntry(id)&&!state.inside)||!storageReady(room))return false;
 const stock=room.stock??={};
 if(toStorage){
  if(items[item]?.skill&&quantity(state,item)<=Object.values(phase(state).workers).filter(w=>w.job?.spec.book===item).length)return false;
  if(!take(state,item,1))return false;
  stock[item]=(stock[item]||0)+1;
 }else{
  if(!stock[item])return false;
  if(--stock[item]===0)delete stock[item];
  receive(state,item);
 }
 return true;
}

export function collectDockStorage(state){
 if(phase(state).results||state.era!=='future'||state.location!=='docks'||!cleaned(state,'docks'))return false;
 const p=phase(state);
 for(const [item,count] of Object.entries(p.dockStorage||{}))receive(state,item,count);
 p.dockStorage={};
 return true;
}

export function changeRecreation(state,id,item,placing){
 if(state.setupActive)return 'Begin Day 1 before setting up community recreation.';
 if(!items[item]?.recreation||state.era!=='future'||state.location!==id||(!state.inside&&!openFloor(id))||
    !canFurnish(state,id)||!cleaned(state,id)||phase(state).results)return 'Enter this cleaned room in the future to manage recreation.';
 const room=roomState(state,id),installed=room.recreation||{};
 if(!placing){
  if(!installed[item])return 'This item is not placed here.';
  delete installed[item];
  receive(state,item);
  return 'Removed '+items[item].name+' and returned it to inventory.';
 }
 if(installed[item])return 'This room already has '+items[item].name+'.';
 if(!quantity(state,item))return 'Bring '+items[item].name+' to this room first.';
 const duration=rules.duration.furniture;
 const blocked=actionAllowed(state,duration);
 if(blocked)return blocked;
 take(state,item,1);
 (room.recreation||={})[item]=1;
 advanceClock(state,duration);
 return 'Placement complete: '+items[item].name+'.';
}


export function manageGenerator(state,id){
 if(state.setupActive)return 'Begin Day 1 before installing or managing generators.';
 if(!circuits[id]||powerControlLocation(state.location)!==id||state.era!=='future'||phase(state).results)return false;
 const generators=phase(state).generators??={};
 if(generators[id]){
  generators[id].enabled=!generators[id].enabled;
  if(completeMajorProjects(state).length)arrivals(state);
  return 'Regional generator switched '+(generators[id].enabled?'on.':'off.');
 }
 if(!quantity(state,'generator'))return 'Bring a Portable Generator.';
 const blocked=actionAllowed(state,rules.duration.generator);
 if(blocked)return blocked;
 take(state,'generator',1);generators[id]={enabled:true};
 if(completeMajorProjects(state).length)arrivals(state);
 advanceClock(state,rules.duration.generator);
 return 'Regional generator installed.';
}

export function useMerchandise(state,id){
 const item=items[id];
 if(!item?.temporaryHappiness&&!item?.meal)return false;
 const duration=item.meal?rules.duration.entry:0;
 const blocked=actionAllowed(state,duration);
 if(blocked)return blocked;
 if(!take(state,id,1))return false;
 if(item.meal)for(const [resource,count] of Object.entries(item.meal))if(count)produce(state,resource,count);
 phase(state).dailyHappiness=(phase(state).dailyHappiness||0)+item.temporaryHappiness;
 if(duration)advanceClock(state,duration);
 return item.name+' used. +'+item.temporaryHappiness+' Happiness today.';
}
