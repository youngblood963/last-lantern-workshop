const assert=require('node:assert/strict');
const {run}=require('./helpers/devtest.cjs')();

run(`add=()=>{};addImmediate=()=>{};updateHud=()=>{};r5DirectChoices=()=>{};renderCurrentChoices=()=>{};RoadThreat.show=()=>{};resetPlayer();globalThis.phase4Road=(edge,step,region='early',index=0)=>{player.flags.lanternTravel={version:1,nodeId:'house',currentEdgeId:edge,stepIndex:step,direction:1,pending:true,encounterIndex:index,encounterRegion:region,discoveredNodes:['house'],discoveredEdges:[],markerContext:{step:step}};lanternEdge=()=>LG_EDGES[lanternState()?.currentEdgeId];};`);

// Approved level bands apply to ordinary overland combat at every player level.
const bands={CENTRAL:[1,5],INDUSTRIAL:[4,8],SEAPORT:[6,10],CAUSEWAY:[8,12],NORTH:[11,16],WEST:[15,21],EAST:[19,25],LOWLANDS:[24,30]};
let checks=0;
for(const [region,[min,max]] of Object.entries(bands)){
 run(`lanternEdge=()=>({primaryRegion:${JSON.stringify(region)}});`);
 for(let playerLevel=1;playerLevel<=50;playerLevel++){
  run(`player.level=${playerLevel};globalThis.phase4Seed=127+${playerLevel}*53;Math.random=()=>{phase4Seed=(Math.imul(phase4Seed,1664525)+1013904223)>>>0;return phase4Seed/4294967296;};`);
  for(let sample=0;sample<200;sample++){
   const c=run(`WO33Combat.normalize({name:'REGIONAL ORDINARY',level:5,hp:55,min:3,max:7},'encounter')`);
   assert.ok(c.level>=min&&c.level<=max,`${region} L${playerLevel}: ${c.level}`);checks++;
  }
 }
}

// Northern-labeled starter roads stay demo-level; the actual Northern ridge is 11–16.
for(const [edge,step,expected] of [
 ['house--solace-upper-junction',1,'CENTRAL'],['house--west-ridge',2,'CENTRAL'],
 ['house--east-ridge',3,'CENTRAL'],['west-ridge--northern-ridge',1,'NORTH'],
 ['east-ridge--northern-ridge',4,'NORTH']
]){
 run(`phase4Road(${JSON.stringify(edge)},${step});`);
 assert.equal(run('WO33Combat.overlandRegion()'),expected,`${edge} step ${step}`);
 run('player.level=5;');
 const c=run(`WO33Combat.normalize({name:'REGIONAL ORDINARY',level:5,hp:55,min:3,max:7},'encounter')`);
 const [min,max]=bands[expected];assert.ok(c.level>=min&&c.level<=max);
}

// Protected special encounters never receive the new ordinary regional clamp.
run(`player.level=9;phase4Road('house--west-ridge',1);`);
for(const [name,flag,level] of [['THE BIG MAN','r18BigMan',50],['WARDEN 77','r18WardenId',11],['THE ROAD EATER','r18RoadEater',9]]){
 const spec={name,level,hp:100,min:4,max:9,[flag]:flag==='r18WardenId'?77:true};
 const c=run(`WO33Combat.normalize(${JSON.stringify(spec)},'encounter')`);
 assert.ok(c.level>=Math.max(level,10),`${name} level should remain special authored/player+1 tier`);
}

// Use the actual encounter command path: withdrawal starts no combat, grants
// no XP/Bolts, and records only the current choice so the existing lifecycle resets it.
for(const title of ['THE WARDEN','THE ROAD EATER']){
 const region=run(`eastEncounters.some(e=>e.title===${JSON.stringify(title)})?'east':'early'`);
 run(`resetPlayer();player.level=9;player.xp=0;player.bolts=40;globalThis.pool44=r10Pool(${JSON.stringify(region)});globalThis.index44=pool44.findIndex(e=>e.title===${JSON.stringify(title)});assertIndex44=index44;phase4Road('house--solace-upper-junction',3,${JSON.stringify(region)},index44);stage='encounter';combatState=null;resolveEncounter('back away');`);
 assert.equal(run('assertIndex44>=0'),true,title+' fixture missing');
 assert.equal(run('!!combatState'),false,title+' withdrawal started combat');
 assert.equal(run('player.xp'),0,title+' withdrawal granted XP');
 assert.equal(run('player.bolts'),40,title+' withdrawal granted/spent Bolts');
 assert.equal(run(`player.encounterDone[roadTurn]?.has(${JSON.stringify(title)})`),true,title+' current scene did not record the choice');
}

// Source audit: every explicit BACK AWAY offered by a combat encounter is noncombat.
const exits=run(`(()=>{const rows=[];for(const [pool,region]of[[encounters,'early'],[eastEncounters,'east']])for(let i=0;i<pool.length;i++){const e=pool[i],p=e.prompt?e.prompt():e.choices||'';if(/(?:^|\\s{2,})BACK AWAY(?:$|\\s{2,})/i.test(p)&&(e.combat||combatSpecs[e.title]))rows.push({title:e.title,region,index:i});}return rows;})()`);
for(const e of exits){
 run(`resetPlayer();player.level=9;phase4Road('house--solace-upper-junction',3,${JSON.stringify(e.region)},${e.index});stage='encounter';combatState=null;resolveEncounter('back away');`);
 assert.equal(run('!!combatState'),false,e.title+' BACK AWAY initiated combat');
}

// Big Man's authored level-50 exception remains intact.
assert.equal(run(`encounterLevels['THE BIG MAN']`),50);
run(`resetPlayer();player.level=9;globalThis.manIndex44=r10Pool('early').findIndex(e=>e.title==='THE BIG MAN');phase4Road('house--solace-upper-junction',3,'early',manIndex44);Math.random=()=>.5;stage='encounter';resolveEncounter('fight him');`);
assert.deepEqual(JSON.parse(run(`JSON.stringify({level:combatState.level,hp:combatState.maxHp,min:combatState.min,max:combatState.max,xp:combatState.xp,bolts:combatState.bolts})`)),{level:50,hp:634,min:77,max:119,xp:650,bolts:3664});
console.log(`PASS Phase 4: ${checks} seeded regional samples, Northern starter boundaries, special encounter exclusions, Warden/Road Eater command-path exits, and ${exits.length} explicit combat BACK AWAY choices.`);
