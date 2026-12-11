const assert=require('node:assert/strict');
const {webcrypto}=require('node:crypto');
const createDevtest=require('./helpers/wo33_dom.cjs');
const createPlaytest=require('./helpers/release_menu.cjs');

(async()=>{
 for(const create of [createDevtest,createPlaytest]){
  const {run,flush,ctx}=create();
  ctx.crypto=webcrypto;
  const check=(js,expected=true)=>assert.equal(run(js),expected,js);
  const command=async cmd=>{await run('handleCommandCore('+JSON.stringify(cmd)+')');await flush();};
  run(`
   function resetFactionTest(){
    resetPlayer();player.handle='Faction regression';player.level=14;player.bolts=2000;player.turns=100;
    player.flags.interfaceUnlocked=true;player.flags.seaport55={freed:true};lanternMigrate();
    Object.assign(lanternState(),{nodeId:'house',currentEdgeId:null,pending:false});
    stage='lanternNode';busy=false;
   }
   function beginFactionTest(title,serial){
    const g=lanternState();
    Object.assign(g,{nodeId:'house',currentEdgeId:'house--west-ridge',stepIndex:1,direction:1,pending:true,encounterRegion:'early',
     sceneId:'house--west-ridge:1:'+serial,moveSerial:serial});
    lanternProject();
    g.encounterIndex=encounters.findIndex(e=>e.title===title);
    roadEncounterOrder[currentRoadEncounterIndex()]=g.encounterIndex;
    stage='encounter';player.encounterDone={};renderCurrentChoices();
   }
   function roundTripFactionSave(edit){
    const snapshot=JSON.parse(JSON.stringify(saveSnapshot()));
    if(edit)edit(snapshot);
    const before=getSaveData;
    getSaveData=slot=>slot==='auto'?snapshot:before(slot);
    try{loadGame('auto');}finally{getSaveData=before;}
   }
   resetFactionTest();
   player.characterId='char-13345233-facf-43da-8c67-6db5e323c844';
   player.bolts=1372;player.flags.motelVisited=true;player.flags.motelRoom='lounge';
   player.flags.chapterOneComplete=true;player.flags.r11Quests={lights:'done'};
   player.flags.r18Station={edge:'house--west-ridge',step:1,parts:{Wire:2},hunters:'negotiated',restored:true};
   Object.assign(lanternState(),{nodeId:'abandoned-motel',currentEdgeId:null,pending:false});
   stage='motelLounge';
   roundTripFactionSave();
  `);
  await flush();
  check('player.characterId','char-13345233-facf-43da-8c67-6db5e323c844');
  check('player.bolts',1372);
  check("player.flags.r18Station.restored&&player.flags.r18Station.parts.Wire===2");
  check('player.flags.factionRoadside===undefined');
  if(run("ROUTE127_ENV.name==='PLAYTEST'"))check('stage','motelLounge');

  run(`resetFactionTest();beginFactionTest('TOMORROW PROJECT COURIER',80)`);await flush();
  check("player.flags.r18Station?.edge",'house--west-ridge');
  await command('move on');
  check("!player.flags.factionRoadside?.courierHired");
  check("player.flags.r18Station?.edge",'house--west-ridge');
  run(`roundTripFactionSave(snapshot=>{delete snapshot.player.flags.r18Station;})`);await flush();
  check("player.flags.r18Station?.edge",'house--west-ridge');
  run(`resetFactionTest();
   player.flags.r18Station={edge:'works-junction--factory',step:3,restored:true,hunters:'defeated',parts:{Wire:3}};
   beginFactionTest('TOMORROW PROJECT COURIER',79)`);await flush();
  check("player.flags.r18Station.edge",'works-junction--factory');
  check("player.flags.r18Station.restored&&player.flags.r18Station.parts.Wire===3");

  run(`resetFactionTest();
    beginFactionTest('TOMORROW PROJECT COURIER',81);
    player.pack.push({name:'Salvage Hook',type:'weapon',qty:1},{name:'Padded Tactical Jacket',type:'armor',qty:1});
  `);
  await flush();
  check('stage','wandererRoad');
  check("Route127CombatLayouts.activeScene().id",'faction:courier');
  check("v50WandererCombat(wandererByName('Jinx Calder')).hp",78);
  check("portAptitudes(wandererByName('Jinx Calder')).mechanics",5);
  await command('ask about the tomorrow project');
  check("player.flags.r18Station.edge",'house--west-ridge');
  await command('recruit');
  await command('offer 1');
  await command('offer 1');
  await command('confirm equipment hire');
  check('player.flags.factionRoadside.courierHired');
  check("!player.pack.some(item=>['Salvage Hook','Padded Tactical Jacket'].includes(item.name))");
  check("player.flags.r18Station.edge",'house--west-ridge');
  run('roundTripFactionSave()');await flush();
  check('player.flags.factionRoadside.courierHired');
  check("player.flags.r18Station.step===LG_EDGES['house--west-ridge'].distanceTurns");
  run("Object.assign(lanternState(),{nodeId:'west-ridge',currentEdgeId:null,pending:false});lanternNodeMenu()");await flush();
  await command('follow dirt path to station nine');
  check('stage','stationNine');
  await command('leave station');
  run("roundTripFactionSave(snapshot=>{delete snapshot.player.flags.r18Station;})");await flush();
  check("player.flags.r18Station?.edge",'house--west-ridge');

  for(const [roll,price] of [[.2,720],[.55,540],[.9,990]]){
   run(`resetFactionTest();beginFactionTest('NEW DOMINION OUTRIDER',82);`);
   await flush();
   check("Route127CombatLayouts.activeScene().id",'faction:outrider');
   await command('ask about permits');
   await command("i'm a vendor");
   await command('purchase permit');
   run('Math.random=()=>'+roll);
   await command('haggle');
   check('player.flags.factionRoadside.visit.price',price);
   run('roundTripFactionSave()');await flush();
   check('player.flags.factionRoadside.visit.price',price);
   await command('confirm permit purchase');
   check('player.bolts',2000-price);
   check("player.flags.newDominion.permit.authenticity",'legitimate');
   check("findItem('New Dominion Entry Permit').qty",1);
   run(`player.flags.chapterOneComplete=true;player.flags.r11Quests={lights:'done'};
    if(ROUTE127_ENV.name==='DEVTEST'){player.flags.tomorrowProjectChoice='yes';player.flags.chapterTwoTransmission=true;}
    Object.assign(lanternState(),{nodeId:'abandoned-motel',currentEdgeId:null,pending:false});
    Route127Motel.open();`);await flush();
   check('stage','dominionCheckpoint');
   run('Math.random=()=>0');
   await command('present entry permit');
   check('Route127Dominion.cleared()');
   check("!findItem('New Dominion Entry Permit')");
   check("Route127JournalFix.build('completed').some(row=>row.title==='Papers, Please')");
  }
  run(`resetFactionTest();beginFactionTest('NEW DOMINION OUTRIDER',83)`);await flush();
  await command('attack');await command('confirm attack');
  check('combatState.factionOutrider');
  check('combatState.min',21);
  check('combatState.max',34);
  check('combatState.armorDef',9);
  check('combatState.hp>=108');
  run('roundTripFactionSave()');await flush();
  check('combatState.factionOutrider');
  run('finishCombatVictory(combatState)');await flush();
  check('player.flags.factionRoadside.outriderComplete','victory');
  check("player.flags.newDominion.permit.authenticity",'legitimate');
  console.log(run('ROUTE127_ENV.name')+' encounter, legacy save, hire, Station Nine, haggling, permit and combat passed');
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
