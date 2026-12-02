const assert=require('node:assert/strict');
const createDevtest=require('./helpers/devtest.cjs');
const {run,ctx}=createDevtest();
ctx.crypto=require('node:crypto');
run(`outputQueue=Promise.resolve();updateHud=()=>{};refreshInterfaceShortcutLabels=()=>{};
 const questLines=[];add=text=>questLines.push(String(text));addImmediate=add;
 FocusedEntry.sync=()=>{};GraphicalUI.preference=()=> 'graphics';GraphicalUI.active=()=>true;
 GraphicalUI.sync=()=>{};GraphicalUI.schedule=()=>{};
 resetPlayer();player.handle='Quest Audit';player.flags.interfaceUnlocked=true;
 player.flags.mercyDiscovered=true;player.flags.mainSolaceQuest='done';
 player.flags.relayQuest='stabilize';player.flags.relayInspected={};
 player.flags.relayPartsRevealed=false;player.flags.relayParts={johnny:false,yard:false,branch:false,east:false};
`);
const active=()=>JSON.parse(run(`JSON.stringify(Route127JournalFix.build('active').find(row=>row.title==='Restore the Relay').details)`));
const completed=()=>JSON.parse(run(`JSON.stringify(Route127JournalFix.build('completed').find(row=>row.title==='Restore the Relay').details)`));
function has(text){assert(active().some(row=>row.includes(text)),`${text} absent from Relay journal: ${active().join(' | ')}`);}
function lacks(text){assert(!active().some(row=>row.includes(text)),`${text} leaked into Relay journal: ${active().join(' | ')}`);}
function inspect(system){run(`stage='mercy';mercyLocation='relay';handleCommandCore(${JSON.stringify('inspect '+system)});`);}

assert.equal(run("ensureRelayParts().johnny"),false);
for(const where of ['Johnny in Solace','Scrap Yard','Old Service Road','Factory crossroads'])lacks(where);
has('Location: ???');
has('Examine the damaged components');

inspect('console');
assert.equal(run('player.flags.relayInspected.console'),true);
has('Location: Johnny in Solace');
for(const where of ['Scrap Yard','Old Service Road','Factory crossroads'])lacks(where);

// Johnny cannot hand over the regulator before the console diagnosis.
run(`stage='mercy';mercyLocation='johnny';player.flags.relayInspected.console=false;`);
run("handleCommandCore('ask about relay parts')");
assert.equal(run('ensureRelayParts().johnny'),false);
run(`player.flags.relayInspected.console=true;`);
run("handleCommandCore('ask about relay parts')");
assert.equal(run('ensureRelayParts().johnny'),true);
assert.equal(run('relayPartCount()'),1);
assert(active().some(row=>row==='Power Regulator — Status: Acquired'));
run("handleCommandCore('ask about relay parts')");
assert.equal(run('relayPartCount()'),1,'Johnny must not grant a duplicate Relay part');

for(const [system,key,where] of [
 ['antenna','yard','Old House Road'],['cables','branch','Nodes 9 and 32'],['monitor','east','outside the Factory']
]){
 inspect(system);
 assert.equal(run(`player.flags.relayInspected.${system}`),true);
 has(where);
}
assert(!active().some(row=>row.includes('Location: ???')),'all four independent diagnoses should reveal all four destinations');

// Acquired and installed markers take precedence over the location labels.
run(`ensureRelayParts().yard=true;player.flags.relayQuest='complete';`);
for(const detail of completed().filter(row=>/Power Regulator|Antenna Servo|Shielded Feed Coupler|Signal-Conditioning Module/.test(row)))assert(detail.includes('Status: Installed'),detail);

// Tim's badge hand-in is available only with its item and ready flag, pays once,
// and removes exactly the intended badge.
run(`player.flags.timQuest='active';stage='mercy';mercyLocation='tim';player.pack=[];`);
run('npcTalk("tim")');
assert.equal(run('player.flags.timQuest'),'active');
assert.equal(run('player.bolts'),12);
run(`player.level=1;player.xp=0;player.nextXp=100;player.flags.timQuest='found';addPack("Tim's Old Badge",'quest',1,true);`);
run('npcTalk("tim")');
assert(JSON.parse(run('JSON.stringify(GraphicalUI.choices().map(choice=>choice.command))')).includes('return old badge'));
const xp=run('player.xp'),bolts=run('player.bolts');
run("handleSolace('return old badge')");
assert.equal(run('player.flags.timQuest'),'done');
assert.equal(run('hasItem("Tim\'s Old Badge")'),false);
assert.equal(run('player.level'),2);assert.equal(run('player.xp'),20);
assert.equal(run('player.bolts'),bolts+30);
run("handleSolace('return old badge')");
assert.equal(run('player.level'),2);assert.equal(run('player.xp'),20);
assert.equal(run('player.bolts'),bolts+30);
console.log('PASS relay per-part discovery, Johnny gating, acquired/installed journal states, and one-time Tim badge hand-in');
