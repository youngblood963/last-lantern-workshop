import {claimSample} from './samples.mjs?v=2';
import {campaign,migrateCampaign,logEvent} from "./campaign.mjs?v=10";
import {fieldState,withEconomy} from './economy.mjs?v=8';
import { mall, opening } from './data/mall.mjs?v=18';
export const key='llw.neon-in-the-snow.devtest.v1';
const sceneIndex=stage=>opening.findIndex(scene=>scene.stage===stage);
const oldOpeningEnd=12;

export const fresh=()=>({version:1,name:'',location:'entrance',era:'future',day:1,inventory:[],cash:0,portal:false,introRevision:2,portalLayout:1,intro:0,inside:false,history:[],discovered:[],objectives:[],restoration:{},survivors:[],phase:campaign(),settings:{},...fieldState()});
// Retain the existing DEVTEST cloud protocol while storing the expanded opening and new corridor.
export function serialize(state){
 const {intro,location,...rest}=state;
 return JSON.stringify({...rest,intro:intro===opening.length?oldOpeningEnd:Math.min(intro,oldOpeningEnd-1),
  portalIntro:intro,location:location==='corridor2'?'service2':location,portalLocation:location});
}
export function load(storage){
 try{
  const parsed=JSON.parse(storage.getItem(key));
  if(parsed?.version!==1||!['future','past'].includes(parsed.era))return fresh();
  const legacy=parsed.portalLayout!==1||parsed.introRevision!==2;
  const location=legacy?parsed.location:parsed.portalLocation??parsed.location;
  let intro=legacy?parsed.intro:parsed.portalIntro??parsed.intro;
  if(!Object.hasOwn(mall,location)||!Number.isInteger(intro)||intro<0||intro>(legacy?oldOpeningEnd:opening.length))return fresh();
  if(legacy&&parsed.introRevision!==2)intro=[0,1,2,4,5,6,7,8,9,10,11,11,12][intro];
  if(legacy){
   const oldStages=[...Array.from({length:7},(_,i)=>i),7,sceneIndex('hidden'),sceneIndex('crossing'),sceneIndex('arrival'),sceneIndex('sample'),opening.length];
   intro=oldStages[intro];
   if(parsed.era==='past'&&intro<sceneIndex('arrival'))intro=sceneIndex('arrival');
  }
  const {portalIntro,portalLocation,...saved}=parsed;
  const state=migrateCampaign(withEconomy({...fresh(),...saved,location,intro,introRevision:2,portalLayout:1,economyRevision:parsed.economyRevision}));
  if(legacy){
   if(intro>=sceneIndex('crossing')||parsed.era==='past'||(location==='storage'&&intro===opening.length))state.portal=true;
   if(intro<opening.length&&opening[intro].location)state.location=opening[intro].location;
   if(intro===sceneIndex('sample'))state.inside=true;
   state.history=state.location==='storage'?['balcony','service2','corridor2']:state.history.filter(id=>id!=='storage');
   if(state.tastedPizza||state.inventory.includes('Slice of pizza'))(state.phase.sampleDays??={}).pizza??=1;
  }
  return state;
 }catch{return fresh();}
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
 const scene=opening[state.intro];
 if(scene.stage==='crossing')cross(state);
 const sample=scene.stage==='sample'?claimSample(state):null;
 state.intro++;
 const id=opening[state.intro]?.location;
 if(id)move(state,id,{jump:true});
 if(opening[state.intro]?.stage==='sample')state.inside=true;
 if(opening[state.intro]?.stage==='crossing'){
  state.portal=true;
  logEvent(state,'Discovered the portal to 1986.');
  if(!state.objectives.includes('Discover the portal'))state.objectives.push('Discover the portal');
 }
 if(state.intro===opening.length){
  move(state,'food',{jump:true});
 }
 if(state.intro===opening.length&&!state.objectives.includes('Find a way to restore Sunnyside Acres'))state.objectives.push('Find a way to restore Sunnyside Acres');
 return sample;
}
export function artwork(room,era,inside,restoration){
 const art=room.eras[era].art;
 const view=inside?'interior':'exterior';
 return art.restoration?.[restoration]?.[view]||art[view]||null;
}
