import {operatingGenerators,fountainActive} from './utilities.mjs?v=3';
import {recreationCapacity,roomRecreation} from './recreation.mjs?v=8';
import {plumbing,restrooms,repairKeys,bulbTarget,cleaningOnly,downstairsConcourse,restroomFixtures,publicStructure} from './infrastructure.mjs?v=6';
import {placements} from './placement.mjs?v=7';
import {mall} from './data/mall.mjs?v=19';
import {items} from './data/items.mjs?v=14';
import {money} from './economy.mjs?v=11';
import {projectList,quantity,colors} from './restoration.mjs?v=7';
import {rules,needs,phase,assessment,waterRate,formatTime,recruit,cleaned,cleaningKeys,communityCapacity,communitySecurity,furnishings,memberNames,infantName,professionDescriptions,nextDay,canFurnish,canPlaceBedding} from './campaign.mjs?v=15';
import {usableStore,facilities,task,problem,minutesFor,startWork,removeFurnishing,transferSupply,forecast,repairComplete,restorationAvailable,collectDockStorage,changeRecreation} from './work.mjs?v=16';
import {majorProjects,majorProjectProgress,freeMovementUnlocked} from './major-projects.mjs?v=1';
import {artworkSource} from './art.js?v=r2-direct-1';

export const needNames={food:'Food',water:'Water',shelter:'Bedding',warmth:'Warmth',security:'Security',happiness:'Happiness',hygiene:'Hygiene'};
export function panels({getState,text,button,openPanel,commit,beginPlacement}){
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
   const label=text(body,'Fluorescent tubes to install','label');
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
 function room(id,page=0){
  const s=state(),local=phase(s).rooms[id],ready=cleaned(s,id),repaired=repairComplete(s,id);
  const stage=!ready?'Clean':!repaired?'Repair':cleaningOnly(id)||downstairsConcourse(id)||restrooms(id)||publicStructure(id)||id==='atrium'?'Restored':'Repurpose';
  const body=openPanel(roomName(id)+' · '+(usableStore(id)?stage:'Restoration'));
  const details=key=>taskDetail(id,key,()=>room(id,page));
  const entries=[];
  text(body,s.points+' RP');
  const target=bulbTarget(id);
  if(usableStore(id)&&!cleaningOnly(id))text(body,'Lighting · '+(local?.done.bulb?target:local?.bulbsInstalled||0)+'/'+target+' tubes installed');
  if(restrooms(id)){
   const complete=cleaned(s,id)&&repairKeys(id).every(key=>local?.done?.[key]);
   text(body,'Restore cleaning, electrical service, plumbing, and all fixtures to complete this restroom.');
   for(const [key,fixture] of Object.entries(restroomFixtures))
    text(body,fixture.label+' · '+(local?.done?.[key]?'Complete':'Pending'));
   text(body,complete?'Completed · +5 Water/day · +5 Hygiene capacity/day':'Completion benefit · +5 Water/day · +5 Hygiene capacity/day');
  }
  if(id==='docks'&&ready)entries.push(['Community Storage',dockStorage]);
  if(!usableStore(id)){
   for(const project of projectList(id).filter(project=>!s.projects[project.id]))entries.push([project.name,()=>details(project.id)]);
   if(!entries.length)text(body,'Visit a future storefront or public restroom to restore that room.');
   pageButtons(body,entries,page,n=>room(id,n));return;
  }
  if(!ready){
   for(const key of cleaningKeys(id)){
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
  else if(id==='atrium')text(body,fountainActive(s)?'Fountain running · +2 Water/day and +2 Happiness.':'Fountain restored · waiting for electricity.');
  else if(!cleaningOnly(id)&&!downstairsConcourse(id)&&!restrooms(id)&&!publicStructure(id)){
   if(local?.facility)entries.push(['Manage '+facilities[local.facility][0],()=>manage(id)]);
   entries.push(['Choose facility',()=>chooseFacility(id)]);
  }
  if(ready&&(local?.done.paint||s.projects[id+'-paint']))entries.push(['Repaint walls',()=>details('paint')]);
  if(canFurnish(s,id)||canPlaceBedding(s,id))entries.push(['Furnishings',()=>furnishingMenu(id)]);
  if(ready&&canFurnish(s,id))entries.push(['Recreation',()=>recreation(id)]);
  if(id==='food')entries.push(['Prepare food',()=>details('cook')]);
  if(ready)for(const project of projectList(id).filter(project=>!s.projects[project.id]&&!['graffiti','paint'].some(key=>project.id===id+'-'+key)&&!['food-debris','food-tables'].includes(project.id)))entries.push([project.name,()=>details(project.id)]);
  pageButtons(body,entries,page,n=>room(id,n));
 }
 function recreation(id){
  const s=state(),body=openPanel(roomName(id)+' · Recreation');
  const summary=assessment(s);
  text(body,'Community happiness · '+summary.provided.happiness+'/'+summary.needed+' met · '+recreationCapacity(s)+' recreation points available');
  const installed=roomRecreation(s,id);
  if(!installed.length)text(body,'Nothing has been placed in this room.');
  for(const {item,points,missing} of installed){
   text(body,item.name+' · '+(item.happiness>0?'Owned · +'+item.happiness+' shared Happiness':missing.length?'Inactive · Needs '+missing.join(' · '):item.security?'Active · +'+item.security+' Security':points?'Active · +'+points+' happiness':'Available for compatible equipment'));
  }
  button('Place recreation item',()=>recreationItems(id,true),body);
  if(installed.length)button('Remove recreation item',()=>recreationItems(id,false),body);
  button('Back',()=>room(id),body);
 }
 function recreationItems(id,placing,page=0){
  const s=state(),body=openPanel(placing?'Place recreation item':'Remove recreation item');
  const installed=roomRecreation(s,id).map(entry=>entry.item.id);
  const available=placing?Object.keys(items).filter(key=>items[key].recreation&&quantity(s,key)&&!installed.includes(key)):installed;
  const entries=available.map(key=>[
   items[key].name+(placing?' · '+rules.duration.furniture+' min':' · Free'),
   ()=>commit(()=>changeRecreation(s,id,key,placing),()=>recreation(id))
  ]);
  if(!entries.length)text(body,'Bring a recreation item this room does not already have.');
  pageButtons(body,entries,page,n=>recreationItems(id,placing,n),1);
  button('Back',()=>recreation(id),body);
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
  const s=state(),local=phase(s).rooms[id],body=openPanel(facilities[local.facility][0]);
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
   for(const entry of s.inventory.filter(entry=>entry?.id&&!items[entry.id]?.resale)){
    button('Store '+items[entry.id].name,()=>commit(()=>transferSupply(s,id,entry.id,true)?'Stored.':'You must be inside the storeroom.',back),section);
   }
   for(const [item,count] of Object.entries(local.stock||{})){
    button('Retrieve '+items[item].name+' · '+count,()=>commit(()=>transferSupply(s,id,item,false)?'Retrieved.':'You must be inside the storeroom.',back),section);
   }
  }
  button('Furnishings',()=>furnishingMenu(id),body);
  button('Back',()=>room(id),body);
 }
 function furnishingMenu(id){
  const body=openPanel(roomName(id)+' · Furnishings');
  button('Place furnishing',()=>chooseFurnishing(id),body);
  button('Manage installed furnishings',()=>installed(id),body);
  const local=phase(state()).rooms[id];
  if(local?.installed.lamp){
   button('Fit incandescent bulb',()=>taskDetail(id,'lamp:bulb',()=>furnishingMenu(id)),body);
   button('Fit colored bulb',()=>taskDetail(id,'lamp:colored-bulb',()=>furnishingMenu(id)),body);
  }
  button('Build a bed · +1 Bedding',()=>taskDetail(id,'bed',()=>furnishingMenu(id)),body);
  button('Build bunks · +2 Bedding',()=>taskDetail(id,'bunk',()=>furnishingMenu(id)),body);
  button('Back',()=>room(id),body);
 }
 function chooseFurnishing(id,page=0){
  const s=state(),body=openPanel('Place furnishing');
  const entries=Object.keys(furnishings).filter(item=>quantity(s,item)&&(canFurnish(s,id)||(canPlaceBedding(s,id)&&(furnishings[item][0]==='shelter'||items[item]?.infantBedding)))).map(item=>{
   const bedding=items[item]?.capacity||furnishings[item][0]==='shelter'&&furnishings[item][1]||0;
   const warmth=items[item]?.warmth||0;
   const benefits=[bedding?'+'+bedding+' Bedding':'',warmth?'+'+warmth+' Warmth':''].filter(Boolean).join(' · ');
   return [items[item].name+' · '+rules.duration[furnishings[item][2]]+' min'+(benefits?' · '+benefits:''),()=>furnishingWorker(id,item)];
  });
  if(!entries.length)text(body,'Bring a furnishing to place it here.');
  pageButtons(body,entries,page,n=>chooseFurnishing(id,n));
  if(entries.length<9||entries.length>9&&page===0)button('Back',()=>furnishingMenu(id),body);
 }
 function furnishingWorker(id,item){
  const workers=Object.values(phase(state()).workers).filter(worker=>!worker.job&&!worker.guard);
  if(!workers.length){beginPlacement(id,item);return;}
  const body=openPanel(items[item].name+' · Installer');
  button('Place it yourself',()=>beginPlacement(id,item),body);
  const select=document.createElement('select');
  select.setAttribute('aria-label','Available installer');
  for(const worker of workers)select.add(new Option(worker.name,worker.name));
  body.append(select);
  button('Choose placement for worker',()=>beginPlacement(id,item,undefined,select.value),body);
  button('Back',()=>chooseFurnishing(id),body);
 }
 function installed(id,page=0){
  const s=state(),body=openPanel('Installed furnishings');
  const entries=placements(s,id).map(({item},index)=>[items[item].name+' · '+(index+1),()=>installedDetail(id,item,index)]);
  pageButtons(body,entries,page,n=>installed(id,n));
  if(entries.length<9||entries.length>9&&page===0)button('Back',()=>furnishingMenu(id),body);
 }
 function installedDetail(id,item,index){
  const s=state(),body=openPanel(items[item].name);
  button('Move · Free',()=>beginPlacement(id,item,index),body);
  button('Return to inventory',()=>commit(()=>removeFurnishing(s,id,item,index)?'Furnishing returned to inventory.':'Enter this room first. Empty the planter before moving it to inventory.',()=>installed(id)),body);
  button('Back',()=>installed(id),body);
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
   image.src=artworkSource('./assets/survivors/'+String(name).toLowerCase()+'.webp');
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
    text(body,offer.name+' · '+offer.profession+(offer.child?' / '+offer.child+' · '+(infantName(offer)?'Infant':'Child'):''),'h3');
    survivorPortraits(body,memberNames(offer));
    text(body,offer.description+' '+professionDescriptions[offer.profession]+'. Available through Day '+(offer.expires-1)+'.');
    const projected=assessment(s,offer);
    text(body,'Projected shortages · '+(needs.filter(key=>projected.provided[key]<projected.needed).map(key=>needNames[key]+' '+(projected.needed-projected.provided[key])).join(', ')||'None'));
    button('Accept '+offer.name,()=>commit(()=>recruit(s,offer.name,true)?memberNames(offer).join(' and ')+' joined.':'This offer has expired.',()=>community(section,offerPage)),body);
    button('Reject '+offer.name,()=>commit(()=>recruit(s,offer.name,false)?memberNames(offer).join(' and ')+' departed.':'This offer has expired.',()=>community(section,offerPage)),body);
   }
   if(offerPage>0)button('Previous',()=>community(section,offerPage-1),body);
   if((offerPage+1)*pageSize<p.offers.length)button('More',()=>community(section,offerPage+1),body);
  }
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
  const s=state(),body=openPanel('Community Storage');
  const entries=Object.entries(phase(s).dockStorage||{});
  if(!entries.length)text(body,'No scavenged valuables are waiting.');
  for(const [item,count] of entries)text(body,items[item].name+' ×'+count);
  if(entries.length)button('Collect All',()=>commit(()=>collectDockStorage(s)?'Collected scavenged valuables.':'Visit the cleaned Loading Dock in the future.',dockStorage),body);
 }
 function resourceStatus(){
  const f=forecast(state());
  const gaps=needs.map(n=>[n,Math.max(0,f.needed-f.provided[n])]).filter(([,gap])=>gap);
  const shortage=gaps.reduce((sum,[,gap])=>sum+gap,0);
  const low=!shortage&&f.needed>0&&['food','water'].some(n=>f.available[n]<2*f.needed);
  return {f,shortage,gaps,style:shortage?'warning':low?'low':'success'};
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
  text(body,'Fully restored restrooms provide +5 daily Hygiene capacity each and produce +5 Water each.');
  text(body,'Fuel '+quantity(state(),'fuel')+' · '+operatingGenerators(state()).length+' operating generators · 1 Fuel each per day.');
  text(body,'Available Happiness · '+f.available.happiness+' points, including installed furnishings, owned recreation, daily benefits, and active community sources.');
  text(body,'Projected remaining · Food '+(f.available.food-f.provided.food)+' · Water '+(f.available.water-f.provided.water));
  text(body,'Projected net · Food '+(f.production.food-f.provided.food)+' · Water '+(f.production.water-f.provided.water));
  text(body,'Scheduled production and harvests','h3');
  for(const line of f.scheduled)text(body,line);
  if(!f.scheduled.length)text(body,'None scheduled.');
 }
 function majorProjectsPanel(){
  const s=state(),body=openPanel('Major Restoration Projects');
  text(body,'Significant mall restorations grant permanent rewards and remain recorded as completed achievements.','p');
  if(freeMovementUnlocked(s))text(body,'Free Movement · Unlocked throughout the mall.');
  for(const project of majorProjects){
   const done=Boolean(phase(s).majorProjects?.[project.id]?.completed);
   text(body,project.title+(done?' · COMPLETED':' · IN PROGRESS'),'h3');
   for(const requirement of majorProjectProgress(s,project)){
    const row=text(body,(requirement.complete?'✓ ':'○ ')+requirement.label);
    row.className=requirement.complete?'project-complete':'project-pending';
   }
   text(body,'Completion Rewards','h3');
   text(body,'+'+project.rewardRp+' RP');
   text(body,project.reward);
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
 function results(){
  const s=state(),r=phase(s).results,body=openPanel(r.final?'Campaign assessment':'Daily results');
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
 return {dockStorage,room,community,results,confirmEnd,resources,resourceStatus,communityLog,installedDetail,majorProjects:majorProjectsPanel};
}
