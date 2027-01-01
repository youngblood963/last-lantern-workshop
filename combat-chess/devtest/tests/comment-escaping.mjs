import assert from 'node:assert/strict';
import {Chess} from '../vendor/chess.mjs';

const game = new Chess();
game.setComment('a}b}c{d{');
assert.equal(game.getComment(), 'a]b]c[d[');
assert(game.pgn().includes('{a]b]c[d[}'));
console.log('PASS: repeated PGN comment delimiters are escaped');
