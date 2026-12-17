import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, travel, inspect, readProgress } from '../world.mjs';
import { bubblesActive, cathedral, cathedralPlacement, chapterThreeTargets } from '../chapter-three.mjs';

import { voiceAssets } from '../voice-assets.mjs';
import { interactionBounds } from '../interaction-geometry.mjs';
import { interactionHighlight } from '../interaction-highlights.mjs';

test('Siren bubbles and secret hotspot share the unobstructed open-water placement',() => {
  const bounds = cathedralPlacement.water;
  assert.deepEqual(bounds,[65,50,18,12]);
  assert.strictEqual(chapterThreeTargets['moonlit-dock']['dock-water'][1],bounds);
  assert.deepEqual(interactionBounds({room:'moonlit-dock'},'dock-water',bounds),bounds);
  assert.ok(bounds[1]+bounds[3]<63,'bounds stay above the painted rowboat');
  assert.deepEqual(interactionHighlight('moonlit-dock','dock-water'),{highlight:false,secret:true});
});

const item = id => ({id,type:'item'});
const ability = id => ({id,type:'ability'});
function save(state) { return readProgress(JSON.stringify(state)); }
function finish(state) { while (state.dialogue) advance(state); }
function act(state,target,selection = null,mode = 'hand') {
  assert.equal(inspect(state,target,mode,selection),'',target);
  finish(state);
}
function go(state,...rooms) {
  for (const room of rooms) {assert.ok(travel(state,room),room);finish(state);}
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
      go(s,'cathedral-rooftop');
      assert.equal(inspect(s,'brother','hand',ability('doppelganger')),'');
      assert.match(s.dialogue.lines[0][1],/bucket/); finish(s);
      act(s,'bucket',ability('mumbles'));
      act(s,'brother',ability('doppelganger'));
    } else {
      go(s,'sacristy');
      act(s,'furnishings');
      go(s,'cathedral-interior');
      go(s,'cathedral-rooftop');
      act(s,'brother',item('sacristy-coin'));
      act(s,'bucket',ability('living-doll'));
      assert.equal(s.inventory.filter(id => id === 'worm').length,1);
      go(s,'cathedral-interior');
      act(s,'sister',null,'talk');
      go(s,'sacristy');
      act(s,'web');
      go(s,'cathedral-interior');
      go(s,'cathedral-rooftop');
      act(s,'brother',item('spider'));
      act(s,'pole');
      act(s,'pole');
      assert.equal(s.inventory.filter(id => id === 'fishing-line').length,1);
    }
    go(s,'cathedral-interior');
    act(s,'sister',null,'talk');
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
    assert.equal(cathedral(s).complete,true);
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
  test(`Siren has three usable arrivals and can be ${recruit ? 'recruited' : 'missed by leaving'}`,() => {
    let s = start();
    act(s,'cathedral-soil',ability('monster-under-the-bed'));
    assert.ok(travel(s,'moonlit-dock'));
    assert.deepEqual(s.dialogue.lines,[['Fishing Boy','Oh, look! A fish!']]);
    assert.ok(bubblesActive(cathedral(s)));finish(s);
    assert.notEqual(inspect(s,'dock-water','hand',item('worm')),'');
    act(s,'fisher',item('worm'));
    go(s,'cathedral-exterior','moonlit-dock');
    assert.equal(cathedral(s).sirenOpportunities??0,0);
    assert.equal(bubblesActive(cathedral(s)),false);
    go(s,'cathedral-exterior','cathedral-interior','cathedral-rooftop');
    act(s,'bucket',ability('living-doll'));
    go(s,'cathedral-interior','cathedral-exterior');
    for(let count=1;count<=3;count++){
      go(s,'moonlit-dock');assert.equal(cathedral(s).sirenOpportunities,count);
      s=save(s);assert(bubblesActive(cathedral(s)));assert.equal(cathedral(s).sirenOpportunities,count);
      if(count===3&&recruit)act(s,'dock-water',item('worm'));
      go(s,'cathedral-exterior');
    }
    go(s,'moonlit-dock');
    assert.equal(s.found.includes('siren'),recruit);
    assert.equal(Boolean(cathedral(s).sirenMissed),!recruit);
    assert.equal(cathedral(s).sirenOpportunities,3);
    assert.equal(bubblesActive(cathedral(s)),false);
  });
}

test('The opening and reunion resume from saved dialogue and play only once', () => {
  let s = Object.assign(newGame(),{chapter:2,room:'meadow',story:{cemetery:{hedge:true}}});
  assert.ok(travel(s,'cathedral-exterior'));
  assert.equal(s.dialogue.sceneEffect,'cathedral-intro');
  advance(s);
  s = save(s);
  assert.equal(s.dialogue.index,1);
  finish(s);
  go(s,'meadow');
  assert.ok(travel(s,'cathedral-exterior'));
  assert.equal(s.dialogue,null);
  go(s,'cathedral-interior');
  inspect(s,'sister','talk');
  assert.equal(s.dialogue.lines[0][1],'Lottie! You came!');
  s = save(s);
  finish(s);
  inspect(s,'sister','talk');
  assert.ok(s.dialogue.lines.every(([,line]) => line !== 'Lottie! You came!'));
});

test('A legacy save after Troll recruitment receives the chapter completion state', () => {
  const s = {...start('troll'),room:'under-bridge'};
  assert.equal(save(s).finished,true);
  assert.equal(cathedral(save(s)).complete,true);
});

test('Each new inventory pickup gives Lottie her own line without awarding duplicates', () => {
  const pickups = [
    ['cathedral-exterior','cathedral-soil','worm',ability('monster-under-the-bed')],
    ['sacristy','furnishings','sacristy-coin'],
    ['sacristy','web','spider'],
    ['cathedral-rooftop','pole','fishing-line'],
    ['sacristy','robes','bus-ticket'],
    ['moonlit-dock','dock-steps','sacristy-key'],
    ['aerial-lake','crow-feather','crow-feather'],
  ];
  const lines = new Set();
  for (const [room,target,id,selection] of pickups) {
    const s = {...start(),room};
    Object.assign(cathedral(s),{spiderClue:true,chestMemory:true,brotherGone:true});
    assert.equal(inspect(s,target,'hand',selection),'');
    assert.equal(s.dialogue.lines[0][0],'Lottie');
    lines.add(s.dialogue.lines[0][1]);
    finish(s);
    inspect(s,target,'hand',selection);
    assert.deepEqual(s.inventory,[id]);
  }
  assert.equal(lines.size,pickups.length);
});


test('cathedral digging and a successful shadow lock have their own cutaway effects',()=>{
  const s=start('shadow-creature');
  assert.equal(inspect(s,'cathedral-soil','hand',ability('monster-under-the-bed')),'');
  assert.equal(s.dialogue.sceneEffect,'cathedral-dig');
  assert.ok(s.inventory.includes('worm'));
  finish(s);
  inspect(s,'cathedral-soil','hand',ability('monster-under-the-bed'));
  assert.notEqual(s.dialogue?.sceneEffect,'cathedral-dig');
  finish(s);
  go(s,'cathedral-interior','sacristy');
  inspect(s,'sacristy-chest','hand',ability('shadow-creature'));
  assert.equal(s.dialogue.sceneEffect,'chest-shadow');
  assert.equal(s.dialogue.after,'banshee');
  finish(s);
  assert.ok(s.found.includes('banshee'));
});

test('Siren-first Hypnotic Singing uses approved unvoiced You narration and preserves rooftop departure', () => {
  let s = start('mumbles');
  go(s,'cathedral-interior','cathedral-rooftop');
  act(s,'bucket',ability('mumbles'));
  go(s,'cathedral-interior','cathedral-exterior','moonlit-dock');
  act(s,'fisher',item('worm'));
  go(s,'cathedral-exterior');
  act(s,'cathedral-soil',ability('monster-under-the-bed'));
  go(s,'moonlit-dock');
  act(s,'dock-water',item('worm'));
  assert(s.found.includes('siren'));
  assert(!cathedral(s).brotherGone);
  go(s,'cathedral-exterior','cathedral-interior','cathedral-rooftop');
  assert.equal(inspect(s,'brother','hand',ability('siren')),'');
  const expected=[['You',"He seems to have decided it's time to go home."]];
  assert.deepEqual(s.dialogue.lines,expected);
  assert.equal(s.dialogue.sceneEffect,'three-hypnosis');
  assert.equal(s.dialogue.after,'brother-gone');
  assert(cathedral(s).singingAlternate);
  assert(!cathedral(s).brotherGone);
  assert(!voiceAssets.some(r=>r.speaker===expected[0][0]&&r.text===expected[0][1]));
  // Legacy saves already paused at the obsolete line must resume safely.
  s.dialogue.lines=[['Upstairs Brother','I think I’ll go home.']];
  s=save(s);
  assert.deepEqual(s.dialogue.lines,expected);
  assert.equal(s.dialogue.sceneEffect,'three-hypnosis');
  finish(s);
  assert(cathedral(s).brotherGone);
  assert(cathedral(s).singingAlternate);
  assert(s.found.includes('siren'));
  act(s,'pole');
  assert(s.inventory.includes('fishing-line'));
});
