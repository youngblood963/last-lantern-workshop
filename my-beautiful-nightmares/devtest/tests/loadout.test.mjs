import test from 'node:test';
import assert from 'node:assert/strict';
import { bios, items, newGame } from '../world.mjs';
import { itemDescriptions, loadoutEntries } from '../loadout.mjs';

test('All inventory items have individual artwork and descriptions', () => {
  assert.deepEqual(Object.keys(itemDescriptions).sort(),Object.keys(items).sort());
  const entries = loadoutEntries({...newGame(),inventory:Object.keys(items)},'item');
  assert.equal(entries.length,Object.keys(items).length);
  assert.equal(new Set(entries.map(entry => entry.src)).size,entries.length);
  assert.ok(entries.every(entry => entry.description && entry.name === items[entry.id]));
});

test('Ability overlays only show discovered creatures with their dedicated artwork', () => {
  const state = {...newGame(),found:['living-doll','missing-id']};
  const entries = loadoutEntries(state,'ability');
  assert.deepEqual(entries,[{
    id:'living-doll', name:'Small Spaces', description:bios['living-doll'][3], src:'./art/ability-living-doll.webp',
  }]);
  const all = loadoutEntries({...newGame(),found:Object.keys(bios)},'ability');
  assert.equal(new Set(all.map(entry => entry.src)).size,Object.keys(bios).length);
});
