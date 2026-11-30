const assert=require('node:assert/strict');
const {run}=require('./helpers/devtest.cjs')();

run(`testMode=false;player.weapon='Rusted Pipe';player.armor='Worn Jacket';player.accessory=null;`);
const names=JSON.parse(run(`JSON.stringify([...new Set([...FACTORY_BOSS_LOOT.flat().map(item=>item.name),"Reinforced Salvage Maul","Modified Rotary Cutter","Modified Chemical Sprayer","Advanced Foreman Hammer"])])`));
for(const name of names){
 const quote=run(`v48SellPrice({name:${JSON.stringify(name)},type:GEAR[${JSON.stringify(name)}].type,qty:1})`);
 const expected=Math.floor(run(`Economy.value(${JSON.stringify(name)})`)*.08);
 assert.equal(quote,expected,`${name} should use the 8% Factory boss resale value`);
 run(`player.weapon=${JSON.stringify(name)};`);
 assert.equal(run(`v48SellPrice({name:${JSON.stringify(name)},type:GEAR[${JSON.stringify(name)}].type,qty:1})`),0,`${name} must remain unsellable while equipped`);
 run(`player.weapon='Rusted Pipe';`);
}
const cutter=Math.floor(run(`Economy.value("Grinder's Cutter")`)*.08);
assert.equal(cutter,102);
console.log(`PASS Factory boss weapon resale policy for ${names.length} rewards; Grinder's Cutter sells for ${cutter} Bolts and equipped items remain protected.`);
