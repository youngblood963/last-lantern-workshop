import {locationScale} from './data/location-scale.mjs';

const cleaningStandards={
 small:{crew:1,debris:30,garbage:30,graffiti:30,sanitize:30},
 medium:{crew:2,debris:60,garbage:60,graffiti:45,sanitize:60},
 large:{crew:3,debris:120,garbage:120,graffiti:60,sanitize:120}
};
export const overnightRestMinutes=240;
export const requiresOvernightRest=worker=>(worker.laborMinutes??0)>=overnightRestMinutes;

export function janitorialPlan(state,id,spec,{solo=false}={}){
 // Scripted Food Court and Pizza Palace cleaning uses the same duration keys.
 const size=locationScale[id];
 const standard=cleaningStandards[size];
 const base=standard?.[spec.duration];
 if(spec.profession!=='Janitor'||!base)return null;
 const workers=Object.values(state.phase.workers);
 const dependents=new Set(workers.map(worker=>worker.child).filter(Boolean));
 const helpers=solo?[]:workers.filter(worker=>!worker.job&&!worker.guard&&!worker.dependent&&
  !dependents.has(worker.name)&&!(worker.age<18)).slice(0,standard.crew-1);
 return {size,base,standardCrew:standard.crew,helpers,minutes:Math.ceil(base*standard.crew/(1+helpers.length))};
}

export function recordLabor(worker,minutes){
 if(minutes>0)worker.laborMinutes=(worker.laborMinutes??0)+minutes;
}
