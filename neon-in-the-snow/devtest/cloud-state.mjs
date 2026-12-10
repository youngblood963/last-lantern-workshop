import {mall,opening} from './data/mall.mjs?v=pixel-prototype-1';
import {population} from './campaign.mjs?v=pixel-prototype-1';

export const maxSaveBytes=256*1024;
export const recoveryPattern=/^[a-f0-9]{64}$/;
export const saveEndpoint='/neon-in-the-snow/devtest/api/save';
const encoder=new TextEncoder();
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const whole=value=>Number.isSafeInteger(value)&&value>=0;

export async function digest(text){
 const bytes=await crypto.subtle.digest('SHA-256',encoder.encode(text));
 return Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,'0')).join('');
}

export function validateCloudState(state){
 const p=state?.phase;
 if(!record(state)||state.version!==1||state.introRevision!==2||state.economyRevision!==1||
    (!Object.hasOwn(mall,state.location)&&state.location!=='fountain')||!['past','future'].includes(state.era)||
    !whole(state.intro)||state.intro>opening.length||!whole(state.day)||state.day===0||
    !whole(state.cash)||!whole(state.points)||!whole(state.nextItem)||
    typeof state.name!=='string'||typeof state.inside!=='boolean'||typeof state.portal!=='boolean'||
    !['history','discovered','objectives','inventory','survivors'].every(k=>Array.isArray(state[k]))||
    !['settings','restoration','projects','salvaged'].every(k=>record(state[k]))||
    (state.setupVersion!==undefined&&state.setupVersion!==1)||
    (state.setupActive!==undefined&&typeof state.setupActive!=='boolean')||
    (state.atmCashAwarded!==undefined&&typeof state.atmCashAwarded!=='boolean')||
    (state.startingCashEligible!==undefined&&typeof state.startingCashEligible!=='boolean')||
    (state.startingCashEligible===true&&(state.atmCashAwarded===true||state.setupActive!==true))||
    (state.openingBeat!==undefined&&![0,1,2].includes(state.openingBeat))||
    !record(p)||!whole(p.minute)||p.minute>1440||!record(p.rooms)||!record(p.workers)||
    !record(p.dayLog)||!record(p.accomplished)||!record(p.recruitment)||
    !['offers','history','events','notices'].every(k=>Array.isArray(p[k]))||
    (p.results!==null&&(!record(p.results)||!Array.isArray(p.results.people)))||
    !state.inventory.every(item=>typeof item==='string'||(record(item)&&typeof item.id==='string'&&whole(item.quantity)&&item.quantity>0))||
    !Object.values(p.rooms).every(room=>record(room)&&record(room.done)&&record(room.installed))||
    !Object.values(p.workers).every(worker=>record(worker)&&typeof worker.name==='string'&&
     (worker.child==null||typeof worker.child==='string')))throw Error('Invalid mall save.');
 let nodes=0;
 function check(value,depth){
  if(++nodes>60000||depth>36)throw Error('The mall save is too complex.');
  if(typeof value==='number'&&!Number.isFinite(value))throw Error('Invalid mall save.');
  if(value&&typeof value==='object'){
   for(const [key,child] of Object.entries(value)){
    if(['__proto__','prototype','constructor'].includes(key))throw Error('Invalid mall save.');
    check(child,depth+1);
   }
  }
 }
 check(state,0);
 const serialized=JSON.stringify(state);
 if(encoder.encode(serialized).length>maxSaveBytes)throw Error('This mall exceeds the cloud save size limit.');
 return serialized;
}

export function saveDetails(state,savedAt){
 return {day:state.day,points:state.points,survivors:population(state),savedAt};
}
