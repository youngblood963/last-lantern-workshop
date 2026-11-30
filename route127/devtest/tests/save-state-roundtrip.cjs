const assert = require('node:assert/strict');
const devtest = require('./helpers/devtest.cjs');
const playtest = require('./helpers/release_menu.cjs');

(async () => {
  for (const create of [devtest, playtest]) {
    const game = create();
    game.ctx.crypto = require("node:crypto").webcrypto;
    await game.flush?.();
    game.run(`
      updateHud = () => {};
      resetPlayer();
      player.handle = 'Save audit';
      player.flags.interfaceUnlocked = true;
      stage = 'house';
      function auditSave() {
        localStorage.setItem(FACTORY_AUTOSAVE_KEY, JSON.stringify(saveSnapshot()));
      }
      function auditLoad() {
        loadGame('auto');
      }
      auditSave();
      const legacyFixture = JSON.parse(localStorage.getItem(FACTORY_AUTOSAVE_KEY));
      delete legacyFixture.player.stash;
      delete legacyFixture.player.accessory;
      delete legacyFixture.player.lifetimeTurns;
      legacyFixture.dailyRoadTurns = 3;
      player.stash = [{name:'Wire',type:'material',qty:99}];
      player.accessory = 'Unrelated accessory';
      player.lifetimeTurns = 999;
      localStorage.setItem(FACTORY_AUTOSAVE_KEY, JSON.stringify(legacyFixture));
      auditLoad();
    `);
    assert.deepEqual(JSON.parse(game.run('JSON.stringify(player.stash)')), []);
    assert.equal(game.run('player.accessory'), null);
    assert.equal(game.run('player.lifetimeTurns'), 3);
    game.run(`
      player.level = 12;
      player.xp = 80;
      player.hp = 78;
      player.maxHp = baseHpForLevel(player.level);
      player.bolts = 791;
      player.turns = 73;
      player.pack.push({name:'Wire',type:'material',qty:4});
      player.stash.push({name:'Cloth',type:'material',qty:7});
      player.flags.relayInspected = {johnny:true};
      player.flags.nextRefillAt = Date.now() + 600000;
      const stateForAudit = () => JSON.stringify({
        level:player.level, xp:player.xp, hp:player.hp, maxHp:player.maxHp,
        bolts:player.bolts, turns:player.turns, pack:player.pack, stash:player.stash,
        relayInspected:player.flags.relayInspected, nextRefillAt:player.flags.nextRefillAt
      });
      const originalAuditState = stateForAudit();
      for(let i=0;i<3;i++){
        auditSave();
        player.bolts = 0;
        player.turns = 0;
        player.pack = [];
        player.stash = [];
        auditLoad();
      }
    `);
    assert.equal(game.run('stateForAudit()'), game.run('originalAuditState'));
    console.log(game.run('ROUTE127_ENV.name') + ' save round-trip passed');
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
