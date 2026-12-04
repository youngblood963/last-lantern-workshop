const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {run,flush}=require('./helpers/menu_audit.cjs')();

(async()=>{
 await flush();
 run(fs.readFileSync(path.join(__dirname,'support/industrial_stress_profile.js'),'utf8'));
 async function enter(id){
  run('IndustrialStressFixture.prepare();GraphicalUI.active=()=>true;IndustrialStressFixture.enter('+JSON.stringify(id)+',{fromRoad:true})');
  await run('outputQueue');
  await flush();
 }
 const hasChoice=label=>run('encounterChoices(currentEncounter()).split(/\\s{2,}/).includes('+JSON.stringify(label)+')');

 await enter('early:191');
 assert.equal(run('r10Geography()'),'INDUSTRIAL');
 assert.equal(hasChoice('OPEN THE JAMMED SIDE DOOR'),true);
 assert.equal(hasChoice('SEARCH FOR SURVIVORS'),false);
 run("Object.assign(lanternState(),{currentEdgeId:'boulder-junction--seaport',stepIndex:4})");
 assert.equal(run('r10Geography()'),'CAUSEWAY');
 assert.equal(hasChoice('SEARCH FOR SURVIVORS'),true);
 assert.equal(hasChoice('OPEN THE JAMMED SIDE DOOR'),false);

 await enter('east:21');
 assert.equal(run("Route127CentralEncounters.information(currentEncounter(),'TALK TO CLARA')"),true);
 run("Object.assign(lanternState(),{currentEdgeId:'solace--works-junction',stepIndex:1})");
 assert.equal(run('r10Geography()'),'CENTRAL');
 assert.equal(run("Route127CentralEncounters.information(currentEncounter(),'TALK TO CLARA')"),true);

 await enter('early:17');
 assert.equal(run("Route127CentralEncounters.requested(currentEncounter(),'observe the pack')"),null);
 console.log('Industrial guidance stays scoped on the Causeway, with Central and Global behavior preserved.');
})().catch(error=>{console.error(error);process.exitCode=1});
