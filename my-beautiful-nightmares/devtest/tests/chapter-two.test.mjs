import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, combine, inspect, newGame, readProgress, travel } from '../world.mjs';
import { cemetery } from '../chapter-two.mjs';

function clear(game) {
  while (game.dialogue) advance(game);
}
function go(game,room) {
  assert.equal(travel(game,room),true,room);
  clear(game);
}
function act(game,target,id,type = 'item',cursor = 'hand') {
  assert.equal(inspect(game,target,cursor,id ? {id,type} : null),'',target);
  clear(game);
}
function start(extra = []) {
  const game = newGame();
  Object.assign(game,{room:'street',inventory:['key','light'],acquired:['key','light'],
    found:['living-doll','monster-under-the-bed',...extra],story:{endingReady:true}});
  assert.equal(travel(newGame(),'cemetery-entrance'),false);
  go(game,'cemetery-entrance');
  assert.equal(travel(game,'graveyard'),false);
  act(game,'toy');
  act(game,'gate','key');
  assert.deepEqual(game.inventory,['light','toy']);
  go(game,'graveyard');
  return game;
}

for (const alternate of [false,true]) {
  test(`Chapter Two completes through ${alternate ? 'optional ability alternatives' : 'the main path with no optional recruits'}`,() => {
    const game = start(alternate ? ['shadow-creature','mumbles'] : []);
    go(game,'meadow');
    act(game,'wolf',alternate ? 'light' : 'toy');
    assert.equal(cemetery(game).wolf,true);
    if (alternate) act(game,'wolf','toy');
    go(game,'graveyard');
    go(game,'mausoleum');
    assert.equal(cemetery(game).zombieActive,1);
    act(game,'nightshade');
    assert.equal(cemetery(game).zombieActive,1);
    if (!alternate) {
      act(game,'dark-floor','light');
      act(game,'cottage-key');
    }
    go(game,'graveyard');
    go(game,'cottage-front');
    assert.equal(travel(game,'cottage-interior'),false);
    act(game,'cottage-door',alternate ? 'shadow-creature' : 'cottage-key',alternate ? 'ability' : 'item');
    act(game,'porch','light');
    act(game,'porch',alternate ? 'mumbles' : 'living-doll','ability');
    go(game,'cottage-interior');
    act(game,'undertaker','shovel');
    assert.match(inspect(game,'undertaker','hand',{id:'shovel',type:'item'}),/find the tin/);
    assert.ok(game.inventory.includes('shovel'));
    act(game,'tonic');
    go(game,'cottage-front');
    go(game,'graveyard');
    act(game,'grave',alternate ? 'monster-under-the-bed' : 'shovel',alternate ? 'ability' : 'item');
    assert.equal(game.room,'casket');
    act(game,'ointment');
    assert.equal(combine(game,'ointment','tonic','nightshade'),null);
    go(game,'graveyard');
    go(game,'cottage-front');
    go(game,'cottage-interior');
    act(game,'recipe',null,'item','eye');
    assert.equal(combine(game,'nightshade','ointment'),null);
    assert.equal(combine(game,'tonic','ointment','nightshade'),'treatment');
    go(game,'cottage-front');
    go(game,'graveyard');
    go(game,'mausoleum');
    assert.equal(cemetery(game).zombieActive,2);
    go(game,'graveyard');
    go(game,'meadow');
    act(game,'wolf','treatment');
    assert.match(inspect(game,'hedge','hand',{id:'werewolf',type:'ability'}),/owe the Undertaker his shovel/);
    assert.equal(cemetery(game).hedge,undefined);
    go(game,'graveyard');
    go(game,'mausoleum');
    assert.equal(cemetery(game).zombieActive,3);
    const earlier = JSON.stringify(game);
    go(game,'graveyard');
    go(game,'cottage-front');
    go(game,'cottage-interior');
    act(game,'undertaker','shovel');
    go(game,'cottage-front');
    go(game,'graveyard');
    go(game,'meadow');
    act(game,'hedge','werewolf','ability');
    assert.deepEqual(game.inventory,['light']);
    assert.equal(cemetery(game).hedge,true);
    assert.equal(cemetery(game).zombieExpired,false);
    assert.equal(cemetery(readProgress(earlier)).zombieActive,3);
    go(game,'graveyard');
    go(game,'mausoleum');
    assert.equal(cemetery(game).zombieActive,0);
    go(game,'graveyard');
    go(game,'cemetery-entrance');
    go(game,'street');
    assert.equal(game.chapter,1);
    go(game,'cemetery-entrance');
    assert.equal(game.chapter,2);
    assert.equal(cemetery(game).hedge,true);
  });
}

test('Zombie milestone overlap preserves each opportunity and preserves the crowbar',() => {
  const game = start();
  go(game,'cottage-front');
  go(game,'cottage-rear');
  act(game,'crowbar');
  go(game,'cottage-front');
  go(game,'graveyard');
  go(game,'mausoleum');
  act(game,'nightshade');
  cemetery(game).cured = true;
  assert.equal(cemetery(game).zombieActive,1);
  go(game,'graveyard');
  go(game,'mausoleum');
  assert.equal(cemetery(game).zombieActive,2);
  go(game,'graveyard');go(game,'mausoleum');
  assert.equal(cemetery(game).zombieActive,3);
  act(game,'coffin','crowbar');
  assert.ok(game.inventory.includes('crowbar'));
  assert.equal(game.found.filter(id => id === 'zombie').length,1);
  go(game,'graveyard');
  go(game,'mausoleum');
  assert.equal(cemetery(game).zombieActive,0);
  assert.equal(cemetery(game).coffin,true);
});

test('All component orders restore Skeleton without leaking state to earlier saves',() => {
  for (const order of [['toe','rib','jaw'],['toe','jaw','rib'],['rib','toe','jaw'],['rib','jaw','toe'],['jaw','rib','toe'],['jaw','toe','rib']]) {
    const game = start();
    go(game,'cemetery-entrance');
    act(game,'toe');
    go(game,'graveyard');
    go(game,'cottage-front');
    go(game,'cottage-rear');
    act(game,'rib');
    go(game,'cottage-front');
    go(game,'graveyard');
    go(game,'meadow');
    act(game,'jaw');
    const original = JSON.stringify(game);
    assert.equal(combine(game,...order),'bones');
    cemetery(game).memory = true;
    go(game,'graveyard');
    act(game,'grave','monster-under-the-bed','ability');
    act(game,'remains',null,'item','eye');
    act(game,'remains',null,'item','talk');
    act(game,'remains','bones');
    assert.equal(game.room,'graveyard');
    assert.ok(game.found.includes('skeleton'));
    act(game,'grave');
    assert.equal(game.room,'casket');
    act(game,'ointment');
    assert.ok(game.inventory.includes('ointment'));
    assert.ok(!game.inventory.includes('bones'));
    assert.ok(!readProgress(original).found.includes('skeleton'));
  }
});


test('Mausoleum visits preserve silent recruitment windows and migrate an old narrator cue',() => {
  const game = start();
  for (const milestone of [1,2,3]) {
    assert.ok(travel(game,'mausoleum'));
    assert.equal(game.dialogue,null);
    assert.equal(cemetery(game).zombieActive,milestone);
    if (milestone === 1) {
      game.dialogue = {sceneEffect:'sarcophagus-rattle',lines:[['Lottie','An old cue.']],index:0};
      const resumed = readProgress(JSON.stringify(game));
      assert.equal(resumed.dialogue,null);
      assert.equal(cemetery(resumed).zombieActive,1);
      game.dialogue = null;
      act(game,'nightshade');
    }
    go(game,'graveyard');
    assert.equal(cemetery(game).zombieActive,0);
    if (milestone === 2) cemetery(game).cured = true;
  }
});

test('Zombie remains discoverable after opening the hedge and collecting the crowbar late',()=>{
 const s=start();go(s,'mausoleum');act(s,'nightshade');go(s,'graveyard');go(s,'mausoleum');go(s,'graveyard');
 cemetery(s).cured=true;cemetery(s).hedge=true;
 go(s,'mausoleum');assert.equal(cemetery(s).zombieActive,3);go(s,'graveyard');
 go(s,'cottage-front');go(s,'cottage-rear');act(s,'crowbar');go(s,'cottage-front');go(s,'graveyard');
 go(s,'mausoleum');assert.equal(cemetery(s).zombieActive,1);
 const saved=readProgress(JSON.stringify(s));assert.equal(cemetery(saved).zombieActive,1);
 act(saved,'coffin','crowbar');assert(saved.found.includes('zombie'));
 go(saved,'graveyard');go(saved,'mausoleum');assert.equal(cemetery(saved).zombieActive,0);
});
