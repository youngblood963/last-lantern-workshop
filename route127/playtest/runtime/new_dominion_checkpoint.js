/* PLAYTEST. The checkpoint occupies the existing Motel approach node. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST')return;

const place='abandoned-motel', checkpoint='dominionCheckpoint', rear='dominionRear';
const permitName='New Dominion Entry Permit';
// The existing local name-change service in banking_identity.js charges 500.
const permitPrice=500, detectionChance=.30, fraudBounty=50;
// PLAYTEST completes the existing finale through the harbor and the repaired terminal.
const eligible=()=>player.flags.chapterOneComplete===true&&player.flags.r11Quests?.lights==='done'||
 ['yes','no'].includes(player.flags.tomorrowProjectChoice)&&player.flags.chapterTwoTransmission===true;
const here=()=>lanternState()?.nodeId===place&&!lanternState().currentEdgeId;
const state=()=>player.flags.newDominion||(player.flags.newDominion={});
const cleared=()=>eligible()&&!!player.flags.newDominion?.clearance;
// Honor access earned under the earlier public Motel rules.
const canEnter=()=>!eligible()||cleared()||player.flags.motelVisited===true;
const personnel=[
 {name:'Mara Ellison',role:'Dominion Guard',line:'I can tell you where to turn around, if that helps.',small:'We have more travelers than chairs. I’m working on the chairs.'},
 {name:'Gideon Shaw',role:'Dominion Guard',line:'The rules are posted. Reading them is free.',small:'I used to stand watch in the rain. Now I stand watch with a roof. That’s progress.'},
 {name:'Sentinel D-04',role:'Dominion Sentinel',line:'Travel authorization may be presented to the commander.',small:'Small talk accepted. Conversation dimensions remain unmeasured.'},
 {name:'Nadia Holt',role:'Dominion Commander',line:'We’ve assumed responsibility for security here. Entry requires an authorized travel permit.',small:'Orders are worth following when people can count on them being the same tomorrow.'}
];
const commander=personnel[3];
const rehash={name:'Professor Rehash',role:'Fence and self-proclaimed inventor',
 line:'The New Dominion? Lovely people. Terrible sense of humor.',
 small:'Apparently, operating an unlicensed business is a crime now.'};
const labels={amii:'Amii',silas:'Silas',rehash:rehash.name};
const providerName=id=>labels[id]||id.replace(/^bank:/,'');
const banker=id=>id==='amii'||id?.startsWith('bank:');
const canBuy=()=>eligible()&&!player.flags.newDominion?.permit&&!cleared();
const permitLabel='purchase entry permit';
const forgeLabel='forge a permit';
const compensationLabel="your permit didn't work!";
const paidLabel=label=>label+' — '+permitPrice+' BOLTS';
const findClaim=id=>state().claims?.find(claim=>claim.provider===id);
function takeClaim(id){
 const claims=state().claims, index=claims?.findIndex(claim=>claim.provider===id)??-1;
 return index>=0?claims.splice(index,1)[0]:null;
}
let compensationProvider=null;
function revealProvider(id){
 if(!eligible()||cleared())return;
 const seen=state().seenProviders||(state().seenProviders=[]);
 if(!seen.includes(id)){seen.push(id);v49Autosave();}
}
const roll=()=>Math.random();
function report(id,detail,location){
 v52Record('Identity Fraud',providerName(id),detail,fraudBounty);
 const crime=v52Crime();
 for(const rows of [crime.active,crime.history])rows.at(-1).location=location;
}
const transaction=id=>({provider:id,price:permitPrice,authenticity:banker(id)?'forged':'unverified'});
function persist(){updateHud();v49Autosave();}
function acquire(id,replacement=false){
 if(!canBuy()||(!replacement&&player.bolts<permitPrice))return false;
 const q=state();
 if(replacement){
  if(!takeClaim(id))return false;
 }
 if(banker(id)&&roll()<detectionChance){
  report(id,'Caught attempting to forge a Dominion entry permit',id==='amii'?'Solace — Solace Savings & Loan':'Seaport — Bank');
  add('No permit issued. No fee was taken.','danger');
  persist();return false;
 }
 if(!replacement)player.bolts-=permitPrice;
 q.permit={...transaction(id),price:replacement?0:permitPrice};
 addPack(permitName,'quest');flushResults();persist();return true;
}
function grantClearance(method){
 if(!eligible()||cleared())return false;
 const q=state();
 delete q.permit;removeItem(permitName);
 q.clearance=method;
 gainXp(1000);
 lanternState().lastSettlement=place;
 add('QUEST COMPLETED — Papers, Please','reward');
 add('Permanent Abandoned Motel clearance granted.','reward');persist();return true;
}
function present(){
 if(!eligible()||cleared()||!state().permit)return false;
 const q=state(), permit=q.permit;
 delete q.permit;removeItem(permitName);
 if(permit.authenticity==='legitimate'||roll()>=detectionChance)return grantClearance('permit');
 q.confiscated=permit;
 if(banker(permit.provider)&&permit.price>0)(q.claims||(q.claims=[])).push(permit);
 report(permit.provider,'Presented a fraudulent Dominion entry permit','New Dominion Checkpoint');
 add('NADIA HOLT > Your permit has been confiscated. You are not authorized to enter.','danger');
 persist();return false;
}
const character=()=>stage===rear?rehash:personnel[state().npc];
function choices(commands){r5DirectChoices(commands);}
function showCheckpoint(){
 if(!here())return false;
 stage=checkpoint;
 state().discovered=true;
 add('NEW DOMINION CHECKPOINT','place');
 render();v49Autosave();return true;
}
let rehashConversation=null;
const talkingToRehash=()=>rehashConversation===player;
function showRear(fromMotel=false){
 rehashConversation=null;
 if(!here())return false;
 stage=rear;state().rearFromMotel=fromMotel;state().discoveredRehash=true;
 add('BEHIND THE MOTEL','place');render();v49Autosave();return true;
}
function render(){
 if(stage===rear){
  revealProvider('rehash');
  const quote=state().fenceQuote;
  if(quote)return choices(['CONFIRM REHASH SALE','CANCEL REHASH SALE']);
  if(!talkingToRehash())return choices(['TALK TO PROFESSOR REHASH','INSPECT PROFESSOR REHASH','BACK']);
  return choices([
   ...player.pack.filter(r18FenceEligible).map(i=>'SELL TO REHASH '+r18ItemLabel(i).toUpperCase()),
   ...(canBuy()?[paidLabel('PURCHASE ENTRY PERMIT')]:[]),'BACK']);
 }
 const person=character();
 if(person)return choices(['TALK TO '+person.name.toUpperCase(),'SMALL TALK','INSPECT '+person.name.toUpperCase(),'BACK']);
 return choices(['REQUEST ENTRY',...(eligible()&&state().permit&&!cleared()?['PRESENT ENTRY PERMIT']:[]),
  ...personnel.map(p=>'TALK TO '+p.name.toUpperCase()),'SNEAK BEHIND THE MOTEL',
  ...(eligible()&&!cleared()?['CHALLENGE THE CHECKPOINT']:[]),...(canEnter()?['ENTER ABANDONED MOTEL']:[]),'LEAVE']);
}
function speak(person,kind){
 add(kind==='inspect'?person.name+' — '+person.role+'.':person.name.toUpperCase()+' > '+(kind==='small talk'?person.small:person.line),'bright');
}
function rearCommand(cmd){
 const q=state();
 if(['back','b','leave','return to checkpoint'].includes(cmd)){
  if(q.fenceQuote){delete q.fenceQuote;return render();}
  if(talkingToRehash()){rehashConversation=null;return render();}
  return canEnter()&&q.rearFromMotel?Route127Motel.open():showCheckpoint();
 }
 if(cmd==='talk to professor rehash'){rehashConversation=player;speak(rehash,'talk');return render();}
 if(cmd==='inspect professor rehash'){speak(rehash,'inspect');return render();}
 if(!talkingToRehash()&&!q.fenceQuote)return render();
 if(cmd===permitLabel){
  if(canBuy()&&player.bolts<permitPrice)add('A permit costs '+permitPrice+' carried Bolts.','system');
  else acquire('rehash');
 }
 else if(cmd==='cancel rehash sale')delete q.fenceQuote;
 else if(cmd.startsWith('sell to rehash ')){
  const item=r18NamedStack(player.pack,cmd.slice('sell to rehash '.length));
  if(r18FenceEligible(item)){
   q.fenceQuote={name:item.name,type:item.type,stolen:!!item.stolen,price:r18FencePrice(item)};
   add('Sell one '+item.name+' for '+q.fenceQuote.price+' Bolts?','system');
  }
 }else if(cmd==='confirm rehash sale'){
  const quote=q.fenceQuote;
  delete q.fenceQuote;
  const item=quote&&player.pack.find(i=>i.name===quote.name&&i.type===quote.type&&!!i.stolen===quote.stolen);
  if(r18FenceEligible(item)&&r18FencePrice(item)===quote.price){
   if(--item.qty===0)player.pack.splice(player.pack.indexOf(item),1);
   gainBolts(quote.price);persist();add('Professor Rehash pays '+quote.price+' Bolts.','reward');
  }
 }
 return render();
}
function checkpointCommand(cmd){
 const q=state(), person=character();
 if(['back','b','leave'].includes(cmd)){
  if(person){delete q.npc;return render();}
  return Route127Motel.leave();
 }
 if(cmd==='enter abandoned motel'&&canEnter())return Route127Motel.open();
 if(cmd==='sneak behind the motel'){delete q.npc;q.rearFromMotel=false;return showRear();}
 if(cmd==='request entry'){q.learned=true;speak(commander,'talk');v49Autosave();}
 if(cmd==='present entry permit')present();
 if(cmd==='challenge the checkpoint'&&eligible()&&!cleared())return startFight();
 const selected=personnel.find(p=>cmd==='talk to '+p.name.toLowerCase());
 if(selected){q.npc=personnel.indexOf(selected);speak(selected,'talk');}
 if(person&&cmd==='small talk')speak(person,cmd);
 if(person&&cmd==='inspect '+person.name.toLowerCase())speak(person,'inspect');
 return render();
}

function provider(){
 if(stage==='r18Fence'&&lanternState()?.nodeId==='seaport'&&r18FenceAllowed())return 'silas';
 if(!r7BankContext())return null;
 if(stage==='mercy')return lanternState()?.nodeId==='solace'&&player.flags.v48BankPage==='main'?'amii':null;
 const name=lanternState()?.nodeId==='seaport'&&portStaffSettlement()==='seaport'&&
  player.flags.portStaffUI.page==='main'&&portStaffState().assignments.bank;
 return name?'bank:'+name:null;
}
function serviceChoices(id){
 revealProvider(id);
 return [...(canBuy()?[paidLabel(id==='silas'?'PURCHASE ENTRY PERMIT':'FORGE A PERMIT')]:[]),
  ...(eligible()&&findClaim(id)?["YOUR PERMIT DIDN'T WORK!"]:[])];
}
const bankChoices=v48Choices;
v48Choices=function(commands){
 const id=provider();
 return bankChoices.call(this,id==='amii'&&Array.isArray(commands)&&!compensationProvider
  ?[...commands.slice(0,-1),...serviceChoices(id),...commands.slice(-1)]:commands);
};
const staffChoices=portStaffChoices;
portStaffChoices=function(title,commands){
 const id=provider();
 return staffChoices.call(this,title,id?.startsWith('bank:')&&title==='SERVICES'&&!compensationProvider
  ?[...commands.slice(0,-1),...serviceChoices(id),...commands.slice(-1)]:commands);
};
const direct=r5DirectChoices;
r5DirectChoices=function(commands){
 const id=provider();
 return direct.call(this,id==='silas'&&Array.isArray(commands)&&!compensationProvider
  ?[...commands.slice(0,-1),...serviceChoices(id),...commands.slice(-1)]:commands);
};
const renderChoices=renderCurrentChoices;
renderCurrentChoices=function(){
 if(here()&&[checkpoint,rear].includes(stage))return render();
 return renderChoices.apply(this,arguments);
};
const handle=handleCommandCore;
handleCommandCore=async function(raw){
 if(busy)return handle.apply(this,arguments);
 const cmd=r5Mapped(raw).toLowerCase().replace(/\s+—.*$/,'');
 const id=provider();
 if(id!==compensationProvider&&compensationProvider)compensationProvider=null;
 if(id&&eligible()){
  if(cmd===forgeLabel&&banker(id)||cmd===permitLabel&&id==='silas'){
   if(!acquire(id)&&player.bolts<permitPrice)add('A permit costs '+permitPrice+' carried Bolts.','system');
   return renderCurrentChoices();
  }
  if(cmd===compensationLabel&&findClaim(id)){
   compensationProvider=id;
   return choices(['REQUEST REFUND',...(canBuy()?['REQUEST REPLACEMENT PERMIT']:[]),'ASK ABOUT OTHER WAYS INTO THE MOTEL','CANCEL']);
  }
  if(compensationProvider===id){
   compensationProvider=null;
   if(findClaim(id)){
    if(cmd==='request refund'){
     const price=takeClaim(id).price;gainBolts(price);persist();
     add(price+' Bolts refunded.','reward');
    }else if(cmd==='request replacement permit')acquire(id,true);
    else if(cmd==='ask about other ways into the motel')add('Underground traders may have a document. You can also negotiate at the checkpoint.','bright');
   }
   return renderCurrentChoices();
  }
 }
 if(here()&&stage==='motelHome'&&cmd==='new dominion checkpoint'&&eligible())return showCheckpoint();
 if(here()&&[checkpoint,rear].includes(stage)&&!/^(?:save|load|inventory|inv|status|stats|map|quests?|[ismqv])(?: |$)/.test(cmd))
  return stage===rear?rearCommand(cmd):checkpointCommand(cmd);
 return handle.apply(this,arguments);
};

// A fixed garrison gives players a reason to return with better equipment.
const checkpointException=WO33Combat.exception;
WO33Combat.exception=function(spec,source){
 return source===checkpoint?'Fixed New Dominion garrison':checkpointException.call(this,spec,source);
};
// Preserve the previously reported purse without tying it to the new garrison stats.
const checkpointPurse=623, checkpointVictoryXp=500;
const garrison=[
 {hp:200,armorDef:7,r18Min:15,r18Max:21},
 {hp:225,armorDef:9,r18Min:17,r18Max:23},
 {hp:350,armorDef:17,r18Min:18,r18Max:24},
 {hp:400,armorDef:13,r18Min:24,r18Max:33},
 {hp:125,armorDef:2,r18Min:12,r18Max:19}
];
function startFight(){
 const enemies=[...personnel.map(p=>p.name),'Latch'].map((name,index)=>({
  name:name.toUpperCase(),...garrison[index],bolts:0
 }));
 startCombat({name:'NEW DOMINION CHECKPOINT',level:20,hp:enemies.reduce((sum,e)=>sum+e.hp,0),
  min:15,max:21,enemies,xp:checkpointVictoryXp,bolts:checkpointPurse,wo12Economy:true},checkpoint);
}
const victory=finishCombatVictory;
finishCombatVictory=function(fight){
 if(fight.source!=='dominionCheckpoint')return victory.apply(this,arguments);
 if(fight.modVictoryProcessed)return;
 fight.modVictoryProcessed=true;
 combatState=null;
 if(!cleared()&&eligible()){
  stage=checkpoint;
  gainXp(checkpointVictoryXp);gainBolts(fight.bolts);flushResults();
  add('NADIA HOLT > Stand down. You’ve made your point.','bright');
  grantClearance('combat');
 }
 return showCheckpoint();
};

const model=GraphicalUI.model;
GraphicalUI.model=function(){
 const m=model.apply(this,arguments);
 if(here()&&(stage===checkpoint||combatState?.source==='dominionCheckpoint')){
  m.title='New Dominion Checkpoint';m.art='../devtest/assets/locations/new_dominion_checkpoint.png';
  m.regionalSky=null;m.scenarioBackdrop=null;m.artworkCategory='scenario';
 }else if(here()&&stage===rear){
  m.title='Behind the Motel';m.art='../devtest/assets/locations/motel_rear.png';
  m.regionalSky=null;m.scenarioBackdrop=null;m.artworkCategory='location';
 }
 return m;
};
const identities=RouteIdentity.people;
RouteIdentity.people=function(){
 return [...identities.call(this),...[...personnel,rehash].map(({name})=>({key:name,name,kind:'npc'}))].sort((a,b)=>b.name.length-a.name.length);
};
const style=document.createElement('style');
style.textContent=`
.gfx-art.r127-dominion > .gfx-image{position:relative;z-index:1;object-fit:contain!important;background:transparent!important}
.gfx-art.r127-dominion .r127-dominion-sky{position:absolute;inset:0;z-index:0;background-position:center;background-size:cover;pointer-events:none}
.gfx-art.r127-dominion[data-period="night"]>.gfx-image,.gfx-art.r127-rehash[data-period="night"]>.r127-rehash-sprite{filter:brightness(.59) saturate(.72) hue-rotate(165deg)}
.gfx-art.r127-dominion[data-period="dusk"]>.gfx-image,.gfx-art.r127-rehash[data-period="dusk"]>.r127-rehash-sprite{filter:brightness(.78) sepia(.13)}
.gfx-art.r127-dominion .r127-billboard-reverse{display:none!important}
.gfx-art .r127-rehash-sprite{position:absolute;z-index:3;right:22%;bottom:8%;height:72%;max-width:42%;object-fit:contain;object-position:center bottom;pointer-events:none}
`;
document.head.append(style);
const sync=GraphicalUI.sync;
GraphicalUI.sync=function(){
 const result=sync.apply(this,arguments),e=this.element;
 if(!e?.figure)return result;
 const {figure,img}=e,atCheckpoint=here()&&(stage===checkpoint||combatState?.source==='dominionCheckpoint'),atRear=here()&&stage===rear;
 figure.classList.toggle('r127-dominion',atCheckpoint);
 figure.classList.toggle('r127-rehash',atRear);
 let sky=figure.querySelector('.r127-dominion-sky'),sprite=figure.querySelector('.r127-rehash-sprite');
 if(atCheckpoint||atRear){
  const scene=Route127EditorSky.describe('WEST',player.flags.worldHour);
  figure.dataset.period=scene.period;
  if(atCheckpoint){
   if(!sky){sky=this.node('div','r127-dominion-sky');sky.setAttribute('aria-hidden','true');figure.prepend(sky);}
   sky.style.backgroundImage='url('+JSON.stringify(scene.sky)+')';
   const {width,height}=img.getBoundingClientRect(),aspect=img.naturalWidth/img.naturalHeight;
   sky.style.clipPath='inset('+(aspect?Math.max(0,(height-width/aspect)/2):height/2)+'px '+(aspect?Math.max(0,(width-height*aspect)/2):width/2)+'px)';
  }
  if(atRear&&!sprite){sprite=this.node('img','r127-rehash-sprite');sprite.src='../devtest/assets/locations/professor_rehash.png';sprite.alt=rehash.name;figure.append(sprite);}
 }
 if(!atCheckpoint)sky?.remove();
 if(!atRear)sprite?.remove();
 return result;
};
globalThis.Route127Dominion=Object.freeze({eligible,cleared,canEnter,showCheckpoint,showRear,render,talkingToRehash,
 restore(){
  compensationProvider=null;
  if(combatState?.source===checkpoint&&eligible()&&!cleared())return true;
  if(stage==='fallen')return true;
  if(stage===rear)return showRear(canEnter()&&state().rearFromMotel);
  if(stage===checkpoint||!canEnter())return showCheckpoint();
  return false;
 },
 objective(){
  if(cleared())return 'Permanent access to the Abandoned Motel.';
  const q=player.flags.newDominion||{};
  if(q.permit)return 'Present the permit at the New Dominion checkpoint.';
  if(q.claims?.length)return 'Resolve a confiscated permit with its original banker, or pursue another route.';
 if(q.learned){
  const known=q.seenProviders?.map(providerName);
  return 'Obtain an entry permit or challenge the checkpoint.'+(known?.length?' Known providers: '+known.join(', ')+'.':'');
 }
  if(q.discovered)return 'Ask the commander about Motel entry.';
  return 'Investigate the New Dominion checkpoint outside the Abandoned Motel.';
 }
});
})();
