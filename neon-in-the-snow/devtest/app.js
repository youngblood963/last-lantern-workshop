import {projects,projectList} from './restoration.mjs?v=2';
import {items,salvage,buyers,retailers} from './data/items.mjs?v=2';
import {receive,money,itemName,scavenge,eligible,stock,offer,haggle,sell,purchase,resaleFurnishings,buyback,sellFurnishing} from './economy.mjs?v=2';
import {rules,phase,formatTime,take,arrivals,cleaned} from './campaign.mjs?v=1';
import {advanceClock,timed,usableStore,recordLegacy,startWork} from './work.mjs?v=1';
import {panels} from './community-ui.mjs?v=1';
import {prepare,useArtwork} from './art.js';
import {mall,opening} from './data/mall.mjs?v=9';
import {key,fresh,load,move,back,cross,advance,artwork} from './state.mjs?v=10';

const el=id=>document.getElementById(id);
let state=load(localStorage), artRevision=0, activeArt, feedback='', crossing=false;
const panel=el('panel');
const shownNotices=new Set();
recordLegacy(state);
const community=panels({
 getState:()=>state,text,button,openPanel,
 commit(action,returnTo){
  panel.close();
  update(()=>{
   const result=action==='endDay'?advanceClock(state,rules.end-phase(state).minute):action();
   if(typeof result==='string')feedback=result;
  });
  if(returnTo&&!phase(state).results)returnTo();
 }
});
function openPanel(title){
 el('close').hidden=Boolean(phase(state).results);
 el('panel-title').textContent=title;
 const body=el('panel-content');body.replaceChildren();
 if(!panel.open)panel.showModal();
 return body;
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));return true;}
 catch{return false;}
}
function update(action){
 if(crossing)return;
 feedback='';
 action();
 if(!save())feedback='Local saving is unavailable in this browser.';
 render();
}
function button(label,action,parent){
 const node=document.createElement('button');
 node.type='button';node.textContent=label;node.addEventListener('click',action);parent.append(node);return node;
}
function text(parent,content,tag='p'){
 const node=document.createElement(tag);node.textContent=content;parent.append(node);return node;
}
function showArt(source,next){
 if(source===activeArt)return;
 activeArt=source;
 const revision=++artRevision;
 useArtwork(source,next);
 const viewport=el('art-viewport');
 viewport.querySelector('img')?.remove();
 viewport.removeAttribute('data-ready');
 el('art-status').textContent=source?'Loading artwork…':'';
 prepare(source).then(image=>{
  if(revision!==artRevision)return;
  if(image){
   viewport.style.setProperty('--art-ratio',image.naturalWidth+'/'+image.naturalHeight);
   viewport.prepend(image);
   viewport.dataset.ready="true";
  }
  el('art-status').textContent=source&&!image?'Artwork unavailable':'';
  if(image&&next&&next!==source)prepare(next,'low');
 });
}
async function travelThroughPortal(intro){
 if(crossing||(!intro&&phase(state).results))return;
 crossing=true;
 const figure=el('scene');
 figure.classList.add('crossing');
 for(const action of el('actions').children)action.disabled=true;
 const destination=intro?opening[10].art:mall.storage.eras[state.era==='past'?'future':'past'].art.exterior;
 useArtwork(activeArt,destination);
 await prepare(destination);
 const animated=state.settings.effects!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(animated)await new Promise(resolve=>setTimeout(resolve,250));
 crossing=false;
 update(()=>intro?advance(state):cross(state));
 requestAnimationFrame(()=>figure.classList.remove('crossing'));
}
function visualState(s,id){
 const room=phase(s).rooms[id];
 if(!cleaned(s,id))return null;
 const art=mall[id].eras.future.art.restoration;
 return art?.repaired&&room?.done.electrical?'repaired':'cleaned';
}
const props={
 'sleeping-bag':[0,0],'insulated-bag':[0,0],'double-bag':[0,0],bed:[50,0],bunk:[100,0],
 heater:[0,50],lamp:[50,50],cot:[100,50],
 planter:[0,100],crop:[50,100],entertainment:[100,100]
};
const defaultPlacement=[[28,5],[62,6],[75,12],[18,11],[52,13],[43,18]];
const placements={'109':[[51,3],[60,11],[49,14],[55,20],[57,24],[47,30]]};
function showRoomProps(id,enabled){
 const layer=el('room-props');layer.replaceChildren();
 const room=phase(state).rooms[id];
 if(!enabled||!room)return;
 const propIds=Object.entries(room.installed).flatMap(([item,count])=>props[item]?Array(Math.min(count,6)).fill(item):[]);
 if(room.crop&&propIds.includes('planter'))propIds[propIds.indexOf('planter')]='crop';
 if(room.done.bulb||room.done.electrical)propIds.push('lamp');
 const residents=Object.values(phase(state).workers).filter(worker=>worker.room===id&&!worker.job);
 const positions=placements[id]||defaultPlacement;
 for(const [index,item] of [...propIds,...residents.map(()=> 'resident')].slice(0,positions.length).entries()){
  const sprite=document.createElement('span');
  const [left,bottom]=positions[index];
  sprite.className='room-prop'+(item==='resident'?' resident':'');
  sprite.style.setProperty('--left',left+'%');
  sprite.style.setProperty('--bottom',bottom+'%');
  sprite.style.setProperty('--width',item==='resident'?'12%':'15%');
  if(props[item]){
   sprite.style.setProperty('--sprite-x',props[item][0]+'%');
   sprite.style.setProperty('--sprite-y',props[item][1]+'%');
  }
  layer.append(sprite);
 }
}
function showNotices(){
 const list=phase(state).notices;
 const day=state.day;
 const notice=list.find(n=>!shownNotices.has(day+':'+n.id));
 if(!notice)return;
 for(const item of list)shownNotices.add(day+':'+item.id);
 const toast=el('survivor-notice');
 toast.textContent=notice.message;
 toast.classList.remove('visible');
 requestAnimationFrame(()=>toast.classList.add('visible'));
}
function perform(minutes,action){feedback=timed(state,minutes,action)||feedback;}
function render(){
 const room=mall[state.location], atOpening=state.intro<opening.length;
 const scene=atOpening?opening[state.intro]:null;
 const sidebar=el('sidebar'),main=document.querySelector('main');
 if(sidebar.parentElement!==main)main.prepend(sidebar);
 document.body.dataset.era=state.era;
 document.body.dataset.intro=String(atOpening);
 document.body.dataset.effects=state.settings.effects||'full';
 el('art-viewport').dataset.preset=scene?.effects||(room.id==='storage'&&state.era==='future'?'portal':'none');
 el('status').textContent=atOpening?'DEVTEST':(state.era==='future'?'After the Fall':'1986')+' · Day '+String(state.day).padStart(2,'0')+' / '+rules.days+' — '+formatTime(phase(state).minute)+' · '+money(state.cash)+' · '+state.points+' RP · DEVTEST';
 el('location').textContent=atOpening?scene.title:room.name+(state.inside?' · Interior':'');
 el('description').textContent=atOpening?scene.description:state.inside?room.eras[state.era].interior:room.eras[state.era].description;
 el('message').textContent=feedback;el('message').hidden=!feedback;
 showArt(scene?.art||artwork(room,state.era,state.inside,(state.era==='future'&&state.inside&&phase(state).rooms[room.id]?.done?visualState(state,room.id):null)||state.restoration[room.id]),atOpening?opening[state.intro+1]?.art:null);
 showRoomProps(room.id,!atOpening&&state.era==='future'&&state.inside);
 const actions=el('actions');actions.replaceChildren();
 const add=(label,action)=>button(label,()=>update(action),actions);
 const spend=(label,key,action)=>add(label+' · '+rules.duration[key]+'m',()=>perform(rules.duration[key],action));
 if(!atOpening&&phase(state).results){community.results();return;}
 if(!atOpening)showNotices();
 if(atOpening){
  if(scene.extra)add(scene.extra,()=>{feedback=scene.response;});
  if(state.intro===11){
   add('Take It All In',()=>{feedback='Behind the counter, Tony slides a fresh pizza onto a tray.';});
   add('Talk to Tony',()=>{
    feedback=state.tastedPizza?'Tony gives you a wave from behind the counter.':'Tony says, “You look frozen. Here, have a slice.” You take the warm slice.';
    if(!state.tastedPizza){state.inventory.push('Slice of pizza');state.tastedPizza=true;}
   });
  }
  if(state.intro===9)button(scene.action,()=>travelThroughPortal(true),actions);
  else add(scene.action,()=>advance(state));
  return;
 }
 if(state.era==='future'&&((usableStore(room.id)&&state.inside)||(!room.store&&projectList(room.id).length)))button('Restore Location',()=>community.room(room.id),actions);
 if(room.store){
  if(!state.inside){spend('Enter Store','entry',()=>{state.inside=true;});spend('Back','travel',()=>back(state));return;}
  if(state.era==='past'&&buyers[room.id]){
   add('Talk to '+buyers[room.id],()=>{feedback=room.id==='107'?'Bring me something old with a little character.':'I can appraise jewelry, coins, and precious metals.';});
   button('Sell Valuables',()=>commerce('sell'),actions);
  }else if(state.era==='past'&&retailers[room.id]){
   add('Talk to Clerk',()=>{feedback=room.id==='106'?'Doing a little remodeling?':'Let me know if you’re looking for something.';});
   button('Browse Merchandise',()=>commerce('buy'),actions);
  }else add('Inspect Store',()=>{feedback=state.era==='future'?'You look over the dark interior and its empty shelves.':'You take a closer look around the shop.';});
  if(state.era==='future'&&salvage[room.id]&&!state.salvaged[room.id])spend('Scavenge Store','salvage',()=>scavenge(state));
  spend('Exit Store','entry',()=>{state.inside=false;});
  if(room.id==='pizza')spend('Employee Service Corridor','travel',()=>move(state,'service'));
  return;
 }
 for(const id of room.links){
  if((id==='storage'&&!state.portal)||mall[id].eras[state.era].restricted)continue;
  const target=mall[id],label=target.store&&/^\d+$/.test(id)?id+' · '+target.name:target.name;
  spend(label,'travel',()=>move(state,id));
 }
 if(room.id==='storage'&&state.portal)button('Enter Portal',()=>travelThroughPortal(false),actions);
 if(room.links.includes(state.history.at(-1)))spend('Back','travel',()=>back(state));
}
function commerce(mode,id){
 const selling=mode==='sell';
 showPanel(selling?'Sell Valuables':'Browse Merchandise');
 const body=el('panel-content');
 const change=()=>commerce(mode);
 let committed=false;
 const finish=(message,trade=false)=>{
  if(committed||!panel.open)return;
  committed=true;panel.close();update(()=>{
   if(!trade){feedback=message();return;}
   perform(rules.duration.trade,()=>{
    const before=state.cash;
    feedback=message();
    return state.cash!==before;
   });
  });
 };
 if(id===undefined){
  if(selling){
   const available=state.inventory.filter(entry=>eligible(state,entry));
   const furnishings=state.location==='107'?state.inventory.filter(entry=>resaleFurnishings.has(entry?.id)):[];
   if(!available.length&&!furnishings.length)text(body,'You have nothing this shop can buy.');
   for(const item of furnishings){
    button(itemName(item)+' — '+money(buyback(item)),()=>commerce(mode,item.id),body);
   }
   for(const entry of available)button(itemName(entry)+' — '+money(offer(entry)),()=>commerce(mode,entry.uid),body);
  }else for(const item of stock(state))button(item.name+' — '+money(item.price),()=>commerce(mode,item.id),body);
  return;
 }
 if(selling&&typeof id==='string'){
  const entry=state.inventory.find(item=>item?.id===id);
  if(!entry||!resaleFurnishings.has(id)||state.location!=='107'){change();return;}
  text(body,itemName(entry),'h3');
  button('Accept Offer — '+money(buyback(entry))+' · '+rules.duration.trade+' min',()=>finish(()=>sellFurnishing(state,id),true),body);
 }else if(selling){
  const entry=state.inventory.find(item=>item?.uid===id);
  if(!eligible(state,entry)){change();return;}
  const item=items[entry.id];
  text(body,item.name,'h3');
  text(body,item.id==='guitar'?'The pawnbroker runs a hand along the guitar’s neck. “She’s seen better days, but I can do something with it.”':item.description);
  text(body,'Offer: '+money(offer(entry)));
  button('Accept Offer — '+money(offer(entry))+' · '+rules.duration.trade+' min',()=>finish(()=>sell(state,id),true),body);
  if(entry.offer===undefined)button('Haggle',()=>{
   const response=haggle(state,id);
   if(response){
    save();commerce(mode,id);
    text(el('panel-content'),response);
   }
  },body);
  button('Decline Offer',()=>finish(()=>'You kept the '+item.name+'.'),body);
 }else{
  const item=stock(state).find(value=>value.id===id);
  if(!item){change();return;}
  text(body,item.name,'h3');text(body,item.description);
  const label=text(body,'Quantity','label');
  const quantity=document.createElement('input');
  quantity.type='number';quantity.min=1;quantity.step=1;quantity.value=1;label.append(quantity);
  const total=text(body,'');
  const buy=button('Purchase · '+rules.duration.trade+' min',()=>{
   if(quantity.reportValidity()&&quantity.value!=='')finish(()=>purchase(state,id,Number(quantity.value)),true);
  },body);
  function totalPrice(){
   const count=Number(quantity.value),valid=Number.isSafeInteger(count)&&count>0&&Number.isSafeInteger(count*item.price);
   total.textContent=valid?'Total: '+money(count*item.price)+' · You have '+money(state.cash):'Enter a valid quantity.';
   buy.disabled=!valid||count*item.price>state.cash;
  }
  quantity.addEventListener('input',totalPrice);totalPrice();
 }
 button('Back',change,body);
}

function directory(body){
 text(body,'Select a neighboring location to move. Other listings show where each location is on the mall directory.');
 for(const floor of [1,2]){
  const section=text(body,'','details');section.open=mall[state.location].floor===floor;
  text(section,floor===1?'Ground Floor':'Second Floor','summary');
  for(const room of Object.values(mall).filter(r=>r.floor===floor&&!r.privateRoom&&!r.eras[state.era].restricted)){
   const label=(/^\d+$/.test(room.id)?room.id+' · ':'')+room.name;
   if(state.intro>=opening.length&&mall[state.location].links.includes(room.id)&&(!mall[state.location].store||state.inside)){
    button(label+' · '+rules.duration.travel+' min',()=>{panel.close();update(()=>perform(rules.duration.travel,()=>move(state,room.id)));},section);
   }else text(section,label+(room.id===state.location?' · You are here':''));
  }
 }
}
function devtools(body){
 const select=document.createElement('select');
 select.setAttribute('aria-label','Location');
 for(const room of Object.values(mall)){
  const option=document.createElement('option');option.value=room.id;option.textContent=room.name+' ('+room.id+')';select.append(option);
 }
 select.value=state.location;body.append(select);
 const actions=text(body,'','div');actions.className='panel-actions';
 const tool=(label,action)=>button(label,()=>{update(action);if(!phase(state).results)showPanel('DEVTOOLS');},actions);
 tool('Jump to Location',()=>{state.intro=opening.length;move(state,select.value,{jump:true});});
 tool('Switch Timeline',()=>{state.era=state.era==='future'?'past':'future';});
 tool('Unlock Portal',()=>{state.portal=true;});
 tool('Complete Opening',()=>{state.intro=opening.length;state.portal=true;});
 tool('Restart Opening',()=>{Object.assign(state,{intro:0,location:'entrance',era:'future',portal:false,inside:false,history:[]});});
 tool('Add $100 Test Cash',()=>{state.cash+=10000;});
 const day=document.createElement('input');day.type='number';day.min='1';day.max='30';day.value=state.day;day.setAttribute('aria-label','Campaign day');body.append(day);
 tool('Set Day',()=>{state.day=Math.min(rules.days,Math.max(1,Math.trunc(Number(day.value)||1)));phase(state).results=null;phase(state).minute=rules.start;});
 const clock=document.createElement('input');clock.type='number';clock.min=rules.start;clock.max=rules.end;clock.value=phase(state).minute;clock.setAttribute('aria-label','Minute of day');body.append(clock);
 tool('Set Clock',()=>{phase(state).minute=Math.min(rules.end-1,Math.max(rules.start,Math.trunc(Number(clock.value)||rules.start)));});
 tool('Advance 30 Minutes',()=>advanceClock(state,30));
 tool('Resolve Test Day',()=>advanceClock(state,rules.end-phase(state).minute));
 tool('Trigger Next Arrival',()=>{
  const threshold=rules.milestones.find(([n])=>!phase(state).milestones.includes(n))?.[0];
  if(!threshold)return;
  for(let i=Object.keys(phase(state).accomplished).length;i<threshold;i++)phase(state).accomplished['test-'+i]=true;
  arrivals(state);
 });
 tool('Reset DEVTEST Save',()=>{if(confirm('Reset all Neon in the Snow DEVTEST progress?'))state=fresh();});
 const itemSelect=document.createElement('select');itemSelect.setAttribute('aria-label','Test item');
 for(const item of Object.values(items).filter(item=>!item.product))itemSelect.add(new Option(item.name,item.id));
 body.append(itemSelect);tool('Add Test Item',()=>receive(state,itemSelect.value));
 tool('Remove Test Item',()=>take(state,itemSelect.value,1));
 const salvageSelect=document.createElement('select');salvageSelect.setAttribute('aria-label','Salvage location');
 for(const id of Object.keys(salvage))salvageSelect.add(new Option(mall[id].name,id));
 body.append(salvageSelect);tool('Reset Selected Salvage',()=>{delete state.salvaged[salvageSelect.value];});
 const projectSelect=document.createElement('select');projectSelect.setAttribute('aria-label','Test project');
 for(const project of Object.values(projects))projectSelect.add(new Option(project.name,project.id));
 body.append(projectSelect);
 tool('Complete Test Project',()=>{feedback=startWork(state,projects[projectSelect.value].location,projectSelect.value,{color:'paint-white',devtest:true});});
 tool('Complete Test Cleaning',()=>{for(const key of ['debris','garbage','graffiti','sanitize'])startWork(state,select.value,key,{devtest:true});});
 const testTask=document.createElement('select');testTask.setAttribute('aria-label','Community test task');
 for(const key of ['electrical','plumbing','heating','lock','paint','bed','bunk','install:double-bag','install:heater','install:planter','facility:garden','plant','harvest','cook']){
  testTask.add(new Option(key,key));
 }
 body.append(testTask);
 tool('Complete Community Test Task',()=>{feedback=startWork(state,select.value,testTask.value,{color:'paint-white',devtest:true});});
 tool('Set Test Crop Ready',()=>{const crop=phase(state).rooms[select.value]?.crop;if(crop)crop.ready=state.day;});
 tool('Reset Test Project',()=>{
  if(state.projects[projectSelect.value]){state.points-=projects[projectSelect.value].reward;delete state.projects[projectSelect.value];}
 });
 tool('Reset Economy Test State',()=>{
  if(confirm('Reset this save’s inventory, cash, salvage and projects?')){
   state.inventory=state.inventory.filter(item=>typeof item==='string');
   Object.assign(state,{cash:0,salvaged:{},points:0,projects:{},nextItem:1});
  }
 });
 text(body,JSON.stringify(state,null,2),'pre');
}
function showPanel(name){
 if(crossing||phase(state).results)return;
 el('panel-title').textContent=name;
 const body=el('panel-content');body.replaceChildren();
 if(name==='Map')directory(body);
 if(name==='Inventory'){
  text(body,'Cash: '+money(state.cash));
  if(!state.inventory.length)text(body,'Your inventory is empty.');
  const totals=new Map();
  for(const entry of state.inventory){
   const name=itemName(entry);
   totals.set(name,(totals.get(name)||0)+(entry?.quantity||1));
  }
  for(const [item,count] of totals)text(body,item+' ×'+count);
 }
 

 if(name==='Journal')text(body,state.objectives.join(' · ')||'Find shelter from the blizzard.');
 if(name==='Options'){
  const label=text(body,'Environmental effects','label');
  const settings=document.createElement('select');
  for(const [value,title] of [['full','Full Effects'],['reduced','Reduced Effects'],['off','Effects Off']]){
   settings.add(new Option(title,value));
  }
  settings.value=state.settings.effects||'full';
  settings.addEventListener('change',()=>update(()=>{state.settings.effects=settings.value;}));
  label.append(settings);
  button('Save Progress',()=>{feedback=save()?'Progress saved.':'Local saving is unavailable.';panel.close();render();},body);
  button('Reload Save',()=>{state=load(localStorage);recordLegacy(state);feedback='Local progress loaded.';panel.close();render();},body);
  button('DEVTOOLS',()=>showPanel('DEVTOOLS'),body);
  if(state.intro>=opening.length)button('End day early',community.confirmEnd,body);
 }
 if(name==='DEVTOOLS')devtools(body);
 if(!panel.open)panel.showModal();
}
for(const name of ['Map','Inventory','Restoration','Community','Journal','Options'])button(name,()=>name==='Restoration'?community.room(state.location):name==='Community'?community.community():showPanel(name),el('sidebar'));
el('close').addEventListener('click',()=>{if(!phase(state).results)panel.close();});
panel.addEventListener('cancel',event=>{if(phase(state).results)event.preventDefault();});
document.addEventListener('keydown',event=>{
 if(crossing||panel.open||event.altKey||event.ctrlKey||event.metaKey||event.repeat||['SELECT','INPUT','TEXTAREA'].includes(event.target.tagName))return;
 if(/^[1-9]$/.test(event.key))el('actions').children[Number(event.key)-1]?.click();
});
render();
