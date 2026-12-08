import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {powered,fountainActive,operatingGenerators,centralHeatingActive,centralPowerActive} from './utilities.mjs?v=self-sufficiency-1';
import {recreationCapacity,roomRecreation} from './recreation.mjs?v=pixel-prototype-1';
import {plumbing,repairKeys,restrooms,restroomFixtures} from './infrastructure.mjs?v=self-sufficiency-1';
import {receive} from './economy.mjs?v=pixel-prototype-1';
import {quantity} from './restoration.mjs?v=pixel-prototype-1';
import {items,salvage} from './data/items.mjs?v=self-sufficiency-1';
import {completeMajorProjects,locationCompleted,locationProjects,migrateMajorProjects} from './major-projects.mjs?v=self-sufficiency-1';

export const rules={
 days:30,start:480,end:1320,cropDays:3,waterYield:4,departure:2,
 duration:{travel:5,entry:5,portal:0,trade:0,salvage:15,bulb:5,bag:5,heater:10,furniture:15,lock:15,debris:30,garbage:30,graffiti:30,sanitize:30,plant:30,harvest:30,cook:30,paint:60,walls:30,'clear-room':30,ceiling:30,flooring:30,plumbing:60,electrical:60,bed:120,bunk:180,facility:120,scout:210,'scout-fuel':210,study:90,fountain:60,'entrance-doors':60,'entrance-windows':45,'escalator-repair':60,'central-heating':180,...Object.fromEntries(Object.entries(restroomFixtures).map(([id,fixture])=>[id,fixture.minutes])),guard:0},
 arrivalStep:50,arrivalDays:2,
 shorten:.5,foodYield:2,cookYield:4,harvestYield:3,farmMultiplier:2
};
export const needs=['food','water','shelter','warmth','security','happiness','hygiene'];
export const ledger=()=>({earned:0,spent:0,produced:{},restored:[],assignments:[],recruited:[],arrivals:[],rp:0});
export const campaign=()=>({minute:rules.start,rooms:{},workers:{},offers:[],recruitment:{cursor:0,seen:[]},events:[],accomplished:{},dayLog:ledger(),results:null,history:[],notices:[],dailyHappiness:0,purchasedSecurity:0});
export const phase=state=>state.phase;
export function formatTime(minute){
 return (Math.floor(minute/60)%12||12)+':'+String(minute%60).padStart(2,'0')+' '+(minute<720?'AM':'PM');
}
export function actionAllowed(state,duration){
 if(phase(state).results)return 'Review the daily results first.';
 if(phase(state).minute+duration>rules.end)return 'There is not enough time today. End the day to continue tomorrow.';
 return '';
}
export function take(state,id,count){
 if(!Number.isSafeInteger(count)||count<1||quantity(state,id)<count)return false;
 const index=state.inventory.findIndex(entry=>entry?.id===id);
 state.inventory[index].quantity-=count;
 if(state.inventory[index].manualQuantity)state.inventory[index].manualQuantity=Math.min(state.inventory[index].manualQuantity,state.inventory[index].quantity);
 if(!state.inventory[index].quantity)state.inventory.splice(index,1);
 return true;
}
export function produce(state,id,count){
 receive(state,id,count);
 const totals=phase(state).dayLog.produced;
 totals[id]=(totals[id]||0)+count;
}
const roster=[
 ['Frank','Electrician','A former mall electrician who knows commercial wiring.'],
 ['Steve','General laborer','A dependable stockroom worker who prefers quiet quarters.'],
 ['Margaret','Cook','A former cafeteria cook traveling with her daughter Lucy, 15, who is looking for a safe place to stay with her mother.','Lucy','teen',15],
 ['Rosa','Janitor','A school custodian who can make neglected rooms usable.'],
 ['Harold','Carpenter','A cabinetmaker who builds sturdy furniture.'],
 ['Nora','Farmer','A market gardener experienced with indoor starts.'],
 ['Gus','Mechanic','A maintenance technician used to working with old equipment.'],
 ['Alma','Plumber','A union plumber who has repaired aging buildings.'],
 ['Devin','Painter','A house painter with a steady hand.'],
 ['June','Security guard','A former night guard who knows how to make a room feel safe.'],
 ...['Mia','Walt','Elaine','Isaac','Diane','Leon','Ada','Omar','Nell','Ruth','Jesse','Pat','Tess','Sam','Eli','Jo','Irene','Mabel','Lee','Ivy'].map(name=>name==='Mia'
  ?[name,'General laborer','A neighbor traveling with her school-age son.','Theo','child']
  :[name,'General laborer','A neighbor seeking a safe place and willing to help.'])
];
export const professionDescriptions={
 Electrician:'Electrical work takes half as long',Plumber:'Plumbing takes half as long',Carpenter:'Construction takes half as long',
 Painter:'Painting takes half as long',Janitor:'Cleaning takes half as long',Mechanic:'Mechanical repairs take half as long',
 Farmer:'Double harvest','Cook':'Four food units per recipe','Security guard':'Can stand watch at a security station','General laborer':'Standard duration'
};
export function logEvent(state,message){
 const events=phase(state).events;
 if(!events.some(event=>event.day===state.day&&event.message===message))events.push({day:state.day,message});
}
export function migrateCampaign(state){
 const p=phase(state);
 migrateMajorProjects(state);
 p.dailyHappiness??=0;
 p.purchasedSecurity??=0;
 p.events??=[];
 p.notices??=[];
 // Survivor room assignments were only used for housing and per-room needs.
 // Work orders keep their own `job.room`; removing this legacy field is safe.
 delete p.playerRoom;
 p.notices=p.notices.filter(n=>!n.id.startsWith('housing-reassignment-'));
 for(const worker of Object.values(p.workers))delete worker.room;
 for(const room of Object.values(p.rooms)){
  for(const id of Object.keys(room.recreation||{}).filter(id=>items[id]?.temporaryHappiness&&!items[id].meal)){
   const copies=room.recreation?.[id];
   if(copies){receive(state,id,copies);delete room.recreation[id];}
  }
 }
 p.dayLog={...ledger(),...p.dayLog};
 for(const person of p.results?.people||[]){
  if(person.reasons.shelter)person.reasons.shelter=person.reasons.shelter.replace('shelter','bedding');
 }

 if(!p.recruitment){
  const old=[[3,2],[6,3],[10,3],[15,4],[20,4],[25,5],[30,5]];
  let index=0;
  const seen=new Set([...Object.keys(p.workers),...p.offers.map(o=>o.name)]);
  for(const [threshold,count] of old){
   for(let slots=count;slots>0&&index<roster.length;){
    const [name,,,child]=roster[index++];
    if(p.milestones?.includes(threshold))seen.add(name);
    slots-=child?2:1;
   }
  }
  p.recruitment={cursor:Math.floor(state.points/rules.arrivalStep),seen:[...seen]};
  for(const [id,room] of Object.entries(p.rooms)){
   if(cleaned(state,id))p.accomplished[id+':cleaned']=true;
   if(repairKeys(id).every(key=>room.done?.[key]||(key==='paint'&&state.projects[id+'-paint'])))p.accomplished[id+':repaired']=true;
   for(const item of Object.keys(room.installed||{}))p.accomplished['furnish:'+item]=true;
  }
  for(const item of ['bed','bunk'])if(Object.keys(p.accomplished).some(key=>key.endsWith(':'+item)))p.accomplished['furnish:'+item]=true;
  for(const offer of p.offers)offer.expires=state.day+rules.arrivalDays;
 }
 // Existing clean rooms are already past their first-clean reward. Never back-award it on migration.
 for(const id of Object.keys(p.rooms))if(cleaned(state,id))p.accomplished[id+':cleaned-happiness']=true;
 for(const worker of Object.values(p.workers)){
  if(worker.job?.key==='plumbing'&&!plumbing(worker.job.room)){
   for(const [item,count] of worker.job.materials||[])receive(state,item,count);
   delete worker.job;
   notice(state,'plumbing-migration-'+worker.name,worker.name+'’s plumbing supplies were returned. The shop has no plumbing.');
  }
 }
 if(state.portal&&!p.events.some(event=>event.message==='Discovered the portal to 1986.'))logEvent(state,'Discovered the portal to 1986.');
 if(completeMajorProjects(state).length)arrivals(state);
 return state;
}
export function arrivals(state){
 const p=phase(state);
 const earned=Math.floor(state.points/rules.arrivalStep);
 while(p.recruitment.cursor<earned){
  p.recruitment.cursor++;
  const entry=roster.find(([name])=>!p.recruitment.seen.includes(name));
  if(!entry){p.recruitment.cursor=earned;break;}
  const [name,profession,description,child,childStage,childAge]=entry;
  p.recruitment.seen.push(name);
  p.offers.push({name,profession,description,child,chi