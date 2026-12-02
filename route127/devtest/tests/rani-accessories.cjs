const assert=require('node:assert/strict');
const {run,flush}=require('./helpers/menu_audit.cjs')();
const act=async cmd=>{await run('handleCommandCore('+JSON.stringify(cmd)+')');await flush();};
const get=source=>JSON.parse(run('JSON.stringify('+source+')'));
const check=(source,expected)=>assert.equal(run(source),expected,source);
const itemNames=[
 'Worn Military Watch',"Survivor's Canteen","Lucky Rabbit's Foot",'Reinforced Knee Pads',"Scavenger's Gloves",
 'Combat Service Medal',"Field Medic's Pouch","Merchant's Signet","Hunter's Pendant",'Night Vision Goggles',
 "Bartender's Shot Glass","Keeper's Lantern"
];
const prices=[3500,3000,3750,3250,4000,9000,8000,9500,7500,10000];
const setAccessory=index=>run('player.accessory='+JSON.stringify(itemNames[index]));
(async()=>{
 run(`resetPlayer();player.handle='Rani test';player.flags.interfaceUnlocked=true;player.pack=[];player.packMax=5;
  player.bolts=30000;player.flags.tomorrowProjectChoice='yes';player.flags.chapterTwoTransmission=true;player.flags.newDominion={clearance:'permit'};
  lanternMigrate();Object.assign(lanternState(),{nodeId:'abandoned-motel',currentEdgeId:null,pending:false});busy=false;
  globalThis.originalDeadline=player.flags.nextRefillAt;Route127Motel.open('rani')`);
 await act('buy accessories');
 const rotation=get('RaniAccessories.stock().map(item=>item.name)');
 assert.equal(new Set(rotation).size,4);
 assert.deepEqual(get('RaniAccessories.stock().map(item=>GEAR[item.name].rarity)'),['uncommon','uncommon','rare','rare']);
 assert(rotation.every(name=>itemNames.indexOf(name)<10));
 const definitions=get(JSON.stringify(itemNames)+'.map(name=>GEAR[name])');
 assert.deepEqual(definitions.slice(0,10).map(gear=>gear.price),prices);
 assert.deepEqual(definitions.map(gear=>gear.rarity),[...Array(5).fill('uncommon'),...Array(5).fill('rare'),'uncommon','epic']);
 check("stage",'motelRaniStock');
 const buy='buy '+rotation[0].toLowerCase();
 run('player.bolts=0');
 await act(buy);
 check('RaniAccessories.stock()[0].sold',false);
 run("player.bolts=30000;player.packMax=1;addPack('Wire')");
 await act(buy);
 check('player.bolts',30000);
 check('RaniAccessories.stock()[0].sold',false);
 run("player.pack=[];player.packMax=5;v49Autosave();globalThis.olderSnapshot=localStorage.getItem(FACTORY_AUTOSAVE_KEY)");
 await act(buy);
 check('player.bolts',30000-prices[itemNames.indexOf(rotation[0])]);
 check('player.pack[0].name',rotation[0]);
 await act(buy);
 check('player.pack[0].qty',1);
 await act('back');
 await act('buy accessories');
 assert.deepEqual(get('RaniAccessories.stock().map(item=>item.name)'),rotation);
 check('RaniAccessories.stock()[0].sold',true);
 run('localStorage.setItem(FACTORY_AUTOSAVE_KEY,olderSnapshot);loadGame("auto")');
 assert.deepEqual(get('RaniAccessories.stock().map(item=>item.name)'),rotation);
 check('RaniAccessories.stock()[0].sold',true);
 check('player.flags.nextRefillAt===originalDeadline',true);
 run('player.flags.nextRefillAt=Date.now()-1');
 check('RaniAccessories.stock().every(item=>!item.sold)',true);
 check('player.flags.nextRefillAt>Date.now()',true);

 for(const name of itemNames){
  run(`stage='inventory';player.pack=[];player.accessory=null;addPack(${JSON.stringify(name)},'accessory')`);
  check('Boolean(Route127ItemArtwork.lookup(player.pack[0]))',true);
  await run('showInventoryItem('+JSON.stringify(name)+')');
  await act('equip');
  check('player.accessory',name);
  check('player.pack.length',0);
  run('v49Autosave();loadGame("auto")');
  check('player.accessory',name);
  run("stage='inventory'");
  await act('unequip accessory');
  check('player.accessory',null);
  check('player.pack[0].name',name);
 }
 run("stage='inventory';player.pack=[];addPack('Worn Military Watch','accessory');addPack('Combat Service Medal','accessory')");
 for(const name of [itemNames[0],itemNames[5]]){
  await run('showInventoryItem('+JSON.stringify(name)+')');
  await act('equip');
 }
 check('player.accessory',itemNames[5]);
 check('player.pack[0].name',itemNames[0]);
 check("RaniAccessories.boost(100,'combatXp')",110);

 for(const [index,xp,bolts] of [[0,105,100],[2,100,105],[5,110,100],[11,115,100]]){
  setAccessory(index);
  run(`stage='combat';player.flags.worldHour=12;player.level=20;player.xp=0;player.nextXp=100000;
   player.bolts=0;combatState={source:'encounter',name:'TEST',xp:100,bolts:100,wo2NoEquipment:true};
   completeRoadTurn=()=>{};finishCombatVictory(combatState)`);
  check('player.xp',xp);check('player.bolts',bolts);
  run('gainXp(100);gainBolts(100)');
  check('player.xp',xp+100);check('player.bolts',bolts+100);
 }
 setAccessory(1);
 run("stage='inventory';player.hp=0;player.maxHp=100;addPack('Clean Water','consumable');useItem('Clean Water')");
 check('player.hp',22);
 setAccessory(6);
 run("player.hp=0;addPack('Bandage','consumable');useItem('Bandage')");
 check('player.hp',29);
 run("player.hp=0;addPack('Reinforced Bandage','consumable');useItem('Reinforced Bandage')");
 check('player.hp',58);
 setAccessory(10);
 run("player.hp=90;player.bolts=50;Economy.drink(['SHOT',9,10])");
 check('player.hp',100);
 run("player.hp=0;Economy.drink(['SHOT',9,10])");
 check('player.hp',11);
 setAccessory(3);
 run("player.maxHp=200;player.hp=200;Math.random=()=>0;environmentalHurt('severe')");
 check('player.hp',189);
 setAccessory(4);
 run("player.bolts=0;RaniAccessories.withReward('scavenge',()=>gainBolts(100))");
 check('player.bolts',110);
 setAccessory(7);
 check('RaniAccessories.vendorPrice(100)',95);
 check('RaniAccessories.vendorPrice(100,98)',98);
 check('RaniAccessories.vendorPrice(1)',1);
 check("johnnyPrice('Emergency Trauma Kit')",43);
 setAccessory(8);
 check("RaniAccessories.meat('Raw Venison',2)",3);
 check("RaniAccessories.meat('Small Animal Bones')",1);
 run('Math.random=()=>.1');
 check("RaniAccessories.meat('Raw Venison')",1);
 setAccessory(9);
 check("RaniAccessories.percent('nightDamage')||25",10);
 run('player.accessory=null');
 check("RaniAccessories.percent('nightDamage')||25",25);
 for(const hour of [12,23]){
  const losses=[];
  for(const name of [null,itemNames[9]]){
   run(`stage='combat';player.accessory=${JSON.stringify(name)};player.flags.worldHour=${hour};
    player.hp=1000;player.maxHp=1000;player.armor=null;Math.random=()=>.5;
    combatState={source:'encounter',name:'TEST',level:20,min:60,max:60,maxHp:200,hp:200};
    combatRetaliation(combatState)`);
   losses.push(run('1000-player.hp'));
  }
  assert(losses[0]>0);
  if(hour===12)assert.equal(losses[1],losses[0]);
  else assert(losses[1]<losses[0]);
 }
 console.log('PASS Rani stock, old save anti-reroll, failed and successful purchases, all twelve artwork/Equip/Save/Unequip checks, replacement, and accessory mechanics');
})().catch(error=>{console.error(error);process.exitCode=1;});
