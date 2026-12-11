/* Route 127 PLAYTEST — global faction roadside encounters. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST')return;

const courierTitle='TOMORROW PROJECT COURIER', outriderTitle='NEW DOMINION OUTRIDER';
const courier={name:'Jinx Calder',level:14,definitionLevel:14,occupation:'Scavenger',vibe:'friendly and rebellious',
 lines:['JINX > I carry messages, spare parts, and gossip. Mostly spare parts.','JINX > Every town deserves a future. Station Nine is where we started building one.']};
const aptitude=Object.freeze({medicine:3,trading:5,mechanics:5,banking:2});
const permit='New Dominion Entry Permit', basePrice=900;
const eligibilityReplies=new Map([
 ["i'm a vendor",true],["just want to see the place",false],
 ["looking to start some trouble",false],["i have business in town",true]
]);
const state=()=>player.flags.factionRoadside??={};
const pending=(title)=>lanternState()?.pending&&currentEncounter()?.title===title;
const courierPresent=()=>stage==='wandererRoad'&&currentRoadWanderer===courier.name&&pending(courierTitle);
const courierAvailable=()=>!player.flags.factionRoadside?.courierHired&&!player.wandererState?.[courier.name]?.dead&&!portIsHired(courier.name);
const outriderAvailable=()=>!player.flags.factionRoadside?.outriderComplete&&!player.flags.newDominion?.clearance&&
 player.flags.newDominion?.permit?.authenticity!=='legitimate';
const save=()=>{updateHud();lanternSave();};
function unlockStationNine(){
 if(player.flags.r18Station)return false;
 const edge='house--west-ridge';
 player.flags.r18Station={edge,step:LG_EDGES[edge].distanceTurns,parts:{},hunters:'active',restored:false};
 add('STATION NINE DISCOVERED — Follow the dirt path from West Ridge Road.','reward');
 return true;
}
const load=loadGame;
loadGame=function(...args){
 const result=load.apply(this,args);
 if((player.wandererState?.[courier.name]?.met||player.flags.factionRoadside?.courierHired)&&unlockStationNine())save();
 return result;
};
const visit=()=>{
 const q=state(),scene=lanternState()?.sceneId;
 if(q.visit?.scene!==scene||!q.visit)q.visit={scene,price:basePrice,page:'main'};
 return q.visit;
};
const equipment=(type)=>player.pack.filter(item=>item.qty>0&&item.type===type&&GEAR[item.name]?.type===type&&
 !item.equipped&&item.name!==player[type]&&!r127RetiredItem(item.name));
const token=item=>({name:item.name,stolen:!!item.stolen});
const selected=(type,entry)=>equipment(type).find(item=>item.name===entry?.name&&!!item.stolen===entry.stolen);
const label=item=>r18ItemLabel(item).toUpperCase();

if(!wandererByName(courier.name))wanderers.push(courier);
const oldAlive=wandererAlive;
wandererAlive=function(w){
 if(w?.name===courier.name&&!courierPresent()&&!portIsHired(w.name))return false;
 return oldAlive(w);
};
const oldAptitudes=portAptitudes;
portAptitudes=function(w){return w?.name===courier.name?aptitude:oldAptitudes(w);};
const oldProfile=v50Profile;
v50Profile=function(w){
 const profile=oldProfile(w);
 if(w?.name===courier.name){profile.weapon='Iron Reaper';profile.armor='Salvaged Security Vest';}
 return profile;
};
const oldWandererCombat=v50WandererCombat;
v50WandererCombat=function(w){return w?.name===courier.name?{hp:78,min:18,max:27,armorDef:8}:oldWandererCombat(w);};

function hireMenu(){
 const offer=state().hire;
 if(!offer)return;
 if(!offer.destination){
  return v53Choices([...portRecruitDestinations().map(place=>portHireDestinationCommands[place].toUpperCase()),'CANCEL HIRE']);
 }
 if(offer.weapon&&offer.armor){
  add('Offer '+offer.weapon.name+' and '+offer.armor.name+' to recruit '+courier.name+' for '+portHireDestinationNames[offer.destination]+'.','system');
  return v53Choices(['CONFIRM EQUIPMENT HIRE','CANCEL HIRE']);
 }
 const type=offer.weapon?'armor':'weapon', options=equipment(type);
 const page=offer.page=Math.min(offer.page||0,Math.max(0,Math.ceil(options.length/5)-1));
 if(offer.weapon)add('Selected weapon: '+offer.weapon.name+'.','system');
 add('SELECT ONE '+type.toUpperCase()+(options.length?'':' — NO UNEQUIPPED OPTIONS'),'place');
 v53Choices([...options.slice(page*5,page*5+5).map((item,i)=>'OFFER '+(page*5+i+1)+' — '+label(item)),
  ...(page?['PREVIOUS EQUIPMENT']:[]),...((page+1)*5<options.length?['NEXT EQUIPMENT']:[]),'CANCEL HIRE']);
}

const oldGraphicalChoices=GraphicalUI.choices;
GraphicalUI.choices=function(...args){
 const rows=oldGraphicalChoices.apply(this,args);
 if(!courierPresent())return rows;
 const offer=player.flags.factionRoadside?.hire;
 if(!offer?.destination||offer.armor)return rows;
 const options=equipment(offer.weapon?'armor':'weapon');
 return rows.map(row=>{
  const match=/^offer (\d+)(?:$| )/.exec(row.command);
  const item=match&&options[Number(match[1])-1];
  return item?{...row,label:label(item),presentationSource:label(item)}:row;
 });
};

const oldWandererMenu=v53WandererMenu;
v53WandererMenu=function(w,road){
 if(!road||w?.name!==courier.name||!courierPresent())return oldWandererMenu(w,road);
 if(state().hire)return hireMenu();
 v53Choices(['TALK','BROWSE WARES','STEAL','INSPECT','ASK ABOUT THE TOMORROW PROJECT',
  ...(courierAvailable()&&portRecruitDestinations().length?['RECRUIT']:[]),'FIGHT','MOVE ON']);
};
function hireCommand(cmd){
 const q=state(),offer=q.hire;
 if(cmd==='ask about the tomorrow project'&&!offer&&!player.flags.v50Trade){
  add("JINX > We're misfits, mechanics, and techheads trying to build something better out of what's left. The future belongs to everyone, even people without the biggest guns. Head to Station Nine if you want to meet more of us.",'bright');
  v53WandererMenu(courier,true);return true;
 }
 if(['recruit','recruit '+courier.name.toLowerCase()].includes(cmd)&&!offer&&!player.flags.v50Trade){
  const choices=portRecruitDestinations();
  if(!choices.length||!courierAvailable()||!portRecruitEligible(courier))return false;
  add("JINX > The Tomorrow Project always needs weapons and armor to keep our people safe. Spare one of each and I'll work for you.",'bright');
  q.hire={scene:lanternState()?.sceneId,destination:choices.length===1?choices[0]:null};hireMenu();save();return true;
 }
 if(!offer)return false;
 if(['cancel hire','cancel','back','b'].includes(cmd)){
  delete q.hire;v53WandererMenu(courier,true);save();return true;
 }
 const dest=portRecruitDestinations().find(place=>cmd===portHireDestinationCommands[place]);
 if(!offer.destination&&dest)offer.destination=dest;
 else if(cmd==='next equipment')offer.page=(offer.page||0)+1;
 else if(cmd==='previous equipment')offer.page=Math.max(0,(offer.page||0)-1);
 else if(cmd==='confirm equipment hire'&&offer.weapon&&offer.armor){
  const weapon=selected('weapon',offer.weapon),armor=selected('armor',offer.armor);
  if(weapon&&armor&&courierAvailable()&&portRecruitEligible(courier)&&portRecruitDestinations().includes(offer.destination)){
   for(const item of [weapon,armor]){
    item.qty--;
    if(!item.qty)player.pack.splice(player.pack.indexOf(item),1);
   }
   portStaffState(offer.destination).hired.push(courier.name);
   wandererLocations[courier.name]=offer.destination;
   q.courierHired=true;delete q.hire;
   add(courier.name+' heads to '+portHireDestinationNames[offer.destination]+'. Assign a job there.','reward');
   currentRoadWanderer=null;completeRoadTurn();save();return true;
  }
  add('The offer is no longer valid. You kept both items.','system');
  delete q.hire;v53WandererMenu(courier,true);save();return true;
 }else{
  const match=cmd.match(/^offer (\d+)(?: — .+)?$/);
  const type=offer.weapon?'armor':'weapon';
  const index=match?Number(match[1])-1:-1;
  const item=index>=(offer.page||0)*5&&index<((offer.page||0)+1)*5?equipment(type)[index]:null;
  if(offer.destination&&item&&!offer.armor){offer[type]=token(item);offer.page=0;}
 }
 hireMenu();save();return true;
}

const beginHire=portBeginHire;
portBeginHire=function(w,...args){
 if(w?.name===courier.name)return courierPresent()&&hireCommand('recruit');
 return beginHire.call(this,w,...args);
};

function outriderChoices(){
 if(!outriderAvailable())return ['LEAVE'];
 const q=visit();
 if(q.page==='eligibility')return ["I'M A VENDOR.","JUST WANT TO SEE THE PLACE.","LOOKING TO START SOME TROUBLE.","I HAVE BUSINESS IN TOWN."];
 if(q.page==='purchase')return ['CONFIRM PERMIT PURCHASE',...(!q.haggled?['HAGGLE']:[]),'CANCEL PURCHASE'];
 if(q.page==='attack')return ['CONFIRM ATTACK','BACK'];
 return ['ASK ABOUT THE NEW DOMINION','ASK ABOUT THE ABANDONED MOTEL ROADBLOCK',
  ...(!Object.hasOwn(q,'approved')?['ASK ABOUT PERMITS']:q.approved?['PURCHASE PERMIT']:[]),'ATTACK','LEAVE'];
}
function showPrice(){
 add('Legitimate New Dominion Entry Permit — '+visit().price+' Bolts. You carry '+player.bolts+' Bolts.','system');
}
function issuePermit(method,price){
 if(!outriderAvailable()||player.bolts<price)return false;
 const flags=player.flags,dominion=flags.newDominion??={};
 // A prior forged document is replaced with the legitimate version.
 if(!player.pack.some(item=>item.name===permit&&item.qty>0)&&!addPack(permit,'quest'))return false;
 dominion.permit={provider:'outrider',authenticity:'legitimate',price};
 player.bolts-=price;
 state().outriderComplete=method;
 delete state().visit;
 add('LEGITIMATE NEW DOMINION ENTRY PERMIT ACQUIRED','reward');
 return true;
}
function outriderCommand(cmd){
 const q=visit();
 const allowed=outriderChoices().map(x=>x.toLowerCase().replace(/\.$/,''));
 cmd=cmd.replace(/\.$/,'').replace(/’/g,"'");
 if(!allowed.includes(cmd)){renderCurrentChoices();return;}
 if(cmd==='leave'){
  delete state().visit;add('The Outrider nods and rides on.','system');completeRoadTurn();return;
 }
 if(eligibilityReplies.has(cmd)){
  q.approved=eligibilityReplies.get(cmd);q.page='main';
  add(q.approved?"OUTRIDER > Fair enough. I can issue a travel permit, but there's an administrative fee.":
   "OUTRIDER > That's not sufficient reason to authorize passage. Move along when you're ready.",'bright');
 }else if(cmd==='ask about permits'){
  q.page='eligibility';add('OUTRIDER > You want a permit, huh? What business do you have at the Abandoned Motel?','bright');
 }else if(cmd==='ask about the new dominion'){
  add("OUTRIDER > We're an organized group working to restore stability to the wasteland. Too many settlements struggle on their own. Civilization won't rebuild itself.",'bright');
 }else if(cmd==='ask about the abandoned motel roadblock'){
  add("OUTRIDER > We protect the motel's residents in exchange for a small fee. Keeping the roads safe takes resources. It's an arrangement that benefits everyone.",'bright');
 }else if(cmd==='purchase permit'){
  q.page='purchase';showPrice();
 }else if(cmd==='haggle'){
  const roll=Math.random();
  q.haggled=true;q.price=Math.round(basePrice*(roll<.50?.8:roll<.65?.6:1.1));
  add(roll<.65?'The Outrider agrees to lower the fee.':'The Outrider raises the fee.','system');showPrice();
 }else if(cmd==='confirm permit purchase'){
  if(issuePermit('purchase',q.price)){completeRoadTurn();save();return;}
  add('Insufficient Bolts to purchase the permit.','system');showPrice();
 }else if(cmd==='attack'){
  q.page='attack';add('DANGEROUS — A trained armored rider. Fighting is optional.','danger');
 }else if(cmd==='confirm attack'){
  const level=Math.max(14,Math.min(50,Number(player.level)||1));
  startCombat({name:outriderTitle,level,hp:Math.max(108,Math.round(baseHpForLevel(level)*.20)),
   min:21,max:34,armorDef:9,xp:Math.max(180,level*11),bolts:36,
   factionOutrider:true,end:'The Outrider falls. The patrol case holds a legitimate travel permit.'},'encounter');
  save();return;
 }else q.page='main';
 renderCurrentChoices();save();
}

function register(encounter){
 const registry=RoadScenarioRegistry,title=encounter.title;
 const index=encounters.push(encounter)-1,id='early:'+index;
 registry.originalIds.set(encounter,id);
 const row={id,name:title,legacyName:title,classification:'GLOBAL',regions:['CAUSEWAY'],encounter};
 registry.regionalCatalog.push(row);registry.regionalById.set(id,row);registry.regionalByTitle.set(title,row);
 const entry={...row,canonicalId:id,region:'GLOBAL',references:[]};
 for(const road of ['early','east','coast']){
  const pool=registry.pool(road);
  let i=pool.indexOf(encounter);if(i<0)i=pool.push(encounter)-1;
  R10_POOLS[road].exploration.push(i);entry.references.push({road,index:i,category:'exploration'});
 }
 registry.entries.push(entry);registry.byId[id]=entry;
}
register({title:courierTitle,exclusive:false,text:'A courier in a patched jacket brings a loaded horse to a halt and lifts a hand in greeting.',choices:'TALK   MOVE ON'});
register({title:outriderTitle,exclusive:false,text:'A motorcycle approaches. Its rider slows to a stop and looks your way, waiting for you to speak.',
 prompt:()=>outriderChoices().join('   ')});

const candidates=r10Candidates;
r10Candidates=function(road,kind){
 const existing=candidates(road,kind);
 if(kind!=='exploration')return existing;
 const pool=r10Pool(road), extra=[];
 for(const [title,available] of [[courierTitle,courierAvailable],[outriderTitle,outriderAvailable]]){
  if(!available())continue;
  const index=pool.findIndex(encounter=>encounter.title===title);
  if(index>=0&&R10_POOLS[road].exploration.includes(index)&&!existing.includes(index))extra.push(index);
 }
 return [...existing,...extra];
};
function mountCourier(){
 if(!courierAvailable()){completeRoadTurn();return;}
 const q=state();
 if(q.hire?.scene!==lanternState()?.sceneId)delete q.hire;
 stage='wandererRoad';currentRoadWanderer=courier.name;
 const st=ws(courier.name);st.met=true;st.lastSeen=wandererSerial++;
 if(unlockStationNine())save();
 showWanderer(courier,'road');
}
const show=showEncounter;
showEncounter=function(...args){
 const result=show.apply(this,args);
 if(stage==='encounter'&&pending(courierTitle))mountCourier();
 return result;
};
const render=renderCurrentChoices;
renderCurrentChoices=function(...args){
 if(stage==='encounter'&&pending(courierTitle))return mountCourier();
 if(stage==='encounter'&&pending(outriderTitle))return r5DirectChoices(outriderChoices());
 return render.apply(this,args);
};
const core=handleCommandCore;
handleCommandCore=async function(raw){
 const cmd=r5Mapped(raw);
 if(!busy){
  if(stage==='encounter'&&pending(outriderTitle)&&!/^(?:save|load|inventory|status|map|quests|help|use)(?: |$)/.test(cmd))return outriderCommand(cmd);
  if(courierPresent()&&hireCommand(cmd))return;
 }
 return core.call(this,raw);
};
const victory=finishCombatVictory;
finishCombatVictory=function(combat){
 if(combat.factionOutrider&&!combat.modVictoryProcessed){
  if(state().outriderComplete){combatState=null;completeRoadTurn();return;}
  issuePermit('victory',0);
  r18RetainRoadReward('Scrap Metal','material',2);
 }
 const result=victory.call(this,combat);
 if(combat.factionOutrider)save();
 return result;
};
globalThis.Route127FactionRoadside=Object.freeze({courier:courier.name,courierTitle,outriderTitle});
})();
