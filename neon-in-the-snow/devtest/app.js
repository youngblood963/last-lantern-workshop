import {projects,colors,projectList,requirements,completed,hasMaterials,locationAllowed,restore} from './restoration.mjs';
import {items,salvage,buyers,retailers} from './data/items.mjs';
import {receive,money,itemName,scavenge,eligible,stock,offer,haggle,sell,purchase} from './economy.mjs';
import {prepare,useArtwork} from './art.js';
import {mall,opening} from './data/mall.mjs?v=2';
import {key,fresh,load,move,back,cross,advance,artwork} from './state.mjs?v=3';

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
 const sidebar=el('sidebar'),main=document.querySelector('main');
 if(!atOpening&&sidebar.parentElement!==main)main.prepend(sidebar);
 document.body.dataset.era=state.era;
 document.body.dataset.intro=String(atOpening);
 document.body.dataset.effects=state.settings.effects||'full';
 el('art-viewport').dataset.preset=scene?.effects||(room.id==='storage'&&state.era==='future'?'portal':'none');
 el('status').textContent=atOpening?'DEVTEST':(state.era==='future'?'After the Fall':'1986')+' · Day '+state.day+' · '+money(state.cash)+' · '+state.points+' RP · DEVTEST';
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
  actions.append(sidebar);
  return;
 }
 if(state.era==='future'&&projectList(room.id).some(project=>locationAllowed(state,project)))button('Restore Location',()=>restorationPanel(room.id),actions);
 if(room.store){
  if(!state.inside){add('Enter Store',()=>{state.inside=true;});add('Back',()=>back(state));return;}
  if(state.era==='past'&&buyers[room.id]){
   add('Talk to '+buyers[room.id],()=>{feedback=room.id==='107'?'Bring me something old with a little character.':'I can appraise jewelry, coins, and precious metals.';});
   button('Sell Valuables',()=>commerce('sell'),actions);
  }else if(state.era==='past'&&retailers[room.id]){
   add('Talk to Clerk',()=>{feedback=room.id==='106'?'Doing a little remodeling?':'Let me know if you’re looking for something.';});
   button('Browse Merchandise',()=>commerce('buy'),actions);
  }else add('Inspect Store',()=>{feedback=state.era==='future'?'You look over the dark interior and its empty shelves.':'You take a closer look around the shop.';});
  if(state.era==='future'&&salvage[room.id]&&!state.salvaged[room.id])add('Scavenge Store',()=>{feedback=scavenge(state);});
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
function commerce(mode,id){
 const selling=mode==='sell';
 showPanel(selling?'Sell Valuables':'Browse Merchandise');
 const body=el('panel-content');
 const change=()=>commerce(mode);
 let committed=false;
 const finish=message=>{
  if(committed||!panel.open)return;
  committed=true;panel.close();update(()=>{feedback=message();});
 };
 if(id===undefined){
  if(selling){
   const available=state.inventory.filter(entry=>eligible(state,entry));
   if(!available.length)text(body,'You have no valuables this shop can buy.');
   for(const entry of available)button(itemName(entry)+' — '+money(offer(entry)),()=>commerce(mode,entry.uid),body);
  }else for(const item of stock(state))button(item.name+' — '+money(item.price),()=>commerce(mode,item.id),body);
  return;
 }
 if(selling){
  const entry=state.inventory.find(item=>item?.uid===id);
  if(!eligible(state,entry)){change();return;}
  const item=items[entry.id];
  text(body,item.name,'h3');
  text(body,item.id==='guitar'?'The pawnbroker runs a hand along the guitar’s neck. “She’s seen better days, but I can do something with it.”':item.description);
  text(body,'Offer: '+money(offer(entry)));
  button('Accept Offer — '+money(offer(entry)),()=>finish(()=>sell(state,id)),body);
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
  const buy=button('Purchase',()=>{
   if(quantity.reportValidity()&&quantity.value!=='')finish(()=>purchase(state,id,Number(quantity.value)));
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

function restorationPanel(location,id){
 showPanel(location?mall[location].name+' Restoration':'Restoration Projects');
 const body=el('panel-content');
 const available=location?projectList(location):Object.values(projects);
 if(!id){
  if(location)body.replaceChildren();
  text(body,'Restoration Points: '+state.points);
  for(const project of available){
   const done=completed(state,project),ready=hasMaterials(state,project);
   const color=done?.color?items[done.color].name:'';
   const status=done?'Completed'+(color?' · '+color:''):ready?'Available':'Materials Required';
   button(project.name+' — '+status,()=>restorationPanel(location,project.id),body);
  }
  return;
 }
 const project=projects[id],done=completed(state,project);
 body.replaceChildren();
 text(body,project.name,'h3');text(body,project.description);
 text(body,'Reward: '+project.reward+' Restoration Points');
 if(done)text(body,'Completed'+(done.color?' · '+items[done.color].name:''));
 const requirementsList=text(body,'','ul');
 let selection;
 if(project.paint&&!done){
  const label=text(body,'Select Paint','label');selection=document.createElement('select');
  selection.add(new Option('Choose a color',''));
  for(const item of colors)selection.add(new Option(item.name,item.id));
  label.append(selection);
 }
 const finish=button('Complete Project',()=>{
  panel.close();
  update(()=>{feedback=restore(state,id,selection?.value);});
 },body);
 finish.hidden=Boolean(done)||!locationAllowed(state,project);
 function refresh(){
  requirementsList.replaceChildren();
  for(const row of requirements(state,project,selection?.value||done?.color))
   text(requirementsList,row.name+' · '+row.have+'/'+row.count+' '+(row.have>=row.count?'available':'missing')+(!row.consumed?' · reusable or prerequisite':''),'li');
  finish.disabled=!hasMaterials(state,project,selection?.value)||(Boolean(project.paint)&&!selection?.value);
 }
 selection?.addEventListener('change',refresh);refresh();
 button('Back',()=>restorationPanel(location),body);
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
 tool('Add $100 Test Cash',()=>{state.cash+=10000;});
 const day=document.createElement('input');day.type='number';day.min='1';day.max='30';day.value=state.day;day.setAttribute('aria-label','Campaign day');body.append(day);
 tool('Set Day',()=>{state.day=Math.min(30,Math.max(1,Math.trunc(Number(day.value)||1)));});
 tool('Reset DEVTEST Save',()=>{if(confirm('Reset all Neon in the Snow DEVTEST progress?'))state=fresh();});
 const itemSelect=document.createElement('select');itemSelect.setAttribute('aria-label','Test item');
 for(const item of Object.values(items).filter(item=>!item.product))itemSelect.add(new Option(item.name,item.id));
 body.append(itemSelect);tool('Add Test Item',()=>receive(state,itemSelect.value));
 const salvageSelect=document.createElement('select');salvageSelect.setAttribute('aria-label','Salvage location');
 for(const id of Object.keys(salvage))salvageSelect.add(new Option(mall[id].name,id));
 body.append(salvageSelect);tool('Reset Selected Salvage',()=>{delete state.salvaged[salvageSelect.value];});
 const projectSelect=document.createElement('select');projectSelect.setAttribute('aria-label','Test project');
 for(const project of Object.values(projects))projectSelect.add(new Option(project.name,project.id));
 body.append(projectSelect);
 tool('Complete Test Project',()=>{feedback=restore(state,projectSelect.value,'paint-white',{devtest:true});});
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
 if(crossing)return;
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
for(const name of ['Map','Inventory','Restoration','Community','Journal','Options'])button(name,()=>name==='Restoration'?restorationPanel():showPanel(name),el('sidebar'));
el('close').addEventListener('click',()=>panel.close());
document.addEventListener('keydown',event=>{
 if(crossing||panel.open||event.altKey||event.ctrlKey||event.metaKey||event.repeat||['SELECT','INPUT','TEXTAREA'].includes(event.target.tagName))return;
 if(/^[1-9]$/.test(event.key))el('actions').children[Number(event.key)-1]?.click();
});
render();
