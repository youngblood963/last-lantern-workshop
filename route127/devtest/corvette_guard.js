// DEVTEST restoration. The existing quest flags remain authoritative for saves and transport.
const CORVETTE_PAINT = Object.freeze({
 red:'Red Paint', yellow:'Yellow Paint', blue:'Blue Paint', black:'Black Paint',
 'seafoam-green':'Seafoam Green Paint', white:'White Paint'
});
const CORVETTE_PARTS = ['Corvette Tire','Corvette Battery','Damaged Corvette Windshield','Restored Corvette Windshield'];
const CORVETTE_NAME_HINT = 'Use 1–7 letters, numbers or spaces, with at least one letter or number.';
const CorvetteRestoration = {
 DAY:86400000, LEVEL:15, PAINT_PRICE:18, view:null,
 eligible(){return Number(player.level)>=this.LEVEL;},
 active(){const q=this.state();return this.eligible()&&!!q.active&&!q.complete;},
 canManage(){return this.eligible()||this.state().complete===true;},
 state(){
  const f=player.flags;
  const held=f.murphyRideLevel10Hold;
  const q=f.wo3Corvette||(f.wo3Corvette={});
  if(!q.paintRestorationVersion){
   if(held?.quest){
    const live={...q};
    Object.assign(q,held.quest);
    // The former level gate left a blank placeholder. Merge substantive live progress if present.
    for(const [key,value] of Object.entries(live))if(value&&key!=='delivered')q[key]=value;
    q.delivered={...held.quest.delivered,...live.delivered};
   }
   if(Array.isArray(held?.parts)){
    for(const item of held.parts){
     const stack=player.pack.find(i=>i.name===item.name&&i.type===item.type&&!!i.stolen===!!item.stolen);
     if(stack)stack.qty+=Number(item.qty)||1;
     else player.pack.push({...item});
    }
   }
   if(f.murphyRideLevel10Astrid)f.murphyRideAnnounced=true;
   for(const key of ['murphyRideLevel10Hold','murphyRideLevel10Restored','murphyRideLevel10Astrid','wo7EngineRecovered','wo7EnginePending']){
    if(key==='wo7EngineRecovered'&&f[key]){
     const records=(f.roadLifecycle??={version:1,records:{}}).records??={};
     const record=records['early:184']??={claims:{},visit:{key:null,claims:{}}};
     (record.wo7??={id:'I4',seen:{}}).resolved=true;
    }
    delete f[key];
   }
   const complete=q.complete||q.repairEndsAt;
   if(complete){q.complete=true;q.retrieved=true;q.completedAt??=Math.min(Date.now(),Number(q.repairEndsAt)||Date.now());}
   if(q.delivered?.brakes&&!complete)q.scrapCredit=10;
   let brakeConverted=!!complete||q.scrapCredit===10;
   for(const items of [player.pack,player.stash,player.houseStorage,player.rustyRoomChest,f.r6AnchorRoomChest,f.r5LootQueue]){
    if(!Array.isArray(items))continue;
    for(let index=items.length-1;index>=0;index--){
     const item=items[index], name=String(item?.name||'').replace(/’/g,"'");
     if(!/^(?:Corvette Brake Lines|Nessa's Locket|Corvette Engine|Donor Engine|Replacement Engine)$/i.test(name))continue;
     if(name==='Corvette Brake Lines'&&!brakeConverted){
      const scrap=items.find(entry=>entry.name==='Scrap Metal'&&entry.type==='material'&&!entry.stolen);
      if(scrap){scrap.qty+=10;items.splice(index,1);}
      else items[index]={name:'Scrap Metal',type:'material',qty:10};
      brakeConverted=true;
     }else items.splice(index,1);
    }
   }
   for(const key of ['engineQuest','engineDelivered','engineDeliveredAt','engineAcknowledged','locketTaken','brakeVehicleInspected','brakesRecovered','repairStartedAt','repairEndsAt','naming'])delete q[key];
   if(q.delivered)delete q.delivered.brakes;
   q.paintRestorationVersion=1;
  }
  q.delivered??={};
  // The shared tire minigame reads the active flag directly. Suspend only
  // eligibility across the new threshold while preserving the old progress.
  if(q.complete){
   q.active=false;
   q.tiresSubmitted=4;
   q.delivered.battery=true;q.delivered.windshield=true;
   delete q.suspendedUntilLevel;
  }else if(!this.eligible()&&q.active){
   q.active=false;q.suspendedUntilLevel=true;
  }else if(this.eligible()&&q.suspendedUntilLevel){
   q.active=true;delete q.suspendedUntilLevel;
  }
  q.tiresSubmitted=Math.max(0,Math.min(4,Number(q.tiresSubmitted)||0));
  q.tiresRecovered=Math.max(q.tiresSubmitted,Math.min(4,Number(q.tiresRecovered)||0));
  if(q.complete&&!Object.hasOwn(CORVETTE_PAINT,q.paint))q.paint='blue';
  return q;
 },
 discover(){
  if(!this.eligible())return false;
  const q=this.state();
  if(q.found||q.complete)return false;
  const g=lanternState();
  Object.assign(q,{found:true,active:true,discovery:{edge:g?.currentEdgeId||null,step:g?.stepIndex||0}});
  add('Corvette location recorded. Tell Murphy what you found.','reward');this.save();return true;
 },
 save(){updateHud();if(typeof v49Autosave==='function')v49Autosave();},
 count(name,type='quest'){return player.pack.reduce((total,item)=>total+(item.name===name&&item.type===type?(Number(item.qty)||0):0),0);},
 take(name,quantity=1,type='quest'){
  if(this.count(name,type)<quantity)return false;
  for(const item of [...player.pack]){
   if(item.name!==name||item.type!==type)continue;
   const used=Math.min(quantity,item.qty);
   item.qty-=used;quantity-=used;
   if(!item.qty)player.pack.splice(player.pack.indexOf(item),1);
   if(!quantity)break;
  }
  return true;
 },
 tick(){
  const q=this.state();
  if(q.retrievalEndsAt&&Date.now()>=q.retrievalEndsAt&&!q.retrieved){q.retrieved=true;q.retrievedAt=q.retrievalEndsAt;}
  return q;
 },
 paints(){return Object.keys(CORVETTE_PAINT).filter(color=>this.count(CORVETTE_PAINT[color],'material')>0);},
 required(q){
  return [
   ['Corvette Tire',4-q.tiresSubmitted,'quest'],
   ['Corvette Battery',q.delivered.battery?0:1,'quest'],
   ['Restored Corvette Windshield',q.delivered.windshield?0:1,'quest'],
   ['Scrap Metal',q.scrapCredit===10?0:10,'material']
  ];
 },
 ready(q,color){
  return this.eligible()&&q.retrieved&&!q.complete&&this.required(q).every(([name,n,type])=>this.count(name,type)>=n)
   &&(color?Object.hasOwn(CORVETTE_PAINT,color)&&this.count(CORVETTE_PAINT[color],'material')>0:this.paints().length>0);
 },
 report(q=this.tick()){
  if(q.complete){
   add(`${q.name||'Restored Corvette'} — ${CORVETTE_PAINT[q.paint].replace(/ Paint$/,'')}.`,'reward');
   add('Astrid can pick you up from the wasteland using a daily Road Flare.','system');
   return;
  }
  const [tires,battery,windshield,scrap]=this.required(q).map(([name,n,type])=>n===0?'ready':`${Math.min(n,this.count(name,type))}/${n}`);
  add(`Tires: ${q.tiresSubmitted? q.tiresSubmitted+' installed, ':''}${tires} · Battery: ${battery} · Repaired windshield: ${windshield} · Scrap Metal: ${scrap} · Paint: ${this.paints().length?'ready':'0/1'}`,'system');
  const remaining=Math.ceil((Number(q.retrievalEndsAt)-Date.now())/3600000);
  add(q.retrieved?'Astrid brought the Corvette back to the workshop.':q.retrievalEndsAt?`Retrieval in progress — ${remaining}h remaining.`:q.found?'Tell Murphy where you found the Corvette.':'Find and inspect the Corvette on the highway.','system');
 },
 inspectWindshield(q){
  if(!this.active()||q.windshieldExamined||!this.count('Damaged Corvette Windshield'))return false;
  q.windshieldExamined=true;
  Object.assign(player.flags.r11Learned??={}, {corvetteGlue:true,corvetteWindshield:true});
  add('MURPHY > I can save this glass. Use the Glue and Restored Corvette Windshield recipes at a workbench.','bright');
  this.save();return true;
 },
 setView(page='progress',color=null){
  this.view={quest:this.state(),page,color};
  player.flags.solaceMenu='corvetteRestoration';
  this.menu();
 },
 viewing(){return stage==='mercy'&&mercyLocation==='murphy'&&player.flags.solaceMenu==='corvetteRestoration'&&this.canManage();},
 menu(){
  const q=this.tick();
  if(this.view?.quest!==q)this.view={quest:q,page:'progress',color:null};
  const {page,color}=this.view;
  const publish=choices=>DevtestMenuModel.publishLabels('solace-corvette-'+page,choices,'BACK');
  add('MURPHY’S RIDE','place');
  if(page==='paint'){
   add('Choose the paint Murphy will use.','system');
   return publish([...this.paints().map(key=>'USE '+CORVETTE_PAINT[key].toUpperCase()),'CANCEL RESTORATION']);
  }
  if(page==='confirm'){
   add(`Restore the Corvette with ${CORVETTE_PAINT[color]}? Murphy will take the remaining components and one can of that color.`,'system');
   return publish(['CONFIRM RESTORATION','CHANGE PAINT','CANCEL RESTORATION']);
  }
  this.report(q);
  if(q.complete)return publish([...(q.name?[]:['NAME CORVETTE']),'BACK']);
  publish([
   ...(!q.active?['ASK ABOUT CORVETTE PARTS']:[]),
   ...(q.found&&!q.retrievalEndsAt&&!q.retrieved?['REPORT CORVETTE LOCATION']:[]),
   ...(!q.windshieldExamined&&this.count('Damaged Corvette Windshield')?['INSPECT DAMAGED WINDSHIELD']:[]),
   ...(q.windshieldExamined&&!q.delivered.windshield&&!this.count('Restored Corvette Windshield')?['BUY REPAIR GLASS — 5 BOLTS']:[]),
   ...(this.ready(q)?['START CORVETTE RESTORATION']:[]),'BACK'
  ]);
 },
 validName(value){return /^[a-z0-9 ]{1,7}$/i.test(value)&&/[a-z0-9]/i.test(value);},
 cancelName(){delete this.state().naming;this.menu();},
 murphy(cmd){
  const q=this.state();
  const colors=Object.keys(CORVETTE_PAINT);
  if(cmd==="murphy's ride"||cmd==='check corvette progress'){
   if(!this.canManage()){add('MURPHY’S RIDE unlocks at level 15.','system');return true;}
   this.setView();return true;
  }
  if(!this.canManage())return false;
  if(this.viewing()&&['back','b','return'].includes(cmd)){
   if(q.naming){this.cancelName();return true;}
   if(this.view?.page!=='progress'){this.setView();return true;}
   this.view=null;murphyMainMenu();return true;
  }
  if(cmd==='ask about corvette parts'&&!q.complete){
   q.active=true;
   add('MURPHY > Four tires from the Cemetery of Tires, a good battery, that curved windshield, and ten Scrap Metal. I can handle the rest of the mechanical work.','bright');
   add('MURPHY > She’ll need a fresh coat, too. Johnny might have some at his shop. Hell, you might find a can out in the wasteland. The color’s up to you.','bright');
   this.save();this.setView();return true;
  }
  if(cmd==='report corvette location'&&!q.complete){
   if(!q.found)add('You have not recorded the Corvette’s location.','system');
   else if(!q.retrievalEndsAt&&!q.retrieved){
    q.active=true;q.retrievalStartedAt=Date.now();q.retrievalEndsAt=q.retrievalStartedAt+this.DAY;
    add('MURPHY > Astrid has your directions. Give her twenty-four hours to bring the car here.','bright');this.save();
   }
   this.setView();return true;
  }
  if(['inspect damaged windshield','deliver corvette parts'].includes(cmd)&&!q.complete){
   this.inspectWindshield(q);this.setView();return true;
  }
  if(['buy repair glass','buy repair glass — 5 bolts'].includes(cmd)&&this.active()&&q.windshieldExamined){
   if(player.bolts<5)add('You need 5 Bolts.','system');
   else if(addPack('Glass','material',1,true)){player.bolts-=5;this.save();add('Purchased Glass — 5 Bolts.','reward');}
   else add('Your pack is full. No Bolts charged.','system');
   this.setView();return true;
  }
  if(cmd==='start corvette restoration'){
   this.tick();
   if(!this.ready(q)){add('The car and all remaining materials must be here first.','system');this.setView();}
   else if(this.paints().length===1)this.setView('confirm',this.paints()[0]);
   else this.setView('paint');
   return true;
  }
  if(this.viewing()&&this.view?.quest===q){
   if(cmd==='cancel restoration'){this.setView();return true;}
   if(cmd==='change paint'&&this.view.page==='confirm'){this.setView('paint');return true;}
   const color=colors.find(key=>cmd==='use '+CORVETTE_PAINT[key].toLowerCase());
   if(color&&this.view.page==='paint'&&this.paints().includes(color)){this.setView('confirm',color);return true;}
   if(cmd==='confirm restoration'&&this.view.page==='confirm'){
    const selected=this.view.color;
    if(this.ready(this.tick(),selected)){
     for(const [name,n,type] of this.required(q))if(n>0)this.take(name,n,type);
     this.take(CORVETTE_PAINT[selected],1,'material');
     Object.assign(q,{tiresSubmitted:4,tiresRecovered:4,paint:selected,complete:true,completedAt:Date.now()});
     Object.assign(q.delivered,{battery:true,windshield:true});
     add('MURPHY > She’s finished. Astrid says she’s ready for the road.','bright');
     this.save();this.flare();
    }else add('The materials are no longer available. Nothing was used.','system');
    this.setView();return true;
   }
   if(cmd==='name corvette'&&q.complete&&!q.name){
    q.naming=true;
    add('Type NAME CORVETTE followed by the plate name. '+CORVETTE_NAME_HINT,'system');
    return true;
   }
   if(cmd.startsWith('name corvette ')&&q.naming&&q.complete&&!q.name){
    const name=cmd.slice(14).trim();
    if(!this.validName(name)){add(CORVETTE_NAME_HINT,'system');return true;}
    q.name=name.toUpperCase();delete q.naming;
    add('MURPHY > '+q.name+'. Suits her.','bright');this.save();this.setView();return true;
   }
  }
  return false;
 },
 tires(){
  const q=this.state();
  if(!this.active()||q.tiresRecovered>=4)return false;
  const maze=r18MazeScene();
  if(!maze.finished&&!player.flags.r18MazeClaimed){add('Search the maze before selecting suitable tires.','system');return false;}
  if(addPack('Corvette Tire','quest',1,true)){
   q.tiresRecovered++;add('You recover suitable tire '+q.tiresRecovered+' of 4.','reward');this.save();
  }
  return true;
 },
 roadPaint(){
  if(Math.random()>=1/3)return false;
  const name=CORVETTE_PAINT[['red','yellow','blue'][Math.floor(Math.random()*3)]];
  r18RetainRoadReward(name,'material');
  add('You find a usable can of '+name+'.','reward');return true;
 }
};

function ordinaryGateBribe(){const f=player.flags,today=Number(day)||1;if(stage!=='settlement'||!f.solaceGateChallenge)return false;if(today<(Number(f.solaceGuardBribeNextDay)||0)){add('The guard will not consider another bribe until the next in-game day. You can still state your legitimate business.','system');return true;}if(player.bolts<50){add('You need 50 Bolts to offer this bribe.','system');return true;}f.solaceGuardBribeNextDay=today+1;
 if(Math.random()<.70){player.bolts-=50;f.solaceGateChallenge=false;f.mercyDiscovered=true;f.mainSolaceQuest='done';stage='mercy';mercyLocation='town';add('The guard accepts 50 Bolts and opens the gate.','bright');mercyMenu();f.solaceCheckpointSaved=true;}
 else{v52Record('Attempted bribery','Solace gate guard','Attempted to bribe the ordinary Solace gate guard',25);add('The guard refuses. You keep your 50 Bolts. State your business to enter legitimately.','system');}CorvetteRestoration.save();return true;
}
for(const name of ['Water','Glass','Glue'])GEAR[name]={type:'material',rarity:'common',description:'Workshop repair material.'};
CRAFT_RECIPES.corvetteGlue={name:'Glue',type:'material',rarity:'common',seconds:R11_TIMES.common,chance:1,bolts:0,materials:{'Animal Bones':2,'Clean Water':1}};
CRAFT_RECIPES.corvetteWindshield={name:'Restored Corvette Windshield',type:'quest',rarity:'common',seconds:R11_TIMES.common,chance:1,bolts:0,materials:{Glass:3,'Scrap Metal':2,Glue:1},questInputs:{'Damaged Corvette Windshield':1}};
for(const name of CORVETTE_PARTS)GEAR[name]={...(GEAR[name]||{}),type:'quest',rarity:'common',questOnly:true};
for(const name of Object.values(CORVETTE_PAINT)){
 GEAR[name]={type:'material',rarity:'common',description:'Weathered automotive paint for Murphy’s Corvette.'};
 VENDOR_BASE[name]=CorvetteRestoration.PAINT_PRICE;
}
if(RoadScenarioRegistry.ready)RoadScenarioRegistry.installCorvetteDiscovery();
const corvetteCandidates=r10Candidates;
r10Candidates=function(region,kind){
 const q=CorvetteRestoration.state(),candidates=corvetteCandidates(region,kind);
 return q.found||q.complete?candidates.filter(i=>r10Pool(region)[i]?.title!=="MURPHY'S LOST CORVETTE"):candidates;
};
// Existing maze content/rewards remain intact; tire recovery is a separate protected objective.
for(const e of new Set([...encounters,...eastEncounters]))if(e.title==='CEMETERY OF TIRES'){const prompt=e.prompt,resolve=e.resolve;e.prompt=function(){const text=prompt.call(this),q=CorvetteRestoration.state();return text+(CorvetteRestoration.active()&&q.tiresRecovered<4&&(r18MazeScene().finished||player.flags.r18MazeClaimed)?'   RECOVER SUITABLE TIRE':'');};e.resolve=function(cmd){if(cmd==='recover suitable tire')return CorvetteRestoration.tires();return resolve.call(this,cmd);};}
function ordinaryGuardOption(){if(stage==='settlement'&&player.flags.solaceGateChallenge)lanternAppendChoices(['OFFER GUARD 50 BOLTS']);}
const corvetteRender=renderCurrentChoices;
renderCurrentChoices=function(){
 if(CorvetteRestoration.viewing())return CorvetteRestoration.menu();
 const result=corvetteRender();ordinaryGuardOption();return result;
};
const corvetteCore=handleCommandCore;
handleCommandCore=async function(raw){
 const cmd=r5Mapped(raw);
 if(!busy&&stage==='mercy'&&mercyLocation==='murphy'&&CorvetteRestoration.murphy(cmd))return true;
 if(!busy&&stage==='settlement'&&player.flags.solaceGateChallenge&&['offer guard 50 bolts','bribe guard'].includes(cmd)){
  ordinaryGateBribe();ordinaryGuardOption();return;
 }
 const result=await corvetteCore(raw);ordinaryGuardOption();return result;
};
const corvetteVictory=finishCombatVictory;
finishCombatVictory=function(combat,...rest){
 if(combat.source==='encounter'&&combat.name==='ARROW AMBUSH'&&!combat.modVictoryProcessed&&!combat.paintChecked){
  combat.paintChecked=true;CorvetteRestoration.roadPaint();
 }
 return corvetteVictory.call(this,combat,...rest);
};

// Owner-approved amendment: Astrid drives; one daily protected backpack flare,
// one rescue per real 24 hours, no Bolt or travel-turn charge.
GEAR['Astrid Road Flare']={type:'quest',rarity:'common',questOnly:true,description:'Signal Astrid for a Corvette pickup from the wasteland. One carried flare; replenishes daily after restoration.'};
Object.assign(CorvetteRestoration,{
 flare(){const q=this.state(),now=Date.now();if(!q.complete||this.count('Astrid Road Flare')||now<Math.max(Number(q.flareNextAt)||0,Number(q.rescueNextAt)||0))return false;if(!addPack('Astrid Road Flare','quest',1,true))return false;q.flareNextAt=now+this.DAY;add('ASTRID ROAD FLARE — secured in your backpack. Shoot it from the wasteland to request a pickup.','reward');this.save();return true;},
 rescueContext(){const g=lanternState(),q=this.state();return !!g&&!g.pending&&(['lanternRoad','lanternNode'].includes(stage)||stage==='corvetteRescue'&&q.rescueUI)&&!['house','solace','seaport'].includes(g.currentEdgeId?null:g.nodeId);},
 rescueDistance(destination){const g=lanternState();if(!g||!g.discoveredNodes?.includes(destination)||!['solace','seaport'].includes(destination))return Infinity;if(destination==='solace'&&!g.solaceAdmitted||destination==='seaport'&&!player.flags.portRoadCleared)return Infinity;const e=lanternEdge();if(e){if(!lanternAllowed(e))return Infinity;return Math.min(g.stepIndex+lanternShortest(e.a,destination),e.distanceTurns-g.stepIndex+lanternShortest(e.b,destination));}return lanternShortest(g.nodeId,destination);},
 rescueAvailable(){const q=this.tick();return q.complete&&this.rescueContext()&&this.count('Astrid Road Flare')>0&&Date.now()>=(Number(q.rescueNextAt)||0);},
 rescueMenu(){
  const q=this.tick();
  stage='corvetteRescue';
  add('ROAD FLARE — ASTRID’S CORVETTE RESCUE','place');
  if(q.rescueUI?.trip){
   add('Astrid pulls up in '+(q.name||'the restored Corvette')+'. “Hop in.”','bright');
   return DevtestMenuModel.publishLabels('astrid-ride',['RIDE TO '+q.rescueUI.trip.destination.toUpperCase()]);
  }
  if(q.rescueUI?.destination){
   add('Signal Astrid for pickup to '+q.rescueUI.destination.toUpperCase()+'? One flare; no Bolts or travel turns. Next rescue in 24 hours.','system');
   return r5DirectChoices(['CONFIRM ASTRID PICKUP','CANCEL ASTRID PICKUP']);
  }
  const choices=['solace','seaport'].filter(destination=>{
   const distance=this.rescueDistance(destination);return Number.isFinite(distance)&&distance>0;
  }).map(destination=>'ASTRID PICKUP TO '+destination.toUpperCase());
  if(!choices.length)add('No previously discovered, accessible settlement can be reached from here.','system');
  r5DirectChoices([...choices,'CANCEL ASTRID PICKUP']);
 },
 rescueOpen(){
  if(this.state().rescueUI?.trip)return this.rescueMenu();
  if(!this.rescueAvailable()){add('Astrid’s pickup requires a completed Corvette, a daily flare, an available cooldown and a quiet stretch of wasteland travel.','system');return false;}
  this.state().rescueUI={returnStage:stage};this.rescueMenu();this.save();return true;
 },
 async rescueCommand(cmd){
  const q=this.state(),ui=q.rescueUI;
  if(ui?.trip){
   const {destination,distance}=ui.trip;
   if(cmd!=='ride to '+destination)return this.rescueMenu();
   delete q.rescueUI;
   const g=lanternState();
   Object.assign(g,{nodeId:destination,currentEdgeId:null,stepIndex:0,pending:false,encounterIndex:null,markerContext:null});
   player.flags.worldHour=((Number(player.flags.worldHour)||0)+distance)%24;
   await lanternArrive(destination);this.save();return true;
  }
  if(!ui||['cancel astrid pickup','back','b'].includes(cmd)){
   delete q.rescueUI;
   if(lanternState()?.currentEdgeId)lanternRoadMenu();else lanternNodeMenu();
   this.save();return true;
  }
  if(cmd.startsWith('astrid pickup to ')){
   const destination=cmd.slice(17),distance=this.rescueDistance(destination);
   if(this.rescueAvailable()&&Number.isFinite(distance)&&distance>0)ui.destination=destination;
   else add('That settlement is unavailable. No flare was spent.','system');
   this.rescueMenu();this.save();return true;
  }
  if(cmd==='confirm astrid pickup'){
   const destination=ui.destination,distance=this.rescueDistance(destination);
   if(!this.rescueAvailable()||!Number.isFinite(distance)||distance<=0||!this.take('Astrid Road Flare')){
    delete ui.destination;add('The pickup is no longer available. Nothing was spent.','system');
    return this.rescueMenu();
   }
   q.rescueLastAt=Date.now();q.rescueNextAt=q.rescueLastAt+this.DAY;
   ui.trip={destination,distance};
   add('You fire the road flare, and headlights flash down the road.','bright');
   this.rescueMenu();this.save();return true;
  }
  return this.rescueMenu();
 }
});
const corvetteRescueTick=CorvetteRestoration.tick;CorvetteRestoration.tick=function(){const q=corvetteRescueTick.call(this);if(q.complete)this.flare();return q;};
const corvetteRescueRoadMenu=lanternRoadMenu;lanternRoadMenu=function(){corvetteRescueRoadMenu();if(CorvetteRestoration.state().rescueUI?.trip)lanternAppendChoices(['RESUME ASTRID PICKUP']);else if(CorvetteRestoration.rescueAvailable())lanternAppendChoices(['SHOOT ROAD FLARE']);};
const corvetteRescueNodeMenu=lanternNodeMenu;lanternNodeMenu=function(){corvetteRescueNodeMenu();if(CorvetteRestoration.state().rescueUI?.trip)lanternAppendChoices(['RESUME ASTRID PICKUP']);else if(CorvetteRestoration.rescueAvailable())lanternAppendChoices(['SHOOT ROAD FLARE']);};
const corvetteRescueRender=renderCurrentChoices;renderCurrentChoices=function(){CorvetteRestoration.tick();if(stage==='corvetteRescue')return CorvetteRestoration.rescueMenu();return corvetteRescueRender();};
const corvetteRescueCore=handleCommandCore;handleCommandCore=async function(raw){CorvetteRestoration.tick();const cmd=r5Mapped(raw);if(!busy&&(['shoot road flare','use astrid road flare'].includes(cmd)||cmd==='resume astrid pickup'&&CorvetteRestoration.state().rescueUI?.trip))return CorvetteRestoration.rescueOpen();if(!busy&&stage==='corvetteRescue'&&!/^(save|load)(?: |$)/.test(cmd))return CorvetteRestoration.rescueCommand(cmd);return corvetteRescueCore(raw);};

const corvetteCageResolve=resolveEncounter;resolveEncounter=function(cmd){const e=currentEncounter();if(stage==='encounter'&&(r10CanonicalTitle(e?.title)==='THE HANGING CAGE'&&['inspect the cages','interrogate silas'].includes(cmd)||r10CanonicalTitle(e?.title)==='CEMETERY OF TIRES'&&cmd==='recover suitable tire')){resultBuffer=[];const resolved=e.resolve(cmd);flushResults();if(!resolved)add('That quest action is unavailable here.','system');r5DirectChoices((e.prompt?e.prompt():e.choices).split(/\s{2,}/).filter(Boolean));return;}return corvetteCageResolve(cmd);};
