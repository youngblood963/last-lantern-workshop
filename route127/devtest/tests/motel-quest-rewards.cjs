const assert=require('node:assert/strict');
const {run}=require('./helpers/devtest.cjs')();
const act=cmd=>run('handleCommandCore('+JSON.stringify(cmd)+')');
const check=(source,expected=true)=>assert.equal(run(source),expected,source);
const xp='player.xp + Array.from({length:player.level-1},(_,i)=>xpThresholdForLevel(i+1)).reduce((a,b)=>a+b,0)';
(async()=>{
 for(const guess of ['Henry','Rex']){
  run("updateHud=()=>{};add=()=>{};v49Autosave=()=>{};resetPlayer();busy=false;player.handle='Test';player.bolts=1000;lanternMigrate();lanternState().nodeId='abandoned-motel';player.flags.tomorrowProjectChoice='yes';player.flags.chapterTwoTransmission=true;player.flags.newDominion={clearance:'permit'};Route127Motel.open('lounge')");
  await act('talk to bartender');
  await act("what's your name?");
  await act('i know your name!');
  check("player.flags.bartenderNameQuest.phase",'investigate');
  for(const stage of ['dominionCheckpoint','motelJessica','dominionRear','motelRani']){
   run('stage='+JSON.stringify(stage));
   if(stage==='dominionCheckpoint'){
    for(let i=0;i<4;i++){run('player.flags.newDominion.npc='+i);await act('ask about the bartender');}
   }else{if(stage==='dominionRear')await act('talk to professor rehash');await act('ask about the bartender');}
  }
  check('Object.keys(player.flags.bartenderNameQuest.questioned).length',7);
  run("Route127Motel.open('lounge')");
  await act('talk to bartender');
  await act('i know your name!');
  await act('guess '+guess);
  check("hasItem(\"Bartender's Shot Glass\")",guess==='Henry');
  await act('guess Henry');
  check("hasItem(\"Bartender's Shot Glass\")",guess==='Henry');
  const before=run(xp);
  await act('make up a name');
  await act('submit bartender name River Stone');
  check(xp,before+500);
  check("player.flags.bartenderNameQuest.name",'River Stone');
  check("RouteIdentity.people().some(person=>person.key==='Bartender'&&person.name==='River Stone')");
  await act('call him Henry');
  check(xp,before+500);
  check("player.flags.bartenderNameQuest.name",'River Stone');
  if(guess==='Henry'){
   run("player.accessory=\"Bartender's Shot Glass\";player.maxHp=2000;player.hp=1000;Economy.drink(['BEER',5,5])");
   check('player.hp',1110);
   run("player.accessory=null;Economy.drink(['BEER',5,5])");
   check('player.hp',1210);
  }
 }
 run("stage='mercy';mercyLocation='johnny';lanternState().nodeId='solace';player.flags.r18MarthaSettled=true;player.flags.solaceMenu='marthaCounter';addPack('The Revolutionary Toaster','valuable',1,true);");
 check("v48SellPrice(findItem('The Revolutionary Toaster'))",2);
 check("r18MarthaPrice(findItem('The Revolutionary Toaster'))",250);
 const wallet=run('player.bolts');
 run("r18MarthaCommand('sell the revolutionary toaster — 250 bolts');r18MarthaCommand('confirm martha sale');r18MarthaCommand('confirm martha sale')");
 check('player.bolts',wallet+250);
 check("!hasItem('The Revolutionary Toaster')");
 run("addPack('The Revolutionary Toaster','valuable',1,true,true);Math.random=()=>.1;r18MarthaCommand('sell the revolutionary toaster (stolen) — 250 bolts');r18MarthaCommand('confirm martha sale')");
 check('player.bolts',wallet+250);
 check('v52Crime().bounty',25);
 check("hasItem('The Revolutionary Toaster')");
 run("day+=3;Math.random=()=>.9;r18MarthaCommand('sell the revolutionary toaster (stolen) — 250 bolts');r18MarthaCommand('confirm martha sale')");
 check('player.bolts',wallet+500);
 check("!hasItem('The Revolutionary Toaster')");
 console.log('PASS seven clues, Henry-only accessory, both 500 XP outcomes, custom naming, drink healing and one-time toaster sale');
})().catch(error=>{console.error(error);process.exitCode=1});
