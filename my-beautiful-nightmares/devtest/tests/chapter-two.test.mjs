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

function shedCrowbar(s) {
  if(!cemetery(s).treeCleared){act(s,'axe');go(s,'burial-grounds');act(s,'fallen-tree','axe');}
  else go(s,'burial-grounds');
  go(s,'gravedigger-shed');
  if(!cemetery(s).shedUnlocked){act(s,'shed-opening','living-doll','ability');act(s,'shed-latch');}
  else go(s,'gravedigger-shed-interior');
  act(s,'crowbar');
  go(s,'gravedigger-shed');go(s,'burial-grounds');go(s,'cottage-rear');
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
    go(game,'cottage-interior');
    assert.equal(inspect(game,'undertaker','talk'), '');
    assert.equal(game.dialogue.lines.length,4);
    assert.equal(game.dialogue.after,'undertaker-memory');
    assert.equal(cemetery(game).memory,undefined);
    clear(game);
    assert.equal(cemetery(game).memory,true);
    assert.ok(!game.found.includes('undertaker'));
    act(game,'recipe',null,'item','eye');
    act(game,'tonic');
    go(game,'cottage-front');
    go(game,'cottage-rear');
    act(game,'axe');
    go(game,'burial-grounds');
    assert.equal(travel(game,'gravedigger-shed'),false);
    act(game,'fallen-tree','axe');
    assert.ok(!game.inventory.includes('axe'));
    assert.equal(cemetery(readProgress(JSON.stringify(game))).treeCleared,true);
    go(game,'gravedigger-shed');
    assert.equal(travel(game,'gravedigger-shed-interior'),false);
    act(game,'shed-opening',alternate?'mumbles':'living-doll','ability');
    assert.equal(game.room,'gravedigger-shed-interior');
    act(game,'shed-latch');
    act(game,'shovel');
    assert.ok(game.inventory.includes('shovel'));
    go(game,'gravedigger-shed');
    go(game,'gravedigger-shed-interior');
    go(game,'gravedigger-shed');
    go(game,'burial-grounds');
    go(game,'cottage-rear');
    go(game,'cottage-front');
    go(game,'graveyard');
    act(game,'grave',alternate ? 'monster-under-the-bed' : 'shovel',alternate ? 'ability' : 'item');
    assert.equal(game.room,'casket');
    act(game,'ointment');
    assert.equal(combine(game,'ointment','tonic','nightshade'),null);
    go(game,'graveyard');
    go(game,'cottage-front');
    go(game,'cottage-interior');
    assert.equal(combine(game,'tonic','ointment','nightshade'),null);
    act(game,'undertaker','ointment');
    assert.ok(game.found.includes('undertaker'));
    assert.ok(game.inventory.includes('ointment'));
    assert.equal(combine(game,'nightshade','ointment'),null);
    assert.equal(combine(game,'tonic','ointment','nightshade'),'treatment');
    go(game,'cottage-front');
    go(game,'graveyard');
    go(game,'mausoleum');
    assert.equal(cemetery(game).zombieActive,2);
    go(game,'graveyard');
    go(game,'meadow');
    act(game,'wolf','treatment');
    assert.equal(cemetery(game).hedge,undefined);
    go(game,'graveyard');
    go(game,'mausoleum');
    assert.equal(cemetery(game).zombieActive,3);
    const earlier = JSON.stringify(game);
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
  shedCrowbar(game);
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
    game.acquired.push('shovel');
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
 go(s,'cottage-front');go(s,'cottage-rear');shedCrowbar(s);go(s,'cottage-front');go(s,'graveyard');
 go(s,'mausoleum');assert.equal(cemetery(s).zombieActive,1);
 const saved=readProgress(JSON.stringify(s));assert.equal(cemetery(saved).zombieActive,1);
 act(saved,'coffin','crowbar');assert(saved.found.includes('zombie'));
 go(saved,'graveyard');go(saved,'mausoleum');assert.equal(cemetery(saved).zombieActive,0);
});

test('old shovel, excavated grave, crafted treatment and recruited Werewolf saves remain viable',()=>{
 for(const data of [
  {inventory:['shovel'],acquired:['shovel'],story:{cemetery:{wolf:true,door:true,borrowed:true,memory:true}}},
  {inventory:['ointment'],acquired:['shovel','ointment'],story:{cemetery:{wolf:true,door:true,excavated:true}}},
  {inventory:['treatment'],acquired:['shovel','ointment','treatment'],story:{cemetery:{wolf:true,door:true,excavated:true,recipe:true}}},
  {inventory:[],acquired:['shovel','ointment','treatment'],story:{cemetery:{wolf:true,door:true,excavated:true,cured:true}},found:['werewolf']},
  {inventory:['ointment'],acquired:['shovel','ointment'],story:{cemetery:{wolf:true,door:true,excavated:true}},found:['undertaker']}
 ]){
  const s=readProgress(JSON.stringify({...newGame(),chapter:2,room:'cottage-interior',intro:true,...data}));
  assert.ok(s);const q=cemetery(s);
  assert(q.treeCleared);assert(q.shedUnlocked);assert(q.memory);
  for(const id of (data.found??[]))assert(s.found.includes(id));
  if(s.inventory.includes('ointment')&&!s.found.includes('undertaker'))act(s,'undertaker','ointment');
  else if(q.legacyTinProof&&!s.found.includes('undertaker'))act(s,'undertaker',null,'item','talk');
  if(s.inventory.includes('ointment'))assert(s.found.includes('undertaker')&&q.ointmentApproved);
  if(q.legacyTinProof)assert(s.found.includes('undertaker'));
 }
});
test('items, latch and tree preserve collection state across saves without duplicates',()=>{
 const s={...newGame(),chapter:2,room:'cottage-rear',intro:true,story:{cemetery:{rework:2}},found:['living-doll','mumbles','monster-under-the-bed']};
 act(s,'axe');act(s,'axe');assert.equal(s.inventory.filter(x=>x==='axe').length,1);
 go(s,'burial-grounds');act(s,'fallen-tree','axe');const loaded=readProgress(JSON.stringify(s));assert(!loaded.inventory.includes('axe'));
 go(loaded,'gravedigger-shed');act(loaded,'shed-opening','mumbles','ability');act(loaded,'shed-latch');act(loaded,'crowbar');act(loaded,'crowbar');assert.equal(loaded.inventory.filter(x=>x==='crowbar').length,1);act(loaded,'shovel');act(loaded,'shovel');
 assert.equal(loaded.inventory.filter(x=>x==='shovel').length,1);
});

test('rear cottage navigation honors original unlock; toolbox relocated, west shed exit',()=> {
 const s=start();go(s,'cottage-front');go(s,'cottage-rear');
 assert.equal(travel(s,'cottage-interior'),false);assert.equal(s.inventory.includes('crowbar'),false);
 cemetery(s).door=true;go(s,'cottage-interior');go(s,'cottage-rear');shedCrowbar(s);assert(s.inventory.includes('crowbar'));
});
