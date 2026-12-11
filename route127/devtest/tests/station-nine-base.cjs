const assert=require('node:assert/strict');
const create=require(process.env.ROUTE127_RELEASE?'./helpers/release_menu.cjs':'./helpers/wo33_dom.cjs');

(async()=>{
 const {run,flush,ctx}=create();
 ctx.crypto=require('node:crypto').webcrypto;
 const check=(js,expected=true)=>assert.equal(run(js),expected,js);
 const action=async command=>{await run('handleCommandCore('+JSON.stringify(command)+')');await flush();};
 const offered=()=>Array.from(run('GraphicalUI.choices().map(row=>row.command)'));
 run(`resetPlayer();player.handle='Station Nine regression';player.bolts=500;player.turns=100;
  player.flags.interfaceUnlocked=true;player.flags.seaport55={freed:true};player.flags.tomorrowProjectConnected=true;
  player.flags.r11Quests={lights:'done'};lanternMigrate();
  Object.assign(lanternState(),{nodeId:'seaport',currentEdgeId:null,pending:false,moveSerial:10});
  stage='port55TomorrowBackRoom';renderCurrentChoices();
  async function takeVerificationSteps(count){
   const g=lanternState();
   Object.assign(g,{nodeId:'west-ridge',currentEdgeId:'west-ridge--northern-ridge',stepIndex:0,direction:1,pending:false,encounterRegion:'early'});
   const encounter=showEncounter;
   showEncounter=()=>{};
   try{
    for(let i=0;i<count;i++){
     const before=g.moveSerial;
     await lanternStep();
     if(g.moveSerial!==before+1)throw Error('Expected one paid road movement');
     if(g.pending)completeRoadTurn();
    }
   }finally{showEncounter=encounter;}
   Object.assign(g,{nodeId:'abandoned-motel',currentEdgeId:null,pending:false,markerContext:null});
   Route127Motel.open('rani');
  }
  function snapshotReload(){
   const data=JSON.parse(JSON.stringify(saveSnapshot())),reader=getSaveData;
   getSaveData=slot=>slot==='auto'?data:reader(slot);
   try{loadGame('auto');}finally{getSaveData=reader;}
  }
 `);await flush();
 await action('use computer');
 assert(offered().includes('new dominion activity at the abandoned motel'));
 await action('new dominion activity at the abandoned motel');
 check("player.flags.stationNineBrief.phase",'briefed');
 check("RouteIdentity.ranges('SYN > Find Rani Kapoor.').some(row=>row.kind==='npc')");
 run(`player.flags.tomorrowProjectChoice='yes';player.flags.chapterTwoTransmission=true;
 player.flags.newDominion={clearance:'permit'};
 Object.assign(lanternState(),{nodeId:'abandoned-motel',currentEdgeId:null,pending:false});
 Route127Motel.open('rani');`);await flush();
 assert(offered().includes('sell items'));
 await action('mention syn, luna and forge');
 check("player.flags.stationNineBrief.startMove",10);
 await action('ask about the verification');
 check('Route127StationNineStory.verified()',false);
 await run('takeVerificationSteps(4)');run('snapshotReload()');await flush();
 check("player.flags.stationNineBrief.startMove",10);
 await action('ask about the verification');
 check('Route127StationNineStory.verified()',false);
 await run('takeVerificationSteps(1)');await flush();
 await action('ask about the verification');
 assert(offered().includes('enter back room'));
 await action('enter back room');
 check('stage','motelRaniBackRoom');
 await action('communicate with syn');
 check('stage','port55TomorrowTerminal');
 await action('ask syn about station nine');
 check("player.flags.r18Station.edge",'west-ridge--abandoned-motel');
 check("player.flags.stationNineBrief.phase",'complete');
 check("Route127JournalFix.build('completed').some(row=>row.title==='Station Nine — Syn’s Informant')");
 run('player.flags.r18Station.parts={Wire:2};player.flags.stationNineBrief.phase="verified"');
 await action('ask syn about station nine');
 check('player.flags.r18Station.parts.Wire',2);
 await action('disconnect');
 check('stage','motelRaniBackRoom');
 await action('back');
 check('stage','motelRani');
 run("Object.assign(lanternState(),{nodeId:'west-ridge',currentEdgeId:null,pending:false});lanternNodeMenu()");await flush();
 await action('follow dirt path to station nine');
 check('stage','stationNine');
 const mainMenu=['inspect maintenance garage','visit communications tower','operations room','supply depot','leave station'];
 assert.deepEqual(offered(),mainMenu);
 await action('supply depot');
 check("StationNine.state().area",'main');
 check('stage','stationNine');
 // Older saves may still point at rooms whose menu entries were removed.
 for(const area of ['vehicle','storage','office','yard']){
  run(`StationNine.state().area='${area}'; StationNine.state().storageSearched=true; snapshotReload();`);
  await flush();
  check('StationNine.state().area','main');
  check('StationNine.state().storageSearched');
  check('player.flags.r18Station.parts.Wire',2);
  assert.deepEqual(offered(),mainMenu);
 }
 await action('operations room');
 check("StationNine.state().area",'operations');
 await action('back');
 await action('visit communications tower');
 await action('fight signal hunters');
 check("combatState.enemies.some(enemy=>enemy.name==='BREACHER')");
 await action('retreat');
 await action('negotiate with signal hunters');
 assert(offered().includes('talk to evelyn cross'));
 check("RouteIdentity.ranges('Talk to Evelyn Cross').some(row=>row.kind==='npc')");
 await action('talk to evelyn cross');
 check('stage','r18StationEvelyn');
 await action('back');
 run("addPack('Electronics','material',2);addPack('Wire','material',1);addPack('Scrap Metal','material',2)");
 for(const part of ['electronics','electronics','wire','scrap metal','scrap metal'])await action('contribute '+part);
 await action('restore tower');
 check('player.flags.r18Station.restored');
 assert.deepEqual(offered(),['talk to evelyn cross','back','listen to restored transmissions']);
 await action('supply depot');
 check('stage','r18Station');
 await action('talk to network trader');
 check('stage','r18Station');
 await action('listen to restored transmissions');
 check('player.flags.r18Station.restoredTransmissionsHeard');
 await action('back');
 assert.deepEqual(offered(),mainMenu);
 await action('supply depot');
 check("StationNine.state().area",'depot');
 await action('talk to network trader');
 check('stage','r18StationTrader');
 check("RouteIdentity.ranges('Rivet Kessler — Supply Depot').some(row=>row.kind==='npc')");
 const funds=run('player.bolts');
 await action('buy wire — 8 bolts');
 check('player.bolts',funds-8);
 await action('back');
 check('stage','stationNine');
 check('StationNine.state().area','depot');
 run('snapshotReload()');await flush();
 check('StationNine.state().area','depot');
 await action('back');
 await action('leave station');
 check('stage','lanternNode');
 // A pre-expansion save with the original roadside coordinates and an
 // unfinished tower must retain its progress and remain reachable.
 run(`
  delete player.flags.stationNineBrief;
  player.flags.r18Station={edge:'works-junction--factory',step:3,restored:false,hunters:'negotiated',parts:{Wire:2}};
  Object.assign(lanternState(),{nodeId:'works-junction',currentEdgeId:'works-junction--factory',stepIndex:3,direction:1,pending:false,encounterRegion:'east',questRoadClaim:null,markerContext:null});
  stage='lanternRoad';snapshotReload();lanternRoadMenu();
 `);await flush();
 check("player.flags.r18Station.edge",'works-junction--factory');
 check("player.flags.r18Station.step",3);
 check("player.flags.r18Station.parts.Wire",2);
 check("player.flags.r18Station.hunters",'negotiated');
 assert(offered().includes('follow dirt path to station nine'));
 await action('follow dirt path to station nine');
 check('stage','stationNine');
 assert(offered().includes('operations room'));
 await action('visit communications tower');
 assert(offered().includes('contribute wire'));
 check("player.flags.r18Station.parts.Wire",2);
 console.log('PASS '+run('ROUTE127_ENV.name')+' Seaport lead, persisted verification, independent discovery, Station Nine encounters, depot purchases and navigation');
})().catch(error=>{console.error(error);process.exitCode=1});
