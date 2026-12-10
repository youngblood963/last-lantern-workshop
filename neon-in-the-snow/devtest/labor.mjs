import {restroomFixtures,escalatorRepair} from './infrastructure.mjs?v=pixel-prototype-1';
import {locationScale} from './data/location-scale.mjs';

const cleaningStandards={
 small:{crew:1,debris:30,garbage:30,graffiti:30,sanitize:30},
 medium:{crew:2,debris:60,garbage:60,graffiti:45,sanitize:60},
 large:{crew:3,debris:120,garbage:120,graffiti:60,sanitize:120}
};
export const overnightRestMinutes=240;
export const requiresOvernightRest=worker=>(worker.laborMinutes??0)>=overnightRestMinutes;

const utilityMinutes={small:120,medium:240,large:360};
const overheadMinutes={bulb:5,tube:10};

export function restorationCrewPlan(state,id,spec,{solo=false,tradeRate=1}={}){
 const size=locationScale[id];
 if(!size)return null;
 const standard=cleaningStandards[size];
 let minutes,standardCrew,mandatory=false;
 // Scripted cleaning variants share the generic cleaning duration keys.
 if(spec.profession==='Janitor'&&standard[spec.duration]){
  minutes=standard[spec.duration];
  standardCrew=standard.crew;
 }else if(spec.key==='electrical'||spec.key==='plumbing'||spec.key==='walls'){
  minutes=Math.ceil(utilityMinutes[size]*tradeRate);
  standardCrew=standard.crew;
  mandatory=size==='large';
 }else if(spec.key==='escalator-repair'){
  minutes=Math.ceil(escalatorRepair.minutes*tradeRate);
  standardCrew=3;
  mandatory=true;
 }else if(['entrance-doors','entrance-windows'].includes(spec.key)){
  minutes=Math.ceil((spec.key==='entrance-doors'?240:180)*tradeRate);
  standardCrew=2;
  mandatory=true;
 }else if(Object.hasOwn(restroomFixtures,spec.key)){
  minutes=Math.ceil(restroomFixtures[spec.key].minutes*tradeRate);
  standardCrew=1;
 }else if(spec.key==='bulb'){
  // Round each unit before totaling a mixed batch.
  minutes=Object.entries(spec.materials).reduce((total,[id,count])=>total+(id==='ballast'?spec.ballastMinutes:Math.ceil(overheadMinutes[id]*tradeRate))*count,0);
  standardCrew=size==='large'?2:1;
 }else return null;
 const helpers=solo?[]:availableHelpers(state,standardCrew-1);
 const crew=1+helpers.length;
 const blocked=mandatory&&crew<standardCrew;
 return {size,standardCrew,standardMinutes:minutes,helpers,mandatory,blocked,minutes:blocked?null:Math.ceil(minutes*standardCrew/crew)};
}

export function availableHelpers(state,count){
 if(count<1)return [];
 const workers=Object.values(state.phase.workers);
 const assigned=new Set(Object.values(state.phase.labor?.jobs||{}).filter(job=>job.status==='in-progress').flatMap(job=>job.workers));
 const dependents=new Set(workers.map(worker=>worker.child).filter(Boolean));
 return workers.filter(worker=>!worker.job&&!worker.guard&&!worker.dependent&&
  !dependents.has(worker.name)&&!(worker.age<18)).slice(0,count);
}

export function recordLabor(worker,minutes){
 if(minutes>0)worker.laborMinutes=(worker.laborMinutes??0)+minutes;
}
