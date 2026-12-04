/* Route 127 PLAYTEST. Journal entries supply every objective and progress count. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST'||!globalThis.Route127JournalFix)return;

const key='route127-playtest-quest-hud';
const prefs={enabled:true,collapsed:false};
try{
 const saved=JSON.parse(localStorage.getItem(key)||'{}');
 for(const flag of Object.keys(prefs))if(typeof saved[flag]==='boolean')prefs[flag]=saved[flag];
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
function draw(target,rows){
 const header=node('div','r127-quest-heading');
 const collapsed=prefs.collapsed;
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
 const index=Math.min(page,Math.max(0,totalPages-1));
 page=index;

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
 draw(hud,rows);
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
 panel.insertBefore(toggle,panel.querySelector('.traveler-button'));
 return result;
};
GraphicalUI.schedule();
})();
