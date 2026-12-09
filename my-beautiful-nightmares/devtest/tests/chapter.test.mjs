import test from 'node:test';
import assert from 'node:assert/strict';
import { rooms, roster, mainIds, newGame, restore, inspect, combine, travel, visibleTarget, advance, askNeighbor, hint } from '../world.mjs';

const item = id => ({ id,type:'item' });
const ability = id => ({ id,type:'ability' });
const settle = state => { while (state.dialogue) advance(state); };
const use = (state,target,selected) => { const feedback = inspect(state,target,selected); settle(state); return feedback; };
const save = state => restore(JSON.stringify(state));
function visit(s,...route) { for (const room of route) assert.equal(travel(s,room),true,room); }

function main(s,reverse = false) {
  use(s,'lottie');
  visit(s,'yard','living','basement');
  use(s,'box'); use(s,'box');
  assert.deepEqual(s.inventory,['music-left']);
  visit(s,'living');
  use(s,'book');
  s = save(s);
  assert.equal(combine(s,...(reverse ? ['music-right','music-left'] : ['music-left','music-right'])),'music');
  assert.deepEqual(s.inventory,['music']);
  visit(s,'bedroom');
  use(s,'flashlight');
  assert.ok(use(s,'shelf',item('flashlight')));
  assert.equal(s.found.length,0);
  inspect(s,'shelf',item('music'));
  assert.equal(s.found.length,0);
  s = save(s); settle(s);
  assert.deepEqual(s.found,[mainIds.doll]);
  visit(s,'living');
  assert.ok(use(s,'couch',item('flashlight')));
  use(s,'couch',ability(mainIds.doll));
  assert.equal(combine(s,...(reverse ? ['flashlight','battery'] : ['battery','flashlight'])),'light');
  assert.deepEqual(s.inventory,['music','light']);
  visit(s,'kitchen');
  use(s,'jar');
  visit(s,'living','bedroom');
  assert.ok(use(s,'bed',item('cookie')));
  assert.equal(s.found.length,1);
  use(s,'bed',item('light'));
  use(s,'bed',item('cookie'));
  use(s,'bed',item('cookie'));
  assert.deepEqual(s.found,[mainIds.doll,mainIds.bed]);
  assert.deepEqual(s.inventory,['music','light']);
  visit(s,'living','kitchen','backyard');
  assert.ok(use(s,'soil',ability(mainIds.doll)));
  use(s,'soil',ability(mainIds.bed));
  use(s,'soil',ability(mainIds.bed));
  assert.equal(s.story.endingReady,true);
  assert.deepEqual(s.inventory,['music','light','key']);
  return s;
}
function shadow(s) {
  s.room = 'street';
  assert.ok(use(s,'shadow',item('music')));
  assert.equal(s.shadow,0);
  use(s,'shadow',item('light'));
  assert.equal(visibleTarget(s,'shadow'),false);
  s = save(s);
  visit(s,'yard');
  use(s,'shadow',item('light'));
  assert.equal(visibleTarget(s,'shadow'),false);
  visit(s,'backyard');
  use(s,'shadow',item('light'));
  assert.ok(s.found.includes(mainIds.shadow));
  assert.equal(s.shadow,3);
  return s;
}
function double(s) {
  s.room = 'street';
  visit(s,'porch');
  use(s,'knock'); assert.equal(s.story.ask,1);
  askNeighbor(s); settle(s);
  assert.equal(s.door,false);
  use(s,'knock'); assert.equal(s.story.ask,2);
  askNeighbor(s); settle(s);
  s = save(s);
  use(s,'knock'); assert.equal(s.door,false);
  s = save(s);
  use(s,'knock'); assert.equal(s.door,true);
  visit(s,'street','porch');
  s = save(s);
  assert.equal(visibleTarget(s,'elbow'),true);
  use(s,'elbow');
  assert.equal(visibleTarget(s,'elbow'),false);
  assert.ok(s.found.includes(mainIds.double));
  return s;
}
test('canonical roster and return routes',() => {
  assert.equal(Object.keys(rooms).length,8);
  assert.equal(new Set(roster.flat()).size,24);
  for (const [room,[,,neighbors]] of Object.entries(rooms))
    for (const neighbor of neighbors) assert.ok(rooms[neighbor][2].includes(room));
});
test('complete main path with two monsters and no neighbor interaction',() => {
  const state = main(newGame());
  assert.equal(state.found.length,2);
  assert.equal(state.knocks,0);
});
test('combine in reverse order and recover saves during discovery',() => main(newGame(),true));
test('Shadow Creature independently gives a three-monster ending',() => assert.equal(shadow(main(newGame())).found.length,3));
test('Doppelgänger is available during the main story without the cookie clue',() => {
  const state = double(newGame());
  assert.deepEqual(state.inventory,[]);
  assert.deepEqual(state.found,[mainIds.double]);
});
test('Doppelgänger independently gives a three-monster ending',() => assert.equal(double(main(newGame())).found.length,3));
test('both optional discoveries and all four abilities persist',() => {
  const state = save(double(shadow(main(newGame()))));
  assert.deepEqual(state.found,Object.values(mainIds));
  state.finished = true;
  assert.equal(travel(state,'street'),false);
  assert.ok(state.inventory.includes('key'));
});
test('hints move from cryptic to direct without revealing optional encounters',() => {
  const state = newGame();
  use(state,'lottie');
  hint(state);
  const cryptic = state.dialogue.lines[0][1];
  settle(state);
  hint(state);
  assert.notEqual(state.dialogue.lines[0][1],cryptic);
  assert.match(state.dialogue.lines[0][1],/storage box/);
  const complete = main(newGame());
  hint(complete); settle(complete); hint(complete);
  assert.match(complete.dialogue.lines[0][1],/finish Chapter One/);
});
test('invalid saves, wrong variants and forged ability state are handled',() => {
  assert.deepEqual(restore('{'),newGame());
  const state = newGame();
  state.room = 'backyard';
  assert.equal(visibleTarget(state,'shadow'),false);
  assert.equal(inspect(state,'soil',ability(mainIds.bed)),'');
  assert.equal(state.inventory.length,0);
  assert.equal(combine(state,'flashlight','battery'),null);
});

test('the crossed-arm hotspot works during the fourth knock and after reloading',() => {
  const fresh = newGame();
  visit(fresh,'porch');
  for (let i = 0; i < 2; i++) {
    use(fresh,'knock');
    assert.equal(visibleTarget(fresh,'elbow'),false);
    askNeighbor(fresh);
    settle(fresh);
  }
  use(fresh,'knock');
  inspect(fresh,'knock');
  const restored = save(fresh);
  assert.ok(restored.dialogue);
  assert.equal(visibleTarget(restored,'elbow'),true);
  inspect(restored,'elbow');
  assert.equal(restored.pending,mainIds.double);
  assert.equal(visibleTarget(restored,'elbow'),false);
  settle(restored);
  assert.deepEqual(restored.found,[mainIds.double]);
});
