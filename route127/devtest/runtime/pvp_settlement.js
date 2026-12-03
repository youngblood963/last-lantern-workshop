(() => {
 if(globalThis.ROUTE127_ENV?.name!=='DEVTEST'||location.protocol!=='https:'||
    ['lastlanternworkshop.com','www.lastlanternworkshop.com'].includes(location.hostname))return;

 let state,inFlight=false,refreshing=null,mutationEpoch=0;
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
 const dirty=()=>enrolled()&&(player.bolts!==state.wallet||player.bankBolts!==state.bank);
 function apply(next){
  if(next.character_id!==player.characterId)return false;
  state=next;
  player.bolts=next.wallet;
  player.bankBolts=next.bank;
  updateHud();
  return true;
 }
 async function refresh(){
  if(inFlight||!/^char-/.test(player.characterId||''))return;
  if(!refreshing){
   const epoch=mutationEpoch;
   refreshing=request('bank').then(next=>{
    if(!next.gameplayBridge||inFlight||epoch!==mutationEpoch||next.character_id!==player.characterId)return;
    if(dirty()){state.outstanding=next.outstanding;return;}
    apply(next);
   }).catch(()=>{}).finally(()=>{refreshing=null;});
  }
  return refreshing;
 }
 async function mutate(path,fields){
  if(inFlight)return null;
  if(dirty()){add('Local Bolt changes are awaiting settlement. No transaction was submitted.','danger');return null;}
  inFlight=true;
  mutationEpoch++;
  const key='route127.pvp.settlement.'+player.characterId+'.'+path+'.'+JSON.stringify(fields);
  let requestId;
  try{
   requestId=localStorage.getItem(key)||crypto.randomUUID();
   localStorage.setItem(key,requestId);
   const next=await request(path,{...fields,requestId});
   localStorage.removeItem(key);
   return apply(next)?next:null;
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
 };
 function fine(handler){
  return function(...args){
   if(!enrolled()||state.outstanding<=0)return handler.apply(this,args);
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
  await refresh();
  if(enrolled()){
   const cmd=r5Mapped(raw);
   const solace=stage==='mercy'&&mercyLocation==='jen'&&['rent room','buy room','room'].includes(cmd);
   const seaport=stage==='port55Mia'&&['rent room','go to room','room'].includes(cmd)&&portRecruitUnlocked();
   if(solace||seaport){
    const settled=await mutate('room',{establishment:solace?'solace':'seaport'});
    if(!settled)return;
    if(solace)player.flags.rustyRoomOwned=true;
    else player.flags.r6AnchorRoomOwned=true;
    add('Room protection until '+new Date(settled.protected_until).toLocaleString(),'system');
   }
  }
  return command.apply(this,arguments);
 };
 globalThis.Route127PvpSettlement=Object.freeze({
  refresh,
  active:enrolled,
  outstanding:()=>enrolled()?state.outstanding:0
 });
})();
