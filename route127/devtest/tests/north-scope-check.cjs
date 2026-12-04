const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {run,flush}=require('./helpers/menu_audit.cjs')();
(async()=>{
 await flush();
 run(fs.readFileSync(path.join(__dirname,'support/northern_stress_profile.js'),'utf8'));
 const enter=async(id)=>{
  run('NorthernStressFixture.prepare();GraphicalUI.active=()=>true;NorthernStressFixture.enter('+JSON.stringify(id)+',{fromRoad:true})');
  await run('outputQueue');await flush();
 };
 await enter('early:149');
 const obs=()=>run("encounterChoices(currentEncounter()).includes('OBSERVE THE UNDERPASS')");
 assert.equal(obs(),true);
 run("Object.assign(lanternState(),{currentEdgeId:'old-service-junction--old-service-road',stepIndex:1})");
 assert.equal(run('r10Geography()'),'WEST');assert.equal(obs(),true);
 run("Object.assign(lanternState(),{currentEdgeId:'factory--boulder-junction',stepIndex:1})");
 assert.equal(run('r10Geography()'),'INDUSTRIAL');assert.equal(obs(),false);
 run("Object.assign(lanternState(),{currentEdgeId:'solace--works-junction',stepIndex:1})");
 assert.equal(run('r10Geography()'),'CENTRAL');assert.equal(obs(),true);
 await enter('early:17');
 assert.equal(run("Route127CentralEncounters.requested(currentEncounter(),'observe the pack')"),null);
 await enter('east:13');
 const act=async(command)=>{
  const c=run('GraphicalUI.choices().find(c=>c.command==='+JSON.stringify(command)+')');
  assert.ok(c,command);await run('GraphicalUI.dispatch('+JSON.stringify(c)+')');await run('outputQueue');await flush();
 };
 const before=run('JSON.stringify([player.pack,player.xp,player.hp,player.bolts,player.turns,lanternState()])');
 assert.equal(run("encounterChoices(currentEncounter()).includes('ASK ABOUT THE COINS')"),false);
 await act('examine the scavenger');await act('ask about the coins');
 assert.equal(run('JSON.stringify([player.pack,player.xp,player.hp,player.bolts,player.turns,lanternState()])'),before);
 console.log('Shared bat visit: Northern, West and Central guidance, original Industrial menu. Global encounter excluded. Black Snow preview was nonterminal and awarded nothing.');
})().catch(e=>{console.error(e);process.exitCode=1});
