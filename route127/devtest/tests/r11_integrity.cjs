// Headless integration audit: load every shipped script in index.html order.
const fs=require('fs'),assert=require('assert');
const path=require('path');process.chdir(path.join(__dirname,'..'));
const {run}=require('./helpers/devtest.cjs')();
// r11SteveRoll is now a const registry export; do not overwrite runtime bindings.
run(`let qaLog=[];add=(s)=>qaLog.push(String(s));addImmediate=()=>{};updateHud=()=>{};r5Scene=()=>{};r5DirectChoices=()=>{};v49Autosave=()=>{};updateNewQuestRoadProgress=()=>{};showSteveAnnouncement=()=>{};questRoadEvent=()=>false;isDark=()=>false;timePhase=()=> 'DAY';renderRoadMarkerActions=()=>[];testMode=false;player.flags.portRoadCleared=true;player.turns=1000000;portArrive=()=>{portState().position=5;stage='seaport';};arriveSettlement=()=>{stage='settlement';};arriveHouse=()=>{stage='house';};mercyMenu=()=>{stage='mercy';};player.flags.seaportRoute={position:0,cleared:{2:true,4:true},seen:{},arrived:true};let seed=127;const seeded=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};Math.random=seeded;`);
run(`player.weapon='NONE';player.armor='NONE';player.accessory=null;`);
const original=JSON.parse(fs.readFileSync('tests/fixtures/r10_economy.json','utf8'));
// R10 supplies the legacy names. Current WO12 valuation replaced R10's fixed sale prices.
const protectedSales=new Set(["Niko's Lucky Vest",'Giant Dog Bone',"Niko's Collar"]);
for(const name of Object.keys(original.sell)){
 const key=JSON.stringify(name);
 const actual=run(`(()=>{const n=R11_ALIASES[${key}]||${key};return v48SellPrice({name:n,type:GEAR[n].type,qty:1});})()`);
 const value=run(`Economy.value(R11_ALIASES[${key}]||${key})`);
 if(!protectedSales.has(name))assert(value>0,'legacy item lost its current valuation: '+name);
 assert.equal(actual,protectedSales.has(name)?0:Math.floor(value*.08),'current sale policy: '+name);
}
for(const [name,price]of Object.entries(original.buy)){const n=run(`R11_ALIASES[${JSON.stringify(name)}]||${JSON.stringify(name)}`);assert.equal(run(`VENDOR_BASE[${JSON.stringify(n)}]`),price,'buy price changed: '+name);}
console.log('PASS: legacy equipment names resolve to the current resale policy and retain their vendor base values.');
