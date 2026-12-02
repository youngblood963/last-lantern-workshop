/* DEVTEST fixture launchers use the same commands as normal play. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='DEVTEST')return;
const cases={
 before:'Checkpoint before Seaport',
 after:'Checkpoint after the transmission',
 rear:'Restricted rear entrance and Professor Rehash',
 forge:'Successful banker forgery',
 caught:'Failed banker forgery',
 fence:'Fence permit acquisition',
 accept:'Successful checkpoint inspection',
 reject:'Failed inspection and confiscation',
 refund:'Banker refund eligibility',
 replace:'Banker replacement eligibility',
 combat:'Checkpoint combat',
 cleared:'Permanent clearance and checkpoint revisitation',
 'invention-rehash':'The Original Invention — introduction',
 'invention-hollis':'The Original Invention — Hollis, Part I',
 'invention-forge':'The Original Invention — Forge, Part II',
 'invention-finn':'The Original Invention — Finn, Part III',
 'invention-return':'The Original Invention — all three pages',
 'invention-murphy':'The Original Invention — Murphy and the Smudged Blueprint',
 'bartender-start':"What's in a Name? — Lounge introduction",
 'bartender-guess':"What's in a Name? — seven clues collected"
};
const url=new URL(location.href), fixture=url.searchParams.get('dominionFixture');
let nextRoll;
function open(){
 const dialog=document.createElement('dialog'), label=document.createElement('label'), select=document.createElement('select');
 dialog.className='r127-minigame-testing';
 label.textContent='Checkpoint or Motel quest fixture ';
 for(const [id,name] of Object.entries(cases)){
  const option=document.createElement('option');
  option.value=id;option.textContent=name;select.append(option);
 }
 label.append(select);
 const launch=document.createElement('button'),close=document.createElement('button');
 launch.textContent='Launch isolated fixture';close.textContent='Cancel';
 launch.onclick=()=>{
  const dest=new URL(location.href);
  dest.searchParams.set('dominionFixture',select.value);
  window.open(dest,'_blank','noopener');
  dialog.close();
 };
 close.onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.append(label,launch,close);document.body.append(dialog);dialog.showModal();
}
function atBank(){
 lanternState().nodeId='solace';
 stage='mercy';v48BankMain();
}
function atCheckpoint(){
 lanternState().nodeId='abandoned-motel';
 Route127Dominion.showCheckpoint();
}
async function inventionFixture(){
 const g=lanternState();
 const visit=site=>{
  Object.assign(g,{currentEdgeId:null,pending:false});
  if(site==='hollis'){g.nodeId='seaport';r11HollisMenu();}
  if(site==='forge'){g.nodeId='factory';v49Forge();}
  if(site==='finn'){
   g.nodeId='boulder-junction';g.currentEdgeId='boulder-junction--seaport';g.stepIndex=6;
   stage='r127FinnStore';player.flags.r127FinnPage='main';renderCurrentChoices();
  }
 };
 await handleCommandCore('sneak behind the motel');
 if(fixture==='invention-rehash')return;
 await handleCommandCore('ask about your greatest invention');
 player.flags.seaport55={freed:true};
 const target=fixture.slice('invention-'.length);
 if(['hollis','forge','finn'].includes(target))return visit(target);
 addPack('Crab Meat','material',2,true);
 addPack('Fresh Apple','consumable',2,true);
 addPack('Fresh Potato','consumable',2,true);
 for(const site of ['hollis','forge','finn']){
  visit(site);await handleCommandCore('ask for the blueprint');
 }
 g.currentEdgeId=null;atCheckpoint();
 await handleCommandCore('sneak behind the motel');
 if(target==='murphy'){
  await handleCommandCore('return the blueprints');
  g.nodeId='solace';stage='mercy';mercyLocation='murphy';murphyMainMenu();
 }
}
async function bartenderFixture(){
 migrateXpProgress();
 player.flags.newDominion={clearance:'permit'};
 Route127Motel.open('lounge');
 if(fixture==='bartender-start')return;
 await handleCommandCore("what's your name?");
 for(let index=0;index<4;index++){
  stage='dominionCheckpoint';player.flags.newDominion.npc=index;
  await handleCommandCore('ask about the bartender');
 }
 for(const room of ['jessica','rear','rani']){
  Route127Motel.open(room);await handleCommandCore('ask about the bartender');
 }
 await outputQueue;
 Route127Motel.open('lounge');
 await outputQueue;
}
async function start(){
 resetPlayer();player.handle='Dominion Test';player.level=12;player.bolts=1500;
 player.flags.interfaceUnlocked=true;
 player.flags.worldHour=12;
 if(fixture!=='before'){
  player.flags.chapterOneComplete=true;
  player.flags.tomorrowProjectChoice='yes';
  player.flags.chapterTwoTransmission=true;
 }
 lanternMigrate();
 lanternState().currentEdgeId=null;
 GraphicalUI.setMode('graphics');
 atCheckpoint();
 if(fixture==='rear')await handleCommandCore('sneak behind the motel');
 if(fixture==='forge'||fixture==='caught'){
  atBank();nextRoll=fixture==='forge'?.8:.1;
 }
 if(fixture==='fence'){
  await handleCommandCore('sneak behind the motel');
  await handleCommandCore('purchase entry permit');
 }
 if(['accept','reject','refund','replace','cleared'].includes(fixture)){
  atBank();nextRoll=.8;
  await handleCommandCore('forge a permit');
  atCheckpoint();
  nextRoll=fixture==='accept'||fixture==='cleared'?.8:.1;
  if(['refund','replace','cleared'].includes(fixture))await handleCommandCore('present entry permit');
  if(fixture==='refund'||fixture==='replace'){
   atBank();
   await handleCommandCore("your permit didn't work!");
   if(fixture==='replace')nextRoll=.8;
  }
  if(fixture==='cleared')await handleCommandCore('enter abandoned motel');
 }
 if(fixture==='combat')await handleCommandCore('challenge the checkpoint');
 if(fixture.startsWith('invention-'))await inventionFixture();
 if(fixture.startsWith('bartender-'))await bartenderFixture();
 add('ISOLATED DEVTEST FIXTURE — This tab does not use your character saves.','system');
 GraphicalUI.sync();
}
globalThis.Route127DominionFixtures=Object.freeze({open,
 roll(){
  if(!fixture)return undefined;
  const value=nextRoll;nextRoll=undefined;return value;
 }
});
if(Object.hasOwn(cases,fixture))addEventListener('DOMContentLoaded',()=>start().catch(error=>console.error(error)),{once:true});
})();
