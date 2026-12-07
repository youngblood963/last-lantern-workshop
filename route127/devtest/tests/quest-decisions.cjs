const assert = require('node:assert/strict');
const {webcrypto} = require('node:crypto');
const devtest = require('./helpers/wo33_dom.cjs');
const playtest = require('./helpers/release_menu.cjs');

(async () => {
 for (const create of [devtest, playtest]) {
  const game = create();
  const {run, flush} = game;
  game.ctx.crypto = webcrypto;
  const command = async input => {
   await run('handleCommand('+JSON.stringify(input)+')');
   await flush();
  };
  const journal = (title, tab = 'active') => JSON.parse(run(
   'JSON.stringify(Route127JournalFix.build('+JSON.stringify(tab)+').find(row=>row.title==='+JSON.stringify(title)+')||null)'
  ));
  const choices = () => JSON.parse(run('JSON.stringify(GraphicalUI.choices().map(row=>row.command))'));
  const decisions = () => {
   assert(choices().includes('accept quest'), JSON.stringify(choices()));
   assert(choices().includes('decline quest'), JSON.stringify(choices()));
  };
  run('resetPlayer();player.handle="Quest audit";player.level=5;player.flags.interfaceUnlocked=true;player.flags.mercyDiscovered=true;lanternMigrate();');
  for (const [npc, begin, ask, flag, title] of [
   ['tim', 'npcTalk("tim")', 'ask about old badge', 'timQuest', 'The Old Badge'],
   ['murphy', 'murphyMainMenu()', 'ask about work', 'murphyQuest', 'One Good Belt'],
   ['wayne', 'npcTalk("wayne")', 'ask about old house', 'houseQuest', 'Abandoned House'],
   ['jen', 'npcTalk("jen")', 'ask about missing shipment', 'jenQuest', 'Last Call'],
   ['jen', 'npcTalk("jen")', 'ask about unpaid tab', 'jenUnpaidTab', 'Unpaid Tab'],
   ['jen', 'npcTalk("jen")', 'ask about familiar face', 'jenFamiliarFace', 'A Familiar Face'],
   ['johnny', 'npcTalk("johnny")', 'ask about lost ledger', 'johnnyQuest', 'A Deal Gone Bad'],
   ['amii', 'npcTalk("amii")', 'ask about missing deposit', 'amiiQuest', 'The Missing Deposit'],
   ['wayne', 'npcTalk("wayne")', 'ask about last patient', 'waynePatientQuest', 'The Last Patient']
  ]) {
   run('stage="mercy";mercyLocation='+JSON.stringify(npc)+';'+begin);
   await flush();
   if (npc === 'murphy') await command('talk');
   await command(ask);
   decisions();
   assert.equal(journal(title), null);
   await command('decline quest');
   assert.equal(journal(title), null);
   assert(!choices().includes('accept quest'));
   if (npc === 'murphy') await command('talk');
   await command(ask);
   decisions();
   await command('1');
   assert.equal(run('player.flags.'+flag), 'active');
   assert(journal(title)?.summary, title);
  }
  run('Object.assign(port55State(),{freed:true,stage:"done"});');
  assert(journal('The Road to Seaport — Tomorrow Project')?.summary.includes('Old Man Finn'));
  for (const [key,title,objective] of [
   ['shipment','The Last Shipment','loading area'],
   ['houseRules','House Rules','gambler’s camp'],
   ['lights','Keeping the Lights On','Old Man Finn']
  ]) {
   run('r11QuestMenu('+JSON.stringify(key)+')');
   await flush();
   decisions();
   await command('decline quest');
   assert.equal(journal(title), null);
   run('r11QuestMenu('+JSON.stringify(key)+')');
   await flush();
   await command('accept quest');
   assert(journal(title)?.details[0].includes(objective), title);
  }
  run('stage="factoryForge";player.bolts=200;v49Forge();');
  await flush();
  assert(!choices().some(command=>command.includes('floodlight controller')));
  await command('buy harbor floodlight controller');
  assert.equal(run('player.bolts'), 200);
  run('player.pack.push({name:"Harbor Floodlight Controller",type:"quest",qty:1});stage="house";localStorage.setItem(FACTORY_AUTOSAVE_KEY,JSON.stringify(saveSnapshot()));player.flags.r11Quests={};player.flags.timQuest="locked";loadGame("auto");');
  assert.equal(run('player.flags.timQuest'), 'active');
  assert.equal(run('player.flags.r11Quests.lights'), 'active');
  assert.equal(run('r11HasCommunicationsModule()'), true);
  assert(journal('Keeping the Lights On')?.details[0].includes('Old Man Finn'));
  console.log(run('ROUTE127_ENV.name')+' quest offers, journal objectives and save restoration passed');
 }
})().catch(error => { console.error(error); process.exitCode=1; });
