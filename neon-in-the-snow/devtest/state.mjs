import {campaign,migrateCampaign,logEvent} from "./campaign.mjs?v=5";
import {fieldState,withEconomy} from './economy.mjs?v=4';
import { mall, opening } from './data/mall.mjs?v=11';
export const key='llw.neon-in-the-snow.devtest.v1';
export const fresh=()=>({version:1,name:'',location:'entrance',era:'future',day:1,inventory:[],cash:0,portal:false,introRevision:2,intro:0,inside:false,history:[],discovered:[],objectives:[],restoration:{},survivors:[],phase:campaign(),settings:{},...fieldState()});
export function load(storage){
 try{
  const parsed=JSON.parse(storage.getItem(key));
  if(parsed?.version===1&&Object.hasOwn(mall,parsed.location)&&['future','past'].includes(parsed.era)&&Number.isInteger(parsed.intro)&&parsed.intro>=0&&parsed.intro<=opening.length) {
   const intro=parsed.introRevision===2?parsed.intro:[0,1,2,4,5,6,7,8,9,10,11,11,12][parsed.intro];
   return migrateCampaign(withEconomy({...fresh(),...parsed,intro,introRevision:2,economyRevision:parsed.economyRevision}));
  }
 }catch{}
 return fresh();
}
export function move(state,id,{jump=false,remember=true}={}){
 const from=mall[state.location],to=mall[id];
 if(!to||to.eras[state.era].restricted||(!jump&&(!from.links.includes(id)||(from.store&&!state.inside)||(id==='storage'&&!state.portal))))return false;
 if(jump)state.history=[];
 else if(remember)state.history.push(state.location);
 Object.assign(state,{location:id,inside:false});
 if(!state.discovered.includes(id))state.discovered.push(id);
 return true;
}
export function back(state){
 const room=mall[state.location];
 const previous=state.history.pop();
 if(room.store){
  state.inside=true;
  if(previous!==room.parent)state.history=[];
  return move(state,room.parent,{remember:false});
 }
 return previous?move(state,previous,{remember:false}):false;
}
export function cross(state){
 if(!state.portal||state.location!=='storage')return false;
 state.era=state.era==='future'?'past':'future';
 return true;
}
export function advance(state){
 if(state.intro>=opening.length)return;
 if(state.intro===9)cross(state);
 state.intro++;
 const id=opening[state.intro]?.location;
 if(id)move(state,id,{jump:true});
 if(state.intro===9){
  state.portal=true;
  logEvent(state,'Discovered the portal to 1986.');
  if(!state.objectives.includes('Discover the portal'))state.objectives.push('Discover the portal');
 }
 if(state.intro===opening.length){
  move(state,'food',{jump:true});
 }
 if(state.intro===opening.length&&!state.objectives.includes('Find a way to restore Sunnyside Acres'))state.objectives.push('Find a way to restore Sunnyside Acres');
}
export function artwork(room,era,inside,restoration){
 const art=room.eras[era].art;
 const view=inside?'interior':'exterior';
 return art.restoration?.[restoration]?.[view]||art[view]||null;
}
