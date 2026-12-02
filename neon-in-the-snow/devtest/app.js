import {prepare,useArtwork} from './art.js';
import {mall,opening} from './data/mall.mjs?v=2';
import {key,fresh,load,move,back,cross,advance,artwork} from './state.mjs?v=2';

const el=id=>document.getElementById(id);
let state=load(localStorage), artRevision=0, activeArt, feedback='', crossing=false;
const panel=el('panel');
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
 if(crossing)return;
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
function render(){
 const room=mall[state.location], atOpening=state.intro<opening.length;
 const scene=atOpening?opening[state.intro]:null;
 document.body.dataset.era=state.era;
 document.body.dataset.intro=String(atOpening);
 document.body.dataset.effects=state.settings.effects||'full';
 el('art-viewport').dataset.preset=scene?.effects||(room.id==='storage'&&state.era==='future'?'portal':'none');
 el('status').textContent=atOpening?'DEVTEST':(state.era==='future'?'After the Fall':'1986')+' · Day '+state.day+' · DEVTEST';
 el('location').textContent=atOpening?scene.title:room.name+(state.inside?' · Interior':'');
 el('description').textContent=atOpening?scene.description:state.inside?room.eras[state.era].interior:room.eras[state.era].description;
 el('message').textContent=feedback;el('message').hidden=!feedback;
 showArt(scene?.art||artwork(room,state.era,state.inside,state.restoration[room.id]),atOpening?opening[state.intro+1]?.art:null);
 const actions=el('actions');actions.replaceChildren();
 const add=(label,action)=>button(label,()=>update(action),actions);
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
 if(room.store){
  if(!state.inside){add('Enter Store',()=>{state.inside=true;});add('Back',()=>back(state));return;}
  add('Inspect Store',()=>{feedback=state.era==='future'?'You look over the dark interior and its empty shelves.':'You take a closer look around the shop.';});
  add('Exit Store',()=>{state.inside=false;});
  if(room.id==='pizza')add('Employee Service Corridor',()=>move(state,'service'));
  return;
 }
 for(const id of room.links){
  if((id==='storage'&&!state.portal)||mall[id].eras[state.era].restricted)continue;
  const target=mall[id],label=target.store&&/^\d+$/.test(id)?id+' · '+target.name:target.name;
  add(label,()=>move(state,id));
 }
 if(room.id==='storage'&&state.portal)button('Enter Portal',()=>travelThroughPortal(false),actions);
 if(room.links.includes(state.history.at(-1)))add('Back',()=>back(state));
}
function directory(body){
 text(body,'Select a neighboring location to move. Other listings show where each location is on the mall directory.');
 for(const floor of [1,2]){
  const section=text(body,'','details');section.open=mall[state.location].floor===floor;
  text(section,floor===1?'Ground Floor':'Second Floor','summary');
  for(const room of Object.values(mall).filter(r=>r.floor===floor&&!r.privateRoom&&!r.eras[state.era].restricted)){
   const label=(/^\d+$/.test(room.id)?room.id+' · ':'')+room.name;
   if(state.intro>=opening.length&&mall[state.location].links.includes(room.id)&&(!mall[state.location].store||state.inside)){
    button(label,()=>{panel.close();update(()=>move(state,room.id));},section);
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
 const tool=(label,action)=>button(label,()=>{update(action);showPanel('DEVTOOLS');},actions);
 tool('Jump to Location',()=>{state.intro=opening.length;move(state,select.value,{jump:true});});
 tool('Switch Timeline',()=>{state.era=state.era==='future'?'past':'future';});
 tool('Unlock Portal',()=>{state.portal=true;});
 tool('Complete Opening',()=>{state.intro=opening.length;state.portal=true;});
 tool('Restart Opening',()=>{Object.assign(state,{intro:0,location:'entrance',era:'future',portal:false,inside:false,history:[]});});
 tool('Add $100 Test Cash',()=>{state.cash+=100;});
 const day=document.createElement('input');day.type='number';day.min='1';day.max='30';day.value=state.day;day.setAttribute('aria-label','Campaign day');body.append(day);
 tool('Set Day',()=>{state.day=Math.min(30,Math.max(1,Math.trunc(Number(day.value)||1)));});
 tool('Reset DEVTEST Save',()=>{if(confirm('Reset all Neon in the Snow DEVTEST progress?'))state=fresh();});
 text(body,JSON.stringify(state,null,2),'pre');
}
function showPanel(name){
 if(crossing)return;
 el('panel-title').textContent=name;
 const body=el('panel-content');body.replaceChildren();
 if(name==='Map')directory(body);
 if(name==='Inventory')text(body,state.inventory.length?state.inventory.join(', '):'Your inventory is empty.');
 if(name==='Restoration')text(body,'Restoration projects are planned for a later phase.');
 if(name==='Community')text(body,'Survivors and work assignments are planned for a later phase.');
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
  button('Reload Save',()=>{state=load(localStorage);feedback='Local progress loaded.';panel.close();render();},body);
  button('DEVTOOLS',()=>showPanel('DEVTOOLS'),body);
 }
 if(name==='DEVTOOLS')devtools(body);
 if(!panel.open)panel.showModal();
}
for(const name of ['Map','Inventory','Restoration','Community','Journal','Options'])button(name,()=>showPanel(name),el('sidebar'));
el('close').addEventListener('click',()=>panel.close());
document.addEventListener('keydown',event=>{
 if(crossing||panel.open||event.altKey||event.ctrlKey||event.metaKey||event.repeat||['SELECT','INPUT','TEXTAREA'].includes(event.target.tagName))return;
 if(/^[1-9]$/.test(event.key))el('actions').children[Number(event.key)-1]?.click();
});
render();
