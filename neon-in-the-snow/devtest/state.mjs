import {activeLocation,adjacentLocations,returnLocation} from './mall-routes.mjs';
import {claimSample} from './samples.mjs?v=pixel-prototype-1';
import {campaign,migrateCampaign,logEvent} from "./campaign.mjs?v=pixel-prototype-1";
import {fieldState,withEconomy,starterLoot} from './economy.mjs?v=pixel-prototype-1';
import { mall, opening } from './data/mall.mjs?v=pixel-prototype-1';
export const key='llw.neon-in-the-snow.devtest.v1';
const sceneIndex=stage=>opening.findIndex(scene=>scene.stage===stage);
const oldOpeningEnd=12;

const blankState=()=>({version:1,name:'',location:'entrance',era:'future',day:1,inventory:[],cash:0,portal:false,introRevision:2,portalLayout:1,intro:0,openingBeat:0,inside:false,history:[],discovered:[],objectives:[],restoration:{},survivors:[],setupVersion:1,setupActive:false,startingCashEligible:false,atmCashAwarded:false,phase:campaign(),settings:{},...fieldState()});
export const fresh=()=>blankState();
export const newCampaign=()=>({...blankState(),setupActive:true,startingCashEligible:true,progressiveMerchandise:true,starterLoot:starterLoot()});
// Retain the existing DEVTEST cloud protocol while storing the expanded opening and new corridor.
export function serialize(state){
 const {intro,location,...rest}=state;
 return JSON.stringify({...rest,intro:intro===opening.length?oldOpeningEnd:Math.min(intro,oldOpeningEnd-1),
  portalIntro:intro,location:location==='corridor2'?'service2':location,portalLocation:location});
}
export function load(storage){
 try{
  const raw=storage.getItem(key);
  if(raw===null)return newCampaign();
  const parsed=JSON.parse(raw);
  if(parsed?.version!==1||!['future','past'].includes(parsed.era))return newCampaign();
  const legacy=parsed.portalLayout!==1||parsed.introRevision!==2;
  const location=legacy?parsed.location:parsed.portalLocation??parsed.location;
  let intro=legacy?parsed.intro:parsed.portalIntro??parsed.intro;
  if(!Object.hasOwn(mall,location)||!Number.isInteger(intro)||intro<0||intro>(legacy?oldOpeningEnd:opening.length))return newCampaign();
  if(legacy&&parsed.introRevision!==2)intro=[0,1,2,4,5,6,7,8,9,10,11,11,12][intro];
  if(legacy){
   const oldStages=[...Array.from({length:7},(_,i)=>i),7,sceneIndex('hidden'),sceneIndex('crossing'),sceneIndex('arrival'),sceneIndex('sample'),opening.length];
   intro=oldStages[intro];
   if(parsed.era==='past'&&intro<sceneIndex('arrival'))intro=sceneIndex('arrival');
  }
  const {portalIntro,portalLocation,...saved}=parsed;
  const state=migrateCampaign(withEconomy({...fresh(),...saved,location,intro,introRevision:2,portalLayout:1,economyRevision:parsed.economyRevision,
   openingBeat:parsed.openingBeat===1&&[3,6].includes(intro)?1:0,
   setupVersion:1,setupActive:parsed.setupVersion===1&&parsed.setupActive===true,
   startingCashEligible:parsed.startingCashEligible===true&&parsed.atmCashAwarded!==true,
   atmCashAwarded:parsed.atmCashAwarded===true}));
  if(legacy){
   if(intro>=sceneIndex('crossing')||parsed.era==='past'||(location==='storage'&&intro===opening.length))state.portal=true;
   if(intro<opening.length&&opening[intro].location)state.location=opening[intro].location;
   if(intro===sceneIndex('sample'))state.inside=true;
   state.history=state.location==='storage'?['balcony','service2','corridor2']:state.history.filter(id=>id!=='storage');
   if(state.tastedPizza||state.inventory.includes('Slice of pizza'))(state.phase.sampleDays??={}).pizza??=1;
  }
  // Keep old route history traversable through the corridor's new atrium entrance.
  state.history=state.history.flatMap((id,index,route)=>{
   const next=route[index+1]??state.location;
   return (id==='food'&&next==='service')||(id==='service'&&next==='food')?[id,'atrium']:[id];
  });
  if(state.intro>=opening.length){
   if(state.location==='restrooms2')state.history=['food'];
   state.location=activeLocation(state.location,state.era);
   state.history=state.history.map(id=>activeLocation(id,state.era))
    .flatMap((id,index,route)=>{
     const next=route[index+1]??state.location;
     if(state.era==='future'&&((id==='atrium'&&next==='entrance')||(id==='entrance'&&next==='atrium')))return [id,'fountain'];
     return [id];
    })
    .filter((id,index,route)=>id!==(route[index+1]??state.location));
  }
  return state;
 }catch{return newCampaign();}
}
export function discoverAtm(state){
 if(!state.setupActive||state.openingBeat!==1||!state.startingCashEligible||state.atmCashAwarded)return false;
 state.atmCashAwarded=true;
 state.startingCashEligible=false;
 state.cash+=100000;
 logEvent(state,'Pried open an abandoned ATM and recovered $1,000 in usable physical cash.');
 return 'You pry open the abandoned ATM. The cash cassette still holds usable bills. You take $1,000.';
}
export function beginDay(state){
 if(!state.setupActive||state.intro<opening.length||(state.startingCashEligible&&!state.atmCashAwarded))return false;
 state.setupActive=false;
 return 'Day 1 begins at 8:00 AM. Survival needs and normal time costs are now active.';
}
export function move(state,id,{jump=false,remember=true,fromExterior=false}={}){
 const from=mall[state.location],to=mall[id];
 if(!to||to.eras[state.era].restricted||(!jump&&(!adjacentLocations(from.id,state.era).includes(id)||(from.store&&!state.inside&&!(fromExterior&&['rink','arcade'].includes(from.id)&&['rink','arcade'].includes(id)))||(id==='storage'&&!state.portal))))return false;
 if(jump)state.history=[];
 else if(remember)state.history.push(state.location);
 Object.assign(state,{location:id,inside:false});
 if(!state.discovered.includes(id))state.discovered.push(id);
 return true;
}
export function back(state){
 const room=mall[state.location];
 const destination=room.store?returnLocation(state):null;
 const previous=state.history.pop();
 if(room.store){
  state.inside=true;
  if(previous!==destination&&!adjacentLocations(room.id,state.era).includes(previous))state.history=[];
  return move(state,destination,{remember:false});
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
 if(state.intro===6&&state.startingCashEligible&&state.openingBeat===0){
  state.openingBeat=1;
  return;
 }
 let atmMessage;
 if(state.intro===6&&state.openingBeat===1){
  atmMessage=discoverAtm(state);
  state.openingBeat=2;
 }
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
 return atmMessage||sample;
}
export function artwork(room,era,inside,restoration,upperLanding=false){
 const art=room.eras[era].art;
 const view=upperLanding&&art.upper?'upper':inside?'interior':'exterior';
 return art.restoration?.[restoration]?.[view]||(restoration&&view==='upper'?art.restoration?.cleaned?.upper:null)||art[view]||null;
}
