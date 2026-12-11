import {projectDefinitions,projectById} from './data/major-projects.mjs?v=self-sufficiency-1';
import {items} from './data/items.mjs?v=pixel-prototype-1';
import {needsEntry,repairKeys} from './infrastructure.mjs?v=pixel-prototype-1';
import {quantity,toolQuantity} from './restoration.mjs?v=pixel-prototype-1';
import {powered,centralPowerActive,centralHeatingActive,fountainActive} from './utilities.mjs?v=pixel-prototype-1';
export {projectDefinitions,projectById};

const labels={escalators:'Escalators mechanical repairs','west-escalator':'West Escalator mechanical repairs','east-escalator':'East Escalator mechanical repairs','central-generator':'Central Generator installed and fueled','central-hvac':'Central HVAC operational','mall-accessibility':'Mall Accessibility completed','grand-fountain':'Grand Fountain Waterworks completed','repurpose:supermarket':'Indoor Greenhouse completed','repurpose:entrance':'Security Checkpoint completed','repurpose:department':'Community Workshop completed','repurpose:food':'Communal Kitchen completed','repurpose:cinema':'Operational Movie Theater completed','repurpose:arcade':'Scavenging Operations Center completed','repurpose:rink':'Residential Tent City completed','repurpose:restrooms1':'Community Showers completed','repurpose:restrooms2':'Community Laundry completed','restored:atrium':'Central Atrium repairs and restoration complete','restored:maintenance':'Maintenance Center repairs and restoration complete','restored:docks':'Loading Docks repairs and restoration complete','restored:entrance':'Main Entrance repairs and restoration complete','restored:rink':'Roller Rink repairs and restoration complete','restored:supermarket':'Supermarket repairs and restoration complete','restored:department':'Department Store repairs and restoration complete','restored:food':'Food Court repairs and restoration complete','restored:cinema':'Cinema repairs and restoration complete','restored:arcade':'Video Arcade repairs and restoration complete','restored:restrooms1':'First-floor restroom repairs and restoration complete','restored:service':'Loading Docks service corridor repairs and restoration complete'};
export const locationProjects=Object.fromEntries(projectDefinitions.filter(p=>p.id.startsWith('repurpose:')).map(p=>[p.location,{title:p.title,reward:p.benefit,security:p.location==='entrance'?25:undefined}]));
export const majorProjects=projectDefinitions.map(p=>({...p,rewardRp:p.rp,reward:p.benefit,requirements:p.prerequisites.map(id=>({id,label:labels[id]||id}))}));
const phase=state=>state.phase;
const projectAt=id=>projectDefinitions.find(project=>project.id.startsWith('repurpose:')&&project.location===id);
const repurposeId=id=>projectAt(id)?.id;
const roomDone=(state,id,key)=>Boolean(phase(state).rooms?.[id]?.done?.[key]||state.projects?.[id+'-'+key]||(id==='food'&&key==='debris'&&state.projects?.['food-debris'])||(id==='food'&&key==='sanitize'&&state.projects?.['food-tables']));
const cleanOrder=['debris','garbage','graffiti','sanitize'];
export function locationRestored(state,id){
 const cleanId=id==='maintenance'?'service':id;
 const cleaned=id==='docks'?roomDone(state,id,'debris'):cleanOrder.every(k=>roomDone(state,cleanId,k));
 return cleaned&&repairKeys(id).every(k=>roomDone(state,id,k))&&(id!=='atrium'||powered(state,id));
}
export const locationCompleted=(state,id)=>Boolean(phase(state).majorProjects?.[repurposeId(id)]?.completed);
export const completedRepurposeArtwork=(state,id)=>Boolean(phase(state).majorProjects?.[repurposeId(id)]?.completed);
const done=(state,id)=>Boolean(phase(state).majorProjects?.[id]?.completed);
function requirementComplete(state,id){
 if(id.startsWith('restored:'))return locationRestored(state,id.slice(9));
 if(id==='escalators')return roomDone(state,'eastescalator','escalator-repair');
 if(id==='central-generator')return done(state,id)&&centralPowerActive(state);
 if(id==='central-hvac')return done(state,id)&&centralHeatingActive(state);
 return done(state,id);
}
export function majorProjectProgress(state,projectOrId=majorProjects[0]){
 const project=typeof projectOrId==='string'?projectById[projectOrId]:projectOrId;
 return project.prerequisites.map(id=>({id,label:labels[id]||id,complete:requirementComplete(state,id)}));
}
const committed=(state,id)=>phase(state).projectCommitted?.[id]||0;
export function projectMaterialProgress(state,projectOrId){
 const project=typeof projectOrId==='string'?projectById[projectOrId]:projectOrId;
 if(!project)return [];
 const physicalCount=id=>quantity(state,id)+Object.values(phase(state).rooms||{}).reduce((n,room)=>n+(room.installed?.[id]||0)+(room.recreation?.[id]||0),0);
 const rows=project.materials.map(row=>({id:row.id,name:items[row.id]?.name||row.id,count:row.count,have:Math.max(0,row.reserve?physicalCount(row.id)-committed(state,row.id)-Number(row.id==='work-gloves'):Math.min(quantity(state,row.id),physicalCount(row.id)-committed(state,row.id))),reserve:row.reserve,consumed:!row.reserve}));
 for(const id of project.tools||[])rows.push({id,name:items[id]?.name||id,count:1,have:toolQuantity(state,id),reserve:true,consumed:false});
 return rows;
}
export function projectRequirementsComplete(state,projectOrId){
 const project=typeof projectOrId==='string'?projectById[projectOrId]:projectOrId;
 return Boolean(project&&!done(state,project.id)&&!phase(state).installations?.[project.id]&&majorProjectProgress(state,project).every(r=>r.complete)&&projectMaterialProgress(state,project).every(r=>r.have>=r.count));
}
function remove(state,id,count){
 let left=count;
 for(let i=state.inventory.length-1;i>=0&&left>0;i--){
  const entry=state.inventory[i];if(entry?.id!==id)continue;
  const used=Math.min(entry.quantity,left);entry.quantity-=used;left-=used;
  if(entry.quantity<=0)state.inventory.splice(i,1);
 }
 return left===0;
}
function award(state,project){
 const p=phase(state);p.majorProjects??={};p.accomplished??={};p.notices??=[];p.events??=[];
 const key='major-project:'+project.id+':rp';
 const awardedRp=p.accomplished[key]?0:project.rp;
 if(awardedRp){state.points+=awardedRp;p.dayLog.rp=(p.dayLog.rp||0)+awardedRp;p.accomplished[key]=true;}
 p.majorProjects[project.id]={completed:true,completedDay:state.day,bonusAwarded:true,projectVersion:2};
 const event='Completed major project: '+project.title+'.';
 if(!p.events.some(x=>x.message===event))p.events.push({day:state.day,message:event});
 return awardedRp;
}
export function migrateMajorProjects(state){
 const p=phase(state),projects=p.majorProjects||{};p.accomplished??={};
 const oldAccess=projects['central-atrium-restoration']?.completed;
 if(oldAccess||p.freeMovement){p.freeMovement=true;p.majorProjects??={};p.majorProjects['mall-accessibility']??={completed:true,completedDay:state.day,migrated:true};p.accomplished['major-project:mall-accessibility:rp']=true;}
 // The old migration mirrored regional Atrium installs into the Docks and
 // marked them complete without consuming the project recipe.
 if(projects['central-generator']?.migrated){
  delete projects['central-generator'];
  if(p.generators)delete p.generators.loadingDocks;
 }
 const oldHeat=projects['repurpose:maintenance']?.completed||p.rooms?.maintenance?.done?.['central-heating'];
 if(oldHeat){p.majorProjects??={};p.majorProjects['central-hvac']??={completed:true,completedDay:state.day,migrated:true};p.accomplished['major-project:central-hvac:rp']=true;}
 const oldFountain=projects['repurpose:fountain']?.completed||p.rooms?.atrium?.done?.fountain||state.projects?.fountain;
 if(oldFountain){p.majorProjects??={};p.majorProjects['grand-fountain']??={completed:true,completedDay:state.day,migrated:true};p.accomplished['major-project:grand-fountain:rp']=true;}
 const oldArcade=projects['repurpose:arcade'];
 if(oldArcade?.completed&&oldArcade.projectVersion!==2){
  p.majorProjects??={};
  p.legacyMajorProjects??={};p.legacyMajorProjects['arcade-community-gym']=oldArcade;
  delete p.majorProjects['repurpose:arcade'];
  p.accomplished['major-project:repurpose:arcade:rp']=true;
 }
}
export function locationReadyForProject(state,id){
 const project=projectDefinitions.find(p=>p.location===id&&p.id.startsWith('repurpose:'))||projectDefinitions.find(p=>p.location===id);
 return Boolean(project&&!done(state,project.id)&&locationRestored(state,id));
}
export function projectLabor(state,id){
 const project=projectById[id],p=phase(state);
 if(!project?.minutes||p.majorProjects?.[id]?.completed)return null;
 const saved=p.installations?.[id];
 const workers=Object.values(p.workers);
 const dependents=new Set(workers.map(worker=>worker.child).filter(Boolean));
 const assigned=new Set(Object.values(p.labor?.jobs||{}).filter(job=>job.status==='in-progress').flatMap(job=>job.workers));
 const eligible=workers.filter(w=>!assigned.has(w.name)&&!w.job&&!w.guard&&!w.dependent&&!dependents.has(w.name)&&!(w.age<18));
 const preferred=new Set(saved?.workers||[]);
 const helpers=[...eligible.filter(w=>preferred.has(w.name)),...eligible.filter(w=>!preferred.has(w.name))].slice(0,project.crew-1);
 return {project,record:saved,helpers,short:helpers.length<project.crew-1};
}

export function prepareProjectShift(state,id){
 const plan=projectLabor(state,id),p=phase(state);
 if(!plan||state.setupActive||p.results||state.era!=='future'||(state.location!==plan.project.location||(needsEntry(plan.project.location)&&!state.inside)))
  return {ok:false,reason:'Begin the working day and visit the project site in the future.'};
 const {project,record,helpers,short}=plan;
 if(p.labor?.jobs?.['major:'+id]||Object.values(p.installations||{}).some(job=>job.status==='in-progress'))return {ok:false,reason:'Another installation shift is underway.'};
 if(short)return {ok:false,reason:'This installation requires '+(project.crew-1)+' available survivors to assist you.'};
 if(!majorProjectProgress(state,project).every(row=>row.complete))
  return {ok:false,reason:'Restore the listed prerequisites before continuing installation.'};
 if(!record&&!projectRequirementsComplete(state,project))return {ok:false,reason:'Bring the listed installation materials.'};
 reserveProject(state,id);
 const job=p.installations[id];
 job.workers=helpers.map(w=>w.name);
 job.status='in-progress';
 return {ok:true,job,helpers};
}

export function reserveProject(state,id){
 const p=phase(state),project=projectById[id];
 if(!project?.minutes||done(state,id)||!majorProjectProgress(state,project).every(row=>row.complete))return null;
 if(!p.installations?.[id]&&!projectRequirementsComplete(state,project))return null;
 if(!p.installations?.[id]){
  for(const row of project.materials){
   if(row.reserve){p.projectCommitted??={};p.projectCommitted[row.id]=(p.projectCommitted[row.id]||0)+row.count;}
   else remove(state,row.id,row.count);
  }
  (p.installations??={})[id]={location:project.location,total:project.minutes,remaining:project.minutes,
   crew:project.crew,materials:project.materials.map(row=>({...row})),status:'paused',workers:[]};
 }
 return p.installations[id];
}

export function completeIndependentProject(state,id){
 const job=phase(state).installations?.[id],project=projectById[id];
 if(!job||!project||done(state,id))return false;
 job.remaining=0;
 job.status='completed';
 finishProject(state,project);
 return true;
}

export function recordProjectShift(state,id,elapsed){
 const job=phase(state).installations?.[id];
 if(job?.status!=='in-progress'||elapsed<=0)return false;
 job.remaining=Math.max(0,job.remaining-elapsed);
 job.status=job.remaining?'paused':'completed';
 if(job.remaining)return false;
 finishProject(state,projectById[id]);
 return true;
}

export function completeProject(state,id){
 const project=projectById[id];
 if(!project?.auto||!projectRequirementsComplete(state,project))return {ok:false,reason:'Complete the listed prerequisites and installation labor first.'};
 return finishProject(state,project);
}

function finishProject(state,project){
 const p=phase(state),id=project.id;
 const awardedRp=award(state,project);
 if(id==='repurpose:arcade'){
  const record=p.majorProjects[id];record.startedDay=state.day;record.startedMinute=p.minute;
  p.scavengingProgressMinutes=0;
 }
 if(id==='mall-accessibility'){
  p.freeMovement=true;
  p.notices.push({id:'major-project:'+id,message:'MAJOR PROJECT COMPLETED · '+project.title+' · +'+awardedRp+' RP.'});
 }
 if(id==='central-generator'){
  p.generators??={};p.generators.loadingDocks={enabled:true};
 }
 return {ok:true,project,awardedRp};
}
export function completeMajorProjects(state){
 migrateMajorProjects(state);
 const project=projectById['mall-accessibility'];
 if(!done(state,project.id)&&majorProjectProgress(state,project).every(r=>r.complete))return [completeProject(state,project.id)].filter(x=>x.ok).map(x=>({...x.project,awardedRp:x.awardedRp}));
 if(done(state,'mall-accessibility'))phase(state).freeMovement=true;
 return [];
}
export const freeMovementUnlocked=state=>Boolean(phase(state).freeMovement||done(state,'mall-accessibility')||majorProjectProgress(state,'mall-accessibility').every(r=>r.complete));
export function movementDuration(state,key,rules){
 if(['travel','entry'].includes(key)&&(state.setupActive||freeMovementUnlocked(state)))return 0;
 return rules.duration[key]??0;
}
export const centralGeneratorInstalled=state=>done(state,'central-generator');
export const centralHVACCompleted=state=>done(state,'central-hvac');
export const greenhouseActive=state=>done(state,'repurpose:supermarket')&&centralPowerActive(state)&&centralHeatingActive(state);
export const communalKitchenActive=state=>done(state,'repurpose:food')&&greenhouseActive(state);
export const communityShowersActive=state=>done(state,'repurpose:restrooms1')&&centralPowerActive(state)&&centralHeatingActive(state);
export const communityLaundryActive=state=>done(state,'repurpose:restrooms2')&&centralPowerActive(state)&&centralHeatingActive(state);
