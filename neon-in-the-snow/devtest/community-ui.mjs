import {stageOneStarted,stageOnePresent,stageOneRestore,stageOneTask,stageOneJob} from './stage-one.mjs';
import {fountainBenefit} from './data/major-projects.mjs';
import {laborCategories,laborSummary,setAllocation} from './labor-allocation.mjs';
import {furnishingLabor} from './furnishing-labor.mjs';
import {cosmeticKeys} from './cosmetic-labor.mjs';
import {utilityEquipment,gardenReady,kitchenReady,storageReady} from './room-equipment.mjs';
import {destinationName} from './mall-routes.mjs';
import {operatingGenerators,centralPowerActive,fountainActive,centralHeatingActive,powerCoverage} from './utilities.mjs?v=pixel-prototype-1';
import {recreationCapacity} from './recreation.mjs?v=pixel-prototype-1';
import {needsEntry,restrooms,repairKeys,cleaningOnly,downstairsConcourse,publicStructure,retailPrototype,retailRestored,retailRepairs} from './infrastructure.mjs?v=pixel-prototype-1';
import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {items} from './data/items.mjs?v=pixel-prototype-1';
import {money} from './economy.mjs?v=pixel-prototype-1';
import {projectList,quantity,toolQuantity,colors} from './restoration.mjs?v=pixel-prototype-1';
import {rules,needs,phase,actionAllowed,assessment,waterRate,formatTime,recruit,bulkRecruitmentPlan,cleaned,cleaningKeys,communityCapacity,furnishings,communitySecurity,memberNames,nextDay,canFurnish,canPlaceBedding,population} from './campaign.mjs?v=pixel-prototype-1';
import {cosmeticWorkPlan,workProjectShift,installUtilityEquipment,usableStore,task,problem,minutesFor,workCrewPlan,startWork,transferSupply,forecast,repairComplete,restorationAvailable,collectDockStorage,removeFurnishing,scheduleWorkforce,workforceOverview,assistWork,jobIdentity,personalFurnishing,finishPreference,chooseFinish} from './work.mjs?v=pixel-prototype-1';
import {projectLabor,locationCompleted,locationProjects,majorProjects,majorProjectProgress,projectDefinitions,projectById,projectMaterialProgress,projectRequirementsComplete} from './major-projects.mjs?v=self-sufficiency-1';
import {placements} from './placement.mjs?v=pixel-prototype-1';
import {artworkSource} from './art.js?v=r2-direct-1';

export function survivorArtId(name){
 return String(name).toLowerCase().replaceAll(' ','-');
}
export function survivorSpriteSource(name){
 const id=survivorArtId(name);
 return artworkSource('./assets/survivors/'+id+'.webp'+(name==='Lucy'?'?v=teen-1':''));
}
export function survivorPortraitSource(name){
 if(!name.includes(' '))return survivorSpriteSource(name);
 return artworkSource('./assets/survivors/portraits/'+survivorArtId(name)+'.webp');
}

export const needNames={food:'Food',water:'Water',shelter:'Bedding',warmth:'Warmth',security:'Security',happiness:'Happiness',hygiene:'Hygiene'};
export function panels({getState,text,button,openPanel,commit,newCampaign,mainMenu}){
 const state=getState;
 const roomName=id=>destinationName(id)||'Unassigned';
 const signed=value=>value<0?'−'+Math.abs(value):'+'+value;
 function needList(body,summary){
  for(const need of needs){
   const balance=summary.balance?.[need];
   const requirement=summary.required?.[need];
   const available=summary.available?.[need];
   const unit=need==='happiness'?' points':'';
   const row=text(body,needNames[need]+' · '+summary.provided[need]+'/'+summary.needed+' residents covered'+
    (balance===undefined?'':' · '+available+'/'+requirement+unit+' · '+signed(balance)));
   if(balance<0)row.className='resource-deficit';
  }
  happinessDetails(body,summary);
  if(summary.personalHygiene)text(body,'Additional Water required for personal Hygiene · '+summary.personalHygiene);
 }
 function happinessDetails(body,summary){
  const h=summary.happiness;
  if(!h)return;
  text(body,'Happiness · '+(h.perResident? h.perResident+' per resident · ':'')+h.required+' required · '+
   h.renewable+' renewable · '+h.temporary+' temporary · Hygiene penalty '+h.hygienePenalty+' · '+
   signed(summary.balance.happiness)+' balance · '+summary.provided.happiness+'/'+summary.needed+' residents fully covered');
  if(h.nextIncrease!==undefined)text(body,h.nextIncrease?'Next Happiness increase · Day '+h.nextIncrease:'Happiness is at the final campaign requirement.');
 }
 function taskDetail(id,key,back){
  const s=state(),body=openPanel('Location task');
  const original=task(s,id,key);
  if(!stageOneTask(s,id,original)){text(body,'Reserved for a later restoration stage.');button('Back',back,body);return;}
  if(!original){button('Back',back,body);return;}
  text(body,original.label,'h3');
  const running=phase(s).labor?.jobs?.[jobIdentity(id,original)];
  if(running){
   crewControls(body,running,back);
   button('Back',back,body);
   return;
  }
  const existingCosmetic=cosmeticWorkPlan(s,id,original)?.stored;
  let color, bulbs;
  if(key==='bulb'&&original.remaining>0){
   const label=text(body,'Lights to install','label');
   bulbs=document.createElement('select');
   for(let count=1;count<=original.remaining;count++)bulbs.add(new Option(String(count),String(count)));
   label.append(bulbs);
  }
  if(!existingCosmetic&&(key==='paint'||original.project?.paint)){
   color=document.createElement('select');
   color.setAttribute('aria-label','Paint color');
   for(const item of colors)color.add(new Option(item.name,item.id));
   color.value=finishPreference(s,id,original.duration);
   body.append(color);
  }
  if(!existingCosmetic&&key==='flooring'){
   color=document.createElement('select');
   color.setAttribute('aria-label','Flooring type');
   for(const [value,label] of [['tile','Tile'],['carpet','Carpet']])color.add(new Option(label,value));
   color.value=finishPreference(s,id,original.duration);
   body.append(color);
  }
  if(color&&phase(s).labor)button('Save Crew Finish Preference',()=>commit(()=>{
   return chooseFinish(s,id,original.duration,color.value)?'Crew finish preference saved.':'This finish is unavailable.';
  },back),body);
  const crew=workCrewPlan(s,id,original)?text(body,''):null;
  const information=text(body,'');
  const action=button('Start task',()=>commit(()=>startWork(s,id,key,{color:color?.value,count:Number(bulbs?.value||1)}),back),body);
  function refresh(){
   const spec=task(s,id,key,color?.value,Number(bulbs?.value||1));
   const cosmetic=cosmeticWorkPlan(s,id,spec);
   if(cosmetic){
    const shift=Math.min(cosmetic.minutes,Math.max(0,rules.end-phase(s).minute));
    const issue=problem(s,id,spec);
    const names=['You',...cosmetic.helpers.map(worker=>worker.name)];
    const supplies=cosmetic.stored?'Materials committed':Object.entries(spec.materials).map(([item,count])=>items[item].name+' '+quantity(s,item)+'/'+count).concat(spec.tools.map(tool=>items[tool].name+' (reusable)')).join(' · ');
    information.textContent=[cosmetic.remaining+' crew-min remaining','Crew '+names.length+'/'+cosmetic.standardCrew,names.join(', '),supplies,issue].filter(Boolean).join(' · ');
    action.textContent=(cosmetic.stored?'Resume personally':'Work personally')+' · '+shift+' min';
    action.disabled=Boolean(issue)||!shift||s.setupActive;
    return;
   }
   const plan=workCrewPlan(s,id,spec);
   const minutes=plan?plan.minutes:minutesFor(s,id,spec);
   const furnishing=Boolean(furnishingLabor[spec.item]);
   const shift=plan&&!plan.blocked&&!plan.mandatory?Math.min(minutes,rules.end-phase(s).minute):minutes;
   const issue=problem(s,id,spec)||((plan&&!plan.blocked||furnishing)?actionAllowed(s,shift):'');
   if(crew&&plan){
    const helpers=plan.helpers.map(worker=>worker.name);
    crew.textContent=plan.size[0].toUpperCase()+plan.size.slice(1)+' location · '+(helpers.length+1)+' available · '+plan.standardCrew+(plan.mandatory?' required':' recommended · 1 minimum')+' · '+(helpers.length?'You and '+helpers.join(', '):'You');
   }
   const requirements=[...Object.entries(spec.materials).map(([item,count])=>items[item].name+' '+quantity(s,item)+'/'+count),...spec.tools.map(item=>items[item]?.name+' (reusable)')];
   const furnishingCrew=furnishingLabor[spec.item]?.[1];
   information.textContent=[plan?.blocked?'':minutes?minutes+' min':furnishing?'Instant':'Ongoing duty',furnishingCrew>1?'Crew '+furnishingCrew+' required':'',...requirements,issue].filter(Boolean).join(' · ');
   action.textContent=plan?.blocked?'Crew required':'Work personally · '+shift+' min'+(shift<minutes?' this shift':'');
   action.disabled=Boolean(issue)||s.setupActive;
  }
  bulbs?.addEventListener('change',refresh);color?.addEventListener('change',refresh);refresh();
  button('Back',back,body);
 }
 function pageButtons(body,entries,page,show,reserved=0){
  const max=9-reserved,pageSize=entries.length<=max?max:max-2;
  for(const [label,action] of entries.slice(page*pageSize,(page+1)*pageSize))button(label,action,body);
  if(page>0)button('Previous',()=>show(page-1),body);
  if((page+1)*pageSize<entries.length)button('More',()=>show(page+1),body);
 }
 function materialRows(body,rows){
  text(body,'Required materials and tools','h3');
  for(const {name,count,have,reserved=0,tool=false,additional=false} of rows){
   text(body,name+' · '+count+' required · '+have+' owned · '+Math.max(0,count-have-reserved)+' missing'+
    (reserved?' · '+reserved+' reserved':'')+(tool?' · reusable tool':'')+(additional?' · available after keeping one janitorial pair':''));
  }
 }
 function projectMaterialRows(body,s,project){
  const committed=Object.fromEntries((phase(s).installations?.[project.id]?.materials||[]).map(row=>[row.id,row.count]));
  materialRows(body,projectMaterialProgress(s,project).map(row=>({...row,reserved:committed[row.id],tool:project.tools?.includes(row.id),additional:row.id==='work-gloves'})));
 }
 function majorProjectDetails(body,project,back){
  const s=state(),p=phase(s);
  const completed=Boolean(p.majorProjects?.[project.id]?.completed);
  text(body,(completed?'Completed · ':'Benefits · ')+project.benefit);
  if(completed)return;
  const running=p.labor?.jobs?.['major:'+project.id];
  const plan=projectLabor(s,project.id);
  projectMaterialRows(body,s,project);
  if(running){crewControls(body,running,back);return;}
  const prerequisites=majorProjectProgress(s,project);
  for(const row of prerequisites)text(body,(row.complete?'✓ ':'○ ')+row.label);
  if(plan){
   const {record,helpers,short}=plan;
   text(body,(record?'Paused · ':'Installation · ')+(record?.remaining??project.minutes)+' min remaining');
   text(body,'Crew '+(helpers.length+1)+'/'+project.crew+' · '+['You',...helpers.map(worker=>worker.name)].join(', '));
   const onSite=s.era==='future'&&s.location===project.location&&(!needsEntry(project.location)||s.inside);
   if(!onSite)text(body,'Visit the project site to work on installation.');
   const shift=Math.min(record?.remaining??project.minutes,rules.end-p.minute);
   const start=button((record?'Resume installation':'Start installation')+' · '+shift+' min',()=>commit(()=>workProjectShift(state(),project.id),back),body);
   start.disabled=short||!onSite||s.setupActive||shift<=0||!prerequisites.every(row=>row.complete)||(!record&&!projectRequirementsComplete(s,project));
  }
 }
 function cosmeticMenu(id,back){
  const s=state(),body=openPanel(roomName(id)+' · Optional improvements');
  for(const key of cosmeticKeys(id)){
   const saved=phase(s).cosmeticWork?.[id]?.[key];
   if(!saved&&key!=='paint'&&phase(s).rooms[id]?.done?.[key])continue;
   const scripted=key==='paint'&&!s.projects[id+'-paint']&&!phase(s).rooms[id]?.done?.paint&&projectList(id).find(project=>project.id===id+'-paint');
   const taskKey=saved?.spec.key||scripted?.id||key;
   button((saved?'Resume ':'')+task(s,id,taskKey).label,()=>taskDetail(id,taskKey,()=>cosmeticMenu(id,back)),body);
  }
  button('Back',back,body);
 }
 function prioritize(body,id,back){
  const labor=phase(state()).labor;
  if(!labor)return;
  const selected=labor.priority===id;
  button(selected?'Clear Location Priority':'Prioritize Location',()=>commit(()=>{
   labor.priority=selected?null:id;
   return selected?'Location priority cleared.':roomName(id)+' prioritized.';
  },back),body);
 }
 function crewControls(body,job,back){
  const s=state(),onSite=s.era==='future'&&(s.location===job.location||['west1','east1'].includes(job.location)&&s.location.startsWith(job.location+'-'))&&(!needsEntry(job.location)||s.inside);
  const progress=document.createElement('progress');
  progress.max=job.total;progress.value=job.total-job.remaining;
  progress.setAttribute('aria-label',job.title+' progress');body.append(progress);
  const crew=job.workers.length;
  text(body,Math.floor(100*progress.value/progress.max)+'% complete · '+(job.remaining/60).toFixed(2)+' person-hours remaining · Crew '+crew+'/'+job.standard);
  text(body,job.status==='in-progress'?'In Progress · '+Math.ceil(job.remaining/Math.max(1,crew))+' working min at current staffing':'Paused · '+job.minimum+' minimum workers');
  if(job.lastAssist?.day===s.day)text(body,'Player assisted '+job.lastAssist.minutes+' min during the last shift.');
  if(!onSite||s.setupActive||phase(s).results)return;
  button(job.minimum===1?'Work Personally':'Lead Required Crew',()=>commit(()=>assistWork(s,job.id,Infinity,{personally:true}),back),body);
  if(job.status!=='in-progress'||job.standard===1)return;
  const label=text(body,'Assist Crew duration ','label'),choice=document.createElement('select');
  for(const [name,value] of [['30 minutes',30],['1 hour',60],['2 hours',120],['4 hours',240],['Until completion or closing',Infinity]])choice.add(new Option(name,String(value)));
  label.append(choice);
  button('Assist Crew',()=>commit(()=>assistWork(s,job.id,Number(choice.value)),back),body);
 }
 function retailRoom(id){
  const s=state(),done=phase(s).rooms[id]?.done||{};
  if(retailRestored(s,id))return furnishingMenu(id);
  const stage=!cleaned(s,id)?'Clean':'Repair';
  const body=openPanel(roomName(id)+' · '+stage);
  text(body,s.points+' RP');
  prioritize(body,id,()=>retailRoom(id));
  const keys=stage==='Clean'?cleaningKeys(id):
   retailRepairs.every(key=>done[key])?['clear-room']:retailRepairs;
  for(const key of keys.filter(key=>!done[key])){
   const label=key==='paint'?'Paint Walls':task(s,id,key).label;
   button(label,()=>taskDetail(id,key,()=>retailRoom(id)),body);
  }
 }
 function room(id,page=0){
  if(stageOnePresent(state())){
   const s=state(),body=openPanel(roomName(id)+' · Restore Location');
   if(!stageOneRestore(s,id)){text(body,'Restoration is reserved for a later stage.');return;}
   const local=phase(s).rooms[id];
   const keys=!cleaned(s,id)?cleaningKeys(id):repairKeys(id);
   const entries=keys.filter(key=>!local?.done[key]).map(key=>[task(s,id,key).label,()=>taskDetail(id,key,()=>room(id,page))]);
   if(!entries.length)text(body,'Location restored. Further improvements are reserved for a later stage.');
   else{prioritize(body,id,()=>room(id,page));pageButtons(body,entries,page,n=>room(id,n),1);}
   return;
  }
  if(retailPrototype(id))return retailRoom(id);
  const s=state();
  if(locationCompleted(s,id))return locationFunction(id);
  const designated=locationProjects[id],local=phase(s).rooms[id],ready=cleaned(s,id==='maintenance'?'service':id),repaired=repairComplete(s,id);
  const repurpose=projectDefinitions.find(project=>project.location===id);
  if(id!=='atrium'&&repurpose&&ready&&repaired&&!phase(s).majorProjects?.[repurpose.id]?.completed){
   const body=openPanel(repurpose.title);
   majorProjectDetails(body,repurpose,()=>room(id));
   prioritize(body,id,()=>room(id));
   if(cosmeticKeys(id).length)button('Optional improvements',()=>cosmeticMenu(id,()=>room(id)),body);
   return;
  }
  const stage=!ready?'Clean':!repaired?'Repair':cleaningOnly(id)||downstairsConcourse(id)||restrooms(id)||publicStructure(id)||id==='atrium'?'Restored':'Repurpose';
  const body=openPanel(roomName(id)+' · '+(usableStore(id)?stage:'Restoration'));
  const details=key=>taskDetail(id,key,()=>room(id,page));
  const entries=[];
  text(body,s.points+' RP');
  prioritize(body,id,()=>room(id,page));
  if(restrooms(id)&&ready&&!repaired)
   text(body,'Restoring the restrooms yields 5 Water and 5 Hygiene per day.');
  if(id==='atrium'&&s.era==='future'&&!s.setupActive)entries.push(['Grand Fountain Waterworks',()=>waterworks(()=>room(id,page))]);
  if(id==='docks'&&ready)entries.push(['Community Chest',dockStorage]);
  if(!usableStore(id)){
   for(const project of projectList(id).filter(project=>!s.projects[project.id]))entries.push([project.name,()=>details(project.id)]);
   if(!entries.length&&!repurpose)text(body,'Visit a future storefront or public restroom to restore that room.');
   pageButtons(body,entries,page,n=>room(id,n));return;
  }
  if(!ready){
   if(id==='maintenance')text(body,'Clean the Employee Service Corridor first.');
   for(const key of id==='maintenance'?[]:cleaningKeys(id)){
    const legacyId=id==='food'&&key==='debris'?'food-debris':id==='food'&&key==='sanitize'?'food-tables':id+'-graffiti';
    const legacy=(key==='graffiti'||id==='food'&&['debris','sanitize'].includes(key))&&projectList(id).find(project=>project.id===legacyId);
    if(local?.done[key]||legacy&&s.projects[legacy.id])continue;
    entries.push([task(s,id,legacy?.id||key).label,()=>details(legacy?.id||key)]);
   }
  }else if(!repaired){
   for(const key of repairKeys(id).filter(key=>!local?.done[key]&&!(key==='paint'&&s.projects[id+'-paint']))){
    const legacy=key==='paint'&&projectList(id).find(project=>project.id===id+'-paint');
    entries.push([task(s,id,legacy?.id||key).label,()=>details(legacy?.id||key)]);
   }
  }
  else if(id==='atrium')text(body,fountainActive(s)?'Fountain running · '+fountainBenefit+'.':'Atrium repairs completed.');
  else if(id==='maintenance')text(body,'Heating repaired · Waiting for electrical power.');
  else if(!repurpose&&!designated&&!cleaningOnly(id)&&!downstairsConcourse(id)&&!restrooms(id)&&!publicStructure(id)){
   entries.push(['Room equipment',()=>manage(id)]);
  }
  if(ready&&cosmeticKeys(id).length)entries.push(['Optional improvements',()=>cosmeticMenu(id,()=>room(id,page))]);
  if(canFurnish(s,id)||canPlaceBedding(s,id))entries.push(['Furnishings',()=>furnishingMenu(id)]);
  if(id==='food')entries.push(['Prepare food',()=>details('cook')]);
  if(ready)for(const project of projectList(id).filter(project=>!s.projects[project.id]&&!['graffiti','paint'].some(key=>project.id===id+'-'+key)&&!['food-debris','food-tables'].includes(project.id)))entries.push([project.name,()=>details(project.id)]);
  pageButtons(body,entries,page,n=>room(id,n),phase(s).labor?1:0);
 }
 function waterworks(back){
  const project=projectById['grand-fountain'];
  const body=openPanel(project.title);
  majorProjectDetails(body,project,()=>waterworks(back));
  if(phase(state()).majorProjects?.[project.id]?.completed)
   text(body,fountainActive(state())?'Waterworks · '+fountainBenefit:'Waterworks · Waiting for central power');
  if(back)button('Back to Restoration',back,body);
 }
 function locationFunction(id){
  const project=projectDefinitions.find(entry=>
   entry.location===id&&phase(state()).majorProjects?.[entry.id]?.completed);
  if(project){
   const body=openPanel(project.title);
   text(body,'Community function · '+project.title,'h3');
   text(body,'Operational benefit · '+project.benefit);
   if(project.id==='central-generator')text(body,centralPowerActive(state())?'Mall-wide power · Operational':'Mall-wide power · Fuel required');
   if(project.id==='central-hvac')text(body,centralHeatingActive(state())?'Central heating · +50 Warmth':'Central heating · Waiting for central power');
   const local=phase(state()).rooms[id];
   if(cosmeticKeys(id).length)button('Optional improvements',()=>cosmeticMenu(id,()=>locationFunction(id)),body);
   if(storageReady(local)||gardenReady(local)||local?.facility==='kitchen')button('Room equipment',()=>manage(id,()=>locationFunction(id)),body);
   return;
  }
  if(['rink','supermarket','department','cinema','arcade'].includes(id))return manage(id);
  if(!locationProjects[id])return;
  const body=openPanel(locationProjects[id].title);
  text(body,locationProjects[id].reward);

 }
 function manage(id,returnTo=()=>room(id)){
  const s=state(),local=phase(s).rooms[id]||{},body=openPanel(locationProjects[id]?.title||'Room equipment');
  const cap=communityCapacity(s),back=()=>manage(id,returnTo);
  text(body,'Community Bedding '+cap.shelter+' · Warmth '+cap.warmth+' · Security '+communitySecurity(s)+' · Happiness '+(cap.happiness+recreationCapacity(s)));
  if(cleaned(s,id))for(const item of utilityEquipment.filter(item=>quantity(s,item)&&!local.installed?.[item])){
   button('Set up '+items[item].name,()=>commit(()=>installUtilityEquipment(s,id,item)?'Equipment ready.':false,back),body);
  }
  if(id==='supermarket'&&gardenReady(local)){
   if(local.crop)text(body,'Crop · '+(s.day>=local.crop.ready?'Ready to harvest':'Ready on day '+local.crop.ready));
   const key=local.crop?'harvest':'plant';
   button(task(s,id,key).label,()=>taskDetail(id,key,back),body);
  }
  if(kitchenReady(local,id))button('Prepare food',()=>taskDetail(id,'cook',back),body);
  if(storageReady(local)){
   const section=text(body,'','details');text(section,'Stored supplies','summary');
   for(const entry of s.inventory.filter(entry=>entry?.id&&!items[entry.id]?.resale&&!['food','water','hygiene'].includes(entry.id))){
    button('Store '+items[entry.id].name,()=>commit(()=>transferSupply(s,id,entry.id,true)?'Stored.':'You must be inside the storeroom.',back),section);
   }
   for(const [item,count] of Object.entries(local.stock||{})){
    button('Retrieve '+items[item].name+' · '+count,()=>commit(()=>transferSupply(s,id,item,false)?'Retrieved.':'You must be inside the storeroom.',back),section);
   }
  }
  button('Furnishings',()=>furnishingMenu(id),body);
  button('Back',returnTo,body);
 }
 function furnishingMenu(id){
  const body=openPanel(roomName(id)+' · Furnishings');
  const s=state(),local=phase(s).rooms[id];
  const automatic=phase(s).labor&&personalFurnishing(s,id);
  if(automatic)button('Install Waiting '+items[automatic.item].name,()=>taskDetail(id,automatic.key,()=>furnishingMenu(id)),body);
  if(retailPrototype(id)){
   if(!retailRestored(s,id))return retailRoom(id);
   for(const entry of s.inventory.filter(entry=>furnishings[entry?.id])){
    button('Place '+items[entry.id].name+' · '+entry.quantity,
     ()=>taskDetail(id,'install:'+entry.id,()=>furnishingMenu(id)),body);
   }
   const list=placements(s,id);
   for(const item of new Set(list.map(entry=>entry.item))){
    if(!furnishings[item]||!local?.installed[item])continue;
    button('Remove '+items[item].name+' · '+local.installed[item],
     ()=>commit(()=>removeFurnishing(s,id,item)?items[item].name+' returned to inventory.':false,()=>furnishingMenu(id)),body);
   }
   button('Room equipment',()=>manage(id),body);
   button('Optional improvements',()=>cosmeticMenu(id,()=>furnishingMenu(id)),body);
   if(!list.length&&!s.inventory.some(entry=>furnishings[entry?.id]))text(body,'No furnishings to place or remove.');
   if(local?.installed.lamp){
    for(const [key,label] of [['bulb','Fit incandescent bulb'],['colored-bulb','Fit colored bulb']])
     button(label,()=>taskDetail(id,'lamp:'+key,()=>furnishingMenu(id)),body);
   }
   return;
  }
  if(local?.installed.lamp){
   button('Fit incandescent bulb',()=>taskDetail(id,'lamp:bulb',()=>furnishingMenu(id)),body);
   button('Fit colored bulb',()=>taskDetail(id,'lamp:colored-bulb',()=>furnishingMenu(id)),body);
  }
  button('Build a bed · +1 Bedding',()=>taskDetail(id,'bed',()=>furnishingMenu(id)),body);
  button('Build bunks · +2 Bedding',()=>taskDetail(id,'bunk',()=>furnishingMenu(id)),body);
  button('Back',()=>locationCompleted(state(),id)?locationFunction(id):room(id),body);
 }
 function survivorPortraits(body,names){
  if(typeof document==='undefined')return;
  const known=new Set(['frank','steve','margaret','lucy','rosa','harold','nora','gus','alma','devin','june','mia','theo','walt','elaine','isaac','diane','leon','ada','omar','nell','ruth','jesse','pat','tess','sam','eli','jo','irene','mabel','lee','ivy']);
  const members=names.filter(name=>known.has(String(name).toLowerCase()));
  if(!members.length)return;
  const strip=document.createElement('div');
  strip.className='survivor-portraits';
  strip.setAttribute('role','group');
  strip.setAttribute('aria-label',members.length>1?'Survivor family portraits':'Survivor portrait');
  for(const name of members){
   const card=document.createElement('div');
   card.className='survivor-portrait';
   const image=document.createElement('img');
   image.src=survivorPortraitSource(name);
   image.alt=name;
   image.loading='lazy';
   const caption=document.createElement('span');
   caption.textContent=name;
   card.append(image,caption);
   strip.append(card);
  }
  body.append(strip);
 }

 function community(section='Overview',page=0){
  const s=state(),p=phase(s),body=openPanel('Community · '+section),summary=assessment(s);
  const sections=['Residents','Prospective survivors','Work assignments','Concerns'];
  text(body,'Population · '+summary.needed);
  if(section==='Overview'){
   needList(body,summary);
   for(const label of sections)button(label,()=>community(label),body);
   button('End day early',confirmEnd,body);
   return;
  }
  button('Community overview',()=>community(),body);
  if(section==='Prospective survivors'){
   if(!p.offers.length)text(body,'No one is waiting. A survivor or family arrives at every '+rules.arrivalStep+' RP milestone.');
   const plan=bulkRecruitmentPlan(s);
   if(plan.accepted.length)button('Recruit All Available',()=>{
    const preview=openPanel('Confirm Bulk Recruitment');
    const incoming=plan.accepted.flatMap(memberNames).length;
    const workers=plan.accepted.reduce((sum,offer)=>sum+(offer.members?.filter(member=>!member.dependent&&!(member.age<18)).length??1),0);
    text(preview,incoming+' incoming residents · '+workers+' eligible workers · '+(incoming-workers)+' dependents');
    text(preview,'Can accept · '+plan.accepted.map(offer=>memberNames(offer).join(', ')).join(' / '));
    if(plan.blocked.length)text(preview,'Cannot fit · '+plan.blocked.map(offer=>memberNames(offer).join(', ')).join(' / '));
    const projected=forecast(s,plan.accepted);
    text(preview,'Resulting population · '+projected.needed);
    text(preview,needs.map(key=>needNames[key]+' required '+projected.required[key]).join(' · '));
    needList(preview,projected);
    button('Confirm Recruitment',()=>commit(()=>{
     const current=bulkRecruitmentPlan(s).accepted;
     if(current.length!==plan.accepted.length||current.some((offer,index)=>offer!==plan.accepted[index]))return 'Offers changed. Review the available groups.';
     for(const offer of current)recruit(s,offer.name,true);
     scheduleWorkforce(s);
     return incoming+' residents joined.';
    },()=>community(section,page)),preview);
    button('Cancel',()=>community(section,page),preview).focus();
   },body);
   const pageSize=3;
   const offerPage=Math.min(page,Math.max(0,Math.ceil(p.offers.length/pageSize)-1));
   for(const offer of p.offers.slice(offerPage*pageSize,(offerPage+1)*pageSize)){
    const names=memberNames(offer),size=names.length;
    text(body,size+' incoming '+(size===1?'survivor':'survivors')+' · '+names.join(', '),'h3');
    survivorPortraits(body,names);
    for(const member of offer.members||[offer]){
     text(body,member.name+' · '+member.profession,'h4');
     text(body,member.description);
    }
    text(body,'Available through Day '+(offer.expires-1)+'.');
    const projected=forecast(s,offer);
    text(body,'Projected shortages with '+projected.needed+' residents · '+(needs.filter(key=>projected.provided[key]<projected.needed).map(key=>needNames[key]+' '+(projected.needed-projected.provided[key])).join(', ')||'None'));
    button(size===1?'Accept '+offer.name:'Accept all '+size,()=>commit(()=>{
     if(population(s)+size>rules.plannedPopulation)return 'This group would exceed the planned 50-resident capacity.';
     if(!recruit(s,offer.name,true))return 'This offer has expired.';
     scheduleWorkforce(s);
     return names.join(', ')+' joined.';
    },()=>community(section,offerPage)),body);
    button(size===1?'Decline '+offer.name:'Decline group',()=>commit(()=>recruit(s,offer.name,false)?names.join(', ')+' departed.':'This offer has expired.',()=>community(section,offerPage)),body);
   }
   if(offerPage>0)button('Previous',()=>community(section,offerPage-1),body);
   if((offerPage+1)*pageSize<p.offers.length)button('More',()=>community(section,offerPage+1),body);
  }
  if(section==='Work assignments')return workforce(s,body);
  for(const worker of Object.values(p.workers)){
   if(section==='Residents'){
    text(body,memberNames(worker).join(' and ')+' · '+worker.profession,'h3');
    survivorPortraits(body,memberNames(worker));
    text(body,worker.description||'');
   }

  }
  if(section==='Concerns'){
   let count=0;
   for(const person of summary.people)for(const [need,reason] of Object.entries(person.reasons)){
    const streak=p.workers[person.group]?.shortages[person.name]?.[need]||0;
    text(body,person.name+' · '+reason+(streak?' '+streak+' consecutive day(s).'+(streak===rules.departure-1?' Urgent: this resident may leave at closing.':''):''));
    count++;
   }
   if(!count)text(body,'No current concerns.');
  }
 }
 function dockStorage(){
  const s=state(),body=openPanel('Community Chest');
  const entries=Object.entries(phase(s).dockStorage||{});
  if(!entries.length)text(body,'No scavenged supplies are waiting.');
  for(const [item,count] of entries)text(body,items[item].name+' ×'+count);
  if(entries.length)button('Collect All',()=>commit(()=>collectDockStorage(s)?'Collected scavenged supplies.':'Visit the cleared Loading Docks in the future.',dockStorage),body);
 }
 function resourceStatus(){
  const f=forecast(state());
  const gaps=needs.map(n=>[n,Math.max(0,f.needed-f.provided[n])]).filter(([,gap])=>gap);
  const shortage=gaps.reduce((sum,[,gap])=>sum+gap,0);
  const low=!shortage&&f.needed>0&&['food','water'].some(n=>f.available[n]<2*f.needed);
  return {f,shortage,gaps,style:shortage?'warning':low?'low':'success'};
 }
 function workforce(s,body){
  const {jobs,categories,labor}=workforceOverview(s);
  const hours=n=>(n/60).toLocaleString(undefined,{maximumFractionDigits:2})+' h';
  const overview=text(body,'');
  const bar=document.createElement('progress');bar.max=100;bar.setAttribute('aria-label','Daily labor allocation');body.append(bar);
  const controls=laborCategories.filter(([key])=>!stageOneStarted(s)||!['major','cosmetic','furnishing','plumbing'].includes(key)).map(([key,label])=>{
   const wrapper=text(body,'','label'),caption=text(wrapper,label,'span');
   const input=document.createElement('input');
   input.type='range';input.min='0';input.max='100';input.step='1';input.value=String(labor.allocation[key]||0);
   input.setAttribute('aria-label',label);wrapper.append(input);
   return {key,label,input,caption};
  });
  const selection=()=>Object.fromEntries(controls.map(({key,input})=>[key,input.valueAsNumber]));
  const apply=button('Save Labor Allocation',()=>commit(()=>{
   return setAllocation(s,selection())?'Labor allocations saved.':'Labor allocation exceeds the available pool.';
  },()=>community('Work assignments')),body);
  function refresh(changed){
   const others=controls.filter(field=>field!==changed).reduce((sum,field)=>sum+field.input.valueAsNumber,0);
   if(changed&&others+changed.input.valueAsNumber>100)changed.input.value=String(Math.max(0,100-others));
   const values=selection(),summary=laborSummary(s,values);
   bar.value=Object.values(values).reduce((sum,n)=>sum+n,0);
   overview.textContent=[summary.workers+' available survivors',hours(summary.total)+' daily',hours(summary.allocated)+' allocated',hours(summary.total-summary.allocated)+' unallocated',
    hours(summary.remaining)+' available today',hours(summary.projected)+' projected campaign labor',
    'Planned population capacity '+rules.plannedPopulation].join(' · ');
   for(const field of controls)field.caption.textContent=field.label+' · '+values[field.key]+'% · '+hours(Math.floor(summary.total*values[field.key]/100));
   apply.disabled=Boolean(phase(s).results);
  }
  for(const field of controls)field.input.addEventListener('input',()=>refresh(field));
  refresh();
  if(labor.priority)text(body,'Priority · '+roomName(labor.priority));
  text(body,'Workforce Progress','h3');
  for(const job of jobs.filter(job=>stageOneJob(s,job))){
   text(body,roomName(job.location)+' · '+job.title,'h4');
   crewControls(body,job,()=>community('Work assignments'));
  }
  if(!jobs.length)text(body,'No construction in progress.');
  for(const category of categories.filter(category=>!stageOneStarted(s)||!['major','cosmetic','furnishing','plumbing'].includes(category.key))){
   if(!labor.allocation[category.key])continue;
   text(body,category.label+' · '+hours(category.budget)+' available'+(category.active?' · '+category.active+' in progress':''));
   for(const row of category.blocked)text(body,roomName(row.location)+' · '+row.title+' · '+row.issue);
  }
  for(const message of phase(s).dayLog.assignments.slice(-8))text(body,'Complete · '+message);
 }
 function resources(){
  const {f}=resourceStatus(),body=openPanel('Community Resources');
  text(body,'Population '+f.needed+' · Food and water include available supplies and production. Bedding, warmth, lighting benefits, and installed furnishings count across the whole community. Status uses the same global assessment as the daily review.');
  const table=text(body,'','table');
  const head=text(table,'','tr');
  for(const title of ['Need','Available','Required','Production','Status'])text(head,title,'th');
  for(const need of needs){
   const row=text(table,'','tr');
   const gap=f.needed-f.provided[need];
   const available=f.available[need]||0;
   const status=gap?'Shortfall '+gap:'Met'+(available>f.needed?' · +'+(available-f.needed)+' spare':'');
   const balance=f.balance[need];
   if(balance<0)row.className='resource-deficit';
   for(const value of [needNames[need],available,f.required[need],f.production[need]||'—',balance===undefined?status:signed(balance)+' · '+status])text(row,String(value),'td');
  }
  happinessDetails(body,f);
  text(body,'Additional Water required for personal Hygiene · '+f.personalHygiene);
  const {supplied,total}=powerCoverage(state());
  text(body,'Power: '+supplied+'/'+total+' — '+(supplied===total?'MET':'SHORT'));
  if(phase(state()).majorProjects?.['central-hvac']?.completed)text(body,centralHeatingActive(state())?'Central HVAC · +50 Warmth':'Central HVAC · Waiting for central power');
  text(body,'Fuel '+quantity(state(),'fuel')+' · '+operatingGenerators(state()).length+' operating generators · 1 Fuel each per day.');
  text(body,'Projected remaining · Food '+(f.available.food-f.provided.food)+' · Water '+(Math.max(0,f.balance.water)));
  text(body,'Projected net · Food '+(f.production.food-f.provided.food)+' · Water '+(f.production.water-f.required.water));
  text(body,'Scheduled production and harvests','h3');
  for(const line of f.scheduled)text(body,line);
  if(!f.scheduled.length)text(body,'None scheduled.');
 }
 function majorProjectsPanel(back){
  const s=state(),body=openPanel('Major Restoration Projects');
  if(stageOnePresent(s)){text(body,'Major restoration projects are reserved for a later stage.');return;}
  if(back)button('Back to Shopping',back,body);
  text(body,'Significant mall restorations grant permanent rewards and remain recorded as completed achievements.','p');
  const finished=Object.keys(locationProjects).filter(id=>locationCompleted(s,id)).length;
  text(body,finished+'/'+Object.keys(locationProjects).length+' major locations fully completed');
  for(const project of majorProjects){
   const done=Boolean(phase(s).majorProjects?.[project.id]?.completed);
   text(body,project.title+(done?' · COMPLETED':' · IN PROGRESS'),'h3');
   if(project.id==='grand-fountain')text(body,'Central Atrium');
   for(const requirement of majorProjectProgress(s,project)){
    const row=text(body,(done||requirement.complete?'✓ ':'○ ')+requirement.label);
    row.className=done||requirement.complete?'project-complete':'project-pending';
   }
   text(body,'Completion Rewards','h3');
   text(body,'+'+project.rp+' RP');
   text(body,project.benefit);
   if(!done)projectMaterialRows(body,s,project);
   if(done)text(body,'Completed achievement · reward already claimed.');
  }
 }
 function communityLog(){
  const body=openPanel('Community Log'),events=phase(state()).events;
  let day;
  for(const event of [...events].sort((a,b)=>a.day-b.day)){
   if(day!==event.day){day=event.day;text(body,'Day '+day,'h3');}
   text(body,event.message);
  }
  if(!events.length)text(body,'The mall’s story is just beginning.');
 }
 function confirmEnd(){
  const body=openPanel('End day');
  if(state().setupActive){
   text(body,'Day 1 setup is paused. Begin Day 1 before ending the day.');
   button('Return to Community',()=>community(),body);
   return;
  }
  text(body,'Survivors work through 10:00 PM before daily needs are resolved.');
  const {f}=resourceStatus();
  const gaps=needs.filter(n=>f.provided[n]<f.needed);
  if(gaps.length)text(body,'Projected shortages · '+gaps.map(n=>needNames[n]+' '+(f.needed-f.provided[n])).join(', '));
  button('End day and review results',()=>commit('endDay'),body);
  button('Keep playing',community,body);
 }
 function abandonmentResults(summary){
  const body=openPanel('GAME OVER — COMMUNITY ABANDONED');
  text(body,'Your last survivor has abandoned Sunnyside Acres Mall. Without a community to support your restoration efforts, your journey has come to an end.');
  text(body,'Final Campaign Statistics','h3');
  for(const [label,value] of [
   ['Days survived',summary.days],['Total Restoration Points',summary.points],
   ['Peak survivor population',summary.peakPopulation],['Locations restored',summary.restored],
   ['Major projects completed',summary.majorProjects]
  ])text(body,label+' · '+value);
  text(body,'Why You Failed','h3');
  text(body,'Residents left after '+rules.departure+' consecutive days with shortages of '+summary.causes.map(need=>needNames[need]).join(', ')+'.');
  text(body,'Survival Tips','h3');
  const tips=text(body,'','ul');
  for(const tip of [
   'Assign survivors to scavenging missions and sell recovered valuables for income.',
   'Collect recovered supplies from the Community Chest in the Loading Docks.',
   'Ensure sufficient resources before accepting additional survivors.',
   'Prioritize projects that provide sustainable community resources.'
  ])text(tips,tip,'li');
  button('Start New Game',event=>newCampaign(event.currentTarget),body);
  button('Return to Main Menu',mainMenu,body);
 }
 function results(){
  const s=state(),r=phase(s).results;
  if(r.abandonment){abandonmentResults(r.abandonment);return;}
  const body=openPanel(r.final?'Campaign assessment':'Daily results');
  text(body,'Day '+r.day+' / '+rules.days+' · Population '+r.needed);
  text(body,'Survival summary','h3');
  needList(body,r);

  text(body,'Resources','h3');
  text(body,'Consumed · Food '+r.provided.food+' · Water '+(r.consumed?.Water??r.consumed?.['Drinking water']??r.provided.water));
  const produced=Object.entries(r.log.produced).map(([id,n])=>items[id].name+' ×'+n).join(', ');
  text(body,'Produced · '+(produced||'None'));
  if(r.consumed)text(body,'Items used · '+(Object.entries(r.consumed).map(([name,count])=>name+' ×'+count).join(', ')||'None'));
  if(r.remaining)text(body,'Remaining · Food '+r.remaining.food+' · Water '+r.remaining.water);
  text(body,'Finances','h3');
  text(body,'Earned '+money(r.log.earned)+' · Spent '+money(r.log.spent));
  text(body,'Restoration · '+(r.log.rp||0)+' RP earned','h3');
  for(const message of r.log.restored)text(body,message);
  text(body,'Community','h3');
  for(const [label,list] of [['Arrivals',r.log.arrivals],['Completed work',r.log.assignments],['Player assistance',r.log.assistance],['Ongoing work',r.ongoing],['Recruited',r.log.recruited],['Departed',r.departures]])text(body,label+' · '+(list?.join(', ')||'None'));
  for(const person of r.people){
   for(const [need,reason] of Object.entries(person.reasons)){
    const streak=person.streaks?.[need];
    const risk=streak===rules.departure-1&&!r.departures.includes(person.name)?' Will leave tomorrow if this need remains unmet.':'';
    text(body,person.name+' · '+reason+(streak?' '+streak+' consecutive day(s).':'')+risk);
   }
  }
  if(!r.final){
   const tomorrow=structuredClone(s);
   nextDay(tomorrow);
   const predicted=forecast(tomorrow);
   const shortages=needs.filter(n=>predicted.provided[n]<predicted.needed);
   text(body,'Priorities for tomorrow','h3');
   text(body,shortages.map(n=>needNames[n]+' +'+(predicted.needed-predicted.provided[n])).join(', ')||'All projected needs met.');
  }
  if(r.final){
   const days=phase(s).history;
   text(body,'Recorded days '+days.length+' · Days with all needs met '+days.filter(d=>needs.every(n=>d.provided[n]===d.needed)).length+' · Restoration points '+s.points);
  }else button('Start next day',()=>commit(()=>{if(nextDay(s))scheduleWorkforce(s);}),body);
 }
 return {dockStorage,room,waterworks,furnishingMenu,locationFunction,community,results,confirmEnd,resources,resourceStatus,communityLog,majorProjects:majorProjectsPanel};
}
