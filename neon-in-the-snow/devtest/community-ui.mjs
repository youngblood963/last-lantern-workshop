import {operatingGenerators,fountainActive,centralHeatingActive,powerCoverage} from './utilities.mjs?v=self-sufficiency-1';
import {recreationCapacity} from './recreation.mjs?v=pixel-prototype-1';
import {plumbing,restrooms,repairKeys,cleaningOnly,downstairsConcourse,publicStructure,retailPrototype,retailRestored,retailRepairs,retailFinishes} from './infrastructure.mjs?v=self-sufficiency-1';
import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {items} from './data/items.mjs?v=self-sufficiency-1';
import {money} from './economy.mjs?v=pixel-prototype-1';
import {projectList,quantity,colors} from './restoration.mjs?v=pixel-prototype-1';
import {rules,needs,phase,assessment,waterRate,formatTime,recruit,cleaned,cleaningKeys,communityCapacity,furnishings,communitySecurity,memberNames,professionDescriptions,nextDay,canFurnish,canPlaceBedding} from './campaign.mjs?v=self-sufficiency-1';
import {usableStore,facilities,task,problem,minutesFor,startWork,transferSupply,forecast,repairComplete,restorationAvailable,collectDockStorage,removeFurnishing} from './work.mjs?v=self-sufficiency-1';
import {locationCompleted,locationProjects,majorProjects,majorProjectProgress,freeMovementUnlocked,repurposeMaterialsProgress,projectMaterialsProgress,completeRepurpose,completeInfrastructureProject} from './major-projects.mjs?v=self-sufficiency-1';
import {placements} from './placement.mjs?v=pixel-prototype-1';
import {artworkSource} from './art.js?v=r2-direct-1';

export function survivorPortraitSource(name){
 return artworkSource('./assets/survivors/'+String(name).toLowerCase()+'.webp'+(name==='Lucy'?'?v=teen-1':''));
}

export const needNames={food:'Food',water:'Water',shelter:'Bedding',warmth:'Warmth',security:'Security',happiness:'Happiness',hygiene:'Hygiene'};
export function panels({getState,text,button,openPanel,commit}){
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
 function projectPanel(id,back){
  const s=state(),project=majorProjects.find(row=>row.id===id||row.id==='repurpose:'+id),repurpose=Boolean(project?.id.startsWith('repurpose:'));
  if(!project)return back();
  const location=repurpose?project.id.slice('repurpose:'.length):id;
  const body=openPanel(project.title);
  text(body,'Community purpose · '+(project.reward||project.description||''));
  const prerequisites=majorProjectProgress(s,project);
  if(prerequisites.length){text(body,'Prerequisites','h3');for(const row of prerequisites)text(body,(row.complete?'✓ ':'○ ')+row.label);}
  const materials=repurpose?repurposeMaterialsProgress(s,location):projectMaterialsProgress(s,id);
  text(body,'Required materials · progress','h3');
  for(const row of materials)text(body,(row.complete?'✓ ':'○ ')+row.name+' · '+Math.min(row.have,row.count)+'/'+row.count+(row.reusable?' · reusable':'') );
  const complete=Boolean(phase(s).majorProjects?.[project.id]?.completed);
  text(body,'Completion reward · +'+project.rewardRp+' RP · '+project.reward);
  if(complete)text(body,'Completed · materials and benefits already committed.');
  else{
   const action=repurpose?()=>completeRepurpose(s,location):()=>completeInfrastructureProject(s,id);
   const buttonAction=button('Complete project',()=>commit(action,back),body);
   buttonAction.disabled=prerequisites.some(row=>!row.complete)||materials.some(row=>!row.complete);
  }
  button('Back',back,body);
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
  const stage=!ready?'Clean':!repaired?'Repair':cleaningOnly(id)||downstairsConcourse(id)||restrooms(id)||publicStructure(id)||id==='atrium'?'Restored':'Repurpose';
  const body=openPanel(roomName(id)+' · '+(usableStore(id)?stage:'Restoration'));
  const details=key=>taskDetail(id,key,()=>room(id,page));
  const entries=[];
  text(body,s.points+' RP');
  if(restrooms(id)&&ready&&!repaired)
   text(body,'Completion benefit · +5 Water/day · +5 Hygiene capacity/day');
  if(id==='docks'&&ready)entries.push(['Central Generator Project',()=>projectPanel('central-generator',()=>room(id,page))]);
  if(id==='service'&&ready)entries.push(['Community Chest',dockStorage]);
  if(id==='maintenance'&&ready)entries.push(['Central HVAC Project',()=>proj