import {mall} from './data/mall.mjs?v=restoration-audit-1';
import {repairKeys} from './infrastructure.mjs?v=restoration-audit-1';

export const majorProjects=[
 {
  id:'central-atrium-restoration',
  title:'Central Atrium Restoration',
  description:'Restore the heart of Sunnyside Acres Mall and reopen travel throughout the building.',
  rewardRp:100,
  reward:'Permanent Free Movement',
  requirements:[
   {id:'atrium',label:'Central Atrium fully restored'},
   {id:'west-escalator',label:'West Escalator mechanical repair'},
   {id:'east-escalator',label:'East Escalator mechanical repair'}
  ]
 }
];

function roomDone(state,id,key){
 const done=state.phase?.rooms?.[id]?.done||{};
 if(done[key])return true;
 if(key==='graffiti'&&state.projects?.[id+'-graffiti'])return true;
 if(key==='paint'&&state.projects?.[id+'-paint'])return true;
 return false;
}

function atriumRestored(state){
 return ['debris','garbage','graffiti','sanitize'].every(key=>roomDone(state,'atrium',key))&&
  repairKeys('atrium').every(key=>roomDone(state,'atrium',key));
}

export function majorProjectProgress(state,project=majorProjects[0]){
 const completeById={
  'atrium':atriumRestored(state),
  'west-escalator':Boolean(state.phase?.rooms?.westescalator?.done?.['escalator-repair']),
  'east-escalator':Boolean(state.phase?.rooms?.eastescalator?.done?.['escalator-repair'])
 };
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
  if(record?.completed){p.freeMovement=true;continue;}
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
  p.freeMovement=true;
  const message='MAJOR PROJECT COMPLETED\n'+project.title+'\n\nThe heart of Sunnyside Acres Mall has been restored. With both escalators operational, traveling throughout the mall is now easier than ever.\n\nRewards:\n+100 Restoration Points\nFree Movement Unlocked';
  const noticeId='major-project:'+project.id;
  if(!p.notices.some(notice=>notice.id===noticeId))p.notices.push({id:noticeId,message});
  const event='Completed major project: '+project.title+'.';
  if(!p.events.some(entry=>entry.message===event))p.events.push({day:state.day,message:event});
  completed.push({...project,awardedRp});
 }
 if(p.majorProjects?.['central-atrium-restoration']?.completed)p.freeMovement=true;
 return completed;
}
