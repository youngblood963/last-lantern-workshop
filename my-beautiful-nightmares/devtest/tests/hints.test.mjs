import test from 'node:test';
import assert from 'node:assert/strict';
import {hint,inspect,newGame} from '../world.mjs';
import {lessons,newTutorial,tutorialHint} from '../tutorial.mjs';

function ask(state,request=hint) {
  state.dialogue = null;
  request(state);
  const result = state.dialogue.lines[0][1];
  state.dialogue = null;
  return result;
}

test('tutorial hints cover the current lesson, including either remaining bell piece',()=>{
  for (const step of Object.values(lessons)) {
    const state = newTutorial(false);
    state.tutorial = step;
    assert.ok(ask(state,tutorialHint));
    assert.equal(state.tutorial,step === lessons.hint ? lessons.unlock : step);
  }
  const state = {...newTutorial(false),tutorial:lessons.gather,acquired:['clapper']};
  assert.match(ask(state,tutorialHint),/still a broken bell/);
  state.acquired = ['broken-bell'];
  assert.match(ask(state,tutorialHint),/clapper’s still/);
});

test('Chapter One hints skip alternate and completed requirements',()=>{
  const state = {...newGame(),intro:true,room:'bedroom',found:['mumbles'],inventory:['light','cookie'],acquired:['light','cookie']};
  assert.match(ask(state),/downstairs/);
  assert.match(ask(state),/storage box/);
  state.acquired.push('music-left','music-right');
  assert.match(ask(state),/torn song/);
  state.acquired.push('music');
  assert.match(ask(state),/favorite tune/);
  state.found.push('living-doll');
  assert.match(ask(state),/under the bed/);
  state.story.bedSeen = true;
  assert.match(ask(state),/chocolate chips/);
  assert.match(ask(state),/smell that cookie/);
  state.found.push('monster-under-the-bed');
  assert.match(ask(state),/claws/);
  state.story.chapterOneComplete = true;
  assert.match(ask(state),/cemetery gate/);
});

test('Chapter Two hints follow mandatory progress independent of which secret monsters are found',()=>{
  const q = {};
  const state = {...newGame(),chapter:2,room:'cemetery-entrance',inventory:['light'],acquired:['light'],story:{cemetery:q}};
  function expect(pattern) {
    const normal = ask(state);
    assert.match(normal,pattern);
    const optional = {...state,found:[...state.found,'doppelganger','shadow-creature','skeleton','zombie'],
      acquired:[...state.acquired,'crowbar','toe','rib','jaw'],story:{cemetery:{...q,zombieStage:3,zombieActive:3}}};
    assert.equal(ask(optional),normal);
  }
  expect(/mark on the gate/);
  q.gate = true; expect(/growling in the meadow/);
  q.wolf = true; expect(/somewhere around his cottage/);
  state.room = 'cottage-front'; expect(/dark underneath/);
  q.shovelLit = true; expect(/little friends/);
  state.inventory.push('shovel'); expect(/stone bench/);
  q.keyLit = true; expect(/shiny/);
  state.inventory.push('cottage-key'); expect(/little key/);
  q.door = true; expect(/what we found/);
  q.memory = q.borrowed = true; expect(/tin fell/);
  q.excavated = true; expect(/casket/);
  state.acquired.push('ointment'); state.inventory.push('ointment'); expect(/owe.*shovel/);
  q.borrowed = false; expect(/see the Undertaker again/);
  state.found.push('undertaker'); expect(/book in the cottage/);
  q.recipe = true; expect(/sprig/);
  state.inventory.push('nightshade'); expect(/empty bottle/);
  state.inventory.push('tonic'); expect(/same bottle/);
  state.inventory = ['light','treatment']; expect(/what you’ve made/);
  q.cured = true; state.found.push('werewolf'); expect(/brambles/);
  q.hedge = true; expect(/path’s open/);
});

test('the hedge requires both recruits and gives a return reminder that matches the excavation',()=>{
  const state = {...newGame(),chapter:2,room:'meadow',found:['werewolf'],acquired:['ointment'],
    story:{cemetery:{door:true,memory:true,excavated:true,cured:true}}};
  const claws = {id:'werewolf',type:'ability'};
  const before = structuredClone(state);
  assert.match(inspect(state,'hedge','hand',claws),/see the Undertaker again/);
  assert.deepEqual(state,before);
  state.room = 'cottage-interior';
  inspect(state,'undertaker','talk',null);
  assert.ok(state.found.includes('undertaker'));
  state.dialogue = null;
  state.room = 'meadow';
  assert.equal(inspect(state,'hedge','hand',claws),'');
  assert.equal(state.story.cemetery.hedge,true);
});
