import {mall,opening} from './data/mall.mjs';
import {key,fresh,load,move,back,cross,advance,artwork} from './state.mjs';

const el=id=>document.getElementById(id);
let state=load(localStorage), artRevision=0, activeArt, pendingImage, feedback='';
const panel=el('panel');
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));return true;}
 catch{return false;}
}
function update(action){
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
function showArt(source){
 if(source===activeArt)return;
 activeArt=source;
 const revision=++artRevision;
 if(pendingImage){pendingImage.onload=pendingImage.onerror=null;pendingImage.removeAttribute('src');pendingImage=null;}
 el('scene').querySelector('img')?.remove();
 el('art-status').textContent=source?'Loading artwork…':'';
 if(!source)return;
 const image=new Image();
 pendingImage=image;
 image.alt='';image.decoding='async';image.fetchPriority='high';
 image.onload=()=>{
  if(revision!==artRevision)return;
  pendingImage=null;el('art-status').textContent='';el('scene').prepend(image);
 };
 image.onerror=()=>{
  if(revision!==artRevision)return;
  pendingImage=null;el('art-status').textContent='Artwork unavailable';
 };
 image.src=source;
}
function render(){
 const room=mall[state.location], atOpening=state.intro<opening.length;
 document.body.dataset.era=state.era;
 el('status').textContent=(state.era==='future'?'After the Fall':'1986')+' · Day '+state.day+' · DEVTEST';
 el('location').textContent=atOpening?opening[state.intro][0]:room.name+(state.inside?' · Interior':'');
 el('description').textContent=atOpening?opening[state.intro][1]:state.inside?room.eras[state.era].interior:room.eras[state.era].description;
 el('message').textContent=feedback;el('message').hidden=!feedback;
 showArt(atOpening?opening[state.intro][4]:artwork(room,state.era,state.inside,state.restoration[room.id]));
 const actions=el('actions');actions.replaceChildren();
 const add=(label,action)=>button(label,()=>update(action),actions);
 if(atOpening){add(opening[state.intro][2],()=>advance(state));return;}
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
 if(room.id==='storage'&&state.portal)add('Enter Portal',()=>cross(state));
 if(state.previous&&room.links.includes(state.previous))add('Back',()=>back(state));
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
 tool('Restart Opening',()=>{Object.assign(state,{intro:0,location:'entrance',era:'future',portal:false,inside:false,previous:null});});
 tool('Add $100 Test Cash',()=>{state.cash+=100;});
 const day=document.createElement('input');day.type='number';day.min='1';day.max='30';day.value=state.day;day.setAttribute('aria-label','Campaign day');body.append(day);
 tool('Set Day',()=>{state.day=Math.min(30,Math.max(1,Math.trunc(Number(day.value)||1)));});
 tool('Reset DEVTEST Save',()=>{if(confirm('Reset all Neon in the Snow DEVTEST progress?'))state=fresh();});
 text(body,JSON.stringify(state,null,2),'pre');
}
function showPanel(name){
 el('panel-title').textContent=name;
 const body=el('panel-content');body.replaceChildren();
 if(name==='Map')directory(body);
 if(name==='Inventory')text(body,state.inventory.length?state.inventory.join(', '):'Your inventory is empty.');
 if(name==='Restoration')text(body,'Restoration projects are planned for a later phase.');
 if(name==='Community')text(body,'Survivors and work assignments are planned for a later phase.');
 if(name==='Journal')text(body,state.objectives.join(' · ')||'Find shelter from the blizzard.');
 if(name==='Options'){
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
 if(panel.open||event.altKey||event.ctrlKey||event.metaKey||event.repeat||['SELECT','INPUT','TEXTAREA'].includes(event.target.tagName))return;
 if(/^[1-9]$/.test(event.key))el('actions').children[Number(event.key)-1]?.click();
});
render();
