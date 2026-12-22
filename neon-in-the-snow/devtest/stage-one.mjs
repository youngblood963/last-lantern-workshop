// Stage one is deliberately fixed. Later milestones will extend this policy,
// not delete the original mall graph or project definitions.
import {opening} from './data/mall.mjs?v=pixel-prototype-1';
export const stageOneStores=Object.freeze(['201','202','203','204','205']);
const area=new Set(['storage','corridor2','service2','balcony','west2-0','rink','arcade',...stageOneStores]);
export const stageOneStarted=state=>state.intro>=opening.length;
export const stageOnePresent=state=>stageOneStarted(state)&&state.era==='future';
export const stageOneAccess=(state,id)=>!stageOnePresent(state)||area.has(id);
export const stageOneRestore=(state,id)=>!stageOneStarted(state)||stageOneStores.includes(id);
const required=new Set(['debris','garbage','graffiti','sanitize','bulb','electrical','lock','walls']);
export const stageOneTask=(state,id,spec)=>!stageOneStarted(state)||Boolean(spec&&(
 ['scout','scout-fuel','guard'].includes(spec.key)||spec.book||
 (stageOneStores.includes(id)&&required.has(spec.key))
));
export const stageOneJob=(state,job)=>!stageOneStarted(state)||(!job.project&&stageOneTask(state,job.location??job.room,job.spec));
export function stageOneBarrier(id){
 if(id==='eastescalator'||id==='westescalator')return 'A collapsed escalator landing and a tangle of fallen steel block the route to the first floor.';
 if(id.startsWith('east2'))return 'A buckled security grille and piled debris seal the eastern concourse.';
 if(id==='west2-1'||['206','207','208','209','210'].includes(id))return 'Fallen ceiling panels and a heavy shop shutter block the remaining western storefronts.';
 return 'Unstable debris blocks this passage. The area is not safe to enter yet.';
}
export function normalizeStageOnePosition(state){
 if(!stageOnePresent(state))return state;
 if(!area.has(state.location)){
  state.location='balcony';
  state.inside=false;
  state.history=[];
 }else state.history=state.history.filter(id=>area.has(id));
 return state;
}
