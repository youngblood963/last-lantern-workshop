const assert = require('node:assert/strict');
const devtest = require('./helpers/devtest.cjs');
const playtest = require('./helpers/release_menu.cjs');

(async () => {
 for (const createGame of [devtest, playtest]) {
  const {run, flush} = createGame();
  await flush?.();
  run(`
   add=()=>{}; updateHud=()=>{}; renderCurrentChoices=()=>{};
   v49Autosave=()=>{}; RoadThreat.show=()=>{};
   resetPlayer();
   player.level=20;
   Math.random=()=>.05;
   globalThis.armory=regionalEquipmentStock('seaport');
   player.bolts=1000;
  `);
  assert.equal(run("regionalEquipmentBuy('seaport',armory.slots[0].name)"),false);
  assert.equal(run("player.bolts===1000&&!armory.slots[0].sold"),true);
  run(`
   globalThis.offer=armory.slots[0];
   globalThis.quote=regionalEquipmentPrice(offer.name,'seaport');
   player.bolts=quote;
  `);
  assert.equal(run("regionalEquipmentBuy('seaport',offer.name)"),true);
  assert.equal(run("player.bolts===0&&offer.sold"),true);
  assert.equal(run("player.weapon===offer.name||player.pack.some(item=>item.name===offer.name)"),true);
  assert.equal(run("player.weapon=null; const proceeds=v48SellPrice({name:offer.name,type:GEAR[offer.name].type,qty:1}); proceeds>0&&proceeds<quote"),true);
  assert.equal(run("regionalEquipmentBuy('seaport',offer.name)"),false);
  assert.equal(run("VENDOR_BASE['Clean Water']"),10);
  assert.equal(run(`(()=>{
   const staff=portStaffRating;
   portStaffRating=()=>5;
   try {
    return EQUIPMENT_CATALOG.filter(gear=>['weapon','armor'].includes(gear.type)&&
     ['uncommon','rare'].includes(gear.rarity)).every(gear=>{
      for(let level=1;level<=20;level++){
       const name=catalogInstanceName(gear,level);
       if(regionalEquipmentPrice(name,'seaport')<=v48SellPrice({name,type:gear.type,qty:1}))return false;
      }
      return true;
     });
   } finally {portStaffRating=staff;}
  })()`),true,'No Armory offer sells below resale with expert staff');


  const rows=JSON.parse(run(`JSON.stringify([5,30].flatMap(level=>{
   player.level=level;syncLevelMaxHp();player.hp=player.maxHp;
   Math.random=()=>.5;
   return RoadScenarioRegistry.regionalCombatExpansion.map(design=>{
    WO33Combat.overlandRegion=()=>design[1];
    RoadScenarioRegistry.regionalCombatFight(design);
    const fight=combatState;
    const before=fight.bolts;
    Economy.prepare(fight);
    return {level, name:design[0],type:design[2],enemyLevel:fight.level,xp:fight.xp,
     bolts:fight.bolts,before,shares:fight.enemies?.reduce((total,enemy)=>total+enemy.bolts,0)};
   });
  }))`));
  for (const row of rows) {
   assert.equal(row.before,row.bolts,row.name);
   if (row.shares!==undefined) assert.equal(row.shares,row.bolts,row.name);
   if (row.type==='neutral') assert.equal(row.xp,0,row.name);
   if (row.type==='human') assert.ok(row.bolts>0,row.name);
   else assert.equal(row.bolts,0,row.name);
  }
  const hollowed=rows.filter(row=>row.name==='The Hollowed');
  assert.equal(hollowed[0].xp,hollowed[1].xp);
  assert.equal(hollowed[0].bolts,hollowed[1].bolts);
  assert.ok(rows.find(row=>row.level===5&&row.name==='Backwoods Cannibals').xp>hollowed[0].xp);
  console.log(`PASS ${run('ROUTE127_ENV.name')} Armory purchase and resale, staple price, and ${rows.length} regional reward samples`);
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
