import assert from 'node:assert/strict';
import test from 'node:test';
import {captureScene} from '../capture.mjs';
import {pieces} from '../pieces.mjs';

test('capture choreography preserves attacker and defender order', () => {
  for (const [attacker, defender, title] of [
    ['wp', 'bp', 'The Surprise'],
    ['bp', 'wp', 'A Very Loud Bark'],
    ['wp', 'bq', 'Unwanted Passenger'],
    ['bq', 'wp', 'Personal Space'],
    ['wr', 'br', 'Fender Bender'],
    ['br', 'wr', 'Fender Bender'],
    ['bk', 'wn', 'The Standoff']
  ]) {
    const scene = captureScene(pieces[attacker], pieces[defender]);
    assert.equal(scene.title, title);
    assert(scene.duration >= 4000 && scene.duration <= 8000);
    assert(scene.celebration < scene.duration);
    assert.equal(scene.defender.at(-1).x > 100 || scene.defender.at(-1).dim < 1, true);
    for (const side of ['attacker', 'defender']) {
      assert.equal(scene[side][0].time, 0);
      assert(scene[side].every((frame, index, frames) =>
        frame.time <= scene.duration && (!index || frame.time > frames[index - 1].time)));
    }
  }
});
