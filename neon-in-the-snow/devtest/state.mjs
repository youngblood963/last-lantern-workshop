import { mall, opening } from './data/mall.mjs';
export const key='llw.neon-in-the-snow.devtest.v1';
export const fresh=()=>({version:1,name:'',location:'entrance',era:'future',day:1,inventory:[],cash:0,portal:false,intro:0,inside:false,previous:null,discovered:[],objectives:[],restoration:{},survivors:[],settings:{}});
export function load(storage){
 try{
  const parsed=JSON.parse(storage.getItem(key));
  if(parsed?.version===1&&Object.hasOwn(mall,parsed.location)&&['future','past'].includes(parsed.era)&&Number.isInteger(parsed.intro)&&parsed.intro>=0&&parsed.intro<=opening.length) return {...fresh(),...parsed};
 }catch{}
 return fresh();
}
export function move(state,id,{jump=false}={}){
 const from=mall[state.location],to=mall[id];
 if(!to||to.eras[state.era].restricted||(!jump&&(!from.links.includes(id)||(from.store&&!state.inside)||(id==='storage'&&!state.portal))))return false;
 Object.assign(state,{previous:state.location,location:id,inside:false});
 if(!state.discovered.includes(id))state.discovered.push(id);
 return true;
}
export function back(state){
 const room=mall[state.location];
 return move(state,room.parent||state.previous&&room.links.includes(state.previous)&&state.previous||room.links[0],{jump:room.store});
}
export function cross(state){
 if(!state.portal||state.location!=='storage')return false;
 state.era=state.era==='future'?'past':'future';
 return true;
}
export function advance(state){
 if(state.intro>=opening.length)return;
 if(state.intro===8){state.portal=true;cross(state);}
 state.intro++;
 const id=opening[state.intro]?.[3];
 if(id)move(state,id,{jump:true});
 if(state.intro===9&&!state.objectives.includes('Discover the portal'))state.objectives.push('Discover the portal');
 if(state.intro===opening.length)state.objectives.push('Find a way to restore Sunnyside Acres');
}
export function artwork(room,era,inside,restoration){
 const art=room.eras[era].art;
 const view=inside?'interior':'exterior';
 return art.restoration?.[restoration]?.[view]||art[view]||null;
}
