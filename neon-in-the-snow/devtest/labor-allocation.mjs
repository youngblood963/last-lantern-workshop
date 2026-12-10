import {rules} from './campaign.mjs?v=pixel-prototype-1';

export const laborCategories=[
 ['scout','Scavenging'],['scout-fuel','Fuel Collection'],['clean','Janitorial'],
 ['electric','Electrical'],['plumbing','Plumbing'],['maintenance','General Maintenance'],
 ['major','Major Projects'],['cosmetic','Cosmetic Restoration'],['furnishing','Furnishing']
];

export function eligibleWorkers(state){
 const workers=Object.values(state.phase.workers);
 const dependents=new Set(workers.map(worker=>worker.child).filter(Boolean));
 return workers.filter(w=>!w.guard&&!w.dependent&&!dependents.has(w.name)&&!(w.age<18));
}

export function laborSummary(state,allocation=state.phase.labor?.allocation||{}){
 const p=state.phase,workers=eligibleWorkers(state),dayLength=rules.end-rules.start;
 const total=workers.length*dayLength;
 const clock=Math.max(0,rules.end-p.minute);
 const remaining=workers.reduce((sum,worker)=>sum+Math.max(0,Math.min(clock,dayLength-(worker.laborMinutes||0))-(worker.job?.left||0)),0);
 const share=laborCategories.reduce((sum,[key])=>sum+(allocation[key]||0),0);
 return {workers:workers.length,total,remaining,allocated:Math.floor(total*share/100),
  projected:p.results?.final?0:remaining+Math.max(0,rules.days-state.day)*total};
}

export function ensureAllocation(state){
 const p=state.phase;
 if(!p.labor){
  const workers=eligibleWorkers(state).length;
  const allocation={};
  let left=100;
  for(const key of ['scout','scout-fuel']){
   allocation[key]=workers?Math.min(left,Math.ceil(100*(p.workforce?.[key]||0)/workers)):0;
   left-=allocation[key];
  }
  p.labor={allocation,jobs:{},priority:null};
 }
 return p.labor;
}

export function allocationDay(state){
 const labor=ensureAllocation(state);
 if(labor.day!==state.day){
  labor.day=state.day;
  labor.spent={};
  labor.missions=Object.fromEntries(Object.values(state.phase.workers).filter(w=>['scout','scout-fuel'].includes(w.job?.key)).map(w=>[w.name,w.job.key]));
 }
 return labor;
}

export function setAllocation(state,allocation){
 const values=laborCategories.map(([key])=>[key,allocation[key]??0]);
 if(state.phase.results||values.some(([,n])=>!Number.isInteger(n)||n<0||n>100)||values.reduce((sum,[,n])=>sum+n,0)>100)return false;
 const labor=allocationDay(state);
 labor.allocation=Object.fromEntries(values);
 for(const job of Object.values(labor.jobs))if(!labor.allocation[job.category]){job.status='paused';job.workers=[];}
 return true;
}

export function jobBudget(state,labor,category){
 const {total}=laborSummary(state,labor.allocation);
 return Math.max(0,Math.floor(total*(labor.allocation[category]||0)/100)-(labor.spent[category]||0));
}
