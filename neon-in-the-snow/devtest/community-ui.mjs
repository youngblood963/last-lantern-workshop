import {operatingGenerators,centralPowerActive,fountainActive,centralHeatingActive,powerCoverage} from './utilities.mjs?v=pixel-prototype-1';
import {recreationCapacity} from './recreation.mjs?v=pixel-prototype-1';
import {plumbing,restrooms,repairKeys,cleaningOnly,downstairsConcourse,publicStructure,retailPrototype,retailRestored,retailRepairs,retailFinishes} from './infrastructure.mjs?v=pixel-prototype-1';
import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {items} from './data/items.mjs?v=pixel-prototype-1';
import {money} from './economy.mjs?v=pixel-prototype-1';
import {projectList,quantity,colors} from './restoration.mjs?v=pixel-prototype-1';
import {rules,needs,phase,assessment,waterRate,formatTime,recruit,cleaned,cleaningKeys,communityCapacity,furnishings,communitySecurity,memberNames,professionDescriptions,nextDay,canFurnish,canPlaceBedding} from './campaign.mjs?v=pixel-prototype-1';
import {usableStore,facilities,task,problem,minutesFor,startWork,transferSupply,forecast,repairComplete,restorationAvailable,collectDockStorage,removeFurnishing} from './work.mjs?v=pixel-prototype-1';
import {locationCompleted,locationProjects,majorProjects,majorProjectProgress,freeMovementUnlocked,projectDefinitions,projectMaterialProgress,projectRequirementsComplete,completeProject} from './major-projects.mjs?v=self-sufficiency-1';
import {placements} from './placement.mjs?v=pixel-prototype-1';
import {artworkSource} from './art.js?v=r2-direct-1';

function survivorArtId(name){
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
 const roomName=id=>mall[id]?.name||'Unassigned';
 function needList(body,summary){
  for(const need of needs)text(body,needNames[need]+' · '+summary.provided[need]+'/'+summary.needed);
 }
 function taskDetail(id,key,back){
  const s=state(),body=openPanel('Location task');
  const original=task(s,id,key);
  if(!original){button('Back',back,body);return;}
  text(body,original.label,'h3');
  let color, selection, bulbs;
  if(key==='bulb'&&original.remaining>0){
   const label=text(body,'Lights to install','label');
   bulbs=document.createElement('select');
   for(let count=1;count<=original.remaining;count++)bulbs.add(new Option(String(count),String(count)));
   label.append(bulbs);
  }
  if(key==='paint'||original.project?.paint){
   color=document.createElement('select');
   color.setAttribute('aria-label','Paint color');
   for(const item of colors)color.add(new Option(item.name,item.id));
   body.append(color);
  }
  if(key==='flooring'){
   color=document.createElement('select');
   color.setAttribute('aria-label','Flooring type');
   for(const [value,label] of [['tile','Tile'],['carpet','Carpet']])color.add(new Option(label,value));
   body.append(color);
  }
  const workers=Object.values(phase(s).workers).filter(w=>!w.job&&!w.guard);
  if(workers.length){
   selection=document.createElement('select');
   selection.setAttribute('aria-label','Worker');
   selection.add(new Option('Do it yourself',''));
   for(const worker of workers)selection.add(new Option(worker.name+' · '+worker.profession,worker.name));
   body.append(selection);
  }
  const information=text(body,'');
  const action=button('Start task',()=>commit(()=>startWork(s,id,key,{name:selection?.value||undefined,color:color?.value,count:Number(bulbs?.value||1)}),back),body);
  function refresh(){
   const spec=task(s,id,key,color?.value,Number(bulbs?.value||1)),name=selection?.value||undefined;
   const minutes=minutesFor(s,id,spec,phase(s).workers[name]);
   const issue=problem(s,id,spec,name);
   const requirements=[...Object.entries(spec.materials).map(([item,count])=>items[item].name+' '+quantity(s,item)+'/'+count),...spec.tools.map(item=>items[item]?.name+' (reusable)')];
   information.textContent=[minutes?minutes+' min': 'Ongoing duty',...requirements,issue].filter(Boolean).join(' · ');
   action.textContent=name?'Assign '+name+' · '+(minutes?minutes+' min':'Watch'):'Start task · '+minutes+' min';
   action.disabled=Boolean(issue);
  }
  bulbs?.addEventListener('change',refresh);color?.addEventListener('change',refresh);selection?.addEventListener('change',refresh);refresh();
  button('Back',back,body);
 }
 function pageButtons(body,entries,page,show,reserved=0){
  const max=9-reserved,pageSize=entries.length<=max?max:max-2;
  for(const [label,action] of entries.slice(page*pageSize,(page+1)*pageSize))button(label,action,body);
  if(page>0)button('Previous',()=>show(page-1),body);
  if((page+1)*pageSize<entries.length)button('More',()=>show(page+1),body);
 }
 function majorProjectDetails(body,project,back){
  const completed=Boolean(phase(state()).majorProjects?.[project.id]?.completed);
  text(body,(completed?'Completed · ':'Benefits · ')+project.benefit);
  if(completed)return;
  text(body,'Required materials','h3');
  for(const row of projectMaterialProgress(state(),project))text(body,row.name+' · '+Math.min(row.have,row.count)+'/'+row.count+(row.reserve?' · retained/installed':' · consumed'));
  const prerequisites=majorProjectProgress(state(),project);
  if(prerequisites.length){text(body,'Prerequisites','h3');for(const row of prerequisites)text(body,(row.complete?'✓ ':'○ ')+row.label);}
  button('Complete '+project.title,()=>commit(()=>{const result=completeProject(state(),project.id);return result.ok?'Completed '+project.title+' · +'+result.awardedRp+' RP. '+project.benefit:result.reason;},back),body);
  if(!projectRequirementsComplete(state(),project))text(body,'Completion unlocks when every prerequisite and material requirement is satisfied.');
 }
 function retailRoom(id){
  const s=state(),done=phase(s).rooms[id]?.done||{};
  if(retailRestored(s,id))return furnishingMenu(id);
  const stage=!cleaned(s,id)?'Clean':!done['clear-room']?'Repair':'Restore';
  const body=openPanel(roomName(id)+' · '+stage);
  text(body,s.points+' RP');
  const keys=stage==='Clean'?cleaningKeys(id):stage==='Restore'?retailFinishes:
   retailRepairs.every(key=>done[key])?['clear-room']:retailRepairs;
  for(const key of keys.filter(key=>!done[key])){
   const label=key==='paint'?'Paint Walls':task(s,id,key).label;
   button(label,()=>taskDetail(id,key,()=>retailRoom(id)),body);
  }
 }
 function room(id,page=0){
  if(retailPrototype(id))return retailRoom(id);
  const s=state();
  if(locationCompleted(s,id))return locationFunction(id);
  const designated=locationProjects[id],local=phase(s).rooms[id],ready=cleaned(s,id==='maintenance'?'service':id),repaired=repairComplete(s,id);
  const repurpose=projectDefinitions.find(project=>project.location===id&&project.id!=='mall-accessibility');
  if(repurpose&&ready&&repaired&&!phase(s).majorProjects?.[repurpose.id]?.completed){
   const body=openPanel(repurpose.title);
   majorProjectDetails(body,repurpose,()=>room(id));
   return;
  }
  const stage=!ready?'Clean':!repaired?'Repair':cleaningOnly(id)||downstairsConcourse(id)||restrooms(id)||publicStructure(id)||id==='atrium'?'Restored':'Repurpose';
  const body=openPanel(roomName(id)+' · '+(usableStore(id)?stage:'Restoration'));
  const details=key=>taskDetail(id,key,()=>room(id,page));
  const entries=[];
  text(body,s.points+' RP');
  if(restrooms(id)&&ready&&!repaired)
   text(body,'Standard restoration benefit · +5 Water/day · +5 Hygiene/day');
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
  else if(id==='atrium')text(body,fountainActive(s)?'Fountain running · +25 Water/day and +2 Happiness.':'Atrium repairs completed.');
  else if(id==='maintenance')text(body,'Heating repaired · Waiting for electrical power.');
  else if(designated?.facility){
   const type=designated.facility;
   entries.push([designated.title,()=>taskDetail(id,'facility:'+type,()=>room(id,page))]);
   if(!facilities[type][3](s,id))text(body,'Requires '+facilities[type][2]+'.');
  }
  else if(!repurpose&&!designated&&!cleaningOnly(id)&&!downstairsConcourse(id)&&!restrooms(id)&&!publicStructure(id)){
   if(local?.facility)entries.push(['Manage '+facilities[local.facility][0],()=>manage(id)]);
   entries.push(['Choose facility',()=>chooseFacility(id)]);
  }
  if(!designated&&ready&&(local?.done.paint||s.projects[id+'-paint']))entries.push(['Repaint walls',()=>details('paint')]);
  if(canFurnish(s,id)||canPlaceBedding(s,id))entries.push(['Furnishings',()=>furnishingMenu(id)]);
  if(id==='food')entries.push(['Prepare food',()=>details('cook')]);
  if(ready)for(const project of projectList(id).filter(project=>!s.projects[project.id]&&!['graffiti','paint'].some(key=>project.id===id+'-'+key)&&!['food-debris','food-tables'].includes(project.id)))entries.push([project.name,()=>details(project.id)]);
  pageButtons(body,entries,page,n=>room(id,n));
 }
 function locationFunction(id){
  const project=projectDefinitions.find(entry=>
   (id==='fountain'?entry.id==='grand-fountain':entry.location===id)&&phase(state()).majorProjects?.[entry.id]?.completed);
  if(project){
   const body=openPanel(project.title);
   text(body,'Community function · '+project.title,'h3');
   text(body,'Operational benefit · '+project.benefit);
   if(project.id==='central-generator')text(body,centralPowerActive(state())?'Mall-wide power · Operational':'Mall-wide power · Fuel required');
   if(project.id==='central-hvac')text(body,centralHeatingActive(state())?'Central heating · +25 Warmth':'Central heating · Waiting for central power');
   if(project.id==='grand-fountain')text(body,fountainActive(state())?'Waterworks · +25 Water/day · +2 Happiness':'Waterworks · Waiting for central power');
   return;
  }
  if(['rink','supermarket','department','cinema','arcade'].includes(id))return manage(id);
  if(!locationProjects[id])return;
  const body=openPanel(locationProjects[id].title);
  text(body,locationProjects[id].reward);

 }
 function chooseFacility(id){
  const s=state(),body=openPanel(roomName(id)+' · Facility conversion');
  for(const [type,[name]] of Object.entries(facilities)){
   if(type==='kitchen'&&!plumbing(id))continue;
   if(phase(s).rooms[id]?.facility!==type)button(name,()=>taskDetail(id,'facility:'+type,()=>room(id)),body);
  }
  button('Back',()=>room(id),body);
 }
 function manage(id){
  const s=state(),local=phase(s).rooms[id],body=openPanel(locationProjects[id]?.title||facilities[local.facility][0]);
  const cap=communityCapacity(s),back=()=>manage(id);
  text(body,'Community Bedding '+cap.shelter+' · Warmth '+cap.warmth+' · Security '+communitySecurity(s)+' · Happiness '+(cap.happiness+recreationCapacity(s)));
  if(local.facility==='garden'){
   if(local.crop)text(body,'Crop · '+(s.day>=local.crop.ready?'Ready to harvest':'Ready on day '+local.crop.ready));
   const key=local.crop?'harvest':'plant';
   button(task(s,id,key).label,()=>taskDetail(id,key,back),body);
  }
  if(local.facility==='kitchen')button('Prepare food',()=>taskDetail(id,'cook',back),body);
  if(local.facility==='security')button('Stand security watch',()=>taskDetail(id,'guard',back),body);
  if(local.facility==='storage'){
   const section=text(body,'','details');text(section,'Stored supplies','summary');
   for(const entry of s.inventory.filter(entry=>entry?.id&&!items[entry.id]?.resale&&!['food','water','hygiene'].includes(entry.id))){
    button('Store '+items[entry.id].name,()=>commit(()=>transferSupply(s,id,entry.id,true)?'Stored.':'You must be inside the storeroom.',back),section);
   }
   for(const [item,count] of Object.entries(local.stock||{})){
    button('Retrieve '+items[item].name+' · '+count,()=>commit(()=>transferSupply(s,id,item,false)?'Retrieved.':'You must be inside the storeroom.',back),section);
   }
  }
  button('Furnishings',()=>furnishingMenu(id),body);
  if(!locationCompleted(s,id))button('Back',()=>room(id),body);
 }
 function furnishingMenu(id){
  const body=openPanel(roomName(id)+' · Furnishings');
  const s=state(),local=phase(s).rooms[id];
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
   for(const label of sections)button(label,()=>community(label),body);
   button('End day early',confirmEnd,body);
   return;
  }
  button('Community overview',()=>community(),body);
  if(section==='Prospective survivors'){
   if(!p.offers.length)text(body,'No one is waiting. A survivor or family arrives at every '+rules.arrivalStep+' RP milestone.');
   const pageSize=3;
   const offerPage=Math.min(page,Math.max(0,Math.ceil(p.offers.length/pageSize)-1));
   for(const offer of p.offers.slice(offerPage*pageSize,(offerPage+1)*pageSize)){
    const names=memberNames(offer),size=names.length;
    text(body,size+' incoming '+(size===1?'survivor':'survivors')+' · '+names.join(', '),'h3');
    survivorPortraits(body,names);
    for(const member of offer.members||[offer]){
     text(body,member.name+' · '+member.profession,'h4');
     text(body,member.description+' '+(professionDescriptions[member.profession]||''));
    }
    text(body,'Available through Day '+(offer.expires-1)+'.');
    const projected=assessment(s,offer);
    text(body,'Projected shortages with '+projected.needed+' residents · '+(needs.filter(key=>projected.provided[key]<projected.needed).map(key=>needNames[key]+' '+(projected.needed-projected.provided[key])).join(', ')||'None'));
    button(size===1?'Accept '+offer.name:'Accept all '+size,()=>commit(()=>recruit(s,offer.name,true)?names.join(', ')+' joined.':'This offer has expired.',()=>community(section,offerPage)),body);
    button(size===1?'Decline '+offer.name:'Decline group',()=>commit(()=>recruit(s,offer.name,false)?names.join(', ')+' departed.':'This offer has expired.',()=>community(section,offerPage)),body);
   }
   if(offerPage>0)button('Previous',()=>community(section,offerPage-1),body);
   if((offerPage+1)*pageSize<p.offers.length)button('More',()=>community(section,offerPage+1),body);
  }
  if(section==='Work assignments')button('Bulk Scavenging Assignments',bulkScavenging,body);
  for(const worker of Object.values(p.workers)){
   if(section==='Residents'){
    text(body,memberNames(worker).join(' and ')+' · '+worker.profession,'h3');
    survivorPortraits(body,memberNames(worker));
    text(body,professionDescriptions[worker.profession]+'.'+(worker.skills?.length?' Learned: '+worker.skills.join(', '):''));
   }
   if(section==='Work assignments'){
    text(body,worker.name+' · '+worker.profession,'h3');
    if(worker.job)text(body,worker.job.spec.label+' · '+worker.job.left+' min remaining'+(p.minute+worker.job.left<=rules.end?' · '+formatTime(p.minute+worker.job.left):' · Continues tomorrow'));
    else if(worker.guard)button('End watch at '+roomName(worker.guard),()=>commit(()=>{delete worker.guard;return 'Watch ended.';},()=>community(section)),body);
    else button('Assign '+worker.name,()=>workerAssignment(worker.name),body);
   }
  }
  if(section==='Concerns'){
   let count=0;
   for(const person of summary.people)for(const [need,reason] of Object.entries(person.reasons)){
    const streak=p.workers[person.group]?.shortages[person.name]?.[need]||0;
    text(body,person.name+' · '+reason+(streak?' '+streak+' consecutive day(s).':''));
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
 function bulkScavenging(){
  const s=state(),body=openPanel('Bulk Scavenging Assignments');
  const available=()=>Object.values(phase(s).workers).filter(worker=>!worker.job&&!worker.guard);
  const count=available().length;
  text(body,'Available workers: '+count);
  const fields=['Scavenge for valuables','Scavenge for fuel'].map(label=>{
   const wrapper=text(body,label+' ','label'),input=document.createElement('input');
   input.type='number';input.min='0';input.max=String(count);input.step='1';input.value='0';
   wrapper.append(input);
   return input;
  });
  const left=text(body,'');
  function selection(){
   const amounts=fields.map(field=>field.valueAsNumber);
   const total=amounts.reduce((sum,value)=>sum+value,0);
   return {amounts,total,valid:amounts.every(n=>Number.isInteger(n)&&n>=0)&&total<=available().length};
  }
  const apply=button('Apply Assignments',()=>commit(()=>{
   const {amounts,total,valid}=selection(),workers=available();
   if(!valid||!total||phase(s).results||s.setupActive)return 'Choose a valid number of available workers.';
   const jobs=workers.slice(0,total).map((worker,index)=>[worker.name,index<amounts[0]?'scout':'scout-fuel']);
   if(jobs.some(([name,key])=>problem(s,'food',task(s,'food',key),name)))return 'A selected worker is unavailable.';
   for(const [name,key] of jobs)startWork(s,'food',key,{name});
   return 'Assigned '+total+' workers to scavenging.';
  },()=>community('Work assignments')),body);
  function refresh(){
   const {total,valid}=selection();
   left.textContent=valid?'Unassigned: '+(available().length-total):'Choose quantities within the available workforce.';
   apply.disabled=!valid||!total||s.setupActive;
  }
  for(const field of fields)field.addEventListener('input',refresh);
  refresh();
  button('Back',()=>community('Work assignments'),body);
 }
 function workerAssignment(name,page=0){
  const s=state(),body=openPanel(name+' · Work assignment'),back=()=>community('Work assignments');
  const choices=['scout','scout-fuel',...Object.values(items).filter(i=>i.skill&&quantity(s,i.id)).map(i=>'study:'+i.id)];
  const entries=choices.map(key=>{
   const spec=task(s,'food',key),issue=problem(s,'food',spec,name);
   return [spec.label+' · '+(issue||minutesFor(s,'food',spec,phase(s).workers[name])+' min'),
    ()=>commit(()=>startWork(s,'food',key,{name}),back)];
  });
  pageButtons(body,entries,page,n=>workerAssignment(name,n),1);
  button('Back',back,body);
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
   for(const value of [needNames[need],available,f.needed,f.production[need]||'—',status])text(row,String(value),'td');
  }
  const {supplied,total}=powerCoverage(state());
  text(body,'Power: '+supplied+'/'+total+' — '+(supplied===total?'MET':'SHORT'));
  if(phase(state()).majorProjects?.['central-hvac']?.completed)text(body,centralHeatingActive(state())?'Central HVAC · +25 Warmth':'Central HVAC · Waiting for central power');
  text(body,'Fuel '+quantity(state(),'fuel')+' · '+operatingGenerators(state()).length+' operating generators · 1 Fuel each per day.');
  text(body,'Projected remaining · Food '+(f.available.food-f.provided.food)+' · Water '+(f.available.water-f.provided.water));
  text(body,'Projected net · Food '+(f.production.food-f.provided.food)+' · Water '+(f.production.water-f.provided.water));
  text(body,'Scheduled production and harvests','h3');
  for(const line of f.scheduled)text(body,line);
  if(!f.scheduled.length)text(body,'None scheduled.');
 }
 function majorProjectsPanel(back){
  const s=state(),body=openPanel('Major Restoration Projects');
  if(back)button('Back to Shopping',back,body);
  text(body,'Significant mall restorations grant permanent rewards and remain recorded as completed achievements.','p');
  if(freeMovementUnlocked(s))text(body,'Free Movement · Unlocked throughout the mall.');
  const finished=Object.keys(locationProjects).filter(id=>locationCompleted(s,id)).length;
  text(body,finished+'/'+Object.keys(locationProjects).length+' major locations fully completed');
  for(const project of majorProjects){
   const done=Boolean(phase(s).majorProjects?.[project.id]?.completed);
   text(body,project.title+(done?' · COMPLETED':' · IN PROGRESS'),'h3');
   for(const requirement of majorProjectProgress(s,project)){
    const row=text(body,(done||requirement.complete?'✓ ':'○ ')+requirement.label);
    row.className=done||requirement.complete?'project-complete':'project-pending';
   }
   text(body,'Completion Rewards','h3');
   text(body,'+'+project.rp+' RP');
   text(body,project.benefit);
   for(const row of projectMaterialProgress(s,project))text(body,row.name+' · '+Math.min(row.have,row.count)+'/'+row.count+(row.reserve?' · retained/installed':' · consumed'));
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
  if(r.recreation!==undefined)text(body,'Active recreation · '+r.recreation+' happiness points.');
  text(body,'Resources','h3');
  text(body,'Consumed · Food '+r.provided.food+' · Water '+r.provided.water);
  const produced=Object.entries(r.log.produced).map(([id,n])=>items[id].name+' ×'+n).join(', ');
  text(body,'Produced · '+(produced||'None'));
  if(r.consumed)text(body,'Items used · '+(Object.entries(r.consumed).map(([name,count])=>name+' ×'+count).join(', ')||'None'));
  if(r.remaining)text(body,'Remaining · Food '+r.remaining.food+' · Water '+r.remaining.water);
  text(body,'Finances','h3');
  text(body,'Earned '+money(r.log.earned)+' · Spent '+money(r.log.spent));
  text(body,'Restoration · '+(r.log.rp||0)+' RP earned','h3');
  for(const message of r.log.restored)text(body,message);
  text(body,'Community','h3');
  for(const [label,list] of [['Arrivals',r.log.arrivals],['Completed work',r.log.assignments],['Ongoing work',r.ongoing],['Recruited',r.log.recruited],['Departed',r.departures]])text(body,label+' · '+(list?.join(', ')||'None'));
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
  }else button('Start next day',()=>commit(()=>nextDay(s)),body);
 }
 return {dockStorage,room,furnishingMenu,locationFunction,community,results,confirmEnd,resources,resourceStatus,communityLog,majorProjects:majorProjectsPanel};
}
