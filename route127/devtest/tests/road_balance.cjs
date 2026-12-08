const assert = require('node:assert/strict');
const {run,ctx} = require('./helpers/wo33_dom.cjs')();

run(`
 resetPlayer();
 player.level=15;player.hp=player.maxHp=1000;player.turns=150;
 Object.assign(player.flags,{interfaceUnlocked:true,mercyDiscovered:true,portRoadCleared:true,
   worldHour:12,nextRefillAt:Date.now()+86400000,timQuest:'done',murphyQuest:'done'});
 testMode=false;
 v49Autosave=()=>{};
 const graph=lanternMigrate();
 graph.solaceAdmitted=true;
 let seed=127;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 Math.random=random;
 function placeRoad(id,direction){
  const edge=LG_EDGES[id];
  Object.assign(graph,{nodeId:direction>0?edge.a:edge.b,currentEdgeId:null,pending:false,positionRevision:LANTERN_POSITION_MIGRATIONS.length});
  lanternChoose(id);
 }
`);

// Sample the selector with its real geographical and lifecycle filters.
for(const edge of ['solace-upper-junction--solace','solace--works-junction','works-junction--factory','boulder-junction--seaport']){
 for(const direction of [1,-1]){
  const stats=JSON.parse(run(`JSON.stringify((()=>{
   placeRoad('${edge}',${direction});
   const pool=r10Region(), region=r10Geography();
   const available={wanderer:r10EligibleWanderers().length>0};
   for(const kind of ['combat','exploration','salvage','environment'])
    available[kind]=r10SelectionCandidates(pool,kind).length>0;
   const counts={}, unique=new Set();
   for(let i=0;i<1400;i++){
    const kind=r10Category(available);
    counts[kind]=(counts[kind]||0)+1;
    if(kind==='wanderer')continue;
    const index=r10Pick(pool,kind);
    const encounter=r10Pool(pool)[index];
    if(!encounter||!r10SelectionCandidates(pool,kind).includes(index)||!RoadScenarioRegistry.wo6Eligible(encounter,region))
     throw Error('Ineligible encounter '+encounter?.title+' on '+region);
    const title=r10CanonicalTitle(encounter.title);
    if(r10Retired(title))throw Error('Retired encounter surfaced: '+title);
    const candidates=r10SelectionCandidates(pool,kind);
    const fresh=candidates.filter(i=>!player.flags.r10UnifiedHistory?.includes(r10CanonicalTitle(r10Pool(pool)[i].title)));
    if(fresh.length&&!fresh.includes(index))throw Error('Repeated encounter with fresh alternatives: '+title);
    if(kind==='combat')unique.add(title);
    r10Remember(pool,kind,index);
   }
   return {counts,available,combat:unique.size};
  })())`));
  const weights={combat:.40,wanderer:.20,exploration:.20,salvage:.12,environment:.08};
  const total=Object.keys(weights).filter(kind=>stats.available[kind]).reduce((sum,kind)=>sum+weights[kind],0);
  for(const [kind,weight] of Object.entries(weights)){
   const expected=stats.available[kind]?weight/total:0;
   assert(Math.abs((stats.counts[kind]||0)/1400-expected)<.05,edge+' '+direction+' '+kind+' '+JSON.stringify(stats));
  }
  assert(stats.combat>3,edge+' lacks combat variety');
  assert.equal(Object.values(stats.counts).reduce((sum,count)=>sum+count,0),1400);
 }
}

(async()=>{
 for(const edge of ['solace-upper-junction--solace','solace--works-junction','boulder-junction--seaport']){
  for(const direction of [1,-1]){
   run(`placeRoad('${edge}',${direction});roadEncounterOrder=Array(20).fill(0)`);
   // Select a normal salvage roll so the route invariants are independent of combat balance.
   ctx.Math.random=()=>.93;
   const before=run('player.turns'),start=run('graph.stepIndex');
   assert(run('lanternStep()'));
   assert.equal(run('player.turns'),before-1);
   assert.equal(run('graph.stepIndex'),start+direction);
   assert(run('graph.pending'));
   const index=run('graph.encounterIndex');
   run('resumeSavedEncounter=true; player.flags.r10RecruitDrySegments=13');
   ctx.Math.random=()=>{throw Error('saved redraw rolled RNG')};
   assert(run('r10PrepareEncounter()'));
   assert.equal(run('graph.encounterIndex'),index);
   assert.equal(run('player.flags.r10RecruitDrySegments'),13);
   assert.equal(run('player.turns'),before-1);
   ctx.Math.random=()=>.93;
   run('resumeSavedEncounter=false;completeRoadTurn()');
   assert.equal(run('stage'),'lanternRoad');
   assert.equal(run('player.turns'),before-1);
   await run("handleCommandCore('reverse direction')");
   assert.equal(run('graph.direction'),-direction);
   assert.equal(run('player.turns'),before-1);
   run('player.turns=0');
   assert.equal(run('lanternStep()'),false);
   assert.equal(run('graph.stepIndex'),start+direction);
   run('player.turns=150');
  }
 }

 // Exercise the current recruitment counter with actual eligible road draws.
 run("placeRoad('boulder-junction--seaport',1);graph.stepIndex=1;graph.pending=true;lanternProject();player.flags.seaport55={freed:true};player.flags.r10RecruitDrySegments=99;");
 ctx.Math.random=()=>.99;
 assert(run('r10EligibleWanderers().some(portRecruitEligible)'));
 assert(run('r10PrepareEncounter()'));
 assert.equal(run('player.flags.r10RecruitDrySegments'),100);
 assert(run('r10PrepareEncounter()'));
 assert.equal(run('player.flags.r10RecruitDrySegments'),100);
 run('player.flags.seaport55.freed=false');
 assert(run('r10PrepareEncounter()'));
 assert.equal(run('player.flags.r10RecruitDrySegments'),0);

 // A combat-category scene can launch combat through its own resolver.
 run(`
  placeRoad('solace--works-junction',1);
  graph.stepIndex=1;graph.pending=true;graph.sceneId='balance:salt-miners';
  lanternProject();
  graph.encounterIndex=r10Pool(r10Region()).findIndex(e=>r10CanonicalTitle(e.title)==='THE SALT MINERS');
  roadEncounterOrder[currentRoadEncounterIndex()]=graph.encounterIndex;
  stage='encounter'; player.encounterDone={};
 `);
 assert.match(run('encounterChoices(currentEncounter())'),/FIGHT THE SALTMASTER/);
 const before=run('player.turns');
 run("resolveEncounter('fight the saltmaster')");
 assert.equal(run('stage'),'combat');
 assert.equal(run('combatState.name'),'THE SALTMASTER AND OVERSEER');
 assert.equal(run('player.turns'),before);
 console.log('PASS: regional selection and weights, two-way graph travel, saved redraw, turn accounting, zero-turn lock, and scripted Salt Miners combat.');
})().catch(error=>{console.error(error);process.exitCode=1});
