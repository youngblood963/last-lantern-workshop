import assert from 'node:assert/strict';
import test from 'node:test';
import {resolveArtwork} from './resolver.mjs';

const site = 'https://lastlanternworkshop.com/route127/playtest/';
const path = '/route127/devtest/assets/scenarios/example.svg';
const hosted = 'https://assets.lastlanternworkshop.com/route127/devtest/assets/scenarios/digest/example.svg';
const migrated = {[path]: hosted};

test('PLAYTEST resolves a shared DEVTEST artwork URL and keeps its SVG fragment', () => {
 assert.equal(resolveArtwork('../devtest/assets/scenarios/example.svg?v=2#foreground', site, migrated), hosted + '#foreground');
});
test('unmapped local assets, existing remote assets and empty art keep current behavior', () => {
 for(const source of ['unknown.webp', 'https://example.com/img.webp', null, '']){
  assert.equal(resolveArtwork(source, site, migrated), source);
 }
});
