/* DEVTEST only — Workbench recipe drawers and permanent equipment upgrading. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST'||!location.pathname.includes('/route127/playtest/'))return;
const tiers=[1,.75,.5,.25,.1],costs=[2,4,6,8,10],minutes=[1,5,10,20,40];
const mats=r=>({Cloth:r.cloth||0,'Scrap Metal':r.scrap||0,Wire:r.wire||0,'Uncommon Electrical Parts':r.parts||0,'Tempered Steel':r.tempered||0,'Small Animal Bones':r.smallBones||0,'Animal Bones':r.bones||0,'Explosive Components':r.explosives||0,'Animal Hide':r.hide||0,...(r.materials||{})});
const state={tab:'Craft',selected:null,upgrade:null,open:false,foodSelections:{}};
const baseName=name=>String(name||'').replace(/ \+[1-5]$/,'');
const level=name=>Number(String(name||'').match(/ \+([1-5])$/)?.[1]||0);
/* Presentation only: never alter inventory keys, GEAR lookups, saves or upgrade identifiers. */
const displayName=name=>String(name||'').replace(/\s*\(L\d{1,3}\s+(?:COMMON|UNCOMMON|RARE|EPIC|LEGENDARY)\)/gi,'').trim();
const rarityColor={common:'#e5e7eb',uncommon:'#22c55e',rare:'#3b82f6',epic:'#a855f7',legendary:'#f97316'};
function equipmentRarity(name){
 const canonical=GEAR[name]?.rarity;
 const legacy=String(name||'').match(/\(L\d{1,3}\s+(COMMON|UNCOMMON|RARE|EPIC|LEGENDARY)\)/i)?.[1];
 return String(canonical||legacy||'common').toLowerCase();
}
function styledEquipment(parent,tag,name,suffix=''){
 const node=el(parent,tag,displayName(name)+suffix);
 node.style.color=rarityColor[equipmentRarity(name)]||rarityColor.common;
 return node;
}

function records(){return player.flags.r127EquipmentUpgrades||(player.flags.r127EquipmentUpgrades={});}
function hydrate(){
 EquipmentMods.hydrate();
 const rec=records();
 for(const [name,entry] of Object.entries(rec)){
  const base=GEAR[entry.base];if(!base||!['weapon','armor'].includes(base.type))continue;
  const gear={...base,...(base.type==='weapon'?{min:base.min+entry.bonus,max:base.max+entry.bonus}:{def:base.def+entry.bonus})};
  if(EquipmentMods.hasInstance(name))Object.defineProperty(GEAR,name,{value:gear,enumerable:false,writable:true,configurable:true});
  else GEAR[name]=gear;
 }
}
function inventory(){
 hydrate();
 const out=[];
 for(const kind of ['weapon','armor']){
  const name=player[kind];if(name&&GEAR[name]?.type===kind)out.push({name,kind,equipped:true});
 }
 for(const item of player.pack||[])if(['weapon','armor'].includes(item.type)&&GEAR[item.name]?.type===item.type)
  out.push({name:item.name,kind:item.type,equipped:false,item});
 return out;
}
function have(name){return typeof r6MaterialCount==='function'?r6MaterialCount(name):0;}
function consume(name,qty){return typeof r6ConsumeMaterial==='function'?r6ConsumeMaterial(name,qty):false;}
function ready(r){
 if(r.minLevel&&player.level<r.minLevel)return false;
 if(player.bolts<(r.bolts||0))return false;
 if(Object.entries(mats(r)).some(([n,q])=>q>have(n)))return false;
 if(r.questInputs&&Object.entries(r.questInputs).some(([n,q])=>CorvetteRestoration.count(n)<q))return false;
 if(r.basicTent&&!r18ExactTent('Tent'))return false;
 if(r.food&&r.food.some(kind=>!r18FoodOptions(r,kind).length))return false;
 return true;
}
const css=document.createElement('style');css.textContent=`
.r127-bench-shade{position:fixed;inset:0;z-index:9999;background:#050403bb;display:flex;align-items:center;justify-content:center;padding:12px}
.r127-bench-panel{box-sizing:border-box;width:min(760px,96vw);max-height:90dvh;overflow:auto;color:#f1ddbd;background:linear-gradient(130deg,#251b15ec,#0b0c0cef),url('../devtest/assets/locations/crafting_workbench.png') center/cover;border:16px solid transparent;border-image:url('assets/ui/rust-frame.svg') 24 stretch;box-shadow:0 15px 65px #000, inset 0 0 50px #000;border-radius:8px;padding:18px;font-family:Georgia,serif}
.r127-bench-panel h2{margin:0 0 12px;color:#e5a563;text-transform:uppercase;letter-spacing:2px}
.r127-bench-panel h3{color:#ffcb88}
.r127-bench-tabs,.r127-bench-actions{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
.r127-bench-panel button,.r127-bench-panel select{background:#241b16;color:#f3d6a7;border:1px solid #9c6637;border-radius:4px;padding:10px;cursor:pointer;font-size:14px}
.r127-bench-panel button:disabled{opacity:.4;cursor:not-allowed}
.r127-bench-panel button.active,.r127-bench-panel button.primary{background:#75421f;color:#fff}
.r127-bench-panel .good{color:#58e58c;font-weight:bold}.r127-bench-panel .bad{color:#ff6767;font-weight:bold}
.r127-bench-panel .r127-bench-list{display:flex;flex-direction:column;gap:5px;max-height:22dvh;overflow:auto}
.r127-bench-panel .r127-bench-list button{text-align:left}
.r127-bench-panel .r127-bench-detail{padding:12px;background:#090807c9;border:1px solid #72512f;min-height:90px}
.r127-bench-panel .r127-bench-row{padding:4px 0}
.r127-bench-panel .r127-bench-food-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:9px 0}
.r127-bench-panel .r127-bench-food-row label{min-width:85px;text-transform:capitalize;color:#ffcb88}
.r127-bench-panel .r127-bench-food-row select{flex:1;min-width:180px;max-width:100%}
.r127-bench-panel,.r127-bench-panel *{scrollbar-width:thin;scrollbar-color:#79553b #15100c}
.r127-bench-panel ::-webkit-scrollbar{width:10px;height:10px}
.r127-bench-panel ::-webkit-scrollbar-track{background:#15100c;border:1px solid #4b3425}
.r127-bench-panel ::-webkit-scrollbar-thumb{background:linear-gradient(90deg,#593a27,#9c6335,#593a27);border:1px solid #b17945;border-radius:3px}
.r127-bench-panel ::-webkit-scrollbar-thumb:hover{background:#b4743c}

`;document.head.append(css);
let shade=null;
function button(parent,label,fn,disabled=false,klass=''){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.className=klass;b.addEventListener('click',fn);parent.append(b);return b}
function el(parent,tag,text,klass=''){const n=document.createElement(tag);n.textContent=text;n.className=klass;parent.append(n);return n}
function close(){shade?.remove();shade=null;state.open=false}
function open(tab='Craft'){state.tab=tab;state.modify=null;state.removing=false;state.confirmRemoval=false;state.open=true;draw()}
function draw(){
 if(!state.open||stage!=='r11Craft'){close();return}
 hydrate();shade?.remove();shade=document.createElement('div');shade.className='r127-bench-shade';
 shade.addEventListener('click',e=>{if(e.target===shade)close()});
 const panel=document.createElement('section');panel.className='r127-bench-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Workbench '+state.tab);shade.append(panel);document.body.append(shade);
 el(panel,'h2',"Workbench — "+state.tab);
 const tabs=el(panel,'div','','r127-bench-tabs');
 for(const tab of ['Craft','Upgrade','Modify'])button(tabs,tab,()=>{state.tab=tab;state.selected=null;state.upgrade=null;state.modify=null;draw()},false,tab===state.tab?'active':'');
 button(tabs,'Close',close);
 if(state.tab==='Upgrade'){drawUpgrade(panel);return}
 if(state.tab==='Modify'){drawModify(panel);return}
 const category=['consumable','material','supply','tool','quest'];
 const keys=Object.keys(CRAFT_RECIPES).filter(k=>r11Learned(k)&&category.includes(CRAFT_RECIPES[k].type)&&k!=='pipe');
 const list=el(panel,'div','','r127-bench-list');
 for(const key of keys)button(list,CRAFT_RECIPES[key].name,()=>{state.selected=key;draw()},false,state.selected===key?'active':'');
 if(!keys.length)el(panel,'p','No learned recipes in this category.');
 const key=keys.includes(state.selected)?state.selected:keys[0],r=CRAFT_RECIPES[key];
 if(!r)return;
 const detail=el(panel,'div','','r127-bench-detail');
 el(detail,'h3',r.name);
 const gear=GEAR[r.name],desc=gear?.type==='weapon'?'Attack '+gear.min+'–'+gear.max:gear?.type==='armor'?'Defense '+gear.def:r.type==='consumable'?'Consumable item':r.type==='material'?'Crafting material':'Craftable '+r.type;
 el(detail,'p',desc+(r.minLevel?' · Level '+r.minLevel+' required':''));
 const seconds=r11CraftSeconds(r);
 el(detail,'p','Time: '+String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')+' · Success: '+Math.round(r.chance*100)+'%');
 for(const [name,q] of Object.entries(mats(r)))if(q){const n=have(name);el(detail,'div',name+' — '+n+'/'+q,n>=q?'good':'bad')}
 for(const [name,q]of Object.entries(r.questInputs||{})){const n=CorvetteRestoration.count(name);el(detail,'div',name+' — '+n+'/'+q,n>=q?'good':'bad')}
 if(r.basicTent)el(detail,'div','Tent — '+(r18ExactTent('Tent')?'1/1':'0/1'),r18ExactTent('Tent')?'good':'bad');
 if(r.bolts){el(detail,'div','Bolts — '+player.bolts+'/'+r.bolts,player.bolts>=r.bolts?'good':'bad')}
 if(r.food)for(const kind of r.food){
  const stock=r18FoodOptions(r,kind),amount=r18FoodAmount(r,kind);
  const available=stock.map(([name])=>name);
  const row=el(detail,'div','','r127-bench-food-row');
  const label=el(row,'label',kind+(amount>1?' (×'+amount+' required)':''));
  const select=document.createElement('select');
  select.setAttribute('aria-label',kind+' ingredient');
  label.htmlFor='r127-bench-'+kind;
  select.id='r127-bench-'+kind;
  const names=state.foodSelections[key]||(state.foodSelections[key]={});
  if(!available.includes(names[kind]))names[kind]=available[0]||'';
  if(!available.length){
   const option=document.createElement('option');option.textContent='No eligible '+kind+' in backpack';option.value='';select.append(option);
   el(detail,'p','Requires '+amount+' eligible '+kind+' to craft this recipe.','bad');
  }else for(const [name,qty] of stock){
   const option=document.createElement('option');option.textContent=name+' (×'+qty+' available'+(amount>1?', ×'+amount+' required':'')+')';
   option.value=name;option.selected=name===names[kind];select.append(option);
  }
  select.disabled=!available.length;
  select.addEventListener('change',()=>{names[kind]=select.value});
  row.append(select);
 }
 if(player.flags.v49MurphyJob)el(detail,'p','A craft is already running. Collect it before starting another.','bad');
 const actions=el(detail,'div','','r127-bench-actions');
 button(actions,'Craft',()=>{
  if(!ready(r)||player.flags.v49MurphyJob){draw();return;}
  if(r.food){
   const selected=state.foodSelections[key]||{};
   if(r.food.some(kind=>!r18FoodOptions(r,kind).some(([name])=>name===selected[kind]))){draw();return;}
   close();
   // Start and complete the existing canonical food-selection transaction.
   // Its final confirmation rechecks inventory, recipe gates, and quantities,
   // then commits materials and the normal timed crafting job.
   r11CraftCommand('craft '+r.name.toLowerCase());
   if(player.flags.r18FoodDraft?.key!==key){GraphicalUI.schedule();return;}
   for(const kind of r.food){
    r11CraftCommand('select '+kind+' — '+selected[kind].toLowerCase());
   }
   r11CraftCommand('confirm ingredients');
  }else{
   close();
   r11CraftCommand('craft '+r.name.toLowerCase());
  }
  if(typeof GraphicalUI!=='undefined')GraphicalUI.schedule();
 },!ready(r)||!!player.flags.v49MurphyJob,'primary');
 button(actions,'Back to Workbench',close);
}
function installedLabel(entry){
 const key=EquipmentMods.installed(entry.name);
 return key?EquipmentMods.catalog[key].name:'None';
}
function drawModify(panel){
 const entries=inventory(),list=el(panel,'div','','r127-bench-list');
 el(panel,'h3','Equipment Modifications');
 button(panel,state.removing?'Install or Replace':'Remove Modification',()=>{
  state.removing=!state.removing;state.modify=null;state.confirmRemoval=false;draw();
 });
 const available=state.removing?entries.filter(entry=>EquipmentMods.installed(entry.name)):entries;
 for(const entry of available)button(list,displayName(entry.name)+(entry.equipped?' (EQUIPPED)':'')+
  (state.removing?' — '+installedLabel(entry):''),()=>{state.modify=entry;state.confirmRemoval=false;draw();});
 if(!available.length){el(panel,'p',state.removing?'No equipment has an installed modification.':'No owned weapons or armor.');return;}
 const target=state.modify;
 if(!target){el(panel,'p','Select equipment.');return;}
 const detail=el(panel,'div','','r127-bench-detail');
 el(detail,'h3',displayName(target.name));
 el(detail,'p','Installed modification: '+installedLabel(target));
 if(state.removing){
  if(!state.confirmRemoval){
   button(detail,'Remove '+installedLabel(target),()=>{state.confirmRemoval=true;draw();});
  }else{
   el(detail,'p','Removal is free. The modification will be destroyed and no materials will be returned.');
   button(detail,'Confirm Removal',()=>{
    const result=EquipmentMods.remove(target);
    state.removing=false;state.modify=null;state.confirmRemoval=false;draw();
    const root=shade?.querySelector('.r127-bench-panel');
    if(root)el(root,'p',result);
   });
   button(detail,'Cancel',()=>{state.confirmRemoval=false;draw();});
  }
  return;
 }
 const choices=EquipmentMods.options(target.name);
 if(!choices.length)el(detail,'p','No compatible learned modifications.');
 for(const choice of choices){
  el(detail,'h3',choice.name);
  el(detail,'p',choice.effect);
  const cost=EquipmentMods.cost(choice);
  for(const row of cost)el(detail,'div',row.name+' — '+row.have+'/'+row.qty,row.have>=row.qty?'good':'bad');
  const current=EquipmentMods.installed(target.name);
  button(detail,current?'Replace with '+choice.name:'Craft and install '+choice.name,()=>{
   const result=EquipmentMods.install(target,choice.key);state.modify=null;draw();
   const root=shade?.querySelector('.r127-bench-panel');
   if(root)el(root,'p',result);
  },current===choice.key||cost.some(row=>row.have<row.qty));
 }
}
function saveUpgrade(){updateHud();if(typeof v49Autosave==='function')v49Autosave()}
function finishUpgrade(job){
 const selected=inventory().find(x=>x.name===job.name&&x.kind===job.kind&&x.equipped===job.equipped);
 // Keep the job until its exact item can be resolved; never lose equipment on a full backpack.
 if(!selected)return 'Upgrade finished, but the original equipment is not available. Restore it to collect.';
 if(job.success&&!selected.equipped&&selected.item.qty>1&&packSlotsUsed()>=player.packMax)
  return 'Upgrade finished. Free one pack slot to collect the upgraded piece.';
 let message;
 if(job.success){
  const name=baseName(job.name)+' +'+(job.level+1),old=records()[job.name];
  records()[name]={base:old?.base||baseName(job.name),bonus:(old?.bonus||0)+job.bonus};
  hydrate();
  if(selected.equipped)player[selected.kind]=name;
  else if(Number(selected.item.qty||1)>1){selected.item.qty--;player.pack.push({name,qty:1,type:selected.kind,...(selected.item.stolen?{stolen:true}:{})})}
  else selected.item.name=name;
  message='SUCCESS! '+displayName(job.name)+' upgraded to '+displayName(name)+' (+'+job.bonus+' '+(job.kind==='weapon'?'Attack':'Defense')+').'+(job.level===4?' FULLY UPGRADED!':'');
 }else message='FAILED! '+displayName(job.name)+' upgrade failed. Your equipment is unchanged and has been returned. Materials were consumed.';
 delete player.flags.r127UpgradeJob;saveUpgrade();return message;
}
function startUpgrade(entry){
 const lv=level(entry.name),material=entry.kind==='weapon'?'Scrap Metal':'Cloth';
 if(lv>=5||player.flags.r127UpgradeJob||!inventory().some(x=>x.name===entry.name&&x.kind===entry.kind&&x.equipped===entry.equipped)||!consume(material,costs[lv]))return false;
 player.flags.r127UpgradeJob={name:entry.name,kind:entry.kind,equipped:entry.equipped,level:lv,success:Math.random()<tiers[lv],bonus:1+Math.floor(Math.random()*3),endsAt:Date.now()+minutes[lv]*60000};
 saveUpgrade();return true;
}
function drawUpgrade(panel){
 const job=player.flags.r127UpgradeJob;
 if(job){
  const remaining=Math.max(0,Math.ceil((job.endsAt-Date.now())/1000));
  const detail=el(panel,'div','','r127-bench-detail');
  styledEquipment(detail,'h3',job.name,' — Upgrade +'+(job.level+1));
  if(remaining){
   el(detail,'p','UPGRADE IN PROGRESS — '+String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0')+' remaining.');
   el(detail,'p','Equipment remains yours. Materials have already been consumed.');
   setTimeout(()=>{if(state.open&&state.tab==='Upgrade')draw()},Math.min(1000,remaining*1000));
  }else{
   el(detail,'p','UPGRADE COMPLETE — Result ready!');
   button(detail,'Collect Result',()=>{const message=finishUpgrade(job);draw();const d=shade?.querySelector('.r127-bench-panel');if(d)el(d,'p',message,message.startsWith('SUCCESS')?'good':'bad')},false,'primary');
  }
  return;
 }
 const entries=inventory(),list=el(panel,'div','','r127-bench-list');
 for(let i=0;i<entries.length;i++){const e=entries[i];(()=>{const b=button(list,displayName(e.name)+(e.equipped?' (EQUIPPED)':''),()=>{state.upgrade=i;draw()},false,state.upgrade===i?'active':'');b.style.color=rarityColor[equipmentRarity(e.name)]||rarityColor.common})()}
 if(!entries.length){el(panel,'p','No weapons or armor available.');return}
 const index=Number.isInteger(state.upgrade)&&entries[state.upgrade]?state.upgrade:0,e=entries[index],lv=level(e.name),g=GEAR[e.name],material=e.kind==='weapon'?'Scrap Metal':'Cloth',cost=costs[lv],chance=tiers[lv],detail=el(panel,'div','','r127-bench-detail');
 styledEquipment(detail,'h3',e.name,e.equipped?' — Equipped':'');
 el(detail,'p',e.kind==='weapon'?'Attack: '+g.min+'–'+g.max:'Defense: '+g.def);
 if(lv>=5){el(detail,'h3','FULLY UPGRADED — MAXIMUM LEVEL REACHED','good');return}
 el(detail,'p','Next: +'+(lv+1)+' · Time: '+minutes[lv]+' minute'+(minutes[lv]===1?'':'s')+' · Success chance: '+Math.round(chance*100)+'% · On success: +1–3 '+(e.kind==='weapon'?'Attack':'Defense'));
 el(detail,'div',material+' — '+have(material)+'/'+cost,have(material)>=cost?'good':'bad');
 el(detail,'p','Materials are consumed on every attempt. Failure leaves the equipment and its current stats unchanged.');
 const actions=el(detail,'div','','r127-bench-actions');
 button(actions,'Start Upgrade',()=>{
  startUpgrade(e);draw();
 },have(material)<cost,'primary');
}
globalThis.r127HydrateUpgrades=hydrate;
let textTab=null,textTarget=null,textEntries=[],textConfirmRemoval=false;
function textWorkbench(){
 add('WORKBENCH — '+textTab.toUpperCase(),'place');
 const job=player.flags.r127UpgradeJob;
 if(textTab==='Upgrade'&&job){
  const remaining=Math.max(0,Math.ceil((job.endsAt-Date.now())/1000));
  add(remaining?job.name+' — '+remaining+' seconds remaining.':job.name+' — ready to collect.','system');
  return r5DirectChoices([...(remaining?['CHECK UPGRADE']:['COLLECT UPGRADE']),'BACK']);
 }
 if(!textTarget){
  textEntries=inventory().filter(entry=>textTab!=='Remove'||EquipmentMods.installed(entry.name));
  if(!textEntries.length)add('No owned weapons or armor.','system');
  return r5DirectChoices([...textEntries.map((entry,i)=>'SELECT EQUIPMENT '+(i+1)+' — '+displayName(entry.name)+(entry.equipped?' (EQUIPPED)':'')+(textTab==='Remove'?' — '+installedLabel(entry):'')),...(textTab==='Modify'?['REMOVE MODIFICATION']:[]),'BACK']);
 }
 add(displayName(textTarget.name),'bright');
 if(textTab==='Upgrade'){
  const lv=level(textTarget.name),material=textTarget.kind==='weapon'?'Scrap Metal':'Cloth';
  if(lv>=5)add('Fully upgraded.','system');
  else add('+'+(lv+1)+' — '+minutes[lv]+' min, '+Math.round(tiers[lv]*100)+'% success, '+have(material)+'/'+costs[lv]+' '+material,'system');
  return r5DirectChoices([...(lv<5&&have(material)>=costs[lv]?['START UPGRADE']:[]),'BACK']);
 }
 const current=EquipmentMods.installed(textTarget.name);
 add('Installed modification: '+installedLabel(textTarget),'system');
 if(textTab==='Remove'){
  if(textConfirmRemoval){
   add('Removal is free. The modification will be destroyed and no materials will be returned.','danger');
   return r5DirectChoices(['CONFIRM REMOVAL','CANCEL REMOVAL']);
  }
  return r5DirectChoices(['REMOVE SELECTED MODIFICATION','BACK']);
 }
 const options=EquipmentMods.options(textTarget.name),choices=[];
 if(!options.length)add('No compatible learned modifications.','system');
 for(const option of options){
  const cost=EquipmentMods.cost(option);
  add(option.name+' — '+option.effect+' — '+cost.map(row=>row.name+' '+row.have+'/'+row.qty).join(', '),'system');
  if(current!==option.key&&cost.every(row=>row.have>=row.qty))choices.push((current?'REPLACE WITH ':'INSTALL ')+option.name.toUpperCase());
 }
 return r5DirectChoices([...choices,'BACK']);
}
const oldCraftCommand=r11CraftCommand;
r11CraftCommand=function(cmd){
 cmd=String(cmd||'').trim().toLowerCase();
 if(!player.flags.v49RecipeBandage||player.flags.v49MurphyJob||player.flags.devCraftQuote||player.flags.r18FoodDraft){textTab=null;textTarget=null;return oldCraftCommand.apply(this,arguments);}
 if(cmd==='modify'||cmd==='upgrade'){textTab=cmd==='modify'?'Modify':'Upgrade';textTarget=null;return textWorkbench();}
 if(cmd==='remove modification'&&textTab==='Modify'){textTab='Remove';textTarget=null;textConfirmRemoval=false;return textWorkbench();}
 if(textTab==='Remove'&&textTarget){
  if(cmd==='remove selected modification')textConfirmRemoval=true;
  if(cmd==='cancel removal')textConfirmRemoval=false;
  if(cmd==='confirm removal'&&textConfirmRemoval){
   add(EquipmentMods.remove(textTarget),'system');
   textTab='Modify';textTarget=null;textConfirmRemoval=false;
  }
 }
 if(cmd==='craft'){textTab=null;textTarget=null;}
 if(!textTab)return oldCraftCommand.apply(this,arguments);
 if(cmd==='back'||cmd==='b'){
  if(textTarget){textTarget=null;textConfirmRemoval=false;return textWorkbench();}
  if(textTab==='Remove'){textTab='Modify';return textWorkbench();}
  textTab=null;return r11CraftMenu();
 }
 const selection=/^select equipment (\d+)(?: |$)/.exec(cmd);
 if(selection){textTarget=textEntries[Number(selection[1])-1]||null;return textWorkbench();}
 if(textTab==='Modify'&&textTarget){
  const key=Object.keys(EquipmentMods.catalog).find(key=>['install ','replace with '].some(prefix=>cmd===prefix+EquipmentMods.catalog[key].name.toLowerCase()));
  if(key){add(EquipmentMods.install(textTarget,key),'system');textTarget=null;}
 }
 if(textTab==='Upgrade'){
  const job=player.flags.r127UpgradeJob;
  if(cmd==='start upgrade'&&textTarget&&startUpgrade(textTarget))textTarget=null;
  if(cmd==='collect upgrade'&&job&&Date.now()>=job.endsAt)add(finishUpgrade(job),'system');
 }
 return textWorkbench();
};
const oldMenu=r11CraftMenu;
r11CraftMenu=function(...args){if(args[0]){textTab=null;textTarget=null;}const result=oldMenu.apply(this,args);if(state.open)setTimeout(()=>{if(state.open)draw()},0);return result};
const oldSync=GraphicalUI.sync;
GraphicalUI.sync=function(...args){hydrate();const result=oldSync.apply(this,args);if(state.open&&stage!=='r11Craft')close();return result};
const oldChoices=GraphicalUI.choices;
GraphicalUI.choices=function(...args){
 const choices=oldChoices.apply(this,args);
 if(stage==='r11Craft'&&!player.flags.v49MurphyJob&&!player.flags.devCraftQuote&&!player.flags.r18FoodDraft&&player.flags.v49RecipeBandage){
  return [...['Craft','Upgrade','Modify'].map((tab,i)=>({key:String(i+1),label:tab,command:'r127 bench '+tab.toLowerCase()})),{key:'4',label:'Back',command:'back'}];
 }
 return choices;
};
const oldDispatch=GraphicalUI.dispatch;
GraphicalUI.dispatch=async function(choice){
 if(stage==='r11Craft'&&/^r127 bench /.test(choice?.command||'')){open(choice.command.slice(11).replace(/^./,x=>x.toUpperCase()));return true}
 // The graphical Back is a synthetic choice. Its key may still
 // correspond to a learned recipe in numberedChoices; route the command
 // itself instead of resolving that stale numeric slot.
 if(stage==='r11Craft'&&choice?.command==='back'){
  await handleCommand('back');
  this.sync();
  return true;
 }
 return oldDispatch.apply(this,arguments);
};
const oldCore=handleCommandCore;
handleCommandCore=async function(raw){
 const cmd=String(raw||'').trim().toLowerCase();
 if(stage==='r11Craft'&&/^r127 bench (craft|upgrade|modify)$/.test(cmd)){open(cmd.slice(11).replace(/^./,x=>x.toUpperCase()));return true}
 return oldCore.apply(this,arguments);
};
hydrate();
})();
