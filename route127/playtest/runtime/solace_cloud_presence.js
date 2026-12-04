// Display-only presence from cloud saves. Shared Expedition has its own verified world.
(() => {
 'use strict';
 if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST'||!/^\/route127\/playtest\/(?:index\.html)?$/.test(location.pathname)||
    !['https://lastlanternworkshop.com','https://localhost:8787','https://127.0.0.1:8787'].includes(location.origin)||
    new URLSearchParams(location.search).get('offline')==='1')return;
 const api='/route127/devtest/api/presence/';
 const portrait=new URL('../devtest/assets/players/player_survivor_default.png',document.baseURI).href;
 let activeId=null,activeArea=null,showRoster=false,rows=[],sprites=[],spriteKey='',spriteOffset=0,dialog,selected,running=false,queued=false;
 let activityId,activityAt=0,inspection=0;
 function presenceArea(){
  if(!document.body.classList.contains('r127-cloud-game')||document.querySelector('.cloud-login[open]'))return null;
  const travel=lanternState();
  if(!travel||travel.currentEdgeId||travel.pending)return null;
  if(travel.nodeId==='solace'&&travel.solaceAdmitted)return 'solace';
  if(travel.nodeId==='factory'&&['eastEnd','lanternNode'].includes(stage)&&!combatState)return 'factory';
  if(travel.nodeId==='seaport'&&stage==='seaport'&&!combatState)return 'seaport';
  return null;
 }
 function inRosterArea(){
  const area=presenceArea();
  return area==='solace'?stage==='mercy'&&mercyLocation==='town'&&
   player.flags.solaceMenu==='town'&&!townWandererFocus&&!combatState:!!area;
 }
 async function request(path,post=false){
  const response=await fetch(api+path,{method:post?'POST':'GET',credentials:'same-origin',cache:'no-store'});
  if(!response.ok)throw Error('Survivor presence is unavailable.');
  return response.json();
 }
 function closeProfile(){
  inspection++;
  selected=null;
  if(dialog?.open)dialog.close();
  dialog=null;
 }
 async function inspect(id){
  if(!inRosterArea()||!rows.some(row=>row.id===id))return;
  closeProfile();
  const attempt=inspection,area=presenceArea();
  try{
   const {survivor}=await request('survivors/'+encodeURIComponent(id));
   if(attempt!==inspection||area!==presenceArea()||!inRosterArea())return;
   const {equipment}=survivor;
   const gear=name=>Object.hasOwn(GEAR,name)?GEAR[name]:null;
   const weapon=gear(equipment.weapon),armor=gear(equipment.armor),accessory=gear(equipment.accessory);
   const range=weapon?.type==='weapon'?[weapon.min,weapon.max]:[5,10];
   const stats=[
    ['Status',survivor.online?'Online':'Offline'],['Level',survivor.level??'Unknown'],
    ['HP',(survivor.hp??'?')+' / '+(survivor.maxHp??'?')],
    ['Attack',(range[0]+(accessory?.min||0))+'–'+(range[1]+(accessory?.max||0))],
    ['Defense',(armor?.def||0)+(accessory?.def||0)],
    ['Equipment',Object.values(equipment).filter(Boolean).join(', ')||'None'],
    ['Location',survivor.location]
   ];
   selected=id;
   dialog=globalThis.Route127WandererInfo.open(survivor.name,portrait,{level:survivor.level,stats});
   void offerEncounter(survivor,dialog,attempt,area);
  }catch{
   if(attempt===inspection&&inRosterArea())add('Survivor information is unavailable.','system');
  }
 }
 async function encounter(path,payload){
  const response=await fetch('/route127/devtest/api/pvp/'+path,{
   credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000),
   ...(payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})
  });
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data)throw Object.assign(new Error(data?.error||'Encounter unavailable.'),{status:response.status});
  return data;
 }
 const requests=new Map();
 async function offerEncounter(survivor,panel,attempt,area){
  if(!panel?.open)return;
  const controls=document.createElement('section');
  const message=document.createElement('p');
  message.className='r127-pvp-status';
  message.setAttribute('role','status');
  message.textContent='Checking survivor combat availability…';
  controls.append(message);
  panel.append(controls);
  const current=()=>attempt===inspection&&area===presenceArea()&&inRosterArea()&&panel.open;
  const unavailable=error=>{
   if(error.status===401)return 'Sign in to PLAYTEST to use survivor combat.';
   if(error.status===403)return 'Your cloud character is not ready for survivor combat.';
   if(error.status===404)return 'This survivor has no available PvP profile. Offline status alone does not prevent combat.';
   if(error.status===503)return 'Survivor combat is currently unavailable.';
   return error.status===409?error.message:'Could not verify survivor combat. Close and reopen the profile to retry.';
  };
  try{
   const settlement=globalThis.Route127PvpSettlement;
   const blocked=settlement?await settlement.encounterStatus():'Survivor combat is currently unavailable.';
   if(!current())return;
   if(blocked){message.textContent=blocked;return;}
   const {retaliates}=await encounter('encounter?target='+encodeURIComponent(survivor.id));
   if(!current())return;
   const action=document.createElement('button');
   action.type='button';
   action.className='traveler-button';
   action.textContent=retaliates?'Retaliate':'Attack';
   message.textContent='Settlement presence, lodging, and cooldown rules apply.';
   controls.prepend(action);
   const key='route127.pvp.encounter.'+player.characterId+'.'+survivor.id+'.'+(retaliates||'attack');
   action.addEventListener('click',async()=>{
    if(!current()||!confirm(action.textContent+' '+survivor.name+'? Combat may transfer carried Bolts and XP and require rescue.'))return;
    action.disabled=true;
    let requestId=requests.get(key);
    try{requestId=localStorage.getItem(key)||requestId;}catch{}
    requestId ||= crypto.randomUUID();
    requests.set(key,requestId);
    try{localStorage.setItem(key,requestId);}catch{}
    const clear=()=>{requests.delete(key);try{localStorage.removeItem(key);}catch{}};
    try{
     await globalThis.Route127FlushCloud?.();
     if(!current()){action.disabled=false;return;}
     const {event}=await encounter('attack',{target:survivor.id,retaliates,requestId});
     clear();
     const won=event.winner===player.characterId;
     const before=won?event.winner_level_before:event.loser_level_before;
     const after=won?event.winner_level_after:event.loser_level_after;
     const summary=(won?'Victory':'Defeat')+' · '+event.bolts+' Bolts '+(won?'gained':'lost')+
      (event.xp_transferred?' · '+event.xp_transferred+' XP '+(won?'gained':'lost'):'')+
      (before!==after?' · Level '+before+' → '+after:'')+
      (event.assault&&event.attacker===player.characterId?' · '+event.offense+' bounty: '+event.assault+' Bolts':'')+'.';
     message.textContent=summary;
     add(summary,'system');
     void globalThis.Route127PvpSettlement?.refresh();
    }catch(error){
     if([400,403,404,409].includes(error.status))clear();
     message.textContent=unavailable(error);
     action.disabled=false;
    }
   });
  }catch(error){if(current())message.textContent=unavailable(error);}
 }
 function render(){
  const figure=GraphicalUI.active()&&inRosterArea()?GraphicalUI.element?.figure:null;
  const capacity=matchMedia('(max-width:640px)').matches?2:3;
  const visible=figure&&!figure.hidden?rows.slice(spriteOffset,spriteOffset+capacity):[];
  const key=JSON.stringify(visible.map(({id,name})=>[id,name]));
  if(key===spriteKey&&sprites.every(sprite=>sprite.parentNode===figure))return;
  sprites.forEach(sprite=>sprite.remove());
  sprites=[];
  spriteKey=key;
  visible.forEach(({id,name},index)=>{
   const img=document.createElement('img');
   img.src=portrait;
   img.alt=name;
   img.decoding='async';
   const sprite=globalThis.Route127TownPortrait(name,img,()=>handleCommand('inspect survivor '+id),index+1);
   sprite.dataset.cloudSurvivorId=id;
   sprites.push(sprite);
   figure.appendChild(sprite);
  });
 }
 function updateRows(next){
  const survivor=next.find(row=>row.id===selected);
  if(selected&&!survivor)closeProfile();
  if(survivor&&dialog?.open)dialog.querySelector('.r127-info-value').textContent=survivor.online?'Online':'Offline';
  const identities=list=>JSON.stringify(list.map(({id,name})=>[id,name]));
  const changed=identities(rows)!==identities(next);
  rows=next;
  if(changed)spriteOffset=0;
  if(changed&&showRoster){
   globalThis.Route127RefreshSolaceMenu?.();
   GraphicalUI.schedule();
  }
  render();
 }
 globalThis.Route127SolaceCloud=Object.freeze({
  choices:()=>inRosterArea()?rows.slice(0,90).map(({id,name})=>[id,'Talk to '+name,true,null,'inspect survivor '+id]):[],
  inspect
 });
 // A published cloud row already carries the exact character command.
 // Avoid resolving its display number against a rebuilt settlement menu.
 const dispatch=GraphicalUI.dispatch;
 GraphicalUI.dispatch=async function(choice){
  if(!choice?.command?.startsWith('inspect survivor '))return dispatch.apply(this,arguments);
  if(busy||commandProcessing||!this.choices().some(row=>row.key===choice.key&&row.command===choice.command))return false;
  await inspect(choice.command.slice(17));
  return true;
 };
 const previousCommand=handleCommand;
 handleCommand=async function(raw){
  const typed=String(raw||'').trim().toLowerCase();
  const command=numberedChoices[typed]||currentHotkeys[typed]||typed;
  if(inRosterArea()&&command.startsWith('inspect survivor '))return inspect(command.slice(17));
  const id=player.characterId;
  if(typed&&!busy&&id&&document.body.classList.contains('r127-cloud-game')&&
     !document.querySelector('.cloud-login[open]')&&(activityId!==id||Date.now()-activityAt>=3600000)){
   activityId=id;
   activityAt=Date.now();
   request('activity',true).catch(()=>{if(activityId===id)activityAt=0;});
  }
  return previousCommand.apply(this,arguments);
 };
 async function refresh(){
  if(running){queued=true;return;}
  running=true;
  const id=activeId,area=activeArea;
  try{
   if(!id){
    await request('leave',true);
    return;
   }
   await request('heartbeat',true);
   if(!showRoster||id!==activeId||area!==activeArea)return;
   const next=[];
   let after=null;
   do{
    const page=await request('survivors'+(after?'?after='+encodeURIComponent(after):''));
    if((page.area||'solace')!==area){updateRows([]);return;}
    next.push(...page.survivors.filter(row=>row.id!==id));
    after=page.next;
   }while(after&&id===activeId&&area===activeArea&&showRoster);
   if(id===activeId&&area===activeArea&&showRoster)updateRows(next);
  }catch{
   if(id===activeId&&area===activeArea)updateRows([]);
  }finally{
   running=false;
   if(queued){queued=false;refresh();}
  }
 }
 function changed(){
  const area=presenceArea();
  const id=area?player.characterId:null;
  const nextShow=!!id&&inRosterArea();
  if(id!==activeId||area!==activeArea||nextShow!==showRoster){
   activeArea=area;
   activeId=id;
   showRoster=nextShow;
   updateRows([]);
   closeProfile();
   refresh();
  }
 }
 const sync=GraphicalUI.sync;
 GraphicalUI.sync=function(...args){
  const result=sync.apply(this,args);
  changed();
  render();
  return result;
 };
 setInterval(()=>{changed();if(activeId&&!running)refresh();},15000);
 setInterval(()=>{
  const capacity=matchMedia('(max-width:640px)').matches?2:3;
  if(!showRoster||rows.length<=capacity||sprites.some(sprite=>sprite.matches(':hover,:focus-within')))return;
  spriteOffset=spriteOffset+capacity<rows.length?spriteOffset+capacity:0;
  render();
 },7000);
 GraphicalUI.schedule();
})();
