(() => {
 'use strict';
 const price=2000;
 const chest={
  valid:()=>stage==='motelPrivateRoom'&&player.flags.motelPrivateRoomOwned===true,
  get:()=>player.flags.motelPrivateRoomChest||=[],
  capacity:10,
  title:'PRIVATE MOTEL ROOM CHEST',
  label:'Abandoned Motel room chest',
  allowClassic:true
 };
 const available=()=>{
  if(globalThis.Route127PvpSettlement?.active())return Route127PvpSettlement.roomPrice('motel')===price;
  return !document.body.classList.contains('r127-cloud-game');
 };
 function render(choices){
  choices('ABANDONED MOTEL — PRIVATE ROOM',['REST','CHEST','LOOK AROUND','BACK']);
 }
 globalThis.Route127MotelLodging=Object.freeze({
  available,
  label:()=>player.flags.motelPrivateRoomOwned?'ENTER PRIVATE ROOM':'BUY ROOM — 2000 BOLTS',
  enter(open){
   if(!player.flags.motelPrivateRoomOwned){
    if(player.bolts<price){add('You do not have enough Bolts to purchase this room.','system');return;}
    player.bolts-=price;
    player.flags.motelPrivateRoomOwned=true;
    updateHud();
   }
   return open('privateRoom');
  },
  render,
  command(cmd,open,choices){
   if(!chest.valid()||['b','back','return'].includes(cmd))return open();
   if(cmd==='chest')SeaportRoomChest.openFor(chest);
   if(cmd==='look around')add('The lock still works. A bed and a storage chest are yours to use.','system');
   if(cmd==='rest'){
    if(player.hp>=player.maxHp){add('You are already at full health. No rest allowance used.','system');return render(choices);}
    const flags=player.flags,today=Number(day)||1;
    if(flags.motelRoomRestDay!==today){flags.motelRoomRestDay=today;flags.motelRoomRestCount=0;}
    const factor=[1,.75,.5,.25,0][Math.min(flags.motelRoomRestCount++,4)];
    const healed=Math.min(player.maxHp-player.hp,Math.ceil(player.maxHp*factor));
    player.hp+=healed;
    if(player.hp>=player.maxHp)player.deathStreak=0;
    updateHud();
    v49Autosave();
    add('Room rest restored '+healed+' HP. Rest does not replenish expedition turns.','reward');
   }
   return render(choices);
  }
 });
})();
