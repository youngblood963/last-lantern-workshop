import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, chapterLabel, hint, inspect, interaction, newGame, readProgress, travel } from '../world.mjs';
import { closeCrowSight, farm, silkVisible, startChapterFour } from '../chapter-four.mjs';
import { loadoutEntries } from '../loadout.mjs';

const item = id => ({type:'item',id});
const ability = id => ({type:'ability',id});
const finish = state => { while (state.dialogue) advance(state); };
const restore = state => readProgress(JSON.stringify(state));
function move(state,...route) {
  for (const destination of route) {
    assert.ok(travel(state,destination),destination);
    finish(state);
  }
}
function act(state,target,selection,mode='hand') {
  const message = inspect(state,target,mode,selection);
  const lines = state.dialogue?.lines.map(([,line]) => line) ?? [];
  assert.equal(message,'');
  finish(state);
  return lines;
}
function start(found = ['troll'], inventory = []) {
  const state = {...newGame(),chapter:3,room:'under-bridge',finished:true,
    found:[...found],inventory:[...inventory],acquired:[...inventory],story:{cathedral:{complete:true}}};
  startChapterFour(state);
  finish(state);
  return state;
}
function at(room,flags={},found=['troll'],inventory=[]) {
  const state = start(found,inventory);
  state.room = room;
  Object.assign(farm(state),flags);
  return state;
}

test('complete the farm with Regeneration and no hidden monsters, including a round trip from the study', () => {
  let s = start();
  assert.equal(chapterLabel(s),'Chapter Four — Something Wicked This Way Grows');
  act(s,'dog-bone');
  move(s,'farm-road','farm-barn');
  act(s,'wheelbarrow');
  move(s,'farm-road','farm-porch');
  assert.equal(travel(s,'farm-interior'),false);
  assert.match(act(s,'gracie',item('dog-bone'))[0],/don.t want to play with the bone/);
  assert.ok(s.inventory.includes('dog-bone'));
  move(s,'farm-backyard');
  assert.equal(travel(s,'farm-basement'),false);
  assert.match(act(s,'cellar')[0],/locked/);
  act(s,'stick');
  move(s,'farm-porch');
  act(s,'gracie',item('stick'));
  assert.ok(!s.inventory.includes('stick'));
  move(s,'farm-interior');
  act(s,'shawl');
  move(s,'farm-basement');
  assert.equal(interaction(s,'bust','hand'),null);
  act(s,'farm-window');
  assert.equal(farm(s).cabinet,undefined);
  act(s,'bonnet');
  move(s,'farm-backyard');
  s = restore(s);
  assert.ok(farm(s).cellarUnlocked);
  move(s,'farm-basement','farm-interior','farm-porch','farm-road');
  act(s,'scarecrow',item('bonnet'));
  assert.ok(s.found.includes('living-scarecrow'));
  move(s,'farm-porch','farm-backyard','farm-woods');
  assert.equal(travel(s,'farm-tower'),false);
  act(s,'woman',item('wheelbarrow'));
  s = restore(s);
  assert.ok(!farm(s).womanGone && farm(s).wheelbarrow);
  act(s,'woman',item('shawl'));
  assert.ok(farm(s).womanGone);
  inspect(s,'distant-tower','hand',ability('living-scarecrow'));
  closeCrowSight(s);
  assert.match(s.dialogue.lines[0][1],/Somebody actually lives/);
  finish(s);
  inspect(s,'distant-tower','hand',ability('living-scarecrow'));
  closeCrowSight(s);
  assert.equal(s.dialogue,null);
  move(s,'farm-tower');
  act(s,'tower',ability('troll'));
  move(s,'farm-study','farm-tower','farm-woods','farm-backyard','farm-porch','farm-road','cornfield-road');
  move(s,'farm-road','farm-porch','farm-backyard','farm-woods','farm-tower','farm-study');
  assert.ok(s.inventory.includes('dog-bone'));
  act(s,'witch',item('dog-bone'));
  assert.ok(!s.inventory.includes('dog-bone'));
  assert.ok(s.finished && s.found.includes('witch') && farm(restore(s)).complete);
});

test('toy moves Gracie, and Hypnotic Singing works with or without a partial delivery', () => {
  const porch = at('farm-porch',{},['troll'],['toy','dog-bone']);
  act(porch,'gracie',item('toy'));
  assert.ok(farm(porch).gracieGone);
  assert.deepEqual(porch.inventory,['dog-bone']);
  for (const partial of [false,true]) {
    const woods = at('farm-woods',{},['troll','siren'],['shawl','wheelbarrow']);
    if (partial) act(woods,'woman',item('shawl'));
    act(woods,'woman',ability('siren'));
    assert.ok(farm(woods).womanGone);
    assert.deepEqual(woods.inventory,partial ? ['wheelbarrow'] : ['shawl','wheelbarrow']);
  }
});

test('Helping Hand retrieves the bonnet once and optional cabinet openers work before or after bonnet removal', () => {
  for (const [selected,expected] of [[item('crowbar'),'pried'],[ability('banshee'),'broken']]) {
    for (const helpingHandFirst of [false,true]) {
      const s = at('farm-basement',{},['troll','skeleton','banshee'],['crowbar']);
      if (helpingHandFirst) {
        assert.match(act(s,'bonnet',ability('skeleton'))[0],/That.s mine/);
        assert.equal(farm(s).cabinet,undefined);
        assert.equal(interaction(s,'bonnet','hand',ability('skeleton')),null);
      }
      const lines = act(s,'cabinet',selected);
      if (selected.type === 'item') assert.match(lines[0],/won.t tell if you don.t tell/);
      assert.equal(farm(s).cabinet,expected);
      act(s,'farm-window');
      assert.equal(farm(s).cabinet,expected);
      if (!helpingHandFirst) act(s,'bonnet');
      assert.ok(s.inventory.includes('bonnet') && s.inventory.includes('crowbar'));
    }
  }
});

test('each separate barn entry counts and the third remains valid until exit', () => {
  for (const recruitedOn of [1,2,3,0]) {
    let s = start();
    move(s,'farm-road');
    for (let visit = 1; visit <= 3; visit++) {
      move(s,'farm-barn');
      s = restore(s);
      assert.equal(farm(s).barnVisits,visit);
      assert.ok(silkVisible(farm(s)));
      act(s,'silk',undefined,'eye');
      assert.ok(!s.found.includes('spider-creature'));
      if (visit === recruitedOn) {
        act(s,'silk');
        assert.ok(s.found.includes('spider-creature'));
        assert.equal(interaction(s,'silk','hand'),null);
        break;
      }
      move(s,'farm-road');
    }
    if (!recruitedOn) {
      move(s,'farm-barn');
      assert.ok(farm(s).spiderMissed);
      assert.equal(interaction(s,'silk','hand'),null);
    }
  }
});

test('mirror recruits Medusa in all cabinet states and gets consumed', () => {
  for (const cabinet of [undefined,'broken','pried']) {
    const s = at('farm-woods',{womanGone:true,gracieGone:true,bonnetTaken:true,cellarUnlocked:true,cabinet},
      ['troll','living-scarecrow']);
    act(s,'nest-mirror',ability('living-scarecrow'));
    move(s,'farm-backyard','farm-basement');
    assert.ok(inspect(s,'bust','hand'));
    assert.ok(!s.inventory.includes('bust'));
    inspect(s,'bust','hand',item('mirror'));
    assert.equal(s.dialogue?.sceneEffect,cabinet ? undefined : 'farm-medusa-breakout');
    finish(s);
    assert.ok(s.found.includes('medusa'));
    assert.ok(!s.inventory.includes('mirror'));
    assert.equal(farm(restore(s)).cabinet,cabinet ?? 'broken');
    assert.equal(interaction(s,'bust','hand'),null);
  }
});

test('Flight does not climb, Create Web persists, and Witch requires both bone and Scarecrow', () => {
  let s = at('farm-tower',{},['troll','gargoyle','spider-creature'],['dog-bone']);
  assert.match(act(s,'tower',ability('gargoyle'))[0],/window.s awfully small/);
  assert.equal(travel(s,'farm-study'),false);
  act(s,'tower',ability('spider-creature'));
  s = restore(s);
  assert.ok(farm(s).web);
  move(s,'farm-study');
  act(s,'witch');
  assert.ok(s.inventory.includes('dog-bone'));
  act(s,'witch',item('dog-bone'));
  assert.ok(!s.found.includes('witch') && s.inventory.includes('dog-bone'));
  s.found.push('living-scarecrow');
  act(s,'witch',item('dog-bone'));
  assert.ok(s.finished);
});

test('Chapter Four abilities use dedicated icons and mandatory hints omit optional discoveries', () => {
  const s = at('farm-woods',{womanGone:true},['living-scarecrow','spider-creature','medusa','witch']);
  assert.deepEqual(loadoutEntries(s,'ability').map(entry => entry.src),[
    './art/ability-scarecrow.webp','./art/ability-spider.webp','./art/ability-medusa.webp','./art/ability-witch.webp',
  ]);
  assert.doesNotMatch(hint(s),/mirror|spider|medusa|petrify|silk/i);
});
