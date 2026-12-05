import {mall} from './data/mall.mjs?v=19';
import {powered,fountainActive,operatingGenerators} from './utilities.mjs?v=2';
import {recreationCapacity,roomRecreation} from './recreation.mjs?v=6';
import {plumbing,repairKeys,restrooms,residentialLimit,restroomFixtures} from './infrastructure.mjs?v=5';
import {receive} from './economy.mjs?v=9';
import {quantity} from './restoration.mjs?v=5';
import {items} from './data/items.mjs?v=12';

export const rules={
 days:30,start:480,end:1320,cropDays:3,waterYield:4,departure:3,
 duration:{travel:5,entry:5,portal:0,trade:0,salvage:15,bulb:5,bag:5,heater:10,furniture:15,lock:15,debris:30,garbage:30,graffiti:30,sanitize:30,plant:30,harvest:30,cook:30,paint:60,plumbing:60,electrical:60,bed:120,bunk:180,heating:240,facility:120,scout:210,'scout-fuel':210,study:90,fountain:60,'entrance-doors':60,'entrance-windows':45,'escalator-repair':60,...Object.fromEntries(Object.entries(restroomFixtures).map(([id,fixture])=>[id,fixture.minutes])),guard:0},
 arrivalStep:50,arrivalDays:2,
 shorten:.5,foodYield:2,cookYield:4,harvestYield:3,farmMultiplier:2
};
export const needs=['food','water','shelter','warmth','security','happiness','hygiene'];
export const ledger=()=>({earned:0,spent:0,produced:{},restored:[],assignments:[],recruited:[],arrivals:[],rp:0});
export const campaign=()=>({minute:rules.start,playerRoom:'food',rooms:{},workers:{},offers:[],recruitment:{cursor:0,seen:[]},events:[],accomplished:{},dayLog:ledger(),results:null,history:[],notices:[],dailyHappiness:0,purchasedSecurity:0});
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
 ['Margaret','Cook','A former cafeteria cook traveling with her infant daughter.','Lucy','infant'],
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
 p.dailyHappiness??=0;
 p.purchasedSecurity??=0;
 p.events??=[];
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
 refreshHousingNotices(state);
 if(state.portal&&!p.events.some(event=>event.message==='Discovered the portal to 1986.'))logEvent(state,'Discovered the portal to 1986.');
 return state;
}
export function arrivals(state){
 const p=phase(state);
 const earned=Math.floor(state.points/rules.arrivalStep);
 while(p.recruitment.cursor<earned){
  p.recruitment.cursor++;
  const entry=roster.find(([name])=>!p.recruitment.seen.includes(name));
  if(!entry){p.recruitment.cursor=earned;break;}
  const [name,profession,description,child,childStage]=entry;
  p.recruitment.seen.push(name);
  p.offers.push({name,profession,description,child,childStage,expires:state.day+rules.arrivalDays});
  p.dayLog.arrivals.push(name+(child?' and '+child:''));
  notice(state,'arrival-'+name,name+' arrived and is available through Day '+(state.day+rules.arrivalDays-1)+'.');
  logEvent(state,name+' arrived at the mall.');
 }
}
export function notice(state,id,message){
 const p=phase(state);
 if(!p.notices.some(n=>n.id===id))p.notices.push({id,message});
}
export function recruit(state,name,accept){
 const p=phase(state),index=p.offers.findIndex(offer=>offer.name===name&&state.day<offer.expires);
 if(index<0||p.results)return false;
 const [offer]=p.offers.splice(index,1);
 if(accept){
  p.workers[name]={...offer,room:null,shortages:{}};
  p.dayLog.recruited.push(...memberNames(offer));
  logEvent(state,memberNames(offer).join(' and ')+' joined the community.');
  refreshHousingNotices(state);
 }else logEvent(state,offer.name+' declined and left the mall.');
 return true;
}
export const memberNames=group=>group.child?[group.name,group.child]:[group.name];
// Lucy is an infant in both legacy and newly created Margaret records.
export const infantName=group=>(group?.childStage==='infant'||(group?.name==='Margaret'&&group.child==='Lucy'))?group.child:null;
export const population=state=>Object.values(phase(state).workers).reduce((sum,w)=>sum+memberNames(w).length,0);
export function roomState(state,id){return phase(state).rooms[id]??={done:{},installed:{}};}
export const cleanKeys=['debris','garbage','graffiti','sanitize'];
export const cleaningKeys=id=>id==='docks'?['debris']:cleanKeys;
export const cleaned=(state,id)=>cleaningKeys(id).every(key=>phase(state).rooms[id]?.done[key]||(key==='graffiti'&&state.projects[id+'-graffiti'])||(id==='food'&&key==='debris'&&state.projects['food-debris'])||(id==='food'&&key==='sanitize'&&state.projects['food-tables']));
export const furnishings={
 'sleeping-bag':['shelter',1,'bag'],'insulated-bag':['shelter',1,'bag'],'double-bag':['shelter',2,'bag'],
 'small-tent':['shelter',2,'furniture'],'family-tent':['shelter',4,'furniture'],cot:['shelter',1,'furniture'],
 bed:['shelter',1,'furniture'],bunk:['shelter',2,'furniture'],heater:['warmth',1,'heater'],
 ...Object.fromEntries(Object.values(items).filter(i=>i.furnishing).map(i=>[i.id,['shelter',i.capacity,'furniture']])),
 blanket:['warmth',1,'furniture'],lamp:['happiness',0,'furniture'],entertainment:['happiness',1,'furniture'],planter:[null,0,'furniture']
};
export function capacity(state,id){
 const room=phase(state).rooms[id],done=room?.done||{};
 const power=powered(state,id);
 const total={infantBedding:0,shelter:id==='food'?1:0,warmth:id==='food'?1:0,security:0,happiness:0};
 for(const [item,count] of Object.entries(room?.installed||{})){
  const [need,units]=furnishings[item]||[];
  if(need&&item!=='entertainment')total[need]+=units*count;
  if(item==='entertainment')total.happiness+=1;
  if(item!=='blanket')total.warmth+=(items[item]?.warmth||0)*count;
  total.happiness+=(items[item]?.happiness||0)*count;
  total.infantBedding+=(items[item]?.infantBedding||0)*count;
  if(power)total.warmth+=(items[item]?.poweredWarmth||0)*count;
 }
 total.security+=roomRecreation(state,id).reduce((sum,entry)=>sum+(entry.missing.length?0:entry.item.security||0),0);
 total.security+=Number(power&&Boolean(done.bulb))+Number(Boolean(done.lock));
 if(power){
  total.security+=room?.lampBulbs?.bulb||0;
  total.happiness+=room?.lampBulbs?.['colored-bulb']||0;
 }
 total.warmth+=done.heating?3:0;
 total.happiness+=done.paint||state.projects[id+'-paint']?1:0;
 if(room?.facility==='dormitory'&&total.shelter>0)total.shelter+=2;
 if(room?.facility==='recreation'&&room.installed.entertainment)total.happiness+=3;
 return total;
}
function restroomFixtureYield(state,id,resource){
 const done=phase(state).rooms[id]?.done;
 if(!done?.plumbing||!cleaned(state,id))return 0;
 return Object.entries(restroomFixtures).reduce((sum,[id,fixture])=>sum+(done[id]?(fixture[resource]||0):0),0);
}
export const waterRate=state=>Object.entries(phase(state).rooms).filter(([id,room])=>
 id!=='atrium'&&!restrooms(id)&&plumbing(id)&&room.done.plumbing).length*rules.waterYield+
 restroomFixtureYield(state,'restrooms1','water')+restroomFixtureYield(state,'restrooms2','water')+(fountainActive(state)?2:0);
export const restroomHygiene=state=>restroomFixtureYield(state,'restrooms1','hygiene')+restroomFixtureYield(state,'restrooms2','hygiene');
export const habitable=(state,id)=>residentialLimit(id)>0&&(id==='food'||cleaned(state,id));
export const canFurnish=(state,id)=>habitable(state,id)||(mall[id]?.floor===1&&mall[id].store&&!restrooms(id)&&cleaned(state,id));
export const securityCapacity=state=>Object.keys(phase(state).rooms).reduce((sum,id)=>sum+capacity(state,id).security,0);
export const communitySecurity=state=>securityCapacity(state)+(phase(state).purchasedSecurity||0);
export function housing(state,id,name){
 const p=phase(state), worker=p.workers[name];
 const otherGroups=Object.values(p.workers).filter(w=>w.room===id&&w.name!==name);
 const otherInfants=otherGroups.filter(infantName).length;
 const otherOccupants=otherGroups.reduce((sum,w)=>sum+memberNames(w).length,0);
 const occupied=otherOccupants+(worker?.room===id?memberNames(worker).length:0);
 const {shelter:total,infantBedding}=capacity(state,id),limit=residentialLimit(id);
 // The organizer may be assigned a room for placement/room activity, but does
 // not use survivor bedding or occupy the survivor housing limit.
 const required=worker?memberNames(worker).length:0;
 const infantRequired=Number(Boolean(infantName(worker)));
 const infantAvailable=Math.max(0,infantBedding-otherInfants);
 const available=Math.max(0,Math.min(limit-otherOccupants,total-otherOccupants+otherInfants));
 return {total,infantBedding,occupied,limit,available,required,infantRequired,infantAvailable,
  fits:name==='Player'||(otherOccupants+required<=limit&&available>=required-infantRequired&&infantAvailable>=infantRequired),eligible:habitable(state,id)};
}
function refreshHousingNotices(state){
 const p=phase(state);
 p.notices=p.notices.filter(n=>!n.id.startsWith('housing-reassignment-'));
 for(const worker of Object.values(p.workers).filter(worker=>worker.child)){
  if(!worker.room||!housing(state,worker.room,worker.name).fits){
   notice(state,'housing-reassignment-family-'+worker.name,memberNames(worker).join(' and ')+' need a room with space for everyone'+(infantName(worker)?' and an infant crib':'')+'.');
  }
 }
 for(const id of new Set(Object.values(p.workers).map(w=>w.room).filter(Boolean))){
  const {occupied,limit}=housing(state,id);
  if(occupied>limit)notice(state,'housing-reassignment-'+id,'Housing reassignment required at '+(mall[id]?.name||id)+' ('+occupied+'/'+limit+' occupants). Open Community → Housing.');
 }
}
export function house(state,name,id){
 const w=phase(state).workers[name], space=housing(state,id,name);
 if((!w&&name!=='Player')||phase(state).results||!space.eligible||!space.fits)return false;
 if(w)w.room=id;
 else phase(state).playerRoom=id;
 refreshHousingNotices(state);
 return true;
}
export function assessment(state,extra=null,{consume=false}={}){
 const groups=[...Object.values(phase(state).workers),...(extra?[extra]:[])];
 const needed=groups.reduce((sum,g)=>sum+memberNames(g).length,0);
 const hygieneCapacity=restroomHygiene(state);
 const available={food:quantity(state,'food')+Number(state.inventory.includes('Slice of pizza')),
  water:quantity(state,'water')+(consume?0:waterRate(state)),shelter:0,warmth:0,security:communitySecurity(state),
  happiness:recreationCapacity(state)+(phase(state).dailyHappiness||0)+(fountainActive(state)?2:0),
  hygiene:quantity(state,'hygiene')+hygieneCapacity};
 const provided=Object.fromEntries(needs.map(need=>[need,0]));
 const recreation=available.happiness;
 let sharedRecreation=recreation;
 const roomCapacity=new Map(), people=[];
 const occupiedRooms=new Map();
 for(const group of groups){
  if(group.room)occupiedRooms.set(group.room,(occupiedRooms.get(group.room)||0)+memberNames(group).length);
 }
 for(const [id,count] of occupiedRooms){
  const pool=capacity(state,id);
  for(const need of ['shelter','warmth','happiness'])available[need]+=pool[need];
 }
 const stock={...available};
 for(const group of groups)for(const name of memberNames(group)){
  const room=group.room;
  if(!roomCapacity.has(room))roomCapacity.set(room,capacity(state,room));
  const pool=roomCapacity.get(room);
  const reasons={};
  for(const need of needs){
   const shared=['food','water','security','hygiene'].includes(need);
   const supply=shared?available:pool;
   const infant=need==='shelter'&&name===infantName(group);
   const supplyKey=infant?'infantBedding':need;
   const label=infant?'a crib':need==='shelter'?'bedding':need;
   const conflict=need==='happiness'&&name==='Steve'&&room&&groups.some(g=>g.name==='Frank'&&g.room===room);
   if(conflict)reasons[need]='Steve prefers a room away from Frank.';
   else if(supply[supplyKey]>0){supply[supplyKey]--;provided[need]++;}
   else if(infant)reasons[need]='Needs an infant crib in the assigned room.';
   else if(need==='happiness'&&sharedRecreation>0){sharedRecreation--;provided.happiness++;}
   else reasons[need]=room||shared?'Needs more '+label+'.':'Needs a room with '+label+'.';
  }
  people.push({name,group:group.name,reasons});
 }
 const hygieneShortfall=Math.max(0,needed-provided.hygiene);
 const happinessBeforeHygiene=provided.happiness;
 // Hygiene shortages reduce the community's effective Happiness pool. Apply
 // that reduction before deciding whether a survivor's Happiness need is met,
 // so spare Happiness can cover the penalty instead of being discarded.
 const effectiveHappiness=Math.max(0,stock.happiness-hygieneShortfall);
 provided.happiness=Math.min(happinessBeforeHygiene,effectiveHappiness);
 available.happiness=effectiveHappiness;
 stock.happiness=effectiveHappiness;
 let happinessPenalty=happinessBeforeHygiene-provided.happiness;
 for(const person of people.filter(person=>person.reasons.hygiene)){
  if(happinessPenalty<=0)break;
  if(person.reasons.happiness)continue;
  person.reasons.happiness='Happiness reduced by a community Hygiene shortfall.';
  happinessPenalty--;
 }
 const consumed={};
 if(consume){
  const food=Math.min(quantity(state,'food'),provided.food);
  if(food){take(state,'food',food);consumed['Food supplies']=food;}
  if(food<provided.food){state.inventory.splice(state.inventory.indexOf('Slice of pizza'),1);consumed['Slice of pizza']=1;}
  const hygiene=Math.max(0,provided.hygiene-hygieneCapacity);
  if(hygiene){take(state,'hygiene',hygiene);consumed['Hygiene supplies']=hygiene;}
  if(provided.water){take(state,'water',provided.water);consumed['Drinking water']=provided.water;}
 }
 return {needed,provided,available:stock,people,stock,consumed,recreation};
}
export function resolveDay(state){
 const p=phase(state);
 if(state.setupActive||p.results||p.minute<rules.end)return false;
 const running=operatingGenerators(state);
 const water=waterRate(state);
 if(water)produce(state,'water',water);
 const result=assessment(state,null,{consume:true});
 if(running.length){take(state,'fuel',running.length);result.consumed['Fuel']=running.length;}
 if(result.provided.happiness<result.needed)notice(state,'happiness-shortfall-'+state.day,'Community happiness: '+result.provided.happiness+'/'+result.needed+' needs met.');
 const departed=new Set();
 for(const person of result.people){
  const w=p.workers[person.group];
  if(!w)continue;
  const old=w.shortages[person.name]||{};
  person.streaks=Object.fromEntries(Object.keys(person.reasons).map(need=>[need,(old[need]||0)+1]));
  w.shortages[person.name]=person.streaks;
  for(const [need,streak] of Object.entries(person.streaks)){
   if(!['happiness','hygiene'].includes(need)&&streak>=rules.departure)departed.add(w.name);
   else notice(state,person.name+'-'+need,person.name+' needs '+(need==='shelter'?'bedding':need)+'.');
  }
 }
 const departures=[];
 for(const name of departed){
  const worker=p.workers[name];
  departures.push(...memberNames(worker));
  for(const [id,count] of worker.job?.materials||[])receive(state,id,count);
  delete p.workers[name];
  logEvent(state,memberNames(worker).join(' and ')+' left the community.');
 }
 p.results={...result,day:state.day,departures,log:p.dayLog,final:state.day>=rules.days,
  remaining:{food:quantity(state,'food')+Number(state.inventory.includes('Slice of pizza')),water:quantity(state,'water')},
  ongoing:Object.values(p.workers).filter(w=>w.job).map(w=>w.name+' · '+w.job.spec.label+' · '+w.job.left+' min remaining')};
 p.history.push({day:state.day,needed:result.needed,provided:result.provided});
 return true;
}
export function nextDay(state){
 const p=phase(state);
 if(!p.results||p.results.final)return false;
 state.day++;
 p.dailyHappiness=0;
 p.offers=p.offers.filter(offer=>{
  if(state.day<offer.expires)return true;
  logEvent(state,offer.name+' left after their recruitment window expired.');
  return false;
 });
 const concerns=p.results.people.filter(person=>p.workers[person.group]&&Object.keys(person.reasons).length);
 p.minute=rules.start;p.results=null;p.dayLog=ledger();p.notices=[];
 refreshHousingNotices(state);
 for(const person of concerns){
  const [need]=Object.keys(person.reasons);
  notice(state,person.name+'-morning',person.name+' still needs '+(need==='shelter'?'bedding':need)+'.');
 }
 return true;
}
export function scouted(state,random=Math.random){
 const pool=Object.values(items).filter(item=>item.resale&&item.resale<=7500);
 const item=pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];
 const p=phase(state), storage=p.dockStorage??={};
 storage[item.id]=(storage[item.id]||0)+1;
 p.dayLog.produced[item.id]=(p.dayLog.produced[item.id]||0)+1;
 return 'returned from scavenging with '+item.name+' ×1. '+(cleaned(state,'docks')?'Deposited in Community Storage.':'Clean the Loading Dock to unlock Community Storage and collect the loot.');
}
