const assert = require('node:assert/strict');
const {webcrypto} = require('node:crypto');
const devtest = require('./helpers/wo33_dom.cjs');
const playtest = require('./helpers/release_menu.cjs');

(async () => {
 for (const create of [devtest, playtest]) {
  const game = create();
  const {run, flush} = game;
  game.ctx.crypto = webcrypto;
  const command = async input => {
   await run('handleCommand('+JSON.stringify(input)+')');
   await flush();
  };
  const choices = () => Array.from(run('GraphicalUI.choices().map(row=>row.command)'));
  const objective = (title, tab = 'active') => JSON.parse(run(
   `JSON.stringify(Route127JournalFix.build('${tab}').find(row=>row.title==='${title}')||null)`
  ));
  run('resetPlayer();player.handle="December 7 audit";player.level=5;player.flags.interfaceUnlocked=true;player.flags.mercyDiscovered=true;lanternMigrate()');
  run("player.flags.johnnyQuest='ledger';player.flags.waynePatientQuest='supplies'");
  assert.match(objective('A Deal Gone Bad').details[0], /north gate/);
  assert.equal(objective('The Last Patient').summary, 'Find Clinic Medicine — Factory Road');
  assert.match(objective('The Last Patient').details[0], /south gate.*Works Junction/);

  // Resume a pre-fix save with a radio encounter at the ambulance marker.
  run(`
    const g=lanternState();
    function atRoad(step, serial, title){
     Object.assign(g,{nodeId:'works-junction',currentEdgeId:'works-junction--factory',direction:1,
      stepIndex:step,sceneId:'works-junction--factory:'+step+':'+serial,moveSerial:serial,pending:true,encounterRegion:'east'});
     lanternProject();
     g.encounterIndex=eastEncounters.findIndex(e=>r10CanonicalTitle(e.title)===title);
     roadEncounterOrder[currentRoadEncounterIndex()]=g.encounterIndex;
     stage='encounter';player.encounterDone={};renderCurrentChoices();
    }
    atRoad(3,81,'BROKEN RADIO');
  `);
  await flush();
  assert(choices().includes('inspect the radio'), JSON.stringify(choices()));
  assert(!choices().includes('search ambulance'), JSON.stringify(choices()));
  await command('inspect the radio');
  if(run('stage')==='encounter')await command('move on');
  assert.equal(run("player.flags.r18Station.edge"),'works-junction--factory');
  assert(choices().includes('follow dirt path to station nine'), JSON.stringify(choices()));
  assert(!choices().includes('search ambulance'), JSON.stringify(choices()));
  assert.equal(run('saveSnapshot().player.flags.lanternTravel.deferredQuestMarker'),'SEARCH AMBULANCE');

  await command('follow dirt path to station nine');
  assert.equal(run('stage'),'stationNine');
  assert.deepEqual(choices().filter(c=>/back|leave|return/.test(c)),['leave station']);
  await command('inspect maintenance garage');
  assert.deepEqual(choices().filter(c=>/back|leave|return/.test(c)),['back']);
  await command('back');
  await command('visit communications tower');
  assert.deepEqual(choices().filter(c=>/back|leave|return/.test(c)),['back']);
  await command('talk to evelyn');
  assert.equal(run('stage'),'r18StationEvelyn');
  assert.deepEqual(choices(),['back']);
  assert.equal(run('Route127CombatLayouts.activeScene().id'),'scripted:r18stationevelyn');
  await command('back');
  assert.equal(run('stage'),'r18Station');
  assert.equal(run('Route127CombatLayouts.activeScene()'),null);
  run("player.bolts=100;addPack('Electronics','material',2);addPack('Wire','material',3);addPack('Scrap Metal','material',2)");
  await command('negotiate with signal hunters');
  for (const [part, count] of [['electronics',2],['wire',3],['scrap metal',2]]) {
   for (let n=0;n<count;n++)await command('contribute '+part);
  }
  await command('restore tower');
  assert(run('player.flags.r18Station.restored'));
  await command('listen to restored transmissions');
  assert(run('player.flags.r18Station.restoredTransmissionsHeard'));
  assert(!choices().includes('supply depot'));
  await command('back');
  await command('supply depot');
  await command('talk to network trader');
  assert.equal(run('stage'),'r18StationTrader');
  assert.deepEqual(choices().filter(c=>/back|leave|return/.test(c)),['back']);
  await command('back');
  await command('back');
  await command('leave station');
  assert.equal(run('stage'),'lanternRoad');
  assert.equal(run('lanternState().stepIndex'),3);
  assert(!choices().includes('search ambulance'), JSON.stringify(choices()));

  // A new eligible turn exposes the deferred ambulance even after the visit.
  run("atRoad(4,82,'OLD BILLBOARD');completeRoadTurn()");
  await flush();
  assert(choices().includes('search ambulance'),JSON.stringify(choices()));
  await command('search ambulance');
  assert.equal(run('player.flags.waynePatientQuest'),'recovered');
  assert.equal(objective('The Last Patient').summary,'Return to Wayne — Solace');
  run("stage='mercy';mercyLocation='wayne';npcTalk('wayne')");
  await flush();
  await command('deliver clinic medicine');
  assert.equal(run('player.flags.waynePatientQuest'),'done');
  assert.equal(objective('The Last Patient'),null);
  assert(objective('The Last Patient','completed'));
  run("npcTalk('wayne')");
  await flush();
  assert(!choices().includes('ask about last patient'));
  run("player.flags.waynePatientQuest='complete';npcTalk('wayne')");
  await flush();
  assert(!choices().includes('ask about last patient'));
  assert(objective('The Last Patient','completed'));

  run(`
   const sentry=RoadScenarioRegistry.byId['road:sentry'];
   atRoad(5,83,sentry.encounter.title);
  `);
  await flush();
  assert.equal(run('RoadLifecycle.entry(currentEncounter()).id'),'road:sentry');
  assert.equal(run('Route127CombatLayouts.activeScene().id'),'road:sentry');
  assert.match(run('encounterChoices(currentEncounter())'),/^FIGHT THE SENTRY\s+BACK AWAY$/);
  await command('fight the sentry');
  assert.equal(run('combatState.name'),'THE SENTRY');
  assert(!run('combatState.r18WallFight || combatState.enemies?.length>1'));
  assert.equal(run("RoadScenarioRegistry.regionalById.get('east:30').classification"),'INACTIVE');
  assert.equal(run('eastEncounters[30].choices'),'BACK AWAY');
  assert.equal(run('typeof Route127RoadSigns.signs'),'function');
  assert.equal(run('typeof Route127JournalFix.build'),'function');
  console.log(run('ROUTE127_ENV.name')+' roadside priority, Station Nine menus/restoration, quest guidance and Sentry passed');
 }
})().catch(error => {console.error(error);process.exitCode=1;});
