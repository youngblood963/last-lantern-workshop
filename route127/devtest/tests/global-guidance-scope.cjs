const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {run,flush}=require('./helpers/menu_audit.cjs')();

(async()=>{
 await flush();
 run(fs.readFileSync(path.join(__dirname,'support/west_stress_profile.js'),'utf8'));
 const enter=async id=>{
  run('WestStressFixture.prepare();GraphicalUI.active=()=>true;WestStressFixture.enter('+JSON.stringify(id)+',{fromRoad:true})');
  await run('outputQueue');await flush();
 };
 const causeway=()=>{
  run("Object.assign(lanternState(),{currentEdgeId:'boulder-junction--seaport',stepIndex:4})");
  assert.equal(run('r10Geography()'),'CAUSEWAY');
 };
 const east=()=>{
  run("Object.assign(lanternState(),{currentEdgeId:'scavenger-camp--trade-junction',stepIndex:1})");
  assert.equal(run('r10Geography()'),'EAST');
 };
 const has=choice=>run('encounterChoices(currentEncounter()).includes('+JSON.stringify(choice)+')');
 await enter('early:17');
 assert.equal(has('OBSERVE THE DOGS'),true);
 east();assert.equal(has('OBSERVE THE DOGS'),true);
 causeway();assert.equal(has('OBSERVE THE DOGS'),true);
 await enter('early:39');
 assert.equal(has('OBSERVE THE ROAD MARKINGS'),true);
 causeway();assert.equal(has('OBSERVE THE ROAD MARKINGS'),false);
 await enter('early:144');
 assert.equal(has('OBSERVE THE BADGERS'),true);
 east();assert.equal(has('OBSERVE THE BADGERS'),false);
 await enter('early:200');
 run("player.pack.push({name:'Salvage Hook',type:'weapon',qty:1},{name:'Padded Tactical Jacket',type:'armor',qty:1})");
 const action=async(command,label)=>{
  const choice=run('GraphicalUI.choices().find(row=>row.command==='+JSON.stringify(command)+')');
  assert.ok(choice,command);
  if(label)assert.equal(choice.label.toLowerCase(),label.toLowerCase());
  await run('GraphicalUI.dispatch('+JSON.stringify(choice)+')');
  await run('outputQueue');await flush();
 };
 await action('recruit');
 await action('offer 1','Salvage Hook');
 await action('offer 1','Padded Tactical Jacket');
 await action('confirm equipment hire');
 assert.equal(run('player.flags.factionRoadside.courierHired'),true);
 console.log('Global guidance follows native Causeway eligibility and preserves region-only menus.');
})().catch(error=>{console.error(error);process.exitCode=1;});
