import {receive} from './economy.mjs?v=2';
import {quantity} from './restoration.mjs?v=2';
import {items} from './data/items.mjs?v=2';

export const rules={
 days:30,start:480,end:1320,cropDays:3,waterYield:4,departure:3,
 duration:{travel:5,entry:5,portal:0,trade:5,salvage:15,bulb:5,bag:5,heater:10,furniture:15,lock:15,debris:30,garbage:30,graffiti:30,sanitize:30,plant:30,harvest:30,cook:30,paint:60,plumbing:60,electrical:60,bed:120,bunk:180,heating:240,facility:120,scout:420,guard:0},
 milestones:[[3,2],[6,3],[10,3],[15,4],[20,4],[25,5],[30,5]],
 shorten:.5,foodYield:2,cookYield:4,harvestYield:3,farmMultiplier:2,guardBonus:2,scoutSuccess:.75
};
export const needs=['food','water','shelter','warmth','security','happiness'];
export const ledger=()=>({earned:0,spent:0,produced:{},restored:[],assignments:[],recruited:[]});
export const campaign=()=>({minute:rules.start,rooms:{},workers:{},offers:[],milestones:[],accomplished:{},dayLog:ledger(),results:null,history:[],notices:[]});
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
 ['Margaret','Cook','A former cafeteria cook traveling with her infant daughter.','Lucy'],
 ['Rosa','Janitor','A school custodian who can make neglected rooms usable.'],
 ['Harold','Carpenter','A cabinetmaker who builds sturdy furniture.'],
 ['Nora','Farmer','A market gardener experienced with indoor starts.'],
 ['Gus','Mechanic','A maintenance technician used to working with old equipment.'],
 ['Alma','Plumber','A union plumber who has repaired aging buildings.'],
 ['Devin','Painter','A house painter with a steady hand.'],
 ['June','Security guard','A former night guard who knows how to make a room feel safe.'],
 ...['Mia','Walt','Elaine','Isaac','Diane','Leon','Ada','Omar','Nell','Ruth','Jesse','Pat','Tess','Sam','Eli','Jo','Irene','Mabel','Lee','Ivy'].map(name=>[name,'General laborer','A neighbor seeking a safe place and willing to help.'])
];
export const professionDescriptions={
 Electrician:'Electrical work takes half as long',Plumber:'Plumbing takes half as long',Carpenter:'Construction takes half as long',
 Painter:'Painting takes half as long',Janitor:'Cleaning takes half as long',Mechanic:'Mechanical repairs take half as long',
 Farmer:'Double harvest','Cook':'Four food units per recipe','Security guard':'Extra room security while on duty','General laborer':'Standard duration'
};
export function arrivals(state){
 const p=phase(state);
 let index=0;
 for(const [threshold,count] of rules.milestones){
  const group=[];
  for(let slots=count;slots>0&&index<roster.length;){
   const [name,profession,description,child]=roster[index++];
   group.push({name,profession,description,child});
   slots-=child?2:1;
  }
  if(Object.keys(p.accomplished).length>=threshold&&!p.milestones.includes(threshold)){
   p.milestones.push(threshold);
   p.offers.push(...group);
   notice(state,'arrivals-'+threshold,'New survivors are waiting at the mall.');
  }
 }
}
export function notice(state,id,message){
 const p=phase(state);
 if(!p.notices.some(n=>n.id===id))p.notices.push({id,message});
}
export function recruit(state,name,accept){
 const p=phase(state),index=p.offers.findIndex(offer=>offer.name===name);
 if(index<0||p.results)return false;
 const [offer]=p.offers.splice(index,1);
 if(accept){
  p.workers[name]={...offer,room:null,shortages:{}};
  p.dayLog.recruited.push(...memberNames(offer));
 }
 return true;
}
export const memberNames=group=>group.child?[group.name,group.child]:[group.name];
export const population=state=>1+Object.values(phase(state).workers).reduce((sum,w)=>sum+memberNames(w).length,0);
export function roomState(state,id){return phase(state).rooms[id]??={done:{},installed:{}};}
export const cleanKeys=['debris','garbage','graffiti','sanitize'];
export const cleaned=(state,id)=>cleanKeys.every(key=>phase(state).rooms[id]?.done[key]||(key==='graffiti'&&state.projects[id+'-graffiti']));
export const furnishings={
 'sleeping-bag':['shelter',1,'bag'],'insulated-bag':['shelter',1,'bag'],'double-bag':['shelter',2,'bag'],
 'small-tent':['shelter',2,'furniture'],'family-tent':['shelter',4,'furniture'],cot:['shelter',1,'furniture'],
 bed:['shelter',1,'furniture'],bunk:['shelter',2,'furniture'],heater:['warmth',1,'heater'],
 entertainment:['happiness',1,'furniture'],planter:[null,0,'furniture']
};
export function capacity(state,id){
 const room=phase(state).rooms[id],done=room?.done||{};
 const total={shelter:id==='food'?1:0,warmth:id==='food'?1:0,security:0,happiness:0};
 for(const [item,count] of Object.entries(room?.installed||{})){
  const [need,units]=furnishings[item];
  if(need)total[need]+=units*count;
 }
 total.security+=Number(Boolean(done.bulb||done.electrical))+Number(Boolean(done.lock));
 total.warmth+=done.heating?3:0;
 total.happiness+=done.paint||state.projects[id+'-paint']?1:0;
 if(room?.facility==='dormitory')total.shelter+=2;
 if(room?.facility==='recreation')total.happiness+=3;
 if(room?.facility==='security')total.security+=3;
 for(const worker of Object.values(phase(state).workers)){
  if(worker.guard===id)total.security+=worker.profession==='Security guard'?rules.guardBonus:1;
 }
 return total;
}
export const waterRate=state=>Object.values(phase(state).rooms).filter(room=>room.done.plumbing).length*rules.waterYield;
export function house(state,name,id){
 const w=phase(state).workers[name];
 if((!w&&name!=='Player')||phase(state).results||!cleaned(state,id))return false;
 const used=Object.values(phase(state).workers).filter(other=>other!==w&&other.room===id).reduce((sum,other)=>sum+memberNames(other).length,0);
 const player=phase(state).playerRoom===id&&name!=='Player'?1:0;
 if(used+player+(w?memberNames(w).length:1)>capacity(state,id).shelter)return false;
 if(w)w.room=id;
 else phase(state).playerRoom=id;
 return true;
}
export function assessment(state,extra=null,{consume=false}={}){
 const groups=[{name:'Player',room:phase(state).playerRoom||'food'},...Object.values(phase(state).workers),...(extra?[extra]:[])];
 const needed=groups.reduce((sum,g)=>sum+memberNames(g).length,0);
 const available={food:quantity(state,'food')+Number(state.inventory.includes('Slice of pizza')),water:quantity(state,'water')+(consume?0:waterRate(state))};
 const provided=Object.fromEntries(needs.map(need=>[need,0]));
 const roomCapacity=new Map(), people=[];
 for(const group of groups)for(const name of memberNames(group)){
  const room=group.room;
  if(!roomCapacity.has(room))roomCapacity.set(room,capacity(state,room));
  const pool=roomCapacity.get(room);
  const reasons={};
  for(const need of needs){
   const supply=need==='food'||need==='water'?available:pool;
   const conflict=need==='happiness'&&name==='Steve'&&room&&groups.some(g=>g.name==='Frank'&&g.room===room);
   if(conflict)reasons[need]='Steve prefers a room away from Frank.';
   else if(supply[need]>0){supply[need]--;provided[need]++;}
   else reasons[need]=room||need==='food'||need==='water'?'Needs more '+need+'.':'Needs a room with '+need+'.';
  }
  people.push({name,group:group.name,reasons});
 }
 if(consume){
  const food=Math.min(quantity(state,'food'),provided.food);
  if(food)take(state,'food',food);
  if(food<provided.food)state.inventory.splice(state.inventory.indexOf('Slice of pizza'),1);
  if(provided.water)take(state,'water',provided.water);
 }
 return {needed,provided,people};
}
export function resolveDay(state){
 const p=phase(state);
 if(p.results||p.minute<rules.end)return false;
 const water=waterRate(state);
 if(water)produce(state,'water',water);
 const result=assessment(state,null,{consume:true});
 const departed=new Set();
 for(const person of result.people){
  const w=p.workers[person.group];
  if(!w)continue;
  const old=w.shortages[person.name]||{};
  person.streaks=Object.fromEntries(Object.keys(person.reasons).map(need=>[need,(old[need]||0)+1]));
  w.shortages[person.name]=person.streaks;
  for(const [need,streak] of Object.entries(person.streaks)){
   if(streak>=rules.departure)departed.add(w.name);
   else notice(state,person.name+'-'+need,person.name+' needs '+need+'.');
  }
 }
 const departures=[];
 for(const name of departed){
  const worker=p.workers[name];
  departures.push(...memberNames(worker));
  for(const [id,count] of worker.job?.materials||[])receive(state,id,count);
  delete p.workers[name];
 }
 p.results={...result,day:state.day,departures,log:p.dayLog,final:state.day>=rules.days};
 p.history.push({day:state.day,needed:result.needed,provided:result.provided});
 return true;
}
export function nextDay(state){
 const p=phase(state);
 if(!p.results||p.results.final)return false;
 state.day++;
 const concerns=p.results.people.filter(person=>p.workers[person.group]&&Object.keys(person.reasons).length);
 p.minute=rules.start;p.results=null;p.dayLog=ledger();p.notices=[];
 for(const person of concerns){
  const [need]=Object.keys(person.reasons);
  notice(state,person.name+'-morning',person.name+' still needs '+need+'.');
 }
 return true;
}
export function scouted(state,random=Math.random){
 if(random()>=rules.scoutSuccess)return 'returned without salvage';
 const pool=Object.values(items).filter(item=>item.resale&&item.resale<=7500);
 const item=pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];
 produce(state,item.id,1);
 return 'found '+item.name;
}
