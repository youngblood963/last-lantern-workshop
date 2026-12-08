import fs from 'node:fs';
import assert from 'node:assert/strict';
import {mall,opening} from './data/mall.mjs';
import {items,additionalStock} from './data/items.mjs';
import {newCampaign,advance,beginDay,move,back,cross,load,serialize,key} from './state.mjs';
import {rules,phase,cleaned,cleaningKeys,population,communityResources,communityCapacity,recruit,arrivals,nextDay,foodRate,waterRate,restroomHygiene} from './campaign.mjs';
import {repairKeys,needsEntry,restorable,retailPrototype,retailFinishes} from './infrastructure.mjs';
import {startWork,task,problem,minutesFor,advanceClock,timed,autoPlaceCommunityGoods,recordLegacy,forecast,collectDockStorage} from './work.mjs';
import {stock,purchase,sell,eligible,scavenge,starterFinds,scavengeStarterLoot} from './economy.mjs';
import {projects,quantity,toolQuantity} from './restoration.mjs';
import {projectDefinitions,projectMaterialProgress,majorProjectProgress,completeProject,completeMajorProjects,movementDuration,locationRestored} from './major-projects.mjs';
import {powerCoverage} from './utilities.mjs';

const folder=process.argv[2]||'gauntlet-output';
fs.mkdirSync(folder,{recursive:true});
let s=newCampaign();
let actions=[],visited=new Set(),daily=[];
function log(kind,label,before,minute,cash) {
 const after=phase(s).minute;
 actions.push({kind,location:s.location,era:s.era,label,minutes:after-minute,cashDelta:s.cash-cash,rp:s.points-before});
}
function act(kind,label,run) {
 if(phase(s).results)return false;
 const {points,cash}=s, {minute}=phase(s);
 const result=run();
 autoPlaceCommunityGoods(s);
 if(completeMajorProjects(s).length)arrivals(s);
 log(kind,typeof result==='string'&&result?label+' | '+result:label,points,minute,cash);
 if(s.era==='future'&&(!needsEntry(s.location)||s.inside))visited.add(s.location);
 return result;
}
const time=()=>rules.end-phase(s).minute;
const timeAction=(kind,label,cost,run)=>time()>=cost&&act(kind,label,()=>timed(s,cost,run));
const motion=(label,code,run)=>timeAction('navigation',label,movementDuration(s,code,rules),run);
function route(goal){
 if(phase(s).results)return false;
 if(s.location!==goal){
  if(needsEntry(s.location)&&s.inside)motion('Exit interior','entry',()=>{s.inside=false;});
  if(needsEntry(s.location)){
   if(time()<movementDuration(s,'travel',rules))return false;
   motion('Back to concourse','travel',()=>back(s));
  }
  const queue=[[s.location,[]]],seen=new Set([s.location]);
  let path;
  for(const [id,steps] of queue){
   if(id===goal){path=steps;break;}
   if(needsEntry(id))continue;
   for(const next of mall[id].links){
    if(seen.has(next)||mall[next].eras[s.era].restricted||next==='storage'&&!s.portal)continue;
    seen.add(next);queue.push([next,[...steps,next]]);
   }
  }
  if(!path)return false;
  for(const id of path){
   if(phase(s).results||time()<movementDuration(s,'travel',rules))return false;
   motion(mall[id].name,'travel',()=>move(s,id));
  }
 }
 if(!phase(s).results&&needsEntry(goal)&&!s.inside&&time()>=movementDuration(s,'entry',rules))motion('Enter '+mall[goal].name,'entry',()=>{s.inside=true;});
 return !phase(s).results&&s.location===goal&&(!needsEntry(goal)||s.inside);
}
function era(goal){
 if(phase(s).results)return false;
 if(s.era===goal)return true;
 return route('storage')&&act('navigation','Cross portal',()=>cross(s));
}
function buy(id,count=1){
 if(count<1||phase(s).results)return false;
 const item=items[id];if(!item)return false;
 const product=id==='food'&&count>=10?'food-bulk':id==='water'&&count>=10?'water-bulk':id;
 const bulk=items[product]?.product===id?items[product]:null;
 if(bulk){const units=Math.floor(count/bulk.size);if(units&&buyExact(bulk,units))count%=bulk.size;}
 return count===0||buyExact(item,count);
}
function buyExact(item,count){
 if(s.cash<item.price*count)return false;
 const shop=item.shop||Object.keys(additionalStock).find(shop=>additionalStock[shop].includes(item.id));
 if(!shop||!era('past')||!route(shop)||!stock(s).some(row=>row.id===item.id))return false;
 return /^Purchased /.test(act('purchase',item.id+' ×'+count,()=>timed(s,0,()=>purchase(s,item.id,count))));
}
function replenish(){
 if(phase(s).results)return;
 let n=population(s);
 for(const offer of [...phase(s).offers]){
  const size=offer.child?2:1;
  const c=communityResources(s,n+size);
  const bags=Math.max(0,n+size-c.shelter,n+size-c.warmth);
  const bats=Math.max(0,n+size-c.security);
  if(s.cash<bags*2500+bats*1000+2500)break;
  if(bags&&!buy('insulated-bag',bags))break;
  if(bats&&!buy('baseball-bat',bats))break;
  if(phase(s).results)break;
  act('recruit','Accept '+offer.name,()=>recruit(s,offer.name,true));n=population(s);
 }
 if(!n||phase(s).results)return;
 const f=Math.max(0,n*2-quantity(s,'food')-foodRate(s)),w=Math.max(0,n*2-quantity(s,'water')-waterRate(s));
 if(f>0)buy('food',Math.max(10,f));
 if(w>0)buy('water',Math.max(10,w));
 if(forecast(s).provided.hygiene<n&&restroomHygiene(s)<n&&quantity(s,'hygiene')<n)buy('soap',n);
}
function sale(){
 if(!s.inventory.some(x=>items[x?.id]?.resale)||!era('past')||!route('107'))return;
 for(const item of [...s.inventory])if(eligible(s,item))act('sale',items[item.id].name,()=>timed(s,0,()=>sell(s,item.uid)));
}
const finished=(id,k)=>Boolean(phase(s).rooms[id]?.done?.[k]||s.projects[k]||s.projects[id+'-'+k]);
function workKeys(id){
 if(!restorable(id))return [];
 if(!cleaned(s,id==='maintenance'?'service':id)){
  if(id==='maintenance')return [];
  return cleaningKeys(id).map(k=>{
   const legacy=id==='food'&&k==='debris'?'food-debris':id==='food'&&k==='sanitize'?'food-tables':k==='graffiti'?id+'-graffiti':k;
   return projects[legacy]?legacy:k;
  }).filter(k=>!finished(id,k));
 }
 const remaining=repairKeys(id).map(k=>k==='paint'&&projects[id+'-paint']?id+'-paint':k).filter(k=>!finished(id,k));
 return remaining.length?remaining:retailPrototype(id)?retailFinishes.filter(k=>!finished(id,k)):[];
}
function work(id,key){
 const color=key==='flooring'?'tile':key==='paint'||projects[key]?.paint?'paint-white':undefined;
 const count=key==='bulb'?task(s,id,key).remaining:1;
 if(!count)return false;
 const opts={color,count},spec=task(s,id,key,color,count);
 if(!spec||minutesFor(s,id,spec)>time())return false;
 const missing=[...spec.tools.filter(i=>!toolQuantity(s,i)).map(i=>[i,1]),...Object.entries(spec.materials).map(([i,n])=>[i,n-quantity(s,i)]).filter(([,n])=>n>0)];
 if(missing.reduce((sum,[i,n])=>sum+(items[i]?.price||200)*n,0)>s.cash)return false;
 for(const [i,n] of missing){
  if(i==='garbage-bag'){if(!buy('garbage-bag-pack',1))return false;}
  else if(!buy(i,n))return false;
 }
 if(!era('future')||!route(id)||problem(s,id,spec)||minutesFor(s,id,spec)>time())return false;
 act('restoration:'+key,spec.label,()=>startWork(s,id,key,opts));return true;
}
function project(p){
 if(p.id==='mall-accessibility'||phase(s).majorProjects?.[p.id]||!majorProjectProgress(s,p).every(row=>row.complete))return false;
 const missing=projectMaterialProgress(s,p).filter(r=>r.have<r.count);
 if(missing.reduce((sum,r)=>sum+(r.count-r.have)*items[r.id].price,0)+3000>s.cash)return false;
 for(const r of missing)if(!buy(r.id,r.count-r.have))return false;
 if(!era('future')||!route(p.location))return false;
 return act('major project',p.title,()=>completeProject(s,p.id))?.ok;
}
function fuel(){
 if(phase(s).majorProjects?.['central-generator']&&quantity(s,'fuel')<2)buy('fuel',3);
}
function explore(id){
 if(!era('future')||!route(id)||phase(s).results)return false;
 if(starterFinds(s).length&&time()>15)timeAction('scavenging','Search for Supplies',15,()=>scavengeStarterLoot(s));
 if(id==='docks'&&!s.salvaged.docks&&time()>15)timeAction('scavenging','Salvage Fuel',15,()=>scavenge(s));
 if(mall[id].store&&!s.salvaged[id]&&time()>15){
  // Inspect only in the current room. An absent Scavenge Store option costs no time.
  const {salvage}=catalog;
  if(salvage[id])timeAction('scavenging','Scavenge Store',15,()=>scavenge(s));
 }
 return true;
}
import * as catalog from './data/items.mjs';
function snapshot(){
 const p=phase(s),r=p.results;
 return {day:s.day,points:s.points,rp:r.log.rp,cash:s.cash,peakOnDay:Math.max(r.needed,population(s)),population:population(s),...r,capacity:communityCapacity(s),power:powerCoverage(s),fuel:quantity(s,'fuel'),salvage:quantity(s,'salvage'),chest:p.dockStorage||{},rates:{food:foodRate(s),water:waterRate(s),hygiene:restroomHygiene(s)},locations:{visited:[...visited],cleaned:Object.keys(mall).filter(id=>restorable(id)&&cleaned(s,id)),restored:Object.keys(mall).filter(id=>restorable(id)&&locationRestored(s,id))},projects:p.majorProjects||{},actions};
}
function reload(){
 const raw=serialize(s);const storage={getItem:k=>k===key?raw:null};const restored=load(storage);
 recordLegacy(restored);autoPlaceCommunityGoods(restored);
 for(const k of ['day','location','inside','era','points','cash','inventory','projects','restoration'])assert.deepEqual(restored[k],s[k],k);
 for(const k of ['minute','rooms','workers','dayLog','results','dockStorage','generators','majorProjects','projectCommitted','history'])assert.deepEqual(phase(restored)[k],JSON.parse(raw).phase[k],k);
 s=restored;
}
const resumePath=process.argv[3];
let firstDay=1;
if(resumePath){
 const checkpoint=JSON.parse(fs.readFileSync(resumePath,'utf8'));
 s=load({getItem:id=>id===key?JSON.stringify(checkpoint.save):null});
 recordLegacy(s);autoPlaceCommunityGoods(s);
 visited=new Set(checkpoint.benchmark.locations.visited);
 firstDay=s.day+1;
 if(firstDay<=30)assert.ok(nextDay(s));
 const journal=folder+'/daily.json';
 daily=fs.existsSync(journal)?JSON.parse(fs.readFileSync(journal,'utf8')).filter(row=>row.day<firstDay):checkpoint.log;
}else{
 const intro=[];
 while(s.intro<opening.length){const scene=opening[s.intro];intro.push({action:s.openingBeat===1&&s.intro===6?'Pry Open Abandoned ATM':scene.action,result:advance(s),cash:s.cash,minute:phase(s).minute});}
 recordLegacy(s);autoPlaceCommunityGoods(s);
 for(const [id,count] of [['tools',1],['garbage-bag-pack',2],['remover',5],['cleaning',5],['wire',4],['electrical-kit',4],['hardware',5],['food',10],['water',10]])buy(id,count);
 beginDay(s);
 fs.writeFileSync(folder+'/intro.json',JSON.stringify({intro,setupPurchases:actions},null,2));
 actions=[];
}
const list=['atrium','westescalator','eastescalator','service','docks','restrooms1','entrance','arcade','maintenance','restrooms2','department','supermarket','food','rink','cinema','211'];
const stores=Object.keys(mall).filter(id=>mall[id].store);
const goals=[...new Set([...list,...stores,...Object.keys(mall).filter(restorable)])];
for(let day=firstDay;day<=30;day++){
 replenish();fuel();
 if(day<=7){
  const candidates=stores.filter(id=>!visited.has(id)).slice(0,day<=2?9:6);
  for(const id of candidates){if(time()<125||!explore(id))break;}
  if(s.cash<110000||day===3||day===7)sale();
 }
 if(day===1||day===2)for(const id of ['205','207','supermarket','docks'])if(time()>150&&!visited.has(id))explore(id);
 let done=false;
 // Revisit the highest-priority reachable project; defer costly work when supplies run low.
 for(let rounds=0;rounds<6&&!phase(s).results&&time()>55;rounds++){
  done=false;
  for(const p of projectDefinitions)if(!phase(s).results&&time()>60&&project(p))done=true;
  for(const id of goals){
   if(phase(s).results||time()<=55)break;
   const keys=workKeys(id);
   if(!keys.length)continue;
   if(work(id,keys[0])){done=true;break;}
  }
  if(!done)break;
 }
 if(!phase(s).results&&s.cash<12000)sale();
 replenish();
 if(!phase(s).results&&phase(s).dockStorage&&Object.keys(phase(s).dockStorage).some(id=>phase(s).dockStorage[id]>0)&&era('future')&&route('docks'))act('collection','Community Chest · Collect All',()=>collectDockStorage(s));
 if(!phase(s).results)act('end day','End day',()=>advanceClock(s,time()));
 const row=snapshot();daily.push(row);
 if(day===1||day%5===0){reload();fs.writeFileSync(folder+'/day-'+String(day).padStart(2,'0')+'.json',JSON.stringify({benchmark:row,log:daily.slice(Math.max(0,day-5)),save:JSON.parse(serialize(s)),saveLoad:'Round-trip assertions passed'},null,2));}
 console.log(day,s.points,population(s),s.cash,Object.keys(phase(s).majorProjects||{}).join(','),actions.length);
 fs.writeFileSync(folder+'/daily.json',JSON.stringify(daily,null,2));
 actions=[];
 if(day<30)assert.ok(nextDay(s));
}
