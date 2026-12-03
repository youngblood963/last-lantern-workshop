(() => {
 const publicPlaytest=globalThis.ROUTE127_ENV?.name==='PLAYTEST'&&location.origin==='https://lastlanternworkshop.com'&&
  /^\/route127\/playtest\/(?:index\.html)?$/.test(location.pathname);
 if(!publicPlaytest&&(globalThis.ROUTE127_ENV?.name!=='DEVTEST'||location.protocol!=='https:'||
    ['lastlanternworkshop.com','www.lastlanternworkshop.com'].includes(location.hostname)))return;
 if(new URLSearchParams(location.search).get('offline')==='1')return;
 let rollout=!publicPlaytest,combatEnabled=!publicPlaytest,restoreRevision=null;
 const config=publicPlaytest?fetch('/route127/devtest/api/pvp-config',{cache:'no-store'})
  .then(r=>r.json()).then(data=>{rollout=data.enabled===true;combatEnabled=data.combat===true;})
  .catch(()=>{}):Promise.resolve();

 let state,inFlight=false,refreshing=null,mutationEpoch=0,offset=0,xpOffset=0,loadedId=null;
 const endpoint='/route127/devtest/api/pvp/';
 async function request(path,payload){
  const reply=await fetch(endpoint+path,{
   cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(15000),
   ...(payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})
  });
  const data=await reply.json().catch(()=>null);
  if(!reply.ok||!data)throw Object.assign(new Error(data?.error||'DEVTEST settlement unavailable'),{status:reply.status});
  return data;
 }
 const enrolled=()=>state?.character_id===player.characterId&&Boolean(state);
 function floorXp(level){
  let total=0;
  for(let i=1;i<level;i++)total+=xpThresholdForLevel(i);
  return total;
 }
 const localXp=()=>floorXp(player.level)+player.xp;
 function gearLevel(name){
  if(!name)return 1;
  const flags=player.flags;
  const base=flags.r127EquipmentUpgrades?.[name]?.base||flags.equipmentMods?.[name]?.base||name;
  const item=GEAR[base]||GEAR[name];
  const row=EQUIPMENT_CATALOG.find(def=>def.id===item?.id);
  return Math.max(item?.requiredLevel||1,item?.level||1,row?.minLevel||1);
 }
 function applyXp(next){
  if(!Number.isSafeInteger(next.total_xp)||!Number.isSafeInteger(next.committed_xp))return;
  const raw=localXp()-xpOffset;
  const total=Math.max(0,next.total_xp+raw-next.committed_xp);
  if(total===localXp()){xpOffset=total-raw;return;}
  const previous=player.level;
  let level=1;
  while(level<50&&floorXp(level+1)<=total)level++;
  player.level=level;player.xp=total-floorXp(level);player.nextXp=xpThresholdForLevel(level);
  xpOffset=total-raw;
  if(level===previous)return;
  if(level<previous){
   for(const slot of ['weapon','armor','accessory']){
    const name=player[slot];
    if(gearLevel(name)<=level)continue;
    const stolen=!!player.flags.r18EquippedStolen?.[slot];
    player[slot]=null;
    if(player.flags.r18EquippedStolen)delete player.flags.r18EquippedStolen[slot];
    if(!(typeof routeKeepGear==='function'?routeKeepGear(name,slot,stolen):addPack(name,slot,1,true,stolen)))
     (player.stash||=[]).push({name,type:slot,qty:1,...(stolen?{stolen:true}:{})});
    add(name+' unequipped and retained. It requires level '+gearLevel(name)+'.','system');
   }
  }
  syncLevelMaxHp();
  add('PvP progression · Level '+previous+' → '+level,'system');
 }
 function equipmentReport(){
  const [low,high]=weaponRange();
  return {attack:Math.floor((low+high)/2),defense:armorDefense(),
   level:Math.max(...['weapon','armor','accessory'].map(slot=>gearLevel(player[slot])))};
 }
 function apply(next){
  if(next.character_id!==player.characterId)return false;
  const raw=player.bolts-offset;
  const committed=Number.isSafeInteger(next.carried)?next.carried:state?.carried??raw;
  const pending=raw-committed;
  state={...next,carried:committed};
  player.bolts=Math.max(0,next.wallet+pending);
  offset=player.bolts-raw;
  player.bankBolts=next.bank;
  applyXp(next);
  if(next.rescue&&next.rescue.event_id>(player.flags.pvpRescue||0)){
   player.flags.pvpRescue=next.rescue.event_id;
   player.hp=next.rescue.restored_hp;
   player.turns=Math.max(0,player.turns-next.rescue.turns_lost);
   if(player.flags.r18HorseOwned)delete player.flags.r18HorseOwned;
   player.deathStreak=(player.deathStreak||0)+1;
   stage='fallen';combatState=null;currentRoadWanderer=null;
   add('YOU HAVE FALLEN — A survivor brought you to safety.','danger');
   add('(1) GET UP','system');
  }
  updateHud();
  return true;
 }
 async function refresh(){
  await config;
  if(!rollout)return;
  if(inFlight||!/^char-/.test(player.characterId||''))return;
  if(!refreshing){
   const epoch=mutationEpoch;
   if(loadedId!==player.characterId){loadedId=player.characterId;offset=0;xpOffset=0;state=null;}
   const bankPath='bank?rescue='+encodeURIComponent(player.flags.pvpRescue||0);
   refreshing=request(bankPath).catch(async error=>{
    if(error.status!==403||!publicPlaytest||!combatEnabled||!Number.isSafeInteger(restoreRevision))throw error;
    await request('enroll',{revision:restoreRevision,equipment:equipmentReport()});
    return request(bankPath);
   }).then(next=>{
    if(!next.gameplayBridge||inFlight||epoch!==mutationEpoch||next.character_id!==player.characterId)return;
    apply(next);
   }).catch(()=>{}).finally(()=>{refreshing=null;});
  }
  return refreshing;
 }
 async function mutate(path,fields){
  if(inFlight)return null;
  inFlight=true;
  mutationEpoch++;
  const key='route127.pvp.settlement.'+player.characterId+'.'+path+'.'+JSON.stringify(fields);
  let requestId;
  try{
   requestId=localStorage.getItem(key)||crypto.randomUUID();
   localStorage.setItem(key,requestId);
   await globalThis.Route127FlushCloud?.();
   const next=await request(path,{...fields,requestId});
   localStorage.removeItem(key);
   const projected=await request('bank?rescue='+encodeURIComponent(player.flags.pvpRescue||0));
   return apply(projected)?{...next,...projected}:null;
  }catch(error){
   if([400,403,404,409].includes(error.status))localStorage.removeItem(key);
   add(error.message,'danger');
   return null;
  }finally{inFlight=false;}
 }

 const bank=v48BankMoney;
 v48BankMoney=function(action,amount){
  if(!enrolled())return bank.apply(this,arguments);
  if(!['deposit','withdraw'].includes(action)||!Number.isSafeInteger(amount)||amount<=0)return false;
  void mutate('bank',{action,amount}).then(result=>{
   if(result)add(action.toUpperCase()+' — '+amount+' BOLTS','system');
  });
  return true;
 };
 const touch=r7Touch;
 r7Touch=function(){
  if(enrolled())return null;
  return touch.apply(this,arguments);
 };
 const localBankStatus=r7BankStatus;
 r7BankStatus=function(){
  if(!enrolled())return localBankStatus.apply(this,arguments);
  add('Carried '+state.wallet+' Bolts · Protected bank '+state.bank+' Bolts','system');
  if(state.bank_period){
   const {interest,basis,rate,next_rate,period_start}=state.bank_period;
   add('Principal '+(state.bank-interest)+' · Earned interest '+interest+' · Eligible '+basis+'/5000 Bolts','system');
   const base=Math.floor(basis/100);
   const bonus=Math.floor(basis*rate/10000)-base;
   add('Current period: '+base+' base + '+bonus+' Banker bonus = '+(base+bonus)+' Bolts at the current eligible balance.','system');
   add('Daily rate '+(rate/100).toFixed(1)+'% · Next rate '+(next_rate/100).toFixed(1)+
    '% · Next interest '+new Date(period_start+86400000).toLocaleString(),'system');
  }
 };
 function fine(handler){
  return function(...args){
   if(!enrolled())return handler.apply(this,args);
   if(state.outstanding<=0){
    const before=v52Crime().bounty;
    const result=handler.apply(this,args);
    if(v52Crime().bounty<before)player.flags.pvpOrdinaryFine=crypto.randomUUID();
    return result;
   }
   void mutate('fine',{}).then(result=>{
    if(result)add('SHERIFF > '+result.amount+' Bolts paid toward your outstanding bounty.','reward');
   });
   return true;
  };
 }
 v52PayFine=fine(v52PayFine);
 r18LegalFine=fine(r18LegalFine);
 const wanted=v52Wanted;
 v52Wanted=function(){
  if(enrolled()&&state.outstanding>0){
   add('!!! WANTED — '+(v52Crime().bounty+state.outstanding)+' BOLTS !!!','danger');
   return;
  }
  return wanted.apply(this,arguments);
 };
 const command=handleCommandCore;
 handleCommandCore=async function(raw){
  const typed=String(raw).trim();
  const mapped=/^\d+$/.test(typed)?r5Mapped(typed):raw;
  await refresh();
  if(enrolled()){
   const cmd=r5Mapped(mapped);
   const room=/^(?:rent room|buy room|your room|enter private room|go to room|room)(?:\s+[—-]\s+\d+\s+bolts)?$/i.test(cmd);
   const solace=room&&stage==='mercy'&&mercyLocation==='jen'&&!player.flags.pendingQuest&&!player.flags.pendingQuestOffer;
   const seaport=room&&stage==='port55Mia'&&portRecruitUnlocked();
   const motel=room&&stage==='motelHome'&&globalThis.Route127MotelLodging?.available();
   if(solace||seaport||motel){
    const establishment=motel?'motel':solace?'solace':'seaport';
    const settled=await mutate('room',{establishment});
    if(!settled)return;
    if(motel)player.flags.motelPrivateRoomOwned=true;
    else if(solace)player.flags.rustyRoomOwned=true;
    else player.flags.r6AnchorRoomOwned=true;
    add('Room protection until '+new Date(settled.protected_until).toLocaleString(),'system');
    return command.call(this,'room');
   }
  }
  return command.call(this,enrolled()?mapped:raw);
 };
 globalThis.Route127PvpSettlement=Object.freeze({
  refresh,
  clear(){state=null;loadedId=null;offset=0;xpOffset=0;mutationEpoch++;},
  saved(revision){restoreRevision=revision;},
  restore(snapshot,revision){
   restoreRevision=revision;
   state=null;loadedId=player.characterId;
   offset=Number.isSafeInteger(snapshot.pvpCarried)?player.bolts-snapshot.pvpCarried:0;
   xpOffset=Number.isSafeInteger(snapshot.pvpXp)?localXp()-snapshot.pvpXp:0;
   void refresh();
  },
  decorate(snapshot){
   if(!rollout||!enrolled()&&loadedId!==player.characterId)return snapshot;
   snapshot.pvpCarried=player.bolts-offset;
   snapshot.pvpXp=localXp()-xpOffset;
   snapshot.player.flags.pvpEquipmentReport=equipmentReport();
   if(publicPlaytest)snapshot.player.flags.pvpBankRate=r7Rate();
   return snapshot;
  },
  active:enrolled,
  roomPrice(establishment){
   return state?.room_prices?.[establishment]??(establishment==='seaport'?3000:establishment==='solace'?2000:null);
  },
  encountersEnabled:()=>combatEnabled&&enrolled(),
  async encounterStatus(){
   await config;
   if(!combatEnabled)return 'Survivor combat is currently unavailable.';
   await refresh();
   if(!enrolled())return 'Your cloud character is not ready for survivor combat. Reopen the profile after your cloud save finishes syncing.';
   if(state.protected_until>Date.now())return 'Your lodging protects you until '+new Date(state.protected_until).toLocaleString()+'.';
   return null;
  },
  canEquip:name=>!enrolled()||gearLevel(name)<=player.level,
  outstanding:()=>enrolled()?state.outstanding:0
 });
})();
