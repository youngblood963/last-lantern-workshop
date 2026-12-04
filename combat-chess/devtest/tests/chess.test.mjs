import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Chess} from '../vendor/chess.mjs';
import {ai} from '../vendor/opponent.mjs';
import {gameResult,canClaim,engineMove,repetitionKey} from '../rules.mjs';
const play=(game,moves)=>moves.forEach(move=>game.move(move));
test('legal play, captures, blocked and illegal moves, and checkmate',()=>{
  const game=new Chess();
  assert.equal(game.perft(3),8902);
  assert.throws(()=>game.move('e5'));
  play(game,['e4','d5','exd5']);
  assert.equal(game.get('d5').color,'w');
  const mate=new Chess();
  play(mate,['f3','e5','g4','Qh4#']);
  assert.equal(gameResult(mate,new Map()),'Checkmate. Black wins.');
});
test('castling, en passant and all promotion options',()=>{
  const castle=new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  play(castle,['O-O','O-O-O']);
  assert.equal(castle.get('f1').type,'r');
  assert.equal(castle.get('d8').type,'r');
  const passant=new Chess();
  play(passant,['e4','h5','e5','d5','exd6']);
  assert.equal(passant.get('d5'),undefined);
  const fen='7k/P7/8/8/8/8/7p/4K3 w - - 0 1';
  for(const promotion of ['q','r','b','n']){
    const game=new Chess(fen);
    game.move({from:'a7',to:'a8',promotion});
    assert.equal(game.get('a8').type,promotion);
  }
});
test('automatic and claimable draws',()=>{
  assert.match(gameResult(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'),new Map()),/stalemate/);
  assert.match(gameResult(new Chess('7k/8/8/8/8/8/8/K7 w - - 0 1'),new Map()),/insufficient/);
  const game=new Chess();
  assert.equal(canClaim(game,new Map([[repetitionKey(game),3]])),true);
  assert.match(gameResult(game,new Map([[repetitionKey(game),5]])),/fivefold/);
  assert.equal(canClaim(new Chess('7k/8/8/8/8/8/8/KR6 w - - 100 1'),new Map()),true);
  assert.match(gameResult(new Chess('7k/8/8/8/8/8/8/KR6 w - - 150 1'),new Map()),/75-move/);
});
test('opponent produces legal moves at all three difficulties and finishes a mating position',()=>{
  for(const level of [1,2,3]){
    const game=new Chess('7k/8/5K2/8/8/8/6q1/8 b - - 0 1');
    assert.ok(engineMove(game,ai(game.fen(),{level,play:false})));
  }
  const playThrough=new Chess();
  play(playThrough,['f3','e5','g4']);
  playThrough.move(engineMove(playThrough,ai(playThrough.fen(),{level:2,play:false})));
  assert.equal(playThrough.isCheckmate(),true);
});
