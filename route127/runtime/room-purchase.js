(() => {
 'use strict';
 const command = handleCommandCore;
 let confirmation;
 function currentRoom(){
  if(stage==='mercy'&&mercyLocation==='jen'&&
     !player.flags.pendingQuest&&!player.flags.pendingQuestOffer){
   return {name:'Rusty Lantern',owned:player.flags.rustyRoomOwned,price:2000};
  }
  if(stage==='port55Mia'&&portRecruitUnlocked()){
   return {name:'Rusty Anchor',owned:player.flags.r6AnchorRoomOwned,
    price:globalThis.Route127PvpSettlement?.active()?Route127PvpSettlement.roomPrice('seaport'):2000};
  }
  if(stage==='motelHome'&&globalThis.Route127MotelLodging?.available()){
   return {name:'Abandoned Motel',owned:player.flags.motelPrivateRoomOwned,price:2000};
  }
 }
 async function openPurchase(room){
  const dialog=document.createElement('dialog');
  dialog.className='r127-room-purchase';
  const title=document.createElement('h2');
  title.id='room-purchase-title';
  title.textContent='Buy a room at '+room.name;
  dialog.setAttribute('aria-labelledby',title.id);
  const details=document.createElement('p');
  const balance=player.bolts;
  details.textContent='Price: '+room.price.toLocaleString()+' Bolts · Current balance: '+balance.toLocaleString()+
   ' Bolts · After purchase: '+Math.max(0,balance-room.price).toLocaleString()+' Bolts.';
  const ownership=document.createElement('p');
  ownership.textContent='Room ownership is permanent and includes a private storage chest.';
  const protection=document.createElement('p');
  protection.textContent='PvP lodging protection applies while eligible. Attacks, cooldowns and open retaliation may restrict protection.';
  const status=document.createElement('p');
  status.setAttribute('role','status');
  const buy=document.createElement('button');
  buy.type='button';
  buy.textContent='Confirm Purchase';
  const cancel=document.createElement('button');
  cancel.type='button';
  cancel.textContent='Cancel';
  if(balance<room.price){
   status.textContent='You do not have enough Bolts to purchase this room.';
   buy.disabled=true;
  }
  return new Promise(resolve=>{
   dialog.addEventListener('close',()=>{
    confirmation=null;
    dialog.remove();
    resolve(dialog.returnValue==='purchase');
   },{once:true});
   buy.addEventListener('click',()=>dialog.close('purchase'));
   cancel.addEventListener('click',()=>dialog.close());
   dialog.append(title,details,ownership,protection,status,buy,cancel);
   document.body.append(dialog);
   confirmation=dialog;
   dialog.showModal();
   cancel.focus();
  });
 }
 handleCommandCore=async function(raw){
  if(confirmation)return;
  const mapped=r5Mapped(raw);
  const isRoom=/^(?:rent room|buy room|your room|enter private room|go to room|room)(?:\s+[—-]\s+[\d,]+\s+bolts)?$/i.test(mapped);
  if(busy||!isRoom)return command.apply(this,arguments);
  await globalThis.Route127PvpSettlement?.refresh();
  const room=currentRoom();
  if(!room)return command.apply(this,arguments);
  if(room.owned)return command.call(this,'room');
  if(!await openPurchase(room))return;
  const latest=currentRoom();
  if(latest?.name!==room.name||latest.price!==room.price)return;
  if(!latest.owned&&player.bolts<room.price){
   add('You do not have enough Bolts to purchase this room.','system');
   return;
  }
  return command.call(this,'room');
 };
 globalThis.Route127RoomPurchase=Object.freeze({
  price:()=>currentRoom()?.price||2000
 });
})();
