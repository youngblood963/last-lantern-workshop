/* Route 127 DEVTEST. Journal entries supply every objective and progress count. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='DEVTEST'||!globalThis.Route127JournalFix)return;

const key='route127-devtest-quest-hud';
const controls=[
 ['x','Horizontal inset (%)',2,0,65,1],
 ['y','Vertical inset (%)',3,0,40,1],
 ['scale','Overall size (%)',100,70,125,5],
 ['text','Text size (px)',12,11,16,1],
 ['opacity','Background opacity (%)',72,0,100,5]
];
const defaults={enabled:true,collapsed:false,...Object.fromEntries(controls.map(([id,,value])=>[id,value]))};
const prefs={...defaults};
try{
 const saved=JSON.parse(localStorage.getItem(key)||'{}');
 for(const flag of ['enabled','collapsed'])if(typeof saved[flag]==='boolean')prefs[flag]=saved[flag];
 for(const [id,,,min,max] of controls)
  if(Number.isFinite(saved[id]))prefs[id]=Math.min(max,Math.max(min,saved[id]));
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}}
const node=(tag,cls,text)=>GraphicalUI.node(tag,cls,text);
const button=(text,action,cls)=>GraphicalUI.button(text,action,cls);
const hud=node('aside','r127-quest-hud');
hud.setAttribute('aria-label','Active quests');
let page=0,signature='';

function openEntry(id){
 if(document.querySelector('dialog[open]'))return;
 openInterface('quests',id);
}
function style(target,settings){
 for(const [name,val] of Object.entries({
  x:settings.x+'%',y:settings.y+'%',size:settings.scale/100,
  text:settings.text+'px',opacity:settings.opacity/100
 }))target.style.setProperty('--quest-'+name,val);
}
function draw(target,rows,preview=false){
 const header=node('div','r127-quest-heading');
 const collapsed=!preview&&prefs.collapsed;
 const toggle=button(collapsed?'Quests ▸':'Quests ▾',()=>{
  prefs.collapsed=!prefs.collapsed;
  save();
  sync();
  hud.querySelector('.r127-quest-toggle')?.focus();
 },'r127-quest-toggle');
 toggle.setAttribute('aria-expanded',String(!collapsed));
 header.append(toggle);
 target.replaceChildren(header);
 if(collapsed)return;

 const main=rows.find(row=>row.main);
 const others=rows.filter(row=>row!==main);
 const perPage=main?1:2;
 const totalPages=Math.ceil(others.length/perPage);
 const index=preview?0:Math.min(page,Math.max(0,totalPages-1));
 if(!preview)page=index;

 if(totalPages>1){
  const next=button((index+1)+'/'+totalPages+' ›',()=>{
   page=(index+1)%totalPages;
   sync();
   hud.querySelector('.r127-quest-next')?.focus();
  },'r127-quest-next');
  next.setAttribute('aria-label','Show more objectives, page '+(index+1)+' of '+totalPages);
  header.append(next);
 }
 const shown=others.slice(index*perPage,(index+1)*perPage);
 if(main)shown.unshift(main);
 for(const row of shown){
  const objective=row.summary||row.details[0]||row.title;
  const entry=button('',()=>openEntry(row.id),'r127-quest-row');
  entry.title=row.title+' — '+objective;
  entry.setAttribute('aria-label',(row.main?'Main quest: ':'Side quest: ')+entry.title);
  entry.append(node('span','r127-quest-kind',row.main?'Main quest':row.title),
   node('span','r127-quest-objective',objective));
  if(row.main)entry.dataset.main='true';
  target.append(entry);
 }
}
function sync(){
 const e=GraphicalUI.element;
 if(!e)return;
 if(!prefs.enabled||e.frame.hidden||e.figure.hidden||!player.flags.interfaceUnlocked||
    document.body.classList.contains('traveler-panel-open')||stage==='mercy'&&mercyLocation==='casinoGame'||
    /^(?:r18Maze|r18Arena|r18Scrap|r18Dice|r18Rps|r18Rat|r18Tournament|r6Casino|deadMansDraw|sunkenChapel|casino|interfaceSave)/i.test(stage)){
  hud.hidden=true;
  return;
 }
 const rows=Route127JournalFix.build('active');
 hud.hidden=!rows.length;
 if(!rows.length)return;
 if(hud.parentNode!==e.figure)e.figure.append(hud);
 const next=JSON.stringify([rows.map(({id,title,details,summary,main})=>[id,title,summary||details[0],main]),prefs,page]);
 if(signature===next)return;
 signature=next;
 style(hud,prefs);
 draw(hud,rows);
}

function editor(parent){
 const box=node('section','r127-quest-editor');
 const previewScene=node('div','r127-quest-preview');
 const preview=node('aside','r127-quest-hud');
 preview.inert=true;
 previewScene.append(preview);
 const values={...prefs};
 const asset=GraphicalUI.element?.img;
 if(asset?.naturalWidth)previewScene.style.backgroundImage='url('+JSON.stringify(asset.currentSrc||asset.src)+')';
 const rows=Route127JournalFix.build('active');
 draw(preview,rows.length?rows:[{id:'sample',title:'Head to Solace',summary:'Reach Solace and find shelter.',main:true}],true);
 const inputs=controls.map(([id,label,,min,max,step])=>{
  const wrap=node('label','r127-quest-control',label);
  const input=node('input');
  Object.assign(input,{type:'range',min,max,step,value:values[id]});
  const amount=node('output','',String(input.value));
  input.addEventListener('input',()=>{
   values[id]=Number(input.value);
   amount.value=input.value;
   style(preview,values);
  });
  wrap.append(input,amount);
  box.append(wrap);
  return {id,input,amount};
 });
 style(preview,values);
 box.prepend(previewScene);
 const actions=node('div','r127-quest-editor-actions');
 const notice=node('span','');
 notice.setAttribute('role','status');
 actions.append(button('Save placement',()=>{
  for(const {id} of inputs)prefs[id]=values[id];
  save();
  notice.textContent='Saved.';
 },'traveler-button'),button('Reset defaults',()=>{
  for(const {id,input,amount} of inputs){
   values[id]=defaults[id];
   amount.value=input.value=defaults[id];
  }
  style(preview,values);
  notice.textContent='Defaults previewed.';
 },'traveler-button'),notice);
 box.append(actions);
 parent.append(box);
}

const graphSync=GraphicalUI.sync;
GraphicalUI.sync=function(...args){
 const result=graphSync.apply(this,args);
 sync();
 return result;
};
const options=TravelerPanels.options;
TravelerPanels.options=function(...args){
 const result=options.apply(this,args);
 if(this.which!=='options')return result;
 const panel=this.body.querySelector('.traveler-detail');
 if(!panel)return result;
 const label=()=> 'Quest HUD: '+(prefs.enabled?'ON':'OFF');
 const toggle=this.button(label(),()=>{
  prefs.enabled=!prefs.enabled;
  toggle.textContent=label();
  toggle.setAttribute('aria-pressed',String(prefs.enabled));
  save();
  sync();
 });
 toggle.setAttribute('aria-pressed',String(prefs.enabled));
 const adjust=this.button('Quest HUD Placement',()=>{
  panel.querySelector('.r127-quest-editor')?.remove();
  editor(panel);
  panel.querySelector('.r127-quest-editor input')?.focus();
 });
 const controlsRow=node('div','r127-quest-options');
 controlsRow.append(toggle,adjust);
 panel.insertBefore(controlsRow,panel.querySelector('.traveler-button'));
 return result;
};
GraphicalUI.schedule();
})();
