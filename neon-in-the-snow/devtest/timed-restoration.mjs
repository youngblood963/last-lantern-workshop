import {stageOneStores,stageOnePresent} from './stage-one.mjs';
import {task,finishTimedTask} from './work.mjs?v=pixel-prototype-1';
import {bulbTarget} from './infrastructure.mjs?v=pixel-prototype-1';
import {phase,take} from './campaign.mjs?v=pixel-prototype-1';
import {quantity} from './restoration.mjs?v=pixel-prototype-1';

export const STAGE_MS=60000;
export const stages=[
 ['Clear debris and remove garbage',['debris','garbage']],
 ['Remove graffiti and sanitize',['graffiti','sanitize']],
 ['Repair walls',['walls']],
 ['Repair wiring and replace lock',['electrical','lock']],
 ['Restore overhead lighting',['bulb']]
];
export function restorationBook(s){return s.timedRestoration??={active:null,projects:{}};}
export function project(s,id){
 if(!stageOneStores.includes(id))return null;
 const book=restorationBook(s);
 if(!book.projects[id]){
  const done=phase(s).rooms[id]?.done||{};
  // Existing completed work in an older save is not charged a second time.
  const plan=stages.map(([label,keys])=>{
   const specs=keys.filter(k=>!done[k]).map(k=>task(s,id,k,undefined,k==='bulb'?bulbTarget(id)-(phase(s).rooms[id]?.bulbsInstalled||0):1));
   const materials={},tools=new Set();
   for(const spec of specs){for(const [k,n] of Object.entries(spec.materials))materials[k]=(materials[k]||0)+n;for(const k of spec.tools)tools.add(k);}
   return {label,specs,materials,tools:[...tools]};
  });
  book.projects[id]={plan,reserved:{},delivered:{},stage:0,elapsed:0,startedStage:false,last:null,complete:false};
 }
 return book.projects[id];
}
export function rows(s,id,index){
 const p=project(s,id);
 return Object.entries(p.plan[index].materials).map(([item,total])=>{
  const delivered=p.delivered[index]?.[item]||0;
  return {item,total,delivered,needed:total-delivered,available:quantity(s,item)};
 });
}
export function missing(s,p){
 if(p.complete||p.stage>=stages.length)return [];
 const stage=p.plan[p.stage];
 return [...Object.entries(stage.materials).filter(([k,n])=>(p.reserved[p.stage]?.[k]||0)<n).map(([item,n])=>({item,count:n-(p.reserved[p.stage]?.[item]||0)})),
  ...stage.tools.filter(k=>quantity(s,k)<1).map(item=>({item,count:1,tool:true}))];
}
function beginStage(s,p,now){
 if(missing(s,p).length)return false;
 // All ingredients are reserved, so stage entry is atomic and idempotent.
 p.reserved[p.stage]={};p.startedStage=true;p.last=now;return true;
}
export function accessible(s,id){return stageOnePresent(s)&&s.location===id&&s.inside&&stageOneStores.includes(id);}
export function startRestoration(s,id,now=Date.now()){
 if(!accessible(s,id))return 'Visit the storefront interior in the present.';
 if(s.setupActive)return 'Begin Day 1 before starting restoration.';
 tickRestoration(s,now);
 const b=restorationBook(s),p=project(s,id);
 if(p.complete)return 'Location already restored.';
 if(b.active)return b.active===id?'Restoration already started.':'Finish the current restoration before starting another.';
 if(missing(s,p).length)return 'Deliver the first stage materials and bring the required tools.';
 b.active=id;beginStage(s,p,now);return 'Restoration started.';
}
export function deliver(s,id,index,item,count,now=Date.now()){
 if(!accessible(s,id)||!Number.isSafeInteger(index)||index<0||index>=stages.length||!Number.isSafeInteger(count)||count<1)return false;
 tickRestoration(s,now);
 const p=project(s,id);
 if(p.complete||index<p.stage||(index===p.stage&&p.startedStage))return false;
 const row=rows(s,id,index).find(r=>r.item===item);
 if(!row||count>row.needed||count>row.available||!take(s,item,count))return false;
 const reserve=p.reserved[index]??={},delivered=p.delivered[index]??={};
 reserve[item]=(reserve[item]||0)+count;delivered[item]=(delivered[item]||0)+count;
 tickRestoration(s,now);return true;
}
export function deliverAll(s,id,now=Date.now()){
 if(!accessible(s,id))return 0;
 const p=project(s,id);let total=0;
 for(let i=p.stage;i<stages.length;i++)for(const row of rows(s,id,i)){
  const n=Math.min(row.needed,row.available);
  if(n&&deliver(s,id,i,row.item,n,now))total+=n;
 }
 return total;
}
export function tickRestoration(s,now=Date.now()){
 const b=s.timedRestoration,id=b?.active,p=id&&b.projects[id];
 if(!p||p.complete||!Number.isFinite(now))return false;
 if(!p.startedStage)return beginStage(s,p,now); // discard all time spent waiting
 if(now<p.last)return false; // clock rollback must not grant extra time
 let remaining=now-p.last;
 if(!remaining)return false;
 p.last=now;
 let changed=false;
 while(p.startedStage&&remaining>=STAGE_MS-p.elapsed){
  remaining-=STAGE_MS-p.elapsed;
  for(const spec of p.plan[p.stage].specs)finishTimedTask(s,id,spec);
  p.stage++;p.elapsed=0;p.startedStage=false;p.last=null;changed=true;
  if(p.stage===stages.length){p.complete=true;b.active=null;return true;}
  if(!beginStage(s,p,now))return true;
 }
 if(p.startedStage){p.elapsed+=remaining;p.last=now;}
 return changed;
}
export function progress(s,id,now=Date.now()){
 const p=project(s,id),active=s.timedRestoration.active===id;
 const elapsed=p.stage*STAGE_MS+p.elapsed+(active&&p.startedStage?Math.max(0,now-p.last):0);
 return {complete:p.complete,active,running:active&&p.startedStage,stage:p.stage,remaining:Math.max(0,Math.ceil((stages.length*STAGE_MS-elapsed)/1000)),percent:Math.min(100,elapsed/(stages.length*STAGE_MS)*100)};
}
