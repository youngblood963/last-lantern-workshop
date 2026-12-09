import test from 'node:test';
import assert from 'node:assert/strict';
import { actions, dollShelf, exits, shadows } from '../scene-layout.mjs';
import { hint, localKey, newGame, readProgress, restore, rooms, targets } from '../world.mjs';

test('Every story route has a scene hotspot and its reverse route', () => {
  for (const [room,[,,destinations]] of Object.entries(rooms)) {
    assert.deepEqual(Object.keys(exits[room]).sort(), [...destinations].sort());
    for (const destination of destinations) {
      assert.ok(exits[destination][room], `${destination} → ${room}`);
    }
  }
});

test('Scene hotspot coordinates stay within the uncropped artwork', () => {
  const rectangles = [
    ...Object.values(exits).flatMap(room => Object.values(room)),
    ...Object.values(actions),
    ...Object.values(shadows),
  ];
  for (const [x,y,w,h] of rectangles) {
    assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x+w <= 100 && y+h <= 100);
  }
  for (const target of Object.values(targets).flat()) {
    assert.ok(target === 'shadow' || target === 'elbow' || actions[target], target);
  }
});

test('Title screen distinguishes a legacy save from missing or invalid data', () => {
  assert.equal(localKey,'llw-mbn-chapter-one-v1');
  assert.equal(readProgress(null),null);
  assert.equal(readProgress('{'),null);
  assert.equal(readProgress('{"version":1,"room":"unknown"}'),null);
  assert.deepEqual(restore(null),newGame());
  const save = {...newGame(),room:'porch',knocks:4,door:true};
  assert.deepEqual(readProgress(JSON.stringify(save)),save);
});

test('Lottie hints default to Talk without changing puzzle progress or possessions', () => {
  const state = {...newGame(),intro:true,inventory:['music-left'],acquired:['music-left']};
  hint(state);
  assert.equal(state.dialogue.lines[0][0],'Lottie');
  assert.equal(state.dialogue.hint,true);
  assert.deepEqual(state.inventory,['music-left']);
  assert.deepEqual(state.acquired,['music-left']);
  assert.equal(state.room,'street');
});

test('The doll sprites and the puzzle target share the lower bedroom shelf', () => {
  const [x,y,w,h] = dollShelf.sprite;
  const [left,top,width,height] = actions.shelf;
  assert.equal(actions.shelf,dollShelf.hotspot);
  assert.ok(x >= left && x+w <= left+width && y >= top && y+h <= top+height);
});
