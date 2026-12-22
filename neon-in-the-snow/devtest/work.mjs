import {stageOneStarted,stageOnePresent,stageOneRestore,stageOneTask,stageOneJob} from './stage-one.mjs';
import {fountainBenefit} from './data/major-projects.mjs';
import {laborCategories,eligibleWorkers,ensureAllocation,allocationDay,jobBudget} from './labor-allocation.mjs';
import {cosmeticKeys,cosmeticStandards} from './cosmetic-labor.mjs';
import {furnishingLabor} from './furnishing-labor.mjs';
import {utilityEquipment,gardenReady,kitchenReady,workshopReady,storageReady,securityReady} from './room-equipment.mjs';
import {locationScale} from './data/location-scale.mjs';
import {availableHelpers,restorationCrewPlan,recordLabor} from './labor.mjs';
import {powerControlLocation,relatedRestoration} from './mall-routes.mjs';
import {circuits,fountainActive} from './utilities.mjs?v=pixel-prototype-1';
import {restrooms,washroomFixtures,restorable,plumbing,foodCourtVendor,wallRepair,repairKeys,rewards,bulbTarget,ballastTarget,lightingMaterials,restroomFixtures,cleaningOnly,downstairsConcourse,publicStructure,openFloor,needsEntry,retailPrototype,retailRestored,retailRepairs} from './infrastructure.mjs?v=pixel-prototype-1';
import {placements,rememberPlacement,validPosition,positionOccupied,placementBounds} from './placement.mjs?v=pixel-prototype-1';
import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {items} from './data/items.mjs?v=pixel-prototype-1';
import {receive} from './economy.mjs?v=pixel-prototype-1';
import {projects,projectList,quantity,toolQuantity,requirements,locationAllowed,scaledRecipe} from './restoration.mjs?v=pixel-prototype-1';
import {rules,phase,formatTime,roomState,cleaned,cleanKeys,cleaningKeys,furnishings,take,produce,notice,arrivals,actionAllowed,canFurnish,canPlaceBedding,resolveDay,scouted,scoutExpedition,depositScavengedSupplies,assessment,foodRate,waterRate,capacity,logEvent,population} from './campaign.mjs?v=pixel-prototype-1';
import {prepareProjectShift,recordProjectShift,locationCompleted,locationProjects,projectDefinitions,locationRestored,reserveProject,completeIndependentProject,majorProjectProgress,projectMaterialProgress} from './major-projects.mjs?v=self-sufficiency-1';

const fixtureMaterials={
 sinks:{'replacement-sink':1,'plumbing-kit':1},
 toilets:{'replacement-toilet':1,'wax-ring':1,'plumbing-kit':1},
 'drinking-fountains':{'plumbing-kit':1,'electrical-kit':1}
};

const currentPaint=(state,id)=>phase(state).rooms[id]?.done?.paint||state.projects[id+'-paint']?.color;
const taskRows=[
 ['debris','Clear debris','Janitor',{}],['garbage','Remove garbage','Janitor',{'garbage-bag':1}],
 ['graffiti','Remove graffiti','Janitor',{remover:1}],['sanitize','Sanitize interior','Janitor',{cleaning:1}],
 ['bulb','Restore overhead lighting','Electrician',{tube:1}],['electrical','Repair electrical wiring','Electrician',{},['wire']],
 ['walls','Repair Walls','Carpenter',{'joint-compound':1},['tools']],
 ['clear-room','Clear Room','General laborer',{},['work-gloves']],
 ['ceiling','Replace Ceiling Tiles','Carpenter',{'ceiling-tile':1},['tools']],
 ['flooring','Install Flooring','Carpenter',{},['flooring-tools']],
 ['lock','Replace the door lock','Carpenter',{lockset:1}],['paint','Paint walls','Painter',{},['brush']],
 ['plumbing','Repair plumbing','Plumber',{},['plumbing-tools']],
 ...Object.entries(restroomFixtures).map(([key,fixture])=>[key,fixture.label,'Plumber',fixtureMaterials[key],['plumbing-tools']]),
 ['entrance-doors','Repair entrance doors','Carpenter',{hardware:2,lumber:2},['tools']],
 ['entrance-windows','Repair entrance windows','Carpenter',{glass:2,hardware:1},['tools']],
 ['bed','Build and install bed','Carpenter',{lumber:3,hardware:1},['tools']],['bunk','Build and install bunk bed','Carpenter',{lumber:5,hardware:2},['tools']],
 ['plant','Plant seeds','Farmer',{seeds:1}],['harvest','Harvest crop','Farmer',{}],['cook','Prepare food','Cook',{}],
 ['guard','Stand security watch','Security guard',{}],['scout','Scavenge outside the mall','General laborer',{}],['scout-fuel','Salvage Fuel outside the mall','General laborer',{}]
];
const base=Object.fromEntries(taskRows.map(([key,label,profession,materials,tools=[]])=>[key,{key,label,profession,materials,tools:profession==='Janitor'?['work-gloves']:tools,duration:key}]));
const legacyDuration={'food-debris':'debris','food-tables':'sanitize','food-graffiti':'graffiti','food-paint':'paint','pizza-graffiti':'graffiti','pizza-paint':'paint'};
export function task(state,id,key,color,count=1){
 if(projects[key]?.location===id){
  const project=projects[key];
  const rows=requirements(state,project,color);
  const duration=legacyDuration[key];
  const profession=base[duration]?.profession||'Carpenter';
  const materials=Object.fromEntries(rows.filter(r=>r.consumed&&r.id).map(r=>[r.id,r.count]));
  const tools=rows.filter(r=>!r.consumed).map(r=>r.id);
  if(profession==='Janitor')tools.push('work-gloves');
  return {key,label:project.name,profession,duration,project,color,materials,tools};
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
  const materials=lightingMaterials(id,installed,count);
  const remaining=target-installed;
  const ballasts=count===remaining&&remaining>0?ballastTarget(id):0;
  if(ballasts)materials.ballast=ballasts;
  return {...base.bulb,label:'Lighting restoration · '+installed+'/'+target+' lights installed',
   count,remaining,materials,tools:ballasts?['wire']:[],ballastMinutes:locationCompleted(state,'department')?15:30};
 }
 if(key==='cook')return {...base.cook,materials:{[quantity(state,'produce')?'produce':'ingredients']:1}};
 const materials=scaledRecipe(id,key);
 if(Object.keys(materials).length){
  const repaint=key==='paint'&&Boolean(currentPaint(state,id));
  return {...base[key],label:repaint?'Repaint walls':base[key].label,materials,color,repaint};
 }
 return base[key];
}
export const usableStore=id=>restorable(id);
export const repairComplete=(state,id)=>repairKeys(id).every(key=>phase(state).rooms[id]?.done[key]);
export function restorationAvailable(state,id){
 if(stageOnePresent(state))return stageOneRestore(state,id)&&(!cleaned(state,id)||!repairComplete(state,id));
 if(locationCompleted(state,id))return false;
 if(retailPrototype(id))return !retailRestored(state,id)||cosmeticKeys(id).length>0;
 const room=phase(state).rooms[id]||{done:{},facility:null};
 const majorProject=projectDefinitions.find(project=>project.location===id&&!phase(state).majorProjects?.[project.id]?.completed);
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
 const paintingRate=key==='paint'?((spec.repaint ? .5 : 1)*(toolQuantity(state,'paint-roller-kit') ? .75 : 1)):1;
 const tradeRate=key==='paint'?(locationCompleted(state,'department') ? .5 : 1):tradeTimeRate(state,spec);
 const remaining=stored?.remaining??Math.ceil(base*tradeRate*paintingRate)*standardCrew;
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
 if(plan.key!=='paint'&&phase(state).rooms[id]?.done?.[plan.key])return 'Completed';
 const missing=Object.entries(spec.materials).filter(([item,n])=>quantity(state,item)<n).map(([item])=>items[item].name);
 for(const tool of spec.tools)if(!toolQuantity(state,tool))missing.push(items[tool].name);
 return missing.length?'Missing supplies: '+missing.join(', ')+'.':'';
}

export function problem(state,id,spec,name,{devtest=false,remote=false}={}){
 if(!spec)return 'Unknown task.';
 if(!devtest&&!stageOneTask(state,id,spec))return 'Reserved for a later restoration stage.';
 if(Object.hasOwn(cosmeticStandards,spec.duration)&&!cosmeticKeys(id).includes(spec.duration))return 'This improvement is not available at this location.';
 if(id==='maintenance'&&!repairKeys(id).includes(spec.key)&&!cosmeticKeys(id).includes(spec.duration))return 'Use the Employee Service Corridor for cleaning and the Maintenance Center for infrastructure repairs.';
 if(id==='maintenance'&&!cleaned(state,'service'))return 'Clean the Employee Service Corridor first.';
 const p=phase(state),worker=p.workers[name];
 if(p.results)return 'Review daily results first.';
 if(name&&(!worker||worker.job||worker.guard))return 'That worker is unavailable.';
 if(!name&&!devtest&&!remote&&(state.era!=='future'||(state.location!==id&&!relatedRestoration(state.location).includes(id))||(needsEntry(id)&&!state.inside)))return 'Go inside this location in the future.';
 if(!remote&&p.labor?.jobs?.[jobIdentity(id,spec)])return 'Work already planned. Use the crew controls to contribute.';
 if(['scout','scout-fuel','guard'].includes(spec.key)&&!name)return 'Assign a survivor.';
 if(['scout','scout-fuel'].includes(spec.key))return '';
 if(spec.book){
  if(!worker)return 'Choose a survivor to read the book.';
  const skill=items[spec.book].skill;
  if(worker.profession===skill||worker.skills?.includes(skill)||(skill==='Gardener'&&worker.profession==='Farmer'))return 'This survivor already has the skill.';
  const inUse=Object.values(p.workers).filter(w=>w.job?.spec.book===spec.book).length;
  return quantity(state,spec.book)>inUse?'':'Bring an available copy of the book.';
 }
 if(id!=='supermarket'&&(spec.item==='planter'||['plant','harvest'].includes(spec.key)))return 'Planting is available only at the Indoor Greenhouse.';
 if(spec.item==='planter'&&!locationRestored(state,id))return 'Finish functional restoration of the Greenhouse site first.';
 if(spec.key==='plumbing'&&!plumbing(id))return 'This location has no plumbing. Restore a restroom or a plumbed shop for running water.';
 if(Object.hasOwn(cosmeticStandards,spec.duration)&&!devtest){
  if(name)return 'Lead this optional project at the site.';
  return cosmeticProblem(state,id,spec,cosmeticWorkPlan(state,id,spec));
 }
 if(!spec.project&&!usableStore(id)&&!(id==='food'&&spec.key==='cook'))return 'Choose an existing restoration location.';
 if(spec.project&&!name&&!devtest&&!remote&&!locationAllowed(state,spec.project))return 'Visit the project location first.';
 const room=phase(state).rooms[id]||{done:{},installed:{}};
 if(id==='service'&&spec.key==='toilets')return 'This fixture is not part of the Laundry Corridor.';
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
 if(!devtest&&!spec.project&&(id!=='food'||remote)&&id!=='maintenance'&&!cleanKeys.includes(spec.key)&&!cleaned(state,id))return 'Finish cleaning this room first.';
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
 if(!remote&&(!devtest||worker)&&crew?.blocked)
  return 'This entrance repair requires one eligible survivor to assist you.';
 if(!devtest&&!remote&&spec.item&&(furnishingLabor[spec.item]?.[1]||1)>1&&!availableHelpers(state,1).length)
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
// The timed project has already consumed its reserved materials.
export function finishTimedTask(state,id,spec){return finish(state,id,spec,null);}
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
 else if(key==='scout')return scoutExpedition(state);
 else if(key==='scout-fuel'){depositScavengedSupplies(state,'fuel',2);return stageOneStarted(state)?'Recovered 2 Fuel from the wasteland into personal inventory.':'Recovered 2 Fuel from the wasteland. Deposited in the Community Chest at the Loading Docks.';}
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
  if(!spec.repaint)rp+=award(state,awardKey,(restroomFixtures[key]?.rp||rewards[key]));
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
  if((cleaningKeys(id).includes(spec.duration)||repairKeys(id).includes(key))&&id!=='restrooms2'&&restorable(id)&&(retailPrototype(id)?retailRestored(state,id):cleaned(state,id==='maintenance'?'service':id)&&repairComplete(state,id))){
   const bonus=award(state,id+':location-completion',100);
   if(bonus){
    p.locationBonusRp=(p.locationBonusRp||0)+bonus;
    rp+=bonus;
    const message='LOCATION FULLY RESTORED — +100 RP · '+mall[id].name;
    notice(state,'location-completion:'+id,message);
    logEvent(state,message);
    effects.push(message);
   }
  }
  const after=capacity(state,id);
  for(const need of ['shelter','warmth','security','happiness'])if(after[need]>before[need])effects.push('+'+(after[need]-before[need])+' '+(need==='shelter'?'bedding':need));
  if(key==='plumbing'&&id!=='atrium'&&!washroomFixtures(id))effects.push('+'+rules.waterYield+' Water/day');
  if(washroomFixtures(id)&&cleaned(state,id)&&repairKeys(id).every(required=>room.done[required]))effects.push('+5 Water/day · +5 Hygiene/day');
  if(key==='fountain')effects.push(fountainActive(state)?fountainBenefit:'Requires the Central Generator to operate.');
  if(rp)effects.push('+'+rp+' RP');
  p.dayLog.restored.push(mall[id].name+' · '+spec.label+(rp?' · +'+rp+' RP':''));
  if(['plumbing','electrical','bulb'].includes(key))logEvent(state,mall[id].name+' · '+spec.label+' completed.');
  arrivals(state);
 }
 if(cleaningKeys(id).includes(key)||spec.project||key==='cook'||key==='harvest')autoPlaceCommunityGoods(state);
 return spec.label+' complete.'+(effects.length?' '+effects.join(' · '):'');
}
export function forecast(state,extra=null){
 const simulated=structuredClone(state),p=phase(simulated);
 const minutes=rules.end-p.minute;
 for(const worker of Object.values(p.workers)){
  const job=worker.job;
  if(job&&job.left<=minutes&&job.key!=='scout')finish(simulated,job.room,job.spec,worker);
 }
 const summary=assessment(simulated,extra);
 const production={food:foodRate(simulated)+quantity(simulated,'food')-quantity(state,'food'),water:waterRate(simulated),hygiene:summary.renewableHygiene,happiness:summary.happiness.renewable};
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
 if(p.labor||!p.workforce||p.results||state.setupActive||p.minute>=rules.end)return;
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
export function advanceClock(state,minutes,helpers=[],projectId,applyWork,personalKey){
 if(phase(state).labor)return advanceIndependentClock(state,minutes,helpers,projectId,applyWork,undefined,personalKey);
 return advanceLegacyClock(state,minutes,helpers,projectId,applyWork);
}

function advanceLegacyClock(state,minutes,helpers=[],projectId,applyWork){
 const p=phase(state);
 if(state.setupActive||p.results||!Number.isFinite(minutes)||minutes<0)return false;
 const startMinute=p.minute;
 const elapsed=Math.min(rules.end-p.minute,Math.floor(minutes));
 const target=p.minute+elapsed;
 if(elapsed>0)scheduleWorkforce(state,helpers);
 const active=Object.values(p.workers).filter(worker=>worker.job&&stageOneJob(state,worker.job));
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
 if(stageOneStarted(state))return 'Reserved for a later restoration stage.';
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
 if(duration>0)advanceClock(state,duration);
 return typeof result==='string'?result:'';
}
function workCosmeticShift(state,id,spec,plan){
 const p=phase(state);
 const available=rules.end-p.minute;
 if(available<=0)return 'Continue during the next working day.';
 const jobs=(p.cosmeticWork??={})[id]??={};
 const job=plan.stored;
 if(!job){
  if(plan.key==='paint')chooseFinish(state,id,plan.key,spec.color);
  for(const [item,count] of Object.entries(spec.materials))take(state,item,count);
  jobs[plan.key]={spec,total:plan.remaining,remaining:plan.remaining};
 }
 const work=jobs[plan.key];
 advanceClock(state,Math.min(available,plan.minutes),plan.helpers,undefined,elapsed=>{
  work.remaining=Math.max(0,work.remaining-elapsed*(1+plan.helpers.length));
  if(!work.remaining){
   delete jobs[plan.key];
   finish(state,id,work.spec,null);
  }
 },jobIdentity(id,spec));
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
 if(!worker&&!devtest&&crew&&!crew.mandatory&&duration>rules.end-phase(state).minute){
  const available=rules.end-phase(state).minute;
  if(available<=0)return 'Continue during the next working day.';
  const labor=ensureAllocation(state);
  const row={id,spec,...independentPlan(state,id,spec),key:jobIdentity(id,spec)};
  const job=commitIndependentJob(state,labor,categoryByDuration[spec.duration],row);
  return workPersonalShift(state,job,crew.helpers,available);
 }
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
 let message;
 if(!devtest&&phase(state).labor&&duration>0){
  advanceClock(state,duration,crew?.helpers??furnishingCrew,undefined,()=>{message=finish(state,id,spec,null);},jobIdentity(id,spec));
 }else{
  message=finish(state,id,spec,null);
  if(!devtest)advanceClock(state,duration,crew?.helpers??furnishingCrew);
 }
 return message;
}

export function autoPlaceCommunityGoods(state){
 if(state.setupActive||stageOneStarted(state))return;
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
 if(stageOneStarted(state))return [];
 if(!furnishings[id]||!Number.isSafeInteger(count)||count<1)return [];
 if(furnishingLabor[id]?.[0]>0&&(phase(state).labor||['coffee-table','planter'].includes(id)))return [];
 const p=phase(state),placed=[];
 const entry=state.inventory.find(entry=>entry?.id===id);
 count=Math.min(count,(entry?.quantity||0)-(entry?.manualQuantity||0));
 const bedding=furnishings[id][0]==='shelter';
 const projectRooms=id==='planter'?['supermarket']:id==='entertainment'?['cinema','arcade']:bedding?['rink']:[];
 const cleanedRooms=Object.keys(mall).filter(roomId=>(id!=='planter'||roomId==='supermarket'&&locationRestored(state,roomId))&&cleaned(state,roomId)&&(!retailPrototype(roomId)||bedding||id==='heater'));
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
  if(--installed[item]===0)delete installed[item];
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
  return 'Regional generator switched '+(generators[id].enabled?'on.':'off.');
 }
 if(!quantity(state,'generator'))return 'Bring a Portable Generator.';
 const blocked=actionAllowed(state,rules.duration.generator);
 if(blocked)return blocked;
 take(state,'generator',1);generators[id]={enabled:true};
 advanceClock(state,rules.duration.generator);
 return 'Regional generator installed.';
}

export function useMerchandise(state,id){
 const item=items[id];
 if(!item?.temporaryHappiness&&!item?.meal)return false;
 const duration=item.meal?rules.duration.meal:0;
 const blocked=actionAllowed(state,duration);
 if(blocked)return blocked;
 if(!take(state,id,1))return false;
 if(item.meal)for(const [resource,count] of Object.entries(item.meal))if(count)produce(state,resource,count);
 phase(state).dailyHappiness=(phase(state).dailyHappiness||0)+item.temporaryHappiness;
 if(duration)advanceClock(state,duration);
 return item.name+' used. +'+item.temporaryHappiness+' Happiness today.';
}

const categoryByDuration=Object.fromEntries([
 ['clean',['debris','garbage','graffiti','sanitize']],
 ['electric',['electrical','bulb']],['plumbing',['plumbing','sinks','toilets','drinking-fountains']],
 ['maintenance',['walls','lock','entrance-doors','entrance-windows','clear-room']],
 ['cosmetic',['paint','ceiling','flooring']]
].flatMap(([category,keys])=>keys.map(key=>[key,category])));
export const jobIdentity=(id,spec)=>id+':'+(spec.item?spec.key:spec.duration||spec.key);
const plannedRooms=Object.keys(mall).filter(id=>usableStore(id)&&id!=='restrooms2');
const ownedMaterials=(state,spec)=>Object.entries(spec.materials).every(([id,n])=>quantity(state,id)>=n);
const ownedTools=(state,spec)=>spec.tools.every(id=>toolQuantity(state,id)>0);

export function finishPreference(state,id,key){
 return phase(state).finishPreferences?.[id]?.[key]??(key==='paint'?'paint-white':'tile');
}

export function chooseFinish(state,id,key,color){
 if(!cosmeticKeys(id).includes(key)||!(key==='paint'?items[color]?.color:key==='flooring'&&['tile','carpet'].includes(color)))return false;
 const preferences=phase(state).finishPreferences??={};
 (preferences[id]??={})[key]=color;
 return true;
}

function repairOrder(state,id,key){
 const scripted={debris:'food-debris',sanitize:'food-tables',graffiti:id+'-graffiti',paint:id+'-paint'}[key];
 const project=projects[scripted]?.location===id&&!(key==='paint'&&currentPaint(state,id))?projects[scripted]:null;
 const color=['paint','flooring'].includes(key)?finishPreference(state,id,key):undefined;
 const count=key==='bulb'?1:undefined;
 return task(state,id,project?.id||key,color,count);
}

function independentPlan(state,id,spec){
 const cosmetic=cosmeticWorkPlan(state,id,spec);
 if(cosmetic)return {remaining:cosmetic.remaining,standard:cosmetic.standardCrew,minimum:1,cosmetic:cosmetic.stored};
 const work=workCrewPlan(state,id,spec);
 const standard=work?.standardCrew||furnishingLabor[spec.item]?.[1]||1;
 return {remaining:(work?.standardMinutes??minutesFor(state,id,spec))*standard,standard,minimum:work?.mandatory||spec.item?standard:1};
}

function jobReady(state,job){
 if(!stageOneJob(state,job))return false;
 if(job.project)return majorProjectProgress(state,job.project).every(row=>row.complete);
 return ownedTools(state,job.spec);
}

function sortedRooms(priority){
 return priority&&plannedRooms.includes(priority)?[priority,...plannedRooms.filter(id=>id!==priority)]:plannedRooms;
}

function furnishingOptions(state,rooms){
 const options=[];
 for(const entry of state.inventory){
  if(!entry||!furnishingLabor[entry.id]?.[0]||(entry.quantity||0)<=(entry.manualQuantity||0))continue;
  const bedding=furnishings[entry.id]?.[0]==='shelter';
  const matching=rooms.filter(id=>(entry.id!=='planter'||id==='supermarket')&&locationRestored(state,id)&&(bedding?canPlaceBedding(state,id):canFurnish(state,id))&&
   (!retailPrototype(id)||retailRestored(state,id))&&placements(state,id).length<9);
  const priority=bedding?'rink':entry.id==='entertainment'?'arcade':null;
  for(const id of [...matching.filter(id=>id===priority),...matching.filter(id=>id!==priority)]){
   options.push({id,spec:task(state,id,'install:'+entry.id)});
  }
 }
 return options;
}

export function personalFurnishing(state,id){
 const priority=phase(state).labor?.priority;
 const options=furnishingOptions(state,sortedRooms(priority));
 return options.find((row,index)=>row.id===id&&options.findIndex(other=>other.spec.item===row.spec.item)===index&&
  !phase(state).labor?.jobs?.[jobIdentity(id,row.spec)])?.spec;
}

function candidates(state,labor,category){
 if(stageOneStarted(state)&&['major','furnishing','cosmetic'].includes(category))return [];
 if(category==='major'){
  return projectDefinitions.filter(project=>project.minutes).sort((a,b)=>Number(b.location===labor.priority)-Number(a.location===labor.priority))
   .filter(project=>!phase(state).majorProjects?.[project.id]?.completed)
   .map(project=>({id:project.location,project,key:'major:'+project.id,standard:project.crew,minimum:project.crew}));
 }
 const rooms=sortedRooms(labor.priority);
 const rows=category==='furnishing'?furnishingOptions(state,rooms):rooms.flatMap(id=>{
  const legacy=phase(state).rooms[id]?.done||{};
  const keys=category==='cosmetic'?cosmeticKeys(id):[
   ...(id==='maintenance'?[]:cleaningKeys(id)),...repairKeys(id)
  ];
  return keys.filter(key=>{
   if(categoryByDuration[key]!==category)return false;
   if(key!=='paint')return !legacy[key];
   const current=currentPaint(state,id);
   const selected=phase(state).finishPreferences?.[id]?.paint;
   return !current||Boolean(selected&&selected!==current);
  }).map(key=>({id,spec:repairOrder(state,id,key)}));
 });
 return rows.filter(row=>row.spec&&stageOneTask(state,row.id,row.spec)).map(row=>({...row,...independentPlan(state,row.id,row.spec),key:jobIdentity(row.id,row.spec)}));
}

function availableJob(state,labor,category,staff,budget,personalKey){
 const blocked=[];
 for(const row of candidates(state,labor,category)){
  if(row.key===personalKey||labor.jobs[row.key]||row.project&&phase(state).installations?.[row.project.id]?.status==='in-progress')continue;
  const {id,spec,project,minimum}=row;
  let issue='';
  if(project){
   const existing=phase(state).installations?.[project.id];
   if(!majorProjectProgress(state,project).every(step=>step.complete))issue='Awaiting Prerequisites';
   else if(!existing){
    const materials=projectMaterialProgress(state,project).filter(item=>item.have<item.count);
    if(materials.length)issue=(materials.some(item=>project.tools?.includes(item.id))?'Awaiting Tools':'Awaiting Materials')+' · '+materials.map(item=>item.name).join(', ');
   }
  }else if(!row.cosmetic&&(!ownedTools(state,spec)||!ownedMaterials(state,spec))){
   const tools=spec.tools.filter(item=>!toolQuantity(state,item));
   const materials=Object.entries(spec.materials).filter(([item,n])=>quantity(state,item)<n).map(([item])=>item);
   issue=(tools.length?'Awaiting Tools':'Awaiting Materials')+' · '+[...tools,...materials].map(item=>items[item].name).join(', ');
  }else{
   const reason=problem(state,id,spec,undefined,{remote:true});
   if(reason==='Completed'||reason==='Already assigned.'||reason.startsWith('An older work order'))continue;
   if(reason)issue='Awaiting Prerequisites · '+reason;
  }
  if(!issue&&staff<minimum)issue='Insufficient Crew';
  if(!issue&&budget<minimum)issue='Awaiting Labor Allocation';
  if(!issue)return {row,blocked};
  if(blocked.length<2)blocked.push({title:project?.title||spec.label,location:id,issue});
 }
 return {blocked};
}

function commitIndependentJob(state,labor,category,row){
 const {id,spec,project,standard,minimum,key,cosmetic}=row;
 let remaining=row.remaining;
 if(project){
  const saved=reserveProject(state,project.id);
  if(!saved)return null;
  remaining=saved.remainingCrewMinutes??saved.remaining*project.crew;
 }else if(cosmetic){
  delete phase(state).cosmeticWork[id][spec.duration];
 }else{
  for(const [item,count] of Object.entries(spec.materials))take(state,item,count);
 }
 const savedSpec=cosmetic?.spec||spec;
 const total=project?project.minutes*standard:cosmetic?.total||remaining;
 return labor.jobs[key]={id:key,location:id,spec:savedSpec,project:project?.id,
  title:project?.title||savedSpec.label,category,standard,minimum,total,remaining,workers:[],status:'paused'};
}

const freeIndependentWorkers=(state,excluded)=>
 eligibleWorkers(state).filter(w=>!excluded.includes(w)&&!w.job&&!(w.laborMinutes>=rules.end-rules.start));

function allocateCrews(state,labor,excluded,assistance,personalKey){
 let idle=freeIndependentWorkers(state,excluded);
 const work=[],assigned=new Set();
 const categories=laborCategories.map(([key])=>key)
  .filter(key=>labor.allocation[key]>0)
  .sort((a,b)=>labor.allocation[b]-labor.allocation[a]);
 const budgets=Object.fromEntries(categories.map(key=>[
  key,jobBudget(state,labor,key)-(assistance?.job.category===key?assistance.reserved:0)
 ]));
 // Give each category a chance to field one crew before issuing second work orders.
 let assignedThisRound=true;
 while(idle.length&&assignedThisRound){
  assignedThisRound=false;
  for(const category of categories){
   const budget=budgets[category];
   if(!idle.length||budget<=0)continue;
   if(category==='scout'||category==='scout-fuel'){
    const cost=rules.duration[category];
    const shares=Math.ceil(eligibleWorkers(state).length*(labor.allocation[category]||0)/100);
    const active=Object.values(state.phase.workers).filter(w=>w.job?.key===category).length;
    const worker=idle[0];
    if(!worker||budget<cost||active>=shares||rules.end-state.phase.minute<cost)continue;
    worker.job={room:'food',key:category,spec:task(state,'food',category),left:cost,materials:[],allocated:true};
    budgets[category]-=cost;
    labor.spent[category]=(labor.spent[category]||0)+cost;
    idle=idle.filter(w=>w!==worker);
    assignedThisRound=true;
    continue;
   }
   const saved=Object.values(labor.jobs).filter(job=>job.category===category&&job!==assistance?.job&&!assigned.has(job)&&
    idle.length>=job.minimum&&budget>=job.minimum&&jobReady(state,job));
   saved.sort((a,b)=>Number(b.location===labor.priority)-Number(a.location===labor.priority));
   const {row}=saved.length?{}:availableJob(state,labor,category,idle.length,budget,personalKey);
   const job=saved[0]||(row?commitIndependentJob(state,labor,category,row):null);
   if(!job)continue;
   const count=Math.max(job.minimum,Math.min(idle.length,budget,job.standard,job.remaining));
   const previous=new Set(job.workers);
   const crew=[...idle.filter(w=>previous.has(w.name)),...idle.filter(w=>!previous.has(w.name))].slice(0,count);
   idle=idle.filter(w=>!crew.includes(w));
   budgets[category]-=crew.length;
   assigned.add(job);
   work.push({job,crew});
   assignedThisRound=true;
  }
 }
 return work;
}

function finishIndependentJob(state,labor,job){
 delete labor.jobs[job.id];
 let message;
 if(job.project){
  completeIndependentProject(state,job.project);
  arrivals(state);
  message=job.title+' completed.';
 }else message=finish(state,job.location,job.spec,null);
 phase(state).dayLog.assignments.push(message);
}

function progressIndependentJob(state,labor,job,crew,elapsed,player=false,charge=true){
 const worked=crew.length*elapsed;
 job.remaining=Math.max(0,job.remaining-worked-(player?elapsed:0));
 job.workers=crew.map(w=>w.name);
 job.status='in-progress';
 for(const worker of crew)recordLabor(worker,elapsed);
 if(charge)labor.spent[job.category]=(labor.spent[job.category]||0)+worked;
 if(job.project){
  const project=phase(state).installations[job.project];
  project.remainingCrewMinutes=job.remaining;
  project.remaining=Math.ceil(job.remaining/job.standard);
 }
 if(!job.remaining)finishIndependentJob(state,labor,job);
}

function advanceIndependentClock(state,minutes,helpers,projectId,applyWork,assistance,personalKey){
 const p=phase(state);
 if(state.setupActive||p.results||!Number.isFinite(minutes)||minutes<0)return false;
 const start=p.minute,target=Math.min(rules.end,start+Math.floor(minutes)),labor=allocationDay(state);
 while(p.minute<target){
  const work=allocateCrews(state,labor,[...helpers,...(assistance?.crew||[])],assistance,personalKey);
  const legacy=Object.values(p.workers).filter(w=>w.job&&stageOneJob(state,w.job));
  let step=target-p.minute;
  const rates={};
  for(const {job,crew} of work){
   rates[job.category]=(rates[job.category]||0)+crew.length;
   step=Math.min(step,Math.ceil(job.remaining/crew.length));
  }
  for(const [category,rate] of Object.entries(rates)){
   const budget=jobBudget(state,labor,category)-(assistance?.job.category===category?assistance.reserved:0);
   step=Math.min(step,Math.max(1,Math.floor(budget/rate)));
  }
  for(const worker of legacy)step=Math.min(step,Math.max(1,worker.job.left));
  if(assistance)step=Math.min(step,Math.ceil(assistance.job.remaining/(assistance.crew.length+1)));
  const from=p.minute;
  p.minute+=step;
  for(const worker of helpers)recordLabor(worker,step);
  for(const worker of legacy){
   const job=worker.job;
   recordLabor(worker,Math.min(step,job.left));job.left-=step;
   if(job.left<=0){
    delete worker.job;
    p.dayLog.assignments.push(worker.name+' · '+finish(state,job.room,job.spec,worker));
   }
  }
  for(const {job,crew} of work)progressIndependentJob(state,labor,job,crew,step);
  for(const job of Object.values(labor.jobs))if(!work.some(order=>order.job===job)&&job!==assistance?.job){
   job.status='paused';job.workers=[];
  }
  if(assistance){
   progressIndependentJob(state,labor,assistance.job,assistance.crew,step,true,!assistance.personal);
   if(!assistance.personal)assistance.reserved-=step*assistance.crew.length;
  }
  processHourlyScavenging(state,from,p.minute);
 }
 const elapsed=p.minute-start;
 if(applyWork)applyWork(elapsed);
 if(projectId&&recordProjectShift(state,projectId,elapsed))arrivals(state);
 if(p.minute===rules.end){
  for(const job of Object.values(labor.jobs)){job.status='paused';job.workers=[];}
  resolveDay(state);
  p.results.ongoing.push(...Object.values(labor.jobs).map(job=>job.title+' · '+job.remaining+' person-min remaining'));
 }
 return true;
}

export function workforceOverview(state){
 const labor=allocationDay(state),workers=freeIndependentWorkers(state,[]);
 const jobs=Object.values(labor.jobs);
 const categories=laborCategories.map(([key,label])=>{
  const budget=jobBudget(state,labor,key);
  if(['scout','scout-fuel'].includes(key))return {key,label,budget,
   active:Object.values(phase(state).workers).filter(w=>w.job?.key===key).length,blocked:[]};
  const {row,blocked}=availableJob(state,labor,key,workers.length,budget);
  return {key,label,budget,blocked:row&&!budget?[...blocked,{title:row.spec?.label||row.project.title,location:row.id,issue:'Awaiting Labor Allocation'}]:blocked};
 });
 return {jobs,categories,labor};
}

function workPersonalShift(state,job,crew,span){
 advanceIndependentClock(state,span,[],undefined,undefined,{job,crew,personal:true,reserved:0});
 if(job.remaining){job.status='paused';job.workers=[];}
 return job.remaining?'Work paused · '+job.remaining+' person-min remaining.':job.title+' complete.';
}

export function assistWork(state,id,minutes,{personally=false}={}){
 const p=phase(state),job=p.labor?.jobs?.[id];
 if(job&&!stageOneJob(state,job))return 'Reserved for a later restoration stage.';
 if(!job||p.results||state.setupActive||state.era!=='future'||(state.location!==job.location&&!relatedRestoration(state.location).includes(job.location))||
  needsEntry(job.location)&&!state.inside)return 'Visit the project site during the working day.';
 if(!jobReady(state,job))return 'The project is awaiting prerequisites or tools.';
 if(!personally&&job.standard===1)return 'This task uses one worker. Choose Work Personally to take over.';
 const labor=allocationDay(state),free=freeIndependentWorkers(state,[]);
 const budget=jobBudget(state,labor,job.category);
 const preferred=new Set(job.workers);
 const ordered=[...free.filter(w=>preferred.has(w.name)),...free.filter(w=>!preferred.has(w.name))];
 const unassigned=ordered.filter(w=>preferred.has(w.name)||!Object.values(labor.jobs).some(other=>other!==job&&other.status==='in-progress'&&other.workers.includes(w.name)));
 const maxCrew=personally?(job.category==='major'?job.minimum:job.standard)-1:Math.min(job.standard,unassigned.length,budget);
 const crew=unassigned.slice(0,maxCrew);
 if(crew.length+1<job.minimum)return 'Insufficient Crew.';
 if(!personally&&(job.status!=='in-progress'||!crew.length))return 'Awaiting Labor Allocation or an eligible crew.';
 const available=rules.end-p.minute;
 const span=Math.min(minutes,available,Math.ceil(job.remaining/(crew.length+1)),!personally&&crew.length?Math.floor(budget/crew.length):Infinity);
 if(span<=0)return 'There is no time left for this shift.';
 if(personally)return workPersonalShift(state,job,crew,span);
 job.lastAssist={day:state.day,minutes:span};
 p.dayLog.assistance??=[];
 p.dayLog.assistance.push(job.title+' · Player assisted '+span+' min');
 advanceIndependentClock(state,span,[],undefined,undefined,{job,crew,personal:false,reserved:crew.length*span});
 return job.remaining?'Work paused · '+job.remaining+' person-min remaining.':job.title+' complete.';
}
