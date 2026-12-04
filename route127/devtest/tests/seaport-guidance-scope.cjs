const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {run,flush}=require('./helpers/menu_audit.cjs')();

(async()=>{
 await flush();
 run(fs.readFileSync(path.join(__dirname,'support/coastal_stress_profile.js'),'utf8'));
 async function enter(id,region){
  run('CoastalStressFixture.prepare();GraphicalUI.active=()=>true;CoastalStressFixture.enter('+JSON.stringify(id)+','+JSON.stringify(region)+',{fromRoad:true})');
  await run('outputQueue');
  await flush();
 }
 const hasChoice=label=>run('encounterChoices(currentEncounter()).split(/\\s{2,}/).includes('+JSON.stringify(label)+')');

 await enter('early:171','SEAPORT');
 assert.equal(run('r10Geography()'),'SEAPORT');
 assert.equal(hasChoice('OBSERVE THE GULLS'),true);
 assert.equal(hasChoice('GUARD YOUR FOOD'),true);
 await enter('early:171','CAUSEWAY');
 assert.equal(run('r10Geography()'),'CAUSEWAY');
 assert.equal(hasChoice('OBSERVE THE GULLS'),true);
 assert.equal(hasChoice('GUARD YOUR FOOD'),true);

 run("Object.assign(lanternState(),{currentEdgeId:'factory--boulder-junction',stepIndex:1})");
 assert.equal(run('r10Geography()'),'INDUSTRIAL');
 assert.equal(hasChoice('OBSERVE THE GULLS'),false);

 await enter('early:43','SEAPORT');
 assert.equal(run("Route127CentralEncounters.information(currentEncounter(),'TALK TO ENID')"),true);
 run("Object.assign(lanternState(),{currentEdgeId:'solace--works-junction',stepIndex:1})");
 assert.equal(run('r10Geography()'),'CENTRAL');
 assert.equal(run("Route127CentralEncounters.information(currentEncounter(),'TALK TO ENID')"),true);
 console.log('Seaport and Central Enid guidance passed. Shared gull guidance is limited to Seaport and the Causeway.');
})().catch(error=>{console.error(error);process.exitCode=1});
