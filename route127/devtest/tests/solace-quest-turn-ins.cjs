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
  const read = expr => JSON.parse(run('JSON.stringify('+expr+')'));
  const choices = () => read('GraphicalUI.choices()');
  const journal = (title, tab) => read('Route127JournalFix.build('+JSON.stringify(tab)+').find(row=>row.title==='+JSON.stringify(title)+')||null');
  const enter = async (npc, code) => {
   run('stage="mercy";mercyLocation='+JSON.stringify(npc)+';'+code);
   await flush();
  };
  run('resetPlayer();player.handle="Ledger regression";player.level=5;player.flags.interfaceUnlocked=true;player.flags.mercyDiscovered=true;lanternMigrate();');
  const cases = [
   {npc:'johnny', key:'johnnyQuest', item:"Johnny's Ledger", action:"Deliver Johnny's Ledger", title:'A Deal Gone Bad',
    xp:100, bolts:40, menus:['johnnyMainMenu()', 'johnnyShop()', 'npcTalk("johnny")']},
   {npc:'amii', key:'amiiQuest', item:'Bank Satchel', action:'Deliver Bank Satchel', title:'The Missing Deposit',
    xp:120, bolts:45, menus:['npcTalk("amii")', 'v48BankMain();handleV48Command("talk")']},
   {npc:'wayne', key:'waynePatientQuest', item:'Clinic Medicine', action:'Deliver Clinic Medicine', title:'The Last Patient',
    reward:"Highway Warden's Coat", xp:150, bolts:20, menus:['handleSolace("clinic")', 'npcTalk("wayne")']}
  ];
  for(const {npc,key,item,action,title,xp,bolts,reward,menus} of cases){
   const literal=JSON.stringify(item), cmd=action.toLowerCase();
   run('player.flags.'+key+'="recovered";player.pack=[];player.xp=0;player.bolts=125;');
   await enter(npc,menus[0]);
   assert(!choices().some(row=>row.command===cmd), 'No item: '+action);
   await command(cmd);
   assert.equal(run('player.flags.'+key),'recovered');
   assert.equal(run('player.bolts'),125);
   run('player.pack.push({name:'+literal+',type:"quest",qty:1});');
   if(npc==='johnny'){
    run('localStorage.setItem(FACTORY_AUTOSAVE_KEY,JSON.stringify(saveSnapshot()));player.flags.johnnyQuest="active";player.pack=[];loadGame("auto");');
    await flush();
    assert.equal(run('player.flags.johnnyQuest'),'recovered');
    assert.equal(run('hasItem('+literal+')'),true);
   }
   assert(journal(title,'active')?.summary);
   for(const menu of menus){
    await enter(npc,menu);
    assert.equal(choices().find(row=>row.command===cmd)?.label.toLowerCase(),cmd, menu+' '+JSON.stringify(choices()));
   }
   await command(choices().find(row=>row.command===cmd).key);
   assert.equal(run('player.flags.'+key),'done');
   assert.equal(run('hasItem('+literal+')'),false);
   assert.equal(run('player.xp'),xp);
   assert.equal(run('player.bolts'),125+bolts);
   assert.equal(journal(title,'active'),null);
   assert(journal(title,'completed'),title+' completion');
   if(reward)assert(run('player.armor==='+JSON.stringify(reward)+'||hasItem('+JSON.stringify(reward)+')'));
   assert(!choices().some(row=>row.command===cmd),'Stale choice: '+action);
   assert.equal(run('JSON.parse(localStorage.getItem(FACTORY_AUTOSAVE_KEY)).player.flags.'+key),'done');
   await command(cmd);
   assert.equal(run('player.bolts'),125+bolts);
  }
  console.log(run('ROUTE127_ENV.name')+' restored ledger save, Solace turn-in buttons, rewards and journal passed');
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
