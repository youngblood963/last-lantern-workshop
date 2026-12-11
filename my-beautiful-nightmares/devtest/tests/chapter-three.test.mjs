import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, travel, inspect, readProgress } from '../world.mjs';
import { bubblesActive, cathedral } from '../chapter-three.mjs';

const item = id => ({id,type:'item'});
const ability = id => ({id,type:'ability'});
function save(state) { return readProgress(JSON.stringify(state)); }
function finish(state) { while (state.dialogue) advance(state); }
function act(state,target,selection = null,mode = 'hand') {
  assert.equal(inspect(state,target,mode,selection),'',target);
  finish(state);
}
function go(state,room) {
  assert.ok(travel(state,room),room);
  finish(state);
}
function start(...extra) {
  const state = Object.assign(newGame(),{
    chapter:2, room:'meadow', story:{cemetery:{hedge:true}},
    found:['living-doll','monster-under-the-bed','undertaker','werewolf',...extra],
  });
  go(state,'cathedral-exterior');
  return state;
}
function removeFisher(state) {
  act(state,'cathedral-soil',ability('monster-under-the-bed'));
  go(state,'moonlit-dock');
  act(state,'fisher',item('worm'));
  go(state,'cathedral-exterior');
}

for (const alternate of [false,true]) {
  test(`Little Sinners completes via ${alternate ? 'optional abilities' : 'mandatory-only inventory paths'}`,() => {
    let s = start(...(alternate ? ['mumbles','doppelganger','zombie'] : []));
    removeFisher(s);
    go(s,'cathedral-interior');
    if (alternate) {
      assert.notEqual(inspect(s,'brother','hand',ability('doppelganger')),'');
      act(s,'bucket',ability('mumbles'));
      act(s,'brother',ability('doppelganger'));
    } else {
      go(s,'sacristy');
      act(s,'furnishings');
      go(s,'cathedral-interior');
      act(s,'brother',item('sacristy-coin'));
      act(s,'bucket',ability('living-doll'));
      assert.equal(s.inventory.filter(id => id === 'worm').length,1);
      go(s,'cathedral-exterior');
      act(s,'sister',null,'talk');
      go(s,'cathedral-interior');
      go(s,'sacristy');
      act(s,'web');
      go(s,'cathedral-interior');
      act(s,'brother',item('spider'));
      act(s,'pole');
      act(s,'pole');
      assert.equal(s.inventory.filter(id => id === 'fishing-line').length,1);
    }
    go(s,'cathedral-exterior');
    act(s,'sister',null,'talk');
    go(s,'cathedral-interior');
    go(s,'sacristy');
    act(s,'robes');
    go(s,'cathedral-interior');
    go(s,'cathedral-rooftop');
    act(s,'gargoyle',item('bus-ticket'));
    s = save(s);
    act(s,'roof-flight',ability('gargoyle'));
    act(s,'bridge');
    act(s,'bridge-flight',ability('gargoyle'));
    act(s,'return-roof');
    act(s,'roof-flight',ability('gargoyle'));
    act(s,'crow-feather');
    act(s,'bridge');
    act(s,'troll',item('crow-feather'));
    act(s,'troll',alternate ? ability('zombie') : item('fishing-line'));
    act(s,'road');
    assert.ok(s.finished && s.found.includes('troll'));
    assert.equal(s.found.includes('siren') || s.found.includes('banshee'),false);
    assert.deepEqual(save(s),s);
  });
}

for (const shadow of [false,true]) {
  test(`Hidden chest opens via ${shadow ? 'Shadow Form' : 'Last Memory and the dock key'}`,() => {
    const s = start(...(shadow ? ['shadow-creature'] : []));
    go(s,'cathedral-interior');
    go(s,'sacristy');
    if (!shadow) {
      act(s,'sacristy-chest',ability('undertaker'));
      assert.ok(cathedral(s).chestMemory);
      go(s,'cathedral-interior');
      go(s,'cathedral-exterior');
      go(s,'moonlit-dock');
      act(s,'dock-steps');
      go(s,'cathedral-exterior');
      go(s,'cathedral-interior');
      go(s,'sacristy');
    }
    act(s,'sacristy-chest',shadow ? ability('shadow-creature') : item('sacristy-key'));
    assert.equal(s.found.filter(id => id === 'banshee').length,1);
    assert.equal(s.inventory.includes('sacristy-key'),false);
  });
}

for (const recruit of [false,true]) {
  test(`Siren windows are finite and can be ${recruit ? 'used successfully' : 'missed permanently'}`,() => {
    let s = start();
    act(s,'cathedral-soil',ability('monster-under-the-bed'));
    assert.ok(travel(s,'moonlit-dock'));
    assert.deepEqual(s.dialogue.lines,[['Fishing Boy','Oh, look! A fish!']]);
    assert.ok(bubblesActive(cathedral(s)));
    finish(s);
    assert.notEqual(inspect(s,'dock-water','hand',item('worm')),'');
    act(s,'fisher',item('worm'));
    go(s,'cathedral-exterior');
    go(s,'moonlit-dock');
    assert.equal(cathedral(s).sirenOpportunities,2);
    go(s,'cathedral-exterior');
    go(s,'moonlit-dock');
    assert.equal(bubblesActive(cathedral(s)),false);
    go(s,'cathedral-exterior');
    go(s,'cathedral-interior');
    act(s,'bucket',ability('living-doll'));
    go(s,'cathedral-exterior');
    go(s,'moonlit-dock');
    assert.equal(cathedral(s).sirenOpportunities,3);
    const deadline = cathedral(s).bubblesUntil;
    s = save(s);
    assert.equal(cathedral(s).bubblesUntil,deadline);
    if (recruit) act(s,'dock-water',item('worm'));
    go(s,'cathedral-exterior');
    go(s,'moonlit-dock');
    assert.equal(s.found.includes('siren'),recruit);
    assert.equal(Boolean(cathedral(s).sirenMissed),!recruit);
    assert.equal(cathedral(s).sirenOpportunities,3);
  });
}
