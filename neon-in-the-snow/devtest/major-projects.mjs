import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {centralHeatingActive,fountainActive} from './utilities.mjs?v=pixel-prototype-1';
import {repairKeys} from './infrastructure.mjs?v=pixel-prototype-1';

export const locationProjects={
 entrance:{title:'Fortified Security Checkpoint',reward:'+5 community Security',security:5},
 fountain:{title:'Operational Grand Fountain',reward:'+5 Water/day and +2 Happiness while powered'},
 rink:{title:'Residential Tent City',facility:'dormitory',reward:'+5 community Bedding'},
 supermarket:{title:'Indoor Greenhouse',facility:'garden',reward:'+5 Food/day with indoor crop production'},
 department:{title:'Community Workshop',facility:'workshop',reward:'50% reduction on eligible repair work'},
 food:{title:'Communal Kitchen & Dining Hall',reward:'+5 Food/day with communal food preparation'},
 cinema:{title:'Operational Movie Theater',facility:'recreation',reward:'+5 Happiness while powered'},
 maintenance:{title:'Central Heating Restoration',reward:'Meets community Warmth needs while powered'},
 arcade:{title:'Indoor Fitness Center',facility:'recreation',reward:'+5 community Happiness'}
};
const atriumProject='central-atrium-restoration';
export const locationCompleted=(state,id)=>Boolean(locationProjects[id]&&state.phase?.majorProjects?.['repurpose:'+id]?.completed);

export const majorProjects=[
 {
  id:atriumProject,
  title:'Central Atrium Restoration',
  description:'Restore the heart of Sunnyside Acres Mall and reopen travel throughout the building.',
  rewardRp:100,
  reward:'Permanent Free Movement',
  completion:'The heart of Sunnyside Acres Mall has been restored. With both escalators operational, traveling throughout the mall is now easier than ever.',
  requirements:[
   {id:'atrium',label:'Central Atrium fully restored'},
   {id:'west-escalator',label:'West Escalator mechanical repair'},
   {id:'east-escalator',label:'East Escalator mechanical repair'}
  ]
 },
 {
  id:'central-generator',location:'atrium',title:'Central Generator',rewardRp:100,
  reward:'Mall-wide electricity while fueled',
  requirements:[{id:'generator',label:'Install the Central Generator at the Central Atrium'}]
 },
 ...Object.entries(locationProjects).map(([location,project])=>({
  ...project,id:'repurpose:'+location,location,rewardRp:100,
  requirements:location==='maintenance'?[
   {id:'restored',label:'Clean the Employee Service Corridor and repair Maintenance Center wiring and heating'},
   {id:'heating-operational',label:'Power the repaired central heating system'}
  ]:location==='fountain'?[{id:'operational',label:'Restore plumbing and power the Grand Fountain'}]:[
   {id:'restored',label:'Complete cleaning and repairs'},
   ...(location==='food'?[{id:'seating',label:'Repair Food Court seating'}]:[]),
   ...(project.facility?[{id:'facility',label:'Establish '+project.title}]:[])
  ]
 }))
];

function roomDone(state,id,key){
 const done=state.phase?.rooms?.[id]?.done||{};
 if(done[key])return true;
 if(key==='graffiti'&&state.projects?.[id+'-graffiti'])return true;
 if(key==='paint'&&state.projects?.[id+'-paint'])return true;
 return false;
}

function restored(state,id){
 if(id==='maintenance')return ['debris','garbage','graffiti','sanitize'].every(key=>roomDone(state,'service',key))&&
  repairKeys(id).every(key=>roomDone(state,id,key));
 return ['debris','garbage','graffiti','sanitize'].every(key=>
  roomDone(state,id,key)||(id==='food'&&Boolean(state.projects?.[{debris:'food-debris',sanitize:'food-tables'}[key]])))&&
  repairKeys(id).every(key=>roomDone(state,id,key));
}

export function majorProjectProgress(state,project=majorProjects[0]){
 const completeById={
  'atrium':restored(state,'atrium'),
  generator:Boolean(state.phase?.generators?.atrium),
  'west-escalator':Boolean(state.phase?.rooms?.westescalator?.done?.['escalator-repair']),
  'east-escalator':Boolean(state.phase?.rooms?.eastescalator?.done?.['escalator-repair'])
 };
 if(project.location){
  const id=project.location;
  Object.assign(completeById,{
   operational:fountainActive(state),'heating-operational':centralHeatingActive(state),restored:restored(state,id),
   seating:Boolean(state.projects?.['food-seating']),facility:state.phase?.rooms?.[id]?.facility===project.facility
  });
 }
 return project.requirements.map(requirement=>({...requirement,complete:Boolean(completeById[requirement.id])}));
}

export const freeMovementUnlocked=state=>Boolean(
 state.phase?.freeMovement||state.phase?.majorProjects?.['central-atrium-restoration']?.completed
);

export function movementDuration(state,key,rules){
 if(['travel','entry'].includes(key)&&(state.setupActive||freeMovementUnlocked(state)))return 0;
 return rules.duration[key]??0;
}

export function completeMajorProjects(state){
 const p=state.phase;
 const completed=[];
 for(const project of majorProjects){
  const record=p.majorProjects?.[project.id];
  if(record?.completed)continue;
  const requirements=majorProjectProgress(state,project);
  if(!requirements.every(requirement=>requirement.complete))continue;
  p.majorProjects??={};p.accomplished??={};p.notices??=[];p.events??=[];
  const awardKey='major-project:'+project.id+':rp';
  const awardedRp=p.accomplished[awardKey]?0:project.rewardRp;
  if(awardedRp){
   state.points+=awardedRp;
   p.dayLog.rp=(p.dayLog.rp||0)+awardedRp;
   p.accomplished[awardKey]=true;
  }
  p.majorProjects[project.id]={completed:true,completedDay:state.day,bonusAwarded:true};
  if(project.id===atriumProject)p.freeMovement=true;
  const description=project.completion||mall[project.location].name+' is fully completed.';
  const message=['MAJOR PROJECT COMPLETED',project.title,'',description,'','Rewards:', '+'+project.rewardRp+' Restoration Points',project.reward].join('\n');
  const noticeId='major-project:'+project.id;
  if(!p.notices.some(notice=>notice.id===noticeId))p.notices.push({id:noticeId,message});
  const event='Completed major project: '+project.title+'.';
  if(!p.events.some(entry=>entry.message===event))p.events.push({day:state.day,message:event});
  completed.push({...project,awardedRp});
 }
 if(p.majorProjects?.['central-atrium-restoration']?.completed)p.freeMovement=true;
 return completed;
}
