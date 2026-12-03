import {mall} from './data/mall.mjs?v=9';
import {receive} from './economy.mjs?v=2';
import {projects,quantity,requirements,locationAllowed} from './restoration.mjs?v=2';
import {rules,phase,roomState,cleaned,cleanKeys,furnishings,take,produce,notice,arrivals,actionAllowed,resolveDay,scouted} from './campaign.mjs?v=1';

const taskRows=[
 ['debris','Clear debris','Janitor',{}],['garbage','Remove garbage','Janitor',{}],
 ['graffiti','Remove graffiti','Janitor',{remover:1}],['sanitize','Sanitize interior','Janitor',{cleaning:1}],
 ['bulb','Replace light bulb','Electrician',{bulb:1}],['electrical','Repair electrical wiring','Electrician',{'electrical-kit':1,wire:1}],
 ['lock','Replace the door lock','Carpenter',{hardware:1}],['paint','Paint walls','Painter',{'paint-white':1},['brush']],
 ['plumbing','Repair plumbing','Plumber',{hardware:2},['tools']],['heating','Repair major heating','Mechanic',{'electrical-kit':1,hardware:2},['tools']],
 ['bed','Build and install bed','Carpenter',{lumber:3,hardware:1},['tools']],['bunk','Build and install bunk bed','Carpenter',{lumber:5,hardware:2},['tools']],
 ['plant','Plant seeds','Farmer',{seeds:1}],['harvest','Harvest crop','Farmer',{}],['cook','Prepare food','Cook',{}],
 ['guard','Stand security watch','Security guard',{}],['scout','Scavenge outside the mall','General laborer',{}]
];
export const facilities={
 dormitory:['Dormitory',{lumber:2,hardware:1},'Installed shelter', (state,id)=>Object.keys(roomState(state,id).installed).some(item=>furnishings[item][0]==='shelter')],
 kitchen:['Community kitchen',{hardware:2},'Repaired plumbing',(state,id)=>roomState(state,id).done.plumbing],
 garden:['Indoor garden',{lumber:2},'Installed planter',(state,id)=>roomState(state,id).installed.planter],
 recreation:['Recreation room',{lumber:2},'Installed entertainment',(state,id)=>roomState(state,id).installed.entertainment],
 workshop:['Workshop',{lumber:2,hardware:1},'Working electrical service',(state,id)=>roomState(state,id).done.electrical],
 security:['Security station',{hardware:2},'Repaired lock',(state,id)=>roomState(state,id).done.lock],
 storage:['Storage facility',{lumber:2},'Clean and sanitized room',()=>true]
};
const base=Object.fromEntries(taskRows.map(([key,label,profession,materials,tools=[]])=>[key,{key,label,profession,materials,tools,duration:key}]));
const legacyDuration={'food-debris':'debris','food-tables':'sanitize','food-graffiti':'graffiti','food-paint':'paint','food-seating':'furniture','pizza-glass':'furniture','pizza-graffiti':'graffiti','pizza-paint':'paint'};
export function task(state,id,key,color){
 if(projects[key]?.location===id){
  const project=projects[key];
  const rows=requirements(state,project,color);
  const duration=legacyDuration[key];
  const profession=base[duration]?.profession||'Carpenter';
  return {key,label:project.name,profession,duration,project,color,materials:Object.fromEntries(rows.filter(r=>r.consumed&&r.id).map(r=>[r.id,r.count])),tools:rows.filter(r=>!r.consumed).map(r=>r.id)};
 }
 if(key.startsWith('install:')){
  const item=key.slice(8);
  if(furnishings[item])return {key,label:'Install '+item,duration:furnishings[item][2],materials:{[item]:1},item,tools:[]};
 }
 if(key.startsWith('facility:')){
  const facility=key.slice(9),entry=facilities[facility];
  if(entry)return {key,label:'Establish '+entry[0],profession:'Carpenter',duration:'facility',materials:entry[1],facility,tools:['tools']};
 }
 if(key==='cook')return {...base.cook,materials:{[quantity(state,'produce')?'produce':'ingredients']:1}};
 if(key==='paint'&&color?.startsWith('paint-'))return {...base.paint,materials:{[color]:1},color};
 return base[key];
}
export const usableStore=id=>mall[id]?.floor===1&&mall[id].store;
const repeatable=new Set(['plant','harvest','cook','scout','guard','bed','bunk']);
export function minutesFor(state,id,spec,worker){
 let duration=rules.duration[spec.duration];
 if(worker&&worker.profession===spec.profession&&!['Cook','Farmer','General laborer','Security guard'].includes(worker.profession))duration*=rules.shorten;
 if(!cleanKeys.includes(spec.key)&&['Electrician','Plumber','Mechanic','Carpenter'].includes(spec.profession)&&Object.values(phase(state).rooms).some(r=>r.facility==='workshop'))duration*=.8;
 if(spec.key==='cook'&&roomState(state,id).facility==='kitchen')duration*=.75;
 return Math.ceil(duration);
}
export function problem(state,id,spec,name,{devtest=false}={}){
 if(!spec)return 'Unknown task.';
 const p=phase(state),worker=p.workers[name];
 if(p.results)return 'Review daily results first.';
 if(name&&(!worker||worker.job||worker.guard))return 'That worker is unavailable.';
 if(!name&&!devtest&&(state.era!=='future'||state.location!==id||(mall[id]?.store&&!state.inside)))return 'Go inside this location in the future.';
 if(['scout','guard'].includes(spec.key)&&!name)return 'Assign a survivor.';
 if(spec.key==='scout')return '';
 if(!spec.project&&!usableStore(id)&&!(id==='food'&&spec.key==='cook'))return 'Choose an existing first-floor store.';
 if(spec.project&&!name&&!devtest&&!locationAllowed(state,spec.project))return 'Visit the project location first.';
 const room=roomState(state,id);
 if(!devtest&&!spec.project&&id!=='food'&&!cleanKeys.includes(spec.key)&&!cleaned(state,id))return 'Finish cleaning this room first.';
 if(spec.project&&(state.projects[spec.key]||(spec.key===id+'-graffiti'&&room.done.graffiti)||(spec.key===id+'-paint'&&room.done.paint))||(!repeatable.has(spec.key)&&!spec.item&&!spec.facility&&room.done[spec.key])||(spec.key==='graffiti'&&state.projects[id+'-graffiti'])||(spec.key==='paint'&&state.projects[id+'-paint']))return 'Completed';
 if(spec.project?.paint&&!spec.color)return 'Choose a paint color.';
 if(spec.facility&&room.facility==='storage'&&Object.keys(room.stock||{}).length)return 'Empty stored supplies before changing the room purpose.';
 if(spec.facility&&(room.facility===spec.facility||!facilities[spec.facility][3](state,id)))return room.facility===spec.facility?'Already designated.':'Requires '+facilities[spec.facility][2]+'.';
 if(Object.values(p.workers).some(w=>w.job?.room===id&&(w.job.key===spec.key||(spec.facility&&w.job.key.startsWith('facility:'))||(['graffiti','paint'].some(root=>[spec.key,w.job.key].every(k=>k===root||k===id+'-'+root))))))return 'Already assigned.';
 if(spec.key==='plant'&&(!room.installed.planter||room.crop))return room.crop?'A crop is already growing.':'Install a planter first.';
 if(spec.key==='harvest'&&(!room.crop||state.day<room.crop.ready))return room.crop?'Ready on day '+room.crop.ready+'.':'Plant a crop first.';
 if(spec.key==='plant'&&room.facility!=='garden')return 'Establish an indoor garden first.';
 if(!devtest&&[...Object.entries(spec.materials),...spec.tools.map(id=>[id,1])].some(([id,count])=>quantity(state,id)<count))return 'Missing required supplies or tools.';
 return '';
}
export function recordLegacy(state){
 const p=phase(state);
 for(const key of Object.keys(state.projects)){
  if(projects[key])p.accomplished[key==='pizza-graffiti'?'pizza:graffiti':key==='pizza-paint'?'pizza:paint':key]=true;
 }
 arrivals(state);
}
function finish(state,id,spec,worker){
 const p=phase(state),room=roomState(state,id);
 const {key,item,facility,project}=spec;
 if(project){
  state.projects[key]={visual:project.visual,color:spec.color||null};
  state.points+=project.reward;
  recordLegacy(state);
 }else if(item)room.installed[item]=(room.installed[item]||0)+1;
 else if(facility)room.facility=facility;
 else if(key==='bed'||key==='bunk'){
  room.installed[key]=(room.installed[key]||0)+1;
  p.accomplished[id+':'+key]=true;
  p.dayLog.restored.push(mall[id].name+' · '+spec.label);
  arrivals(state);
 }
 else if(key==='plant')room.crop={ready:state.day+rules.cropDays};
 else if(key==='harvest'){
  delete room.crop;
  produce(state,'produce',rules.harvestYield*(worker?.profession==='Farmer'?rules.farmMultiplier:1));
 }else if(key==='cook')produce(state,'food',worker?.profession==='Cook'?rules.cookYield:rules.foodYield);
 else if(key==='scout')return scouted(state);
 else room.done[key]=spec.color||true;
 if(!item&&!repeatable.has(key)){
  p.accomplished[project?(key==='pizza-graffiti'?'pizza:graffiti':key==='pizza-paint'?'pizza:paint':key):facility?id+':facility':id+':'+key]=true;
  p.dayLog.restored.push(mall[id].name+' · '+spec.label);
  arrivals(state);
 }
 return spec.label+' complete.';
}
export function advanceClock(state,minutes){
 const p=phase(state);
 if(p.results||!Number.isFinite(minutes)||minutes<0)return false;
 const elapsed=Math.min(rules.end-p.minute,Math.floor(minutes));
 p.minute+=elapsed;
 for(const worker of Object.values(p.workers)){
  const job=worker.job;
  if(!job)continue;
  job.left-=elapsed;
  if(job.left>0)continue;
  delete worker.job;
  const message=worker.name+' · '+finish(state,job.room,job.spec,worker);
  p.dayLog.assignments.push(message);
  notice(state,'job-'+worker.name+'-'+job.key,message);
 }
 if(p.minute===rules.end)resolveDay(state);
 return true;
}
export function timed(state,duration,action){
 const blocked=actionAllowed(state,duration);
 if(blocked)return blocked;
 const cash=state.cash;
 const result=action();
 if(result===false)return '';
 const delta=state.cash-cash;
 if(delta)phase(state).dayLog[delta>0?'earned':'spent']+=Math.abs(delta);
 advanceClock(state,duration);
 return typeof result==='string'?result:'';
}
export function startWork(state,id,key,{name,color,devtest=false}={}){
 const spec=task(state,id,key,color);
 const blocked=problem(state,id,spec,name,{devtest});
 if(blocked)return blocked;
 const worker=phase(state).workers[name];
 const duration=minutesFor(state,id,spec,worker);
 if(!worker&&!devtest){
  const blockedTime=actionAllowed(state,duration);
  if(blockedTime)return blockedTime;
 }
 const materials=devtest?[]:Object.entries(spec.materials);
 for(const [item,count] of materials)take(state,item,count);
 if(worker){
  if(key==='guard')worker.guard=id;
  else worker.job={room:id,key,spec,left:duration,materials};
  return worker.name+' assigned.';
 }
 const message=finish(state,id,spec,null);
 if(!devtest)advanceClock(state,duration);
 return message;
}
export function removeFurnishing(state,id,item){
 const room=roomState(state,id);
 if(phase(state).results||state.era!=='future'||state.location!==id||!state.inside||!room.installed[item]||(item==='planter'&&room.crop))return false;
 if(--room.installed[item]===0)delete room.installed[item];
 receive(state,item);
 if(room.facility&&!facilities[room.facility][3](state,id))delete room.facility;
 return true;
}

export function transferSupply(state,id,item,toStorage){
 const room=roomState(state,id);
 if(phase(state).results||state.era!=='future'||state.location!==id||!state.inside||room.facility!=='storage')return false;
 const stock=room.stock??={};
 if(toStorage){
  if(!take(state,item,1))return false;
  stock[item]=(stock[item]||0)+1;
 }else{
  if(!stock[item])return false;
  if(--stock[item]===0)delete stock[item];
  receive(state,item);
 }
 return true;
}
