import assert from 'node:assert/strict';
import test from 'node:test';
import {captureScene} from '../capture.mjs';
import {personalities} from '../choreography.mjs';
import {pieces} from '../pieces.mjs';

const roster = color => Object.entries(pieces).filter(([key]) => key[0] === color)
  .flatMap(([key, spec]) => [
    {...spec, type: key[1]},
    ...(spec.variant ? [{...spec, type: key[1], file: spec.variant}] : [])
  ]);

test('all 71 ordered roster pairings give the attacker a win and the defender a loss', () => {
  let count = 0;
  for (const [attackers, defenders] of [[roster('w'), roster('b')], [roster('b'), roster('w')]]) {
    for (const attacker of attackers) {
      assert(personalities[attacker.file]?.idle, attacker.file);
      for (const defender of defenders.filter(piece => piece.type !== 'k')) {
        assert(personalities[defender.file]?.lose, defender.file);
        for (let variation = 0; variation < 2; variation++) {
          const scene = captureScene(attacker, defender, {variation});
          assert(scene.title && scene.background);
          assert(scene.duration >= 4000 && scene.duration <= 8000);
          assert(scene.celebration < scene.duration);
          assert(scene.defender.at(-1).x > 100 || scene.defender.at(-1).dim < 1);
          for (const side of ['attacker', 'defender']) {
            assert.equal(scene[side][0].time, 0);
            assert(scene[side].every((frame, index, frames) =>
              frame.time <= scene.duration && (!index || frame.time > frames[index - 1].time)));
          }
        }
        count++;
      }
    }
  }
  assert.equal(count, 71);
});

test('prototype encounters, reverse winners, pawn variants and checkmate are distinct', () => {
  const title = (a, d, context) => captureScene(pieces[a], pieces[d], context).title;
  assert.equal(title('wp', 'bp'), 'The Surprise');
  assert.equal(title('wp', 'bp', {variation: 1}), 'Now You See Her');
  assert.equal(title('bp', 'wp'), 'A Very Loud Bark');
  assert.equal(title('bp', 'wp', {variation: 1}), 'Dog Takes the Shortcut');
  assert.equal(title('wp', 'bq'), 'Unwanted Passenger');
  assert.equal(title('bq', 'wp'), 'Wrong Dimension');
  assert.equal(title('wr', 'br'), 'Fender Bender');
  assert.equal(title('br', 'wr'), 'Fender Bender');
  assert.equal(title('wq', 'bk', {mate: true}), 'Checkmate');
  assert.equal(title('wp', 'bp', {mate: true, capture: true}), 'The Surprise');
});
