import assert from 'node:assert/strict';
import test from 'node:test';
import {captureScene} from '../capture.mjs';
import {encounterPairs} from '../encounters.mjs';
import {cinematicClips, idleProfiles} from '../idle-clips.mjs?v=5';
import {pieces} from '../pieces.mjs';

const roster = color => Object.entries(pieces).filter(([key]) => key[0] === color)
  .flatMap(([key, spec]) => [
    {...spec, type: key[1]},
    ...(key === 'bb' ? [{...spec, type: key[1], captureStyle: 'preacherPardon'}] : [])
  ]);

test('all 60 unique opposing captures and 71 roster pairings have explicit winning scenes', () => {
  const pairs = new Set();
  const planned = new Set([...encounterPairs, 'corvette/taxi', 'taxi/corvette']);
  let checked = 0;
  for (const [attackers, defenders] of [[roster('w'), roster('b')], [roster('b'), roster('w')]]) {
    for (const attacker of attackers) {
      for (const defender of defenders.filter(piece => piece.type !== 'k')) {
        const pair = [attacker.file, defender.file].map(file => file.replace('.webp', '')).join('/');
        pairs.add(pair);
        for (let variation = 0; variation < 2; variation++) {
          const scene = captureScene(attacker, defender, {variation});
          assert(scene.explicit || scene.title === 'Fender Bender', pair);
          assert(scene.title && scene.background);
          assert(scene.duration >= 3000 && scene.duration <= 6000);
          assert(scene.celebration < scene.duration);
          assert.equal(scene.defender.at(-1).opacity, 0, pair);
          assert((scene.attacker.at(-1).opacity ?? 1) > 0 && scene.attacker.at(-1).x < 93, pair);
          for (const side of ['attacker', 'defender']) {
            assert.equal(scene[side][0].time, 0);
            assert(scene[side].every((frame, index, frames) =>
              frame.time < scene.duration && (!index || frame.time > frames[index - 1].time)), pair);
          }
          for (const effect of scene.effects) assert(effect.start >= 0 && effect.end <= scene.duration);
          for (const clip of scene.clips ?? []) {
            assert(Object.values(cinematicClips).includes(clip.clip));
            assert(clip.start + clip.length < scene.duration);
            if (clip.actor === 'defender') assert(clip.start < scene.celebration);
          }
        }
        checked++;
      }
    }
  }
  assert.equal(checked, 71);
  assert.equal(pairs.size, 60);
  assert.deepEqual(pairs, planned);
});

test('signature matchups have the right stories in both directions', () => {
  const title = (a, d, context) => captureScene(pieces[a], pieces[d], context).title;
  for (const [a, d, expected] of [
    ['wp', 'bp', 'Dust Bowl'], ['wn', 'bn', 'Wasteland Jousting'],
    ['wq', 'bq', 'Coffee Break'], ['wb', 'bb', 'Interrupted Sermon'],
    ['wr', 'br', 'Fender Bender'], ['wr', 'bn', 'Two Wheels Too Many']
  ]) {
    assert.equal(title(a, d), expected);
    assert.equal(title(d, a), expected);
  }
  assert.equal(title('wp', 'bq'), 'Unwanted Passenger');
  assert.equal(title('wq', 'bp'), 'Come Here, You');
  assert.equal(title('bk', 'wp'), 'A Small Containment Issue');
  assert.equal(title('wq', 'bk', {mate: true}), 'Checkmate');
  assert.equal(title('wp', 'bp', {mate: true, capture: true}), 'Dust Bowl');
  const victory = v => captureScene(pieces.wp, pieces.bp, {variation: v}).clips.at(-1).clip;
  assert.notEqual(victory(0), victory(1));
});

test('each roster sprite retains registered one-shot board clips', () => {
  for (const {file} of Object.values(pieces)) {
    const {clips, minDelay, maxDelay} = idleProfiles[file];
    assert.equal(minDelay, 15000);
    assert.equal(maxDelay, 45000);
    assert(clips.length > 0);
    assert(clips.every(clip => Object.values(cinematicClips).includes(clip)));
  }
});
