/* DEVTEST settlement adapter. Reuses staffing, trade, drinks, post and arena handlers. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='DEVTEST')return;
const here=()=>lanternState()?.nodeId==='abandoned-motel'&&!lanternState()?.currentEdgeId;
const room=()=>player.flags.motelRoom||'home';
const motelStaffing=()=>player.flags.motelVisited&&(!globalThis.Route127Dominion||Route127Dominion.cleared());
const art={home:'abandoned_motel.png',vendors:'motel_vendor_walkway.webp',lounge:'motel_lounge.png',jessica:'motel_security.png',pool:'motel_arena.png',rear:'motel_rear.png',mail:'motel_post_office.png',rani:'motel_accessories.webp', 'general store':'motel_general_store.png',armory:'motel_armory.png',workshop:'motel_workshop.png',clinic:'motel_clinic.png',bank:'motel_bank.png'};
const staffName=name=>typeof RouteIdentity!=='undefined'?RouteIdentity.wanderer[name]||name:name;
let bartenderConversation=null;
const talkingToBartender=()=>bartenderConversation===player;
const mailUnlocked=()=>player.flags.r18Courier?.phase==='service';
function choices(title,labels){
 add(title,'place');
 const extra=globalThis.Route127BartenderName?.options()||[];
 const naming=stage==='motelLounge'&&['guess','name'].includes(player.flags.bartenderNameQuest?.phase);
 const actions=naming&&extra.length?[...extra,labels.at(-1)]:
  [...new Set([...labels.slice(0,-1),...extra,...labels.slice(-1)])];
 DevtestMenuModel.publishQueued('motel-'+stage,actions,actions.at(-1),r5DirectChoices,{direct:true});
}
function narrativeBoundary(){
 outputQueue=outputQueue.then(()=>{
  for(const line of screen.children)line.classList.add('r127-motel-old-line');
 });
}
function open(view='home'){
 if(!here())return false;
 bartenderConversation=null;
 const dominion=globalThis.Route127Dominion;
 if(dominion&&!dominion.cleared())return dominion.showCheckpoint();
 if(dominion&&view==='rear')return dominion.showRear(true);
 if(view==='mail'&&!mailUnlocked())view='home';
 if(room()!==view||stage!=='motel'+view[0].toUpperCase()+view.slice(1))narrativeBoundary();
 player.flags.motelVisited=true;player.flags.motelRoom=view;delete player.flags.motelSaleOrigin;
 stage='motel'+view[0].toUpperCase()+view.slice(1);
 render();v49Autosave();return true;
}
function render(){
 if(!here())return;
 const view=room();
 if(stage==='motelSale')return portStaffRender();
 if(view==='privateRoom')return globalThis.Route127MotelLodging.render(choices);
 if(view==='home')return choices('ABANDONED MOTEL',['MOTEL VENDORS','THE LOUNGE','TALK TO JESSICA MERCER','THE DEEP END','BEHIND THE MOTEL',...(globalThis.Route127Dominion?['NEW DOMINION CHECKPOINT']:[]),...(mailUnlocked()?['MAIL ROOM']:[]),'BULLETIN BOARD',...(globalThis.Route127MotelLodging?.available()?[Route127MotelLodging.label()]:[]),'LEAVE MOTEL']);
 if(view==='vendors')return choices('MOTEL VENDORS',[...['GENERAL STORE','ARMORY','WORKSHOP','CLINIC','BANK'].map(label=>label+(portStaffState().assignments[label.toLowerCase()]?' — '+staffName(portStaffState().assignments[label.toLowerCase()]):'')),"RANI'S ACCESSORIES",'BACK']);
 if(view==='rani'&&stage==='motelRaniStock'){
  const stock=RaniAccessories.stock();
  for(const item of stock){
   const gear=GEAR[item.name];
   add(gear.name+' — '+gear.rarity.toUpperCase()+' — '+(item.sold?'SOLD OUT':gear.price.toLocaleString('en-US')+' BOLTS'),'system '+gear.rarity);
   add(gear.description+' '+gear.benefit,'system');
  }
  return choices("RANI'S DAILY ACCESSORIES",[...stock.filter(item=>!item.sold).map(item=>'BUY '+item.name.toUpperCase()+' — '+GEAR[item.name].price.toLocaleString('en-US')+' BOLTS'),'BACK']);
 }
 if(view==='rani')return choices('RANI KAPOOR — ACCESSORIES',['TALK TO RANI KAPOOR','SMALL TALK','INSPECT RANI KAPOOR','BUY ACCESSORIES','SELL ITEMS','BACK']);
 if(view==='rear')return choices('BEHIND THE MOTEL',['BACK']);
 if(view==='lounge'&&talkingToBartender())return choices('TALK TO '+(globalThis.Route127BartenderName?.displayName()||'Bartender').toUpperCase(),['BACK']);
 if(view==='lounge')return choices('THE LOUNGE',['TALK TO BARTENDER','INSPECT BARTENDER','BUY DRINKS','SELL ITEMS','GAMBLE','BACK']);
 if(view==='jessica')return choices('JESSICA MERCER — SECURITY',['TALK TO JESSICA MERCER','SMALL TALK','BOUNTIES','INSPECT JESSICA MERCER','BACK']);
 if(view==='mail'){if(!mailUnlocked())return open();return r18CourierMenu();}
}
function vendors(){return open('vendors');}
const oldNode=lanternNodeMenu;
lanternNodeMenu=function(...args){if(here())return open();return oldNode.apply(this,args);};
const oldArrive=lanternArrive;
lanternArrive=async function(id,...args){const r=await oldArrive.call(this,id,...args);if(id==='abandoned-motel'&&here()&&(!globalThis.Route127Dominion||Route127Dominion.cleared())){lanternState().lastSettlement='abandoned-motel';open();}return r;};
function leave(){
 if(stage!=='lanternNode')narrativeBoundary();
 delete player.flags.motelRoom;delete player.flags.motelSaleOrigin;stage='lanternNode';
 const roads=lanternConnections('abandoned-motel');
 choices('LEAVE MOTEL',[...roads.map(e=>'TAKE ROAD TO '+LG_NODES[lanternOther(e,'abandoned-motel')].name.toUpperCase()),'BACK']);
 for(const e of roads)add(LG_NODES[lanternOther(e,'abandoned-motel')].name+': '+e.distanceTurns+' movement turns','system');
 v49Autosave();
}
const oldRender=renderCurrentChoices;
renderCurrentChoices=function(...args){if(here()&&stage==='lanternNode')return leave();if(stage==='motelRecruit')return hireDest();if(here()&&/^motel/.test(stage))return render();return oldRender.apply(this,args);};
const oldRecruitUnlocked=portRecruitUnlocked;
portRecruitUnlocked=function(){return here()&&stage==='motelSale'||oldRecruitUnlocked();};
const oldRating=portStaffRating;
portStaffRating=function(role,settlement=portStaffSettlement()){if(settlement==='motel'&&here()&&stage==='motelSale'&&role==='general store')return 1;return oldRating(role,settlement);};
function sell(){narrativeBoundary();player.flags.motelSaleOrigin=stage;player.flags.portStaffUI={role:'general store',page:'sell'};stage='motelSale';portStaffRender();}
function hireDest(){choices('RECRUIT FOR WHICH SETTLEMENT?',[...(motelStaffing()?['RECRUIT FOR MOTEL']:[]),...(player.flags.seaport55?.freed?['RECRUIT FOR SEAPORT']:[]),'BACK']);}
const oldWandererMenu=v53WandererMenu;
v53WandererMenu=function(w,road){const r=oldWandererMenu(w,road);if(motelStaffing()&&portRecruitEligible(w)&&!portRecruitUnlocked()){
 const suffix=road?'':' '+w.name.toUpperCase();v53Choices(['TALK'+suffix,...(!v50Profile(w).hostile?['BROWSE WARES'+suffix]:[]),'STEAL'+(road?'':' FROM '+w.name.toUpperCase()),'INSPECT'+suffix,'RECRUIT'+suffix,'FIGHT'+suffix,road?'MOVE ON':'LEAVE']);
 }return r;};
const oldCore=handleCommandCore;
handleCommandCore=async function(raw){
 const cmd=v53Normalize(r5Mapped(raw)).replace(/\s+—.*$/,'');
 if(!busy&&motelStaffing()&&['wandererRoad','mercy'].includes(stage)&&!player.flags.v50Trade&&/^recruit(?: |$)/.test(cmd)){
  const w=wandererByName(stage==='wandererRoad'?currentRoadWanderer:townWandererFocus);
  if(w&&portRecruitEligible(w)){player.flags.motelRecruit={name:w.name,origin:stage};stage='motelRecruit';return hireDest();}
 }
 if(stage==='motelRecruit'){
  const q=player.flags.motelRecruit,w=q&&wandererByName(q.name);
  if(!q||!w)return;
  if(['back','b'].includes(cmd)){delete player.flags.motelRecruit;stage=q.origin;return v53WandererMenu(w,stage==='wandererRoad');}
  const settlement=cmd==='recruit for motel'&&motelStaffing()?'motel':cmd==='recruit for seaport'&&player.flags.seaport55?.freed?'seaport':null;
  if(settlement){player.flags.portHireOffer={...q,settlement};delete player.flags.motelRecruit;stage='port55Recruit';return portHireMenu();}return hireDest();
 }
 if(here()&&!busy){
  if(stage==='lanternNode'&&['back','b'].includes(cmd))return open();
  if(stage==='lanternNode'&&cmd==='enter the deep end')return leave();
  if(stage==='fallen'&&['1','get up','continue'].includes(cmd))return open();
  if(stage==='r11Drinks'&&room()==='lounge'&&['back','b'].includes(cmd))return open('lounge');
  if(stage==='motelSale'){
   if(['back','b','return to harbor','return to motel vendors'].includes(cmd))return open(player.flags.motelSaleOrigin==='motelRani'?'rani':'lounge');
   if(/^(?:sell |confirm store sale$|cancel store sale$)/.test(cmd))return portStaffServiceCommand(cmd);
   if(!/^(?:inventory|status|map|quests|save|load)(?: |$)/.test(cmd))return render();
  }
  if(/^motel/.test(stage)&&stage!=='motelSale'){
   if(['inventory','status','map','quests','save current','i','s','m','q','v'].includes(cmd)||/^(?:save|load)(?: |$)/.test(cmd))return oldCore.apply(this,arguments);
   if(stage==='motelPrivateRoom')return globalThis.Route127MotelLodging.command(cmd,open,choices);
   if(stage==='motelHome'){
    if(cmd==='room'&&globalThis.Route127MotelLodging?.available())return Route127MotelLodging.enter(open);
    const target={'motel vendors':'vendors','the lounge':'lounge','talk to jessica mercer':'jessica','talk to jessica':'jessica','the deep end':'pool','the pool':'pool','behind the motel':'rear','mail room':'mail'}[cmd];
    if(cmd==='bulletin board')return Route127Community.settlement(()=>open());
    if(cmd==='leave motel')return leave();
    if(target==='pool'){narrativeBoundary();player.flags.motelRoom='pool';return Route127ArenaLobby.open('deep');}
    if(target)return open(target);
   }else if(stage==='motelVendors'){
    if(cmd==="rani's accessories")return open('rani');
    if(Object.keys(portStaffRoleDefinitions()).includes(cmd)){narrativeBoundary();player.flags.motelRoom=cmd;return portStaffOpen(cmd);}
   }else if(stage==='motelRaniStock'){
    if(['back','b'].includes(cmd))return open('rani');
    if(cmd.startsWith('buy '))RaniAccessories.buy(cmd.slice(4));
   }else if(stage==='motelRani'){
    if(cmd==='buy accessories'){stage='motelRaniStock';return render();}
    if(cmd==='sell items')return sell();
    if(['back','b'].includes(cmd))return vendors();
    if(cmd==='talk to rani kapoor')add('RANI KAPOOR > Looking for an accessory? Take a look around.','bright');
    if(cmd==='small talk')add('RANI KAPOOR > A small piece of gear can make a long trip easier.','bright');
    if(cmd==='inspect rani kapoor')add('Rani Kapoor runs the Motel accessories shop.','bright');
   }
   else if(stage==='motelLounge'){
    if(cmd==='buy drinks'){narrativeBoundary();return r11Drinks();}
    if(cmd==='sell items')return sell();
    const bartender=globalThis.Route127BartenderName?.displayName()||'Bartender';
    if(['talk to bartender','conversation'].includes(cmd)){
     bartenderConversation=player;
     add(bartender.toUpperCase()+' > The Lounge is a place to rest between journeys.','bright');
     return render();
    }
    if(talkingToBartender()&&['back','b'].includes(cmd)){bartenderConversation=null;return render();}
    if(cmd==='inspect bartender')add(bartender+' keeps the Lounge running.','bright');
   }else if(stage==='motelJessica'){
    const q=player.flags.motelJessica||(player.flags.motelJessica={conversations:0});
    if(cmd==='bounties')return DailyBounties.openContact('jessica');
    if(['talk to jessica mercer','talk jessica mercer','talk jessica','small talk'].includes(cmd)){
     q.conversations++;
     const line=cmd==='small talk'?'Keep your room doors locked after dark. If anything looks wrong, come find me.':'Keep your eyes open out there.';
     add('JESSICA MERCER > '+line,'bright');v49Autosave();return render();
    }
    if(['inspect jessica mercer','inspect jessica'].includes(cmd)){add('Jessica Mercer keeps watch from the former security office.','system');return render();}
   }else if(stage==='motelMail'){
    if(!mailUnlocked())return open();
    if(['return to town','back','b'].includes(cmd))return open();
    return r18CourierCommand(cmd);
   }
   if(['back','b'].includes(cmd))return open();
   return render();
  }
 }
 return oldCore.apply(this,arguments);
};
const seaportStaffRender=portStaffRender,seaportStaffService=portStaffServiceCommand;
portStaffRender=function(...args){if(here()){if(Route127StaffPicker.render()){if(typeof HTMLDialogElement!=='undefined')Route127StaffPicker.open();return;}if(player.flags.portStaffUI?.role==='workshop'&&player.flags.portStaffUI.page==='craft')return r11CraftMenu('seaport');return settlementStaffRender.apply(this,args);}return seaportStaffRender.apply(this,args);};
portStaffServiceCommand=function(...args){if(here()){args[0]=String(args[0]).replace(/\s+—.*$/,'');if(args[0]==='inspect wanderers'&&player.flags.portStaffUI?.page==='assign'){Route127StaffPicker.open();return true;}return settlementStaffServiceCommand.apply(this,args);}return seaportStaffService.apply(this,args);};
const oldDirect=r5DirectChoices;
r5DirectChoices=function(labels){
 if(here()&&(/^(motel|port55Service|r11Drinks|r127ArenaLobby|r18Tournament)/.test(stage)))
  return DevtestMenuModel.publishQueued('motel-native-'+stage,labels,labels.at(-1),oldDirect,{direct:true});
 return oldDirect(labels);
};
const oldStaffChoices=portStaffChoices;
portStaffChoices=function(title,labels){if(here()){
 add(title,'place');
 const assigned=player.flags.portStaffUI?.role&&portStaffState().assignments[player.flags.portStaffUI.role];
 const formatted=assigned?labels.map(label=>label==='INSPECT STAFF '+assigned.toUpperCase()?'INSPECT STAFF '+staffName(assigned).toUpperCase():label):labels;
 return r5DirectChoices(formatted);
 }return oldStaffChoices(title,labels);};
const oldPostalChoices=v53Choices;
v53Choices=function(labels){if(here()&&stage==='motelMail')return r5DirectChoices(labels);return oldPostalChoices(labels);};
const oldLoad=loadGame;
loadGame=function(...args){const r=oldLoad.apply(this,args);if(here()&&!combatState){
 if(globalThis.Route127Dominion?.restore())return r;
 player.flags.motelVisited=true;
 if(stage==='r127ArenaLobby'){player.flags.motelRoom='pool';Route127ArenaLobby.open('deep');}
 else if(stage==='r18Tournament')r18TournamentMenu();
 else if(stage==='port55Service')portStaffRender();
 else open(room()==='mail'&&!mailUnlocked()||room()==='privateRoom'&&!player.flags.motelPrivateRoomOwned?'home':room());
 }return r;};
const oldModel=GraphicalUI.model;
GraphicalUI.model=function(...args){const m=oldModel.apply(this,args);if(here()&&m.active){
 const view=stage==='port55Service'?player.flags.portStaffUI?.role:room(),file=art[view];
 if(file){m.art=new URL('../devtest/assets/locations/'+file,document.baseURI).href;m.regionalSky=null;m.scenarioBackdrop=null;m.title=view==='home'?'ABANDONED MOTEL':view==='pool'?'THE DEEP END':view==='jessica'?'JESSICA MERCER':view==='lounge'?'THE LOUNGE':view==='rani'?"RANI'S ACCESSORIES":view==='mail'?'MOTEL MAIL ROOM':'MOTEL — '+String(view).toUpperCase();}
 }return m;};
const oldTournamentLeave=r18TournamentLeave;
r18TournamentLeave=function(...args){if(here()){delete player.flags.r18TournamentFocus;player.flags.motelRoom='pool';return Route127ArenaLobby.open('deep');}return oldTournamentLeave.apply(this,args);};
const css=document.createElement('style');css.textContent='.gfx-art.r127-motel-scene>.gfx-art-caption{z-index:20}.gfx-art .r127-motel-fighter{position:absolute;left:25%;bottom:0;width:50%;height:88%;z-index:4;display:flex;flex-direction:column;align-items:center}.r127-motel-fighter img{width:100%;height:calc(100% - 28px);object-fit:contain;min-height:0}.r127-motel-fighter span{color:white;background:#32100e;padding:3px 8px;border:1px solid #aa413b}';document.head.append(css);
function syncContainedArt(figure,img){
 const source=img?.src;
 const file=source?.split('/').at(-1);
 const shown=here()&&!figure.hidden&&stage!=='r6Casino'&&
  (file==='motel_casino.png'&&stage==='motelCasino'||file===art.home||file===art.pool&&!!combatState);
 figure.classList.toggle('r127-motel-contained',shown);
 let backing=figure.querySelector('.r127-motel-backdrop');
 if(!shown){backing?.remove();return;}
 if(!backing){
  backing=document.createElement('div');backing.className='r127-motel-backdrop';
  backing.setAttribute('aria-hidden','true');figure.prepend(backing);
 }
 if(backing.dataset.art!==source){
  backing.dataset.art=source;
  backing.style.backgroundImage='url('+JSON.stringify(source)+')';
 }
}
let walkwayResize=null;
let walkwayLoad=null;
function syncWalkway(figure,image){
 let sky=figure.querySelector('.r127-motel-walkway-sky');
 const shown=here()&&stage==='motelVendors'&&image?.src?.includes(art.vendors);
 figure.classList.toggle('r127-motel-walkway',shown);
 if(!shown){
  walkwayResize?.disconnect();walkwayResize=null;
  if(walkwayLoad){image.removeEventListener('load',walkwayLoad);walkwayLoad=null;}
  sky?.remove();return;
 }
 const scene=Route127EditorSky.describe('WEST',player.flags.worldHour);
 if(!sky){
  sky=document.createElement('div');sky.className='r127-motel-walkway-sky';sky.setAttribute('aria-hidden','true');figure.prepend(sky);
  walkwayLoad=()=>{
   const {width,height}=image.getBoundingClientRect();
   // Match the centered, contained foreground without changing the sky scale.
   const aspect=image.naturalWidth/image.naturalHeight;
   const side=aspect?Math.max(0,(width-height*aspect)/2):width/2;
   const vertical=aspect?Math.max(0,(height-width/aspect)/2):height/2;
   sky.style.clipPath=`inset(${vertical}px ${side}px)`;
  };
  image.addEventListener('load',walkwayLoad);
  if(typeof ResizeObserver==='function'){
   walkwayResize=new ResizeObserver(walkwayLoad);walkwayResize.observe(image);
  }
 }
 sky.style.backgroundImage='url("'+scene.sky+'")';
 figure.dataset.walkwayPeriod=scene.period;
 walkwayLoad();
}
function syncStaffCard(figure){
 const ui=player.flags.portStaffUI;
 const role=here()&&stage==='port55Service'&&ui?.page==='main'&&!figure.hidden?ui.role:null;
 const name=role&&portStaffState().assignments[role];
 let card=figure.querySelector('.r127-motel-staff-card');
 const key=name&&role+':'+name;
 if(card?.dataset.staffKey===key)return;
 card?.remove();
 if(!name)return;
 const skill=portStaffRoleDefinitions()[role]?.skill;
 const rating=portStaffRating(role);
 if(!skill||!rating)return;
 const file=globalThis.Route127WandererPortraitFiles?.[name];
 const portrait=file?new URL('../devtest/assets/wanderers/'+file,document.baseURI).href:null;
 card=GraphicalUI.node('button','r127-motel-staff-card');
 card.type='button';card.dataset.staffKey=key;
 const benefits={
  'general store':(rating-1)*2+'% trade discount/bonus',
  armory:(rating-1)*2+'% equipment discount',
  workshop:(rating-1)*2+'% shorter craft times',
  clinic:Economy.medicalRate(rating)+' HP per Bolt',
  bank:'No transfer fees'
 };
 if(portrait){const image=GraphicalUI.node('img');image.src=portrait;image.alt='';card.append(image);}
 const copy=GraphicalUI.node('span');
 copy.append(GraphicalUI.node('strong','r127-motel-wanderer-name',staffName(name)),GraphicalUI.node('span','',skill[0].toUpperCase()+skill.slice(1)+' '+rating+'/5 · '+benefits[role]));
 card.append(copy);
 card.addEventListener('click',()=>globalThis.Route127WandererInfo?.open(name,portrait));
 figure.append(card);
}
const oldSync=GraphicalUI.sync;
GraphicalUI.sync=function(...args){const r=oldSync.apply(this,args),figure=this.element?.figure;if(!figure)return r;
 syncWalkway(figure,this.element.img);
 syncContainedArt(figure,this.element.img);
 syncStaffCard(figure);
 figure.classList.toggle('r127-motel-scene',here());
 let unit=figure.querySelector('.r127-motel-fighter');
 if(!here()||combatState?.r18TournamentKey!=='deep'){unit?.remove();return r;}
 if(!unit){unit=document.createElement('div');unit.className='r127-motel-fighter r127-road-unit';unit.append(document.createElement('img'),document.createElement('span'));figure.append(unit);}
 const index=Math.max(0,Math.min(2,combatState.r18TournamentRound||0)),image=unit.querySelector('img');
 const artworkSource=new URL('../devtest/assets/fighters/'+['roadblock.png','riot.png','grizzly.png'][index],document.baseURI).href;
 image.src=globalThis.LastLanternArtwork?.resolve(artworkSource,document.baseURI)??artworkSource;image.alt=combatState.name;
 image.style.filter=((player.flags.worldHour||0)>=20||(player.flags.worldHour||0)<5)?'brightness(.62) saturate(.68) sepia(.12) hue-rotate(165deg)':'';
 unit.querySelector('span').textContent=combatState.name+' '+combatState.hp+'/'+combatState.maxHp+' HP';Route127CombatLayouts.applyOverlay(unit,index);return r;
};
globalThis.Route127Motel=Object.freeze({here,talkingToBartender,open,vendors,mailUnlocked,art,leave,narrativeBoundary});
})();
