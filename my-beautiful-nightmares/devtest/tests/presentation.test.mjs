import { castleLocations } from '../chapter-six.mjs';
import { workshopExits } from '../chapter-five.mjs';
import { farmExits } from '../chapter-four.mjs';
import { chapterThreeExits } from '../chapter-three.mjs';
import { chapterTwoExits } from '../chapter-two.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { actions, dollShelf, exits, shadows } from '../scene-layout.mjs';
import { localKey, newGame, readProgress, restore, rooms, targets } from '../world.mjs';

test('Every story route has a scene hotspot and its reverse route', () => {
  const arrows = {...exits,...chapterTwoExits,...chapterThreeExits,...farmExits,...workshopExits, ...Object.fromEntries(Object.entries(castleLocations).map(([room,scene])=>[room,scene.exits]))};
  for (const [room,[,,destinations]] of Object.entries(rooms)) {
    assert.deepEqual(Object.keys(arrows[room]).sort(), [...destinations].sort());
    for (const destination of destinations) {
      if (room === 'casket' || (room === 'cemetery-entrance' && destination === 'street')) continue;
      // The barn shortcut exits to the porch. The backyard door enters the house.
      if (room === 'farm-barn' && destination === 'farm-porch') continue;
      if (room === 'farm-backyard' && destination === 'farm-interior') continue;
      assert.ok(arrows[destination][room], `${destination} → ${room}`);
    }
  }
});

test('Scene hotspot coordinates stay within the uncropped artwork', () => {
  const rectangles = [
    ...Object.values(exits).flatMap(room => Object.values(room).map(([,bounds]) => bounds)),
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

test('Navigation thresholds leave object and character hotspots clear', () => {
  const intersects = ([x,y,w,h],[a,b,c,d]) => x < a+c && a < x+w && y < b+d && b < y+h;
  for (const [room,connections] of Object.entries(exits)) {
    const exitsInRoom = Object.entries(connections);
    for (const [destination,[direction,bounds]] of exitsInRoom) {
      assert.ok(['left','right','up','down'].includes(direction));
      for (const target of targets[room]) {
        const area = target === 'shadow' ? shadows[room] : actions[target];
        assert.ok(!intersects(bounds,area),`${room} → ${destination} overlaps ${target}`);
      }
      for (const [other,[,area]] of exitsInRoom) {
        if (destination !== other) assert.ok(!intersects(bounds,area),`${room}: ${destination} overlaps ${other}`);
      }
    }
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

test('The doll sprites and the puzzle target share the lower bedroom shelf', () => {
  const [x,y,w,h] = dollShelf.sprite;
  const [left,top,width,height] = actions.shelf;
  assert.equal(actions.shelf,dollShelf.hotspot);
  assert.ok(x >= left && x+w <= left+width && y >= top && y+h <= top+height);
});

