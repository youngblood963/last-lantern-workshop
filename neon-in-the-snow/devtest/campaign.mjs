import {stageOneStarted} from './stage-one.mjs';
import {fountainProduction} from './data/major-projects.mjs';
import {cosmeticKeys,cosmeticStandards} from './cosmetic-labor.mjs';
import {furnishingLabor} from './furnishing-labor.mjs';
import {survivorExpansion} from './data/survivor-expansion.mjs';
import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {powered,fountainActive,operatingGenerators,centralHeatingActive} from './utilities.mjs?v=pixel-prototype-1';
import {recreationCapacity,roomRecreation} from './recreation.mjs?v=pixel-prototype-1';
import {plumbing,foodCourtVendor,wallRepair,repairKeys,cleaningOnly,bulbTarget,concourse,publicStructure,restorable,washroomFixtures,restroomFixtures,retailPrototype,retailRestored} from './infrastructure.mjs?v=pixel-prototype-1';
import {receive} from './economy.mjs?v=pixel-prototype-1';
import {quantity,toolQuantity,retiredRestorationJobs} from './restoration.mjs?v=pixel-prototype-1';
import {items,rollSalvage} from './data/items.mjs?v=pixel-prototype-1';
import {projectDefinitions,migrateMajorProjects,locationRestored,locationCompleted,locationProjects,greenhouseActive,communalKitchenActive,communityShowersActive,communityLaundryActive} from './major-projects.mjs?v=self-sufficiency-1';

export const rules={
 days:30,plannedPopulation:50,start:480,end:1320,cropDays:3,waterYield:4,departure:3,
 duration:{travel:0,entry:0,portal:0,trade:0,meal:5,salvage:15,bulb:5,bag:5,heater:10,furniture:15,generator:30,lock:30,debris:30,garbage:30,graffiti:30,sanitize:30,plant:30,harvest:30,cook:30,paint:60,walls:30,'clear-room':30,ceiling:30,flooring:30,plumbing:60,electrical:60,bed:120,bunk:180,facility:120,scout:210,'scout-fuel':210,study:90,'entrance-doors':60,'entrance-windows':45,...Object.fromEntries(Object.entries(restroomFixtures).map(([id,fixture])=>[id,fixture.minutes])),guard:0},
 arrivalStep:50,arrivalDays:2,
 foodYield:2,cookYield:4,harvestYield:3,farmMultiplier:2
};
export const needs=['food','water','shelter','warmth','security','happiness','hygiene'];
export const ledger=()=>({earned:0,spent:0,produced:{},restored:[],assignments:[],recruited:[],arrivals:[],rp:0});
export const campaign=()=>({maintenanceRevision:1,minute:rules.start,rooms:{},workers:{},offers:[],recruitment:{cursor:0,seen:[]},events:[],accomplished:{},dayLog:ledger(),results:null,history:[],notices:[],dailyHappiness:0,dailyWarmth:0,dailySecurity:0,communityBalanceRevision:1});
export const phase=state=>state.phase;
export function formatTime(minute){
 return (Math.floor(minute/60)%12||12)+':'+String(minute%60).padStart(2,'0')+' '+(minute<720?'AM':'PM');
}
export function actionAllowed(state,duration){
 if(phase(state).results)return 'Review the daily results first.';
 if(phase(state).minute+duration>rules.end)return 'There is not enough time today. End the day to continue tomorrow.';
 return '';
}
export function take(state,id,count){
 if(!Number.isSafeInteger(count)||count<1||quantity(state,id)<count)return false;
 const index=state.inventory.findIndex(entry=>entry?.id===id);
 state.inventory[index].quantity-=count;
 if(state.inventory[index].manualQuantity)state.inventory[index].manualQuantity=Math.min(state.inventory[index].manualQuantity,state.inventory[index].quantity);
 if(!state.inventory[index].quantity)state.inventory.splice(index,1);
 return true;
}
export function produce(state,id,count){
 receive(state,id,count);
 const totals=phase(state).dayLog.produced;
 totals[id]=(totals[id]||0)+count;
}
const roster=[
 ['Frank','Electrician','A former mall electrician who knows commercial wiring.'],
 ['Steve','General laborer','A dependable stockroom worker who prefers quiet quarters.'],
 ['Margaret','Cook','A former cafeteria cook traveling with her daughter Lucy, 15, who is looking for a safe place to stay with her mother.','Lucy','teen',15],
 ['Rosa','Janitor','A school custodian who can make neglected rooms usable.'],
 ['Harold','Carpenter','A cabinetmaker who builds sturdy furniture.'],
 ['Nora','Farmer','A market gardener experienced with indoor starts.'],
 ['Gus','Mechanic','A maintenance technician used to working with old equipment.'],
 ['Alma','Plumber','A union plumber who has repaired aging buildings.'],
 ['Devin','Painter','A house painter with a steady hand.'],
 ['June','Security guard','A former night guard who knows how to make a room feel safe.'],
 ...['Mia','Walt','Elaine','Isaac','Diane','Leon','Ada','Omar','Nell','Ruth','Jesse','Pat','Tess','Sam','Eli','Jo','Irene','Mabel','Lee','Ivy'].map(name=>name==='Mia'
  ?[name,'General laborer','A neighbor traveling with her school-age son.','Theo','child']
  :[name,'General laborer','A neighbor seeking a safe place and willing to help.'])
];
export function logEvent(state,message){
 const events=phase(state).events;
 if(!events.some(event=>event.day===state.day&&event.message===message))events.push({day:state.day,message});
}
function migrateEscalators(state){
 const p=phase(state),east='eastescalator',west='westescalator',key='escalator-repair';
 const retired=p.rooms[west];
 if(retired){
  const room=roomState(state,east);
  for(const [task,done] of Object.entries(retired.done||{}))if(done&&task!==key)room.done[task]||=done;
  const installed=Math.max(room.bulbsInstalled||0,retired.bulbsInstalled||0);
  if(installed)room.bulbsInstalled=Math.min(installed,bulbTarget(east));
  if(installed>=bulbTarget(east))room.done.bulb=true;
  for(const [id,credit] of Object.entries(p.accomplished||{})){
   if(credit&&id.startsWith(west+':')&&!id.endsWith(':'+key))p.accomplished[east+id.slice(west.length)]=true;
  }
  delete p.rooms[west];
 }
 if(p.rooms[east])delete p.rooms[east].done[key];
 for(const id of [east,west])delete state.projects[id+'-'+key];
 const refund=(materials,label)=>{
  for(const [id,count] of materials)receive(state,id,count);
  if(label&&p.results?.ongoing)p.results.ongoing=p.results.ongoing.filter(line=>!line.includes(label));
 };
 for(const worker of Object.values(p.workers)){
  const job=worker.job;
  if(!job||![east,west].includes(job.room))continue;
  if(job.key===key||job.spec?.duration===key||job.room===west&&(p.rooms[east]?.done[job.key]||job.key==='bulb'&&(job.spec.count||1)>bulbTarget(east)-(p.rooms[east]?.bulbsInstalled||0))){
   refund(job.materials||[],worker.name+' · '+job.spec?.label+' · ');
   delete worker.job;
  }else job.room=east;
 }
 for(const [id,job] of Object.entries(p.installations||{})){
  if(!['mall-accessibility',key,east+':'+key,west+':'+key].includes(id))continue;
  if(job.status!=='completed'){
   refund((job.materials||[]).filter(row=>!row.reserve).map(row=>[row.id,row.count]));
   for(const row of (job.materials||[]).filter(row=>row.reserve)){
    if(p.projectCommitted)p.projectCommitted[row.id]=Math.max(0,(p.projectCommitted[row.id]||0)-row.count);
   }
  }
  delete p.installations[id];
 }
 for(const [id,job] of Object.entries(p.labor?.jobs||{})){
  if(job.project==='mall-accessibility'||id==='major:mall-accessibility'){delete p.labor.jobs[id];continue;}
  if(![east,west].includes(job.location))continue;
  if(job.spec?.key===key||job.spec?.duration===key||id.endsWith(':'+key)){
   refund(Object.entries(job.spec?.materials||{}),job.title+' · ');
   delete p.labor.jobs[id];
  }else if(job.location===west){
   const newId=id.replace(west,east);
   if(p.labor.jobs[newId])refund(Object.entries(job.spec?.materials||{}),job.title+' · ');
   else p.labor.jobs[newId]={...job,id:newId,location:east};
   delete p.labor.jobs[id];
  }
 }
}

function consolidateLaundry(state){
 const p=phase(state),old=p.rooms.restrooms2;
 if(old){
  const corridor=roomState(state,'service');
  for(const [key,done] of Object.entries(old.done||{}))if(done)corridor.done[key]||=done;
  corridor.bulbsInstalled=Math.max(corridor.bulbsInstalled||0,old.bulbsInstalled||0);
  for(const field of ['installed','stock','lampBulbs','recreation']){
   if(!old[field])continue;
   const target=corridor[field]??={};
   for(const [id,count] of Object.entries(old[field]))target[id]=(target[id]||0)+count;
  }
  if(old.placements)corridor.placements=[...(corridor.placements||[]),...old.placements];
  corridor.crop??=old.crop;
  corridor.facility??=old.facility;
  for(const [id,credit] of Object.entries(p.accomplished||{})){
   if(credit&&id.startsWith('restrooms2:'))p.accomplished['service:'+id.slice('restrooms2:'.length)]??=credit;
  }
  if(p.majorProjects?.['repurpose:restrooms2']?.completed){
   for(const key of [...cleaningKeys('service'),...repairKeys('service')])corridor.done[key]=true;
  }
  delete p.rooms.restrooms2;
 }
 const corridor=p.rooms.service;
 const workers=Object.values(p.workers);
 const currentKeys=new Set(workers.filter(w=>w.job?.room==='service').map(w=>w.job.key));
 for(const worker of workers){
  const job=worker.job;
  if(job?.room!=='restrooms2')continue;
  if(corridor?.done[job.key]||currentKeys.has(job.key)){
   for(const [id,count] of job.materials||[])receive(state,id,count);
   delete worker.job;
  }else{
   job.room='service';
   currentKeys.add(job.key);
  }
 }
}

function migratePaintAndPlanters(state){
 const p=phase(state);
 const coloredPaint=entry=>Boolean(items[entry?.id]?.color);
 const legacyPaint=state.inventory.filter(coloredPaint);
 if(legacyPaint.length){
  state.inventory=state.inventory.filter(entry=>!coloredPaint(entry));
  receive(state,'paint',legacyPaint.reduce((sum,entry)=>sum+entry.quantity,0));
 }
 for(const worker of Object.values(p.workers)){
  const job=worker.job;
  if(!job)continue;
  job.materials=job.materials?.map(([item,count])=>[items[item]?.color?'paint':item,count]);
  if(job.room==='supermarket'||!['install:planter','plant','harvest'].includes(job.key))continue;
  for(const [id,count] of job.materials||[])receive(state,id,count);
  if(p.results?.ongoing)p.results.ongoing=p.results.ongoing.filter(line=>!line.startsWith(worker.name+' · '+job.spec?.label+' · '));
  delete worker.job;
 }
 for(const [key,job] of Object.entries(p.labor?.jobs||{})){
  if(job.location==='supermarket'||job.spec?.item!=='planter')continue;
  for(const [id,count] of Object.entries(job.spec.materials))receive(state,id,count);
  if(p.results?.ongoing)p.results.ongoing=p.results.ongoing.filter(line=>!line.startsWith(job.title+' · '));
  delete p.labor.jobs[key];
 }
 for(const [id,room] of Object.entries(p.rooms)){
  if(room.stock)for(const item of Object.keys(room.stock)){
   if(!items[item]?.color)continue;
   room.stock.paint=(room.stock.paint||0)+room.stock[item];
   delete room.stock[item];
  }
  if(id==='supermarket')continue;
  const installed=room.installed?.planter||0;
  if(installed){
   receive(state,'planter',installed);
   delete room.installed.planter;
  }
  if(room.placements)room.placements=room.placements.filter(entry=>entry.item!=='planter');
  if(room.crop){
   const greenhouse=roomState(state,'supermarket');
   if(greenhouse.crop)receive(state,'seeds');
   else greenhouse.crop=room.crop;
   delete room.crop;
  }
 }
}

function cancelIneligibleCosmetics(state){
 const p=phase(state);
 const cancel=(id,key,spec,materials)=>{
  if(!Object.hasOwn(cosmeticStandards,key)||cosmeticKeys(id).includes(key))return false;
  for(const [item,count] of materials??Object.entries(spec?.materials||{}))receive(state,item,count);
  return true;
 };
 for(const [id,jobs] of Object.entries(p.cosmeticWork||{})){
  for(const [key,job] of Object.entries(jobs)){
   if(cancel(id,key,job.spec))delete jobs[key];
  }
 }
 for(const [key,job] of Object.entries(p.labor?.jobs||{})){
  if(cancel(job.location,job.spec?.duration,job.spec))delete p.labor.jobs[key];
 }
 for(const worker of Object.values(p.workers)){
  const job=worker.job;
  if(job&&cancel(job.room,job.spec?.duration,job.spec,job.materials)){
   if(p.results?.ongoing)p.results.ongoing=p.results.ongoing.filter(line=>!line.startsWith(worker.name+' · '+job.spec.label+' · '));
   delete worker.job;
  }
 }
}

export function migrateCampaign(state){
 const p=phase(state);
 p.dailyHappiness??=0;
 delete p.purchasedSecurity;
 p.communityBalanceRevision=1;
 cancelIneligibleCosmetics(state);
 migrateEscalators(state);
 for(const job of Object.values(p.labor?.jobs||{})){
  if(['electrical','plumbing','walls'].includes(job.spec?.key))job.minimum=1;
 }
 consolidateLaundry(state);
 migratePaintAndPlanters(state);
 for(const job of Object.values(p.installations||{}))if(job.status==='in-progress')job.status='paused';
 p.events??=[];
 p.notices??=[];
 // Survivor room assignments were only used for housing and per-room needs.
 // Work orders keep their own `job.room`; removing this legacy field is safe.
 delete p.playerRoom;
 p.notices=p.notices.filter(n=>!n.id.startsWith('housing-reassignment-'));
 const workers=Object.values(p.workers);
 for(const worker of workers){
  delete worker.room;
  if(worker.job?.room==='service'&&worker.job?.key==='toilets'){
   for(const [id,count] of worker.job.materials||[])receive(state,id,count);
   if(p.results?.ongoing)p.results.ongoing=p.results.ongoing.filter(line=>!line.startsWith(worker.name+' · '+worker.job.spec.label+' · '));
   delete worker.job;
  }
  // Retire old watch flags from saves that predate the workforce.
  if(!p.labor)delete worker.guard;
 }
 if(!p.workforce&&workers.some(worker=>['scout','scout-fuel'].includes(worker.job?.key))){
  p.workforce={
   scout:workers.filter(worker=>worker.job?.key==='scout').length,
   'scout-fuel':workers.filter(worker=>worker.job?.key==='scout-fuel').length
  };
 }
 for(const room of Object.values(p.rooms)){
  for(const id of Object.keys(room.recreation||{}).filter(id=>items[id]?.temporaryHappiness&&!items[id].meal)){
   const copies=room.recreation?.[id];
   if(copies){receive(state,id,copies);delete room.recreation[id];}
  }
 }
 p.dayLog={...ledger(),...p.dayLog};
 for(const person of p.results?.people||[]){
  if(person.reasons.shelter)person.reasons.shelter=person.reasons.shelter.replace('shelter','bedding');
 }

 if(p.maintenanceRevision!==1){
  p.accomplished??={};
  // Preserve old restored rooms and completed facilities without granting new RP.
  const majorSites=new Set(projectDefinitions.filter(project=>p.majorProjects?.[project.id]?.completed).map(project=>project.location));
  for(const [id,room] of Object.entries(p.rooms)){
   if(!wallRepair(id)||retailPrototype(id))continue;
   const restored=cleaned(state,id==='maintenance'?'service':id)&&repairKeys(id,{walls:false}).every(key=>
    room.done?.[key]||state.projects[id+'-'+key]);
   if(restored||room.facility||majorSites.has(id)){
    room.done??={};
    room.done.walls=true;
    p.accomplished[id+':walls']=true;
   }
  }
  p.maintenanceRevision=1;
 }

 if(!p.recruitment){
  const old=[[3,2],[6,3],[10,3],[15,4],[20,4],[25,5],[30,5]];
  let index=0;
  const seen=new Set([...Object.keys(p.workers),...p.offers.map(o=>o.name)]);
  for(const [threshold,count] of old){
   for(let slots=count;slots>0&&index<roster.length;){
    const [name,,,child]=roster[index++];
    if(p.milestones?.includes(threshold))seen.add(name);
    slots-=child?2:1;
   }
  }
  p.recruitment={cursor:Math.floor(recruitmentPoints(state)/rules.arrivalStep),seen:[...seen]};
  for(const [id,room] of Object.entries(p.rooms)){
   if(cleaned(state,id))p.accomplished[id+':cleaned']=true;
   if(repairKeys(id).every(key=>room.done?.[key]||(key==='paint'&&state.projects[id+'-paint'])))p.accomplished[id+':repaired']=true;
   for(const item of Object.keys(room.installed||{}))p.accomplished['furnish:'+item]=true;
  }
  for(const item of ['bed','bunk'])if(Object.keys(p.accomplished).some(key=>key.endsWith(':'+item)))p.accomplished['furnish:'+item]=true;
  for(const offer of p.offers)offer.expires=state.day+rules.arrivalDays;
 }
 // Existing clean rooms are already past their first-clean reward. Never back-award it on migration.
 for(const id of Object.keys(p.rooms))if(cleaned(state,id))p.accomplished[id+':cleaned-happiness']=true;
 for(const worker of Object.values(p.workers)){
  if(worker.job&&(retiredRestorationJobs.has(worker.job.key)||worker.job.key.startsWith('facility:'))){
   for(const [id,count] of worker.job.materials||[])receive(state,id,count);
   const obsolete=worker.name+' · '+worker.job.spec?.label+' · ';
   if(p.results?.ongoing)p.results.ongoing=p.results.ongoing.filter(line=>!line.startsWith(obsolete));
   delete worker.job;
   notice(state,'maintenance-migration-'+worker.name,worker.name+'’s materials were returned because the work order was retired.');
  }else if(worker.job?.key==='plumbing'&&!plumbing(worker.job.room)){
   for(const [item,count] of worker.job.materials||[])receive(state,item,count);
   delete worker.job;
   notice(state,'plumbing-migration-'+worker.name,worker.name+'’s plumbing supplies were returned. The shop has no plumbing.');
  }
 }
 if(state.portal&&!p.events.some(event=>event.message==='Discovered the portal to 1986.'))logEvent(state,'Discovered the portal to 1986.');
 migrateMajorProjects(state);
 return state;
}
export const recruitmentPoints=state=>state.points-(phase(state).locationBonusRp||0);
export function arrivals(state){
 const p=phase(state);
 const earned=Math.floor(recruitmentPoints(state)/rules.arrivalStep);
 while(p.recruitment.cursor<earned){
  p.recruitment.cursor++;
  const entry=roster.find(([name])=>!p.recruitment.seen.includes(name));
  const group=entry?null:survivorExpansion.find(([leader])=>!p.recruitment.seen.includes(leader[0]));
  if(!entry&&!group){p.recruitment.cursor=earned;break;}
  const [name,profession,description,child,childStage,childAge]=entry||group[0];
  const expires=state.day+rules.arrivalDays;
  const offer=group
   ?{name,profession,description,members:group.map(([name,profession,description])=>({name,profession,description})),expires}
   :{name,profession,description,child,childStage,...(childAge===undefined?{}:{childAge}),expires};
  const names=memberNames(offer).join(', ');
  p.recruitment.seen.push(name);
  p.offers.push(offer);
  p.dayLog.arrivals.push(names);
  notice(state,'arrival-'+name,names+' arrived. Offer available through Day '+(expires-1)+'.');
  logEvent(state,names+' arrived at the mall.');
 }
}
export function notice(state,id,message){
 const p=phase(state);
 if(!p.notices.some(n=>n.id===id))p.notices.push({id,message});
}
export function recruit(state,name,accept){
 const p=phase(state),index=p.offers.findIndex(offer=>offer.name===name&&state.day<offer.expires);
 if(index<0||p.results)return false;
 if(accept&&population(state)+memberNames(p.offers[index]).length>rules.plannedPopulation)return false;
 const [offer]=p.offers.splice(index,1);
 if(accept){
  for(const member of offer.members||[offer])p.workers[member.name]={...member,shortages:{}};
  p.peakPopulation=Math.max(p.peakPopulation||0,population(state));
  p.dayLog.recruited.push(...memberNames(offer));
  logEvent(state,memberNames(offer).join(' and ')+' joined the community.');
 }else logEvent(state,memberNames(offer).join(', ')+' declined and left the mall.');
 return true;
}
export function bulkRecruitmentPlan(state){
 const accepted=[],blocked=[];
 let space=rules.plannedPopulation-population(state);
 for(const offer of phase(state).offers){
  if(phase(state).results||state.day>=offer.expires)continue;
  const size=memberNames(offer).length;
  if(size>space)blocked.push(offer);
  else{accepted.push(offer);space-=size;}
 }
 return {accepted,blocked};
}

export const memberNames=group=>group.members?.map(member=>member.name)||(group.child?[group.name,group.child]:[group.name]);
export const population=state=>Object.values(phase(state).workers).reduce((sum,w)=>sum+memberNames(w).length,0);
export function roomState(state,id){return phase(state).rooms[id]??={done:{},installed:{}};}
export const cleanKeys=['debris','garbage','graffiti','sanitize'];
export const cleaningKeys=id=>id==='docks'?['debris']:cleanKeys;
export const cleaned=(state,id)=>cleaningKeys(id).every(key=>phase(state).rooms[id]?.done[key]||(key==='graffiti'&&state.projects[id+'-graffiti'])||(id==='food'&&key==='debris'&&state.projects['food-debris'])||(id==='food'&&key==='sanitize'&&state.projects['food-tables']));
export const furnishings={
 'sleeping-bag':['shelter',1,'bag'],'insulated-bag':['shelter',1,'bag'],'double-bag':['shelter',2,'bag'],
 'small-tent':['shelter',2,'furniture'],'family-tent':['shelter',4,'furniture'],cot:['shelter',1,'furniture'],
 bed:['shelter',1,'furniture'],bunk:['shelter',2,'furniture'],heater:['warmth',0,'heater'],
 ...Object.fromEntries(Object.values(items).filter(i=>i.furnishing).map(i=>[i.id,['shelter',i.capacity,'furniture']])),
 lamp:['happiness',0,'furniture'],entertainment:['happiness',1,'furniture'],planter:[null,0,'furniture']
};
export function capacity(state,id){
 const room=phase(state).rooms[id],done=room?.done||{};
 const power=powered(state,id);
 const camp=id==='food';
 const legacy=state.starterLoot===undefined;
 const total={shelter:Number(camp&&legacy),warmth:5*Number(camp&&(legacy||state.intro>=6)),security:0,happiness:0};
 for(const [item,count] of Object.entries(room?.installed||{})){
  const [need,units]=furnishings[item]||[];
  if(need&&item!=='entertainment')total[need]+=units*count;
  if(item==='entertainment')total.happiness+=1;
  if(item!=='blanket')total.warmth+=(items[item]?.warmth||0)*count;
  total.happiness+=(items[item]?.happiness||0)*count;
  if(power)total.warmth+=(items[item]?.poweredWarmth||0)*count;
 }
 total.security+=roomRecreation(state,id).reduce((sum,entry)=>sum+(entry.missing.length?0:entry.item.security||0),0);
 if(id==='entrance'&&locationCompleted(state,id))total.security+=locationProjects.entrance.security;
 total.security+=Number(Boolean(done.lock));
 total.happiness+=Number(power&&Boolean(done.bulb));
 if(power){
  total.happiness+=room?.lampBulbs?.bulb||0;
  total.happiness+=room?.lampBulbs?.['colored-bulb']||0;
 }
 const finishes=cosmeticKeys(id);
 total.happiness+=finishes.filter(key=>done[key]||(key==='paint'&&state.projects[id+'-paint'])).length;
 if(id==='rink'&&locationCompleted(state,id))total.shelter+=25;
 else if(room?.facility==='dormitory'&&total.shelter>0)total.shelter+=2;
 if(id==='food'&&locationCompleted(state,id))total.happiness+=15;
 if(id==='cinema'&&locationCompleted(state,id)&&power&&centralHeatingActive(state))total.happiness+=75;
 if(id==='arcade'&&room?.installed?.entertainment)total.happiness+=3;
 return total;
}
export function communityCapacity(state){
 const total={shelter:0,warmth:0,security:0,happiness:0};
 for(const id of Object.keys(phase(state).rooms)){
  const room=capacity(state,id);
  for(const key of Object.keys(total))total[key]+=room[key]||0;
 }
 const radioRooms=Object.values(phase(state).rooms).filter(room=>room.installed?.entertainment>0).length;
 total.happiness-=Math.max(0,radioRooms-1);
 if(!Object.hasOwn(phase(state).rooms,'food')){
  const camp=capacity(state,'food');
  total.shelter+=camp.shelter;
  total.warmth+=camp.warmth;
 }
 // Waiting furnishings have the same passive benefits as installed ones.
 // Waterbeds still need installation water, and powered benefits require a room.
 if(state.starterLoot!==undefined||state.intro>=6)for(const entry of state.inventory){
  const item=items[entry?.id], spec=furnishings[entry?.id];
  if(!spec||item?.installWater||furnishingLabor[entry.id]?.[0]>0)continue;
  const [need,units]=spec;
  const count=entry.quantity;
  if(entry.id==='entertainment'){
   if(!Object.values(phase(state).rooms).some(room=>room.installed?.entertainment))total.happiness+=units;
  }else if(need)total[need]+=units*count;
  total.warmth+=(entry.id==='blanket'?0:item?.warmth||0)*count;
  total.happiness+=(item?.happiness||0)*count;
 }
 return total;
}
const restroomFullyRestored=(state,id)=>washroomFixtures(id)&&cleaned(state,id)&&repairKeys(id).every(key=>phase(state).rooms[id]?.done?.[key]);
const restroomProduction=state=>['restrooms1','service'].filter(id=>restroomFullyRestored(state,id)).length*5;
export const foodRate=state=>Number(greenhouseActive(state))*25+Number(communalKitchenActive(state))*25;
// Vendors keep their daily output after ordinary restoration or legacy plumbing completion.
export const waterRate=state=>Object.entries(phase(state).rooms).filter(([id,room])=>
 id!=='atrium'&&!washroomFixtures(id)&&(plumbing(id)?room.done.plumbing:
  foodCourtVendor(id)&&(room.done.plumbing||locationRestored(state,id)))).length*rules.waterYield+
 restroomProduction(state)+(fountainActive(state)?fountainProduction.water:0)+Number(communityShowersActive(state))*15+Number(communityLaundryActive(state))*10;
export const restroomHygiene=state=>restroomProduction(state)+Number(communityShowersActive(state))*20+Number(communityLaundryActive(state))*20;
const janitorialHygiene=state=>['broom-dustpan','mop-bucket','scrub-brush'].filter(id=>toolQuantity(state,id)>0).length;
const formerResidentialLocations=new Set(['food','atrium','kitchen','department','supermarket','rink','cinema']);
export const canFurnish=(state,id)=>cleaned(state,id)&&(formerResidentialLocations.has(id)||(mall[id]?.store&&!['burger','citrus','pizza','taco','sandwich'].includes(id))||(mall[id]?.floor===1&&mall[id].store&&!washroomFixtures(id)));
export function canPlaceBedding(state,id){
 if(!cleaned(state,id))return false;
 if(id==='rink')return true;
 if(locationCompleted(state,id)||cleaningOnly(id)||concourse(id)||publicStructure(id)||washroomFixtures(id))return false;
 const facility=phase(state).rooms[id]?.facility;
 return Boolean(mall[id]?.store||id==='food'||facility==='residential'||facility==='dormitory');
}
export const securityCapacity=state=>Object.keys(phase(state).rooms).reduce((sum,id)=>sum+capacity(state,id).security,0);
export const communitySecurity=state=>securityCapacity(state)+(phase(state).dailySecurity||0);
export function communityResources(state,needed=population(state)){
 const installed=communityCapacity(state);
 return {food:quantity(state,'food')+Number(state.inventory.includes('Slice of pizza')),
  water:quantity(state,'water'),shelter:installed.shelter,warmth:installed.warmth+(centralHeatingActive(state)?50:0)+(phase(state).dailyWarmth||0),security:communitySecurity(state),
  happiness:recreationCapacity(state)+(phase(state).dailyHappiness||0)+(fountainActive(state)?fountainProduction.happiness:0)+installed.happiness,
  hygiene:quantity(state,'hygiene')};
}
export const happinessPerResident=day=>Math.min(5,Math.max(1,Math.ceil(day/6)));

export function assessment(state,extra=null,{consume=false}={}){
 const groups=[...Object.values(phase(state).workers),...(Array.isArray(extra)?extra:extra?[extra]:[])];
 const people=groups.flatMap(group=>memberNames(group).map(name=>({name,group:group.name,reasons:{}})));
 const needed=people.length;
 const renewableHygiene=restroomHygiene(state)+janitorialHygiene(state);
 const stock=communityResources(state,needed);
 if(!consume){
  stock.food+=foodRate(state);
  stock.water+=waterRate(state);
 }
 stock.hygiene+=renewableHygiene;
 const personalHygiene=Math.min(quantity(state,'hygiene'),Math.max(0,needed-renewableHygiene));
 const hygienePenalty=Math.max(0,needed-stock.hygiene);
 const temporary=phase(state).dailyHappiness||0;
 const renewable=stock.happiness-temporary;
 const effective=stock.happiness-hygienePenalty;
 stock.happiness=Math.max(0,effective);
 const perResident=happinessPerResident(state.day);
 const required={...Object.fromEntries(needs.map(need=>[need,needed])),happiness:needed*perResident,water:needed+personalHygiene};
 const balance={food:stock.food-needed,water:stock.water-required.water,hygiene:stock.hygiene-needed,happiness:effective-required.happiness};
 const provided=Object.fromEntries(needs.map(need=>[need,Math.min(needed,stock[need])]));
 provided.happiness=Math.min(needed,Math.floor(stock.happiness/perResident));
 // Allocate ordinary water first, then the extra demand to people who used consumables.
 const regularWater=provided.water;
 const personalWater=Math.min(personalHygiene,Math.max(0,stock.water-regularWater));
 for(const [index,person] of people.entries()){
  for(const need of needs){
   if(index>=provided[need])person.reasons[need]='Needs more '+(need==='shelter'?'bedding':need)+'.';
  }
  if(index>=renewableHygiene+personalWater&&index<renewableHygiene+personalHygiene&&!person.reasons.water){
   person.reasons.water='Needs additional water for personal hygiene.';
  }
 }
 provided.water=people.filter(person=>!person.reasons.water).length;
 const waterUsed=regularWater+personalWater;
 const happiness={renewable,temporary,hygienePenalty,available:stock.happiness,required:required.happiness,perResident,nextIncrease:perResident<5?perResident*6+1:null};
 const consumed={};
 if(consume){
  const food=Math.min(quantity(state,'food'),provided.food);
  if(food){take(state,'food',food);consumed['Food supplies']=food;}
  if(food<provided.food){state.inventory.splice(state.inventory.indexOf('Slice of pizza'),1);consumed['Slice of pizza']=1;}
  const hygiene=Math.max(0,provided.hygiene-renewableHygiene);
  if(hygiene){take(state,'hygiene',hygiene);consumed['Hygiene supplies']=hygiene;}
  if(waterUsed){take(state,'water',waterUsed);consumed.Water=waterUsed;}
 }
 return {needed,provided,available:stock,people,stock,consumed,required,balance,happiness,personalHygiene,renewableHygiene};
}
export function resolveDay(state){
 const p=phase(state);
 if(state.setupActive||p.results||p.minute<rules.end)return false;
 const running=operatingGenerators(state);
 const food=foodRate(state),water=waterRate(state);
 if(food)produce(state,'food',food);
 if(water)produce(state,'water',water);
 const result=assessment(state,null,{consume:true});
 if(running.length){take(state,'fuel',running.length);result.consumed['Fuel']=running.length;}
 if(result.provided.happiness<result.needed)notice(state,'happiness-shortfall-'+state.day,'Community Happiness: '+result.provided.happiness+'/'+result.needed+' residents covered at '+result.happiness.perResident+' points each.');
 const departed=new Set();
 for(const person of result.people){
  const w=p.workers[person.group];
  if(!w)continue;
  const old=w.shortages[person.name]||{};
  person.streaks=Object.fromEntries(Object.keys(person.reasons).map(need=>[need,(old[need]||0)+1]));
  w.shortages[person.name]=person.streaks;
  for(const [need,streak] of Object.entries(person.streaks)){
   if(streak>=rules.departure)departed.add(w.name);
   else notice(state,person.name+'-'+need,(streak===rules.departure-1?'URGENT · ':'')+person.name+' needs '+(need==='shelter'?'bedding':need)+(streak===rules.departure-1?' and will leave tomorrow if the shortage continues.':'.'));
  }
 }
 const departures=[];
 const departureCauses=new Set();
 for(const person of result.people){
  if(!departed.has(person.group))continue;
  for(const [need,streak] of Object.entries(person.streaks||{})){
   if(streak>=rules.departure)departureCauses.add(need);
  }
 }
 p.peakPopulation=Math.max(p.peakPopulation||0,result.needed,...p.history.map(day=>day.needed||0));
 for(const name of departed){
  const worker=p.workers[name];
  departures.push(...memberNames(worker));
  for(const [id,count] of worker.job?.materials||[])receive(state,id,count);
  delete p.workers[name];
  logEvent(state,memberNames(worker).join(' and ')+' left the community.');
 }
 const abandoned=departures.length>0&&population(state)===0;
 const abandonment=abandoned?{
  days:state.day,points:state.points,peakPopulation:p.peakPopulation,
  restored:Object.keys(mall).filter(id=>restorable(id)&&(retailPrototype(id)?retailRestored(state,id):locationRestored(state,id))).length,
  majorProjects:Object.values(p.majorProjects||{}).filter(project=>project.completed).length,
  causes:[...departureCauses]
 }:null;
 p.results={...result,day:state.day,departures,log:p.dayLog,final:abandoned||state.day>=rules.days,
  ...(abandonment?{abandonment}:{}),
  remaining:{food:quantity(state,'food')+Number(state.inventory.includes('Slice of pizza')),water:quantity(state,'water')},
  ongoing:Object.values(p.workers).filter(w=>w.job).map(w=>w.name+' · '+w.job.spec.label+' · '+w.job.left+' min remaining')};
 p.history.push({day:state.day,needed:result.needed,provided:result.provided});
 return true;
}
export function nextDay(state){
 const p=phase(state);
 if(!p.results||p.results.final)return false;
 state.day++;
 for(const worker of Object.values(p.workers))delete worker.laborMinutes;
 p.dailyHappiness=0;
 p.dailyWarmth=0;
 p.dailySecurity=0;
 p.offers=p.offers.filter(offer=>{
  if(state.day<offer.expires)return true;
  logEvent(state,offer.name+' left after their recruitment window expired.');
  return false;
 });
 const concerns=p.results.people.filter(person=>p.workers[person.group]&&Object.keys(person.reasons).length);
 p.minute=rules.start;p.results=null;p.dayLog=ledger();p.notices=[];
 if(happinessPerResident(state.day)>happinessPerResident(state.day-1)){
  const message='Happiness expectations increased to '+happinessPerResident(state.day)+' per resident today.';
  notice(state,'happiness-requirement',message);
  logEvent(state,message);
 }
 for(const person of concerns){
  const [need]=Object.keys(person.reasons);
  notice(state,person.name+'-morning',person.name+' still needs '+(need==='shelter'?'bedding':need)+'.');
 }
 return true;
}
export function depositScavengedSupplies(state,id,count){
 const p=phase(state);
 if(stageOneStarted(state))receive(state,id,count);
 else {const storage=p.dockStorage??={};storage[id]=(storage[id]||0)+count;}
 p.dayLog.produced[id]=(p.dayLog.produced[id]||0)+count;
}
export function scouted(state,random=Math.random){
 const item=rollSalvage(random);
 depositScavengedSupplies(state,item.id,1);
 return 'returned from scavenging with '+item.name+' ×1'+(stageOneStarted(state)?'. Added to personal inventory.':'. Deposited in the Community Chest at the Loading Docks.');
}

export function scoutExpedition(state,random=Math.random){
 const quantity=1+Math.min(3,Math.floor(random()*4));
 const found=new Map();
 for(let i=0;i<quantity;i++){
  const item=rollSalvage(random);
  depositScavengedSupplies(state,item.id,1);
  found.set(item.name,(found.get(item.name)||0)+1);
 }
 return 'returned from scavenging with '+[...found].map(([name,count])=>name+' ×'+count).join(', ')+(stageOneStarted(state)?'. Added to personal inventory.':'. Deposited in the Community Chest at the Loading Docks.');
}
