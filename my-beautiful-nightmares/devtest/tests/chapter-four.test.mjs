import { openWorkshopContainer } from '../chapter-five.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, chapterLabel, hint, inspect, interaction, newGame, readProgress, travel } from '../world.mjs';
import { closeCrowSight, farm, silkVisible, startChapterFour } from '../chapter-four.mjs';
import { loadoutEntries } from '../loadout.mjs';
import { renderFarm } from '../render-farm.mjs';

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
  act(s,'gloves-box');
  assert.ok(openWorkshopContainer(s,'gloves-box'));
  move(s,'farm-road','farm-porch');
  assert.equal(travel(s,'farm-interior'),false);
  assert.match(act(s,'gracie',item('dog-bone'))[0],/don.t want to play with the bone/);
  assert.ok(s.inventory.includes('dog-bone'));
  move(s,'farm-backyard');
  assert.equal(travel(s,'farm-basement'),false);
  assert.equal(travel(s,'farm-interior'),false);
  assert.match(act(s,'cellar')[0],/locked/);
  act(s,'stick');
  move(s,'farm-woods');act(s,'woman',undefined,'talk');assert(farm(s).permission);move(s,'farm-backyard','farm-porch');
  act(s,'gracie',item('stick'));
  assert.ok(!s.inventory.includes('stick'));
  move(s,'farm-backyard','farm-interior');
  act(s,'shawl');
  move(s,'farm-basement');
  assert.equal(interaction(s,'bust','hand'),null);
  act(s,'farm-window');
  assert.equal(farm(s).cabinet,undefined);
  act(s,'bonnet');
  act(s,'worn-shoes');
  move(s,'farm-backyard');
  s = restore(s);
  assert.ok(farm(s).cellarUnlocked);
  move(s,'farm-basement','farm-interior','farm-porch','farm-road');
  act(s,'scarecrow',item('bonnet'));
  act(s,'scarecrow',item('work-gloves'));
  act(s,'scarecrow',item('worn-shoes'));
  assert.ok(s.found.includes('living-scarecrow'));
  move(s,'farm-porch','farm-backyard','farm-woods');
  assert.equal(travel(s,'farm-tower'),false);
  act(s,'woman',undefined,'talk');assert(farm(s).secondRequest);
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
  assert.match(act(s,'tower',ability('troll'))[0],/vines grow/);
  s = restore(s);
  assert.ok(farm(s).towerAccess && !farm(s).web);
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
    const woods = at('farm-woods',{permission:true,secondRequest:true},['troll','siren','living-scarecrow'],['shawl','wheelbarrow']);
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

test('barn encounters are spent separately and queue across visits and reloads', () => {
  for (const recruitedOn of ['initial','wheelbarrow','tower',null]) {
    let s = start(['troll','living-scarecrow'],['shawl']);
    Object.assign(farm(s),{permission:true,secondRequest:true});
    move(s,'farm-road','farm-barn');
    act(s,'wheelbarrow');
    s = restore(s);
    assert.ok(silkVisible(s));
    assert.equal(interaction(s,'silk','hand').tooltip,false);
    if (recruitedOn === 'initial') act(s,'silk');
    move(s,'farm-road','farm-barn');
    assert.equal(silkVisible(s),false);
    move(s,'farm-road','farm-porch','farm-backyard','farm-woods');
    act(s,'woman',item('wheelbarrow'));
    act(s,'woman',item('shawl'));
    move(s,'farm-tower','farm-woods','farm-backyard','farm-porch','farm-road');
    s = restore(s);
    for (const opportunity of ['wheelbarrow','tower']) {
      move(s,'farm-barn');
      s = restore(s);
      assert.equal(silkVisible(s),!s.found.includes('spider-creature'));
      if (silkVisible(s)) assert.equal(farm(s).spiderEncounters.active,opportunity);
      if (recruitedOn === opportunity) act(s,'silk');
      move(s,'farm-road');
    }
    move(s,'farm-barn');
    assert.equal(interaction(s,'silk','hand'),null);
    assert.equal(s.found.includes('spider-creature'),Boolean(recruitedOn));
  }
});

test('wheelbarrow return can be used before reaching the tower, regardless of delivery order', () => {
  for (const delivery of [['wheelbarrow','shawl'],['shawl','wheelbarrow']]) {
    const s = start(['troll','living-scarecrow'],['shawl','wheelbarrow']);
    Object.assign(farm(s),{permission:true,secondRequest:true});
    move(s,'farm-road','farm-barn','farm-road','farm-porch','farm-backyard','farm-woods');
    delivery.forEach(id => act(s,'woman',item(id)));
    move(s,'farm-backyard','farm-porch','farm-road','farm-barn');
    assert.equal(farm(s).spiderEncounters.active,'wheelbarrow');
    move(s,'farm-road','farm-barn');
    assert.equal(silkVisible(s),false);
    move(s,'farm-road','farm-porch','farm-backyard','farm-woods','farm-tower',
      'farm-woods','farm-backyard','farm-porch','farm-road','farm-barn');
    assert.equal(farm(s).spiderEncounters.active,'tower');
  }
});

test('Singing with partial delivery preserves both remaining encounters, including legacy saves', () => {
  let s = at('farm-woods',{barnVisits:3,spiderMissed:true,permission:true,secondRequest:true},['troll','siren','living-scarecrow'],['wheelbarrow']);
  act(s,'woman',item('wheelbarrow'));
  act(s,'woman',ability('siren'));
  move(s,'farm-tower');
  s = restore(s);
  move(s,'farm-woods','farm-backyard','farm-porch','farm-road','farm-barn');
  assert.equal(farm(s).spiderEncounters.active,'wheelbarrow');
  move(s,'farm-road','farm-barn');
  assert.equal(farm(s).spiderEncounters.active,'tower');
  move(s,'farm-road','farm-barn');
  assert.equal(silkVisible(s),false);
});

test('finale draws exactly the recruited monsters for every combination', () => {
  const cast = [
    ['living-scarecrow','farm-scarecrow'],
    ['spider-creature','farm-spider'],
    ['medusa','farm-medusa'],
    ['witch','farm-witch'],
  ];
  for (let mask = 0; mask < 16; mask++) {
    const recruited = cast.filter((_,i) => mask & (1 << i));
    const s = at('farm-study',{stew:true},recruited.map(([id]) => id));
    s.reduceMotion = true;
    const art = [];
    renderFarm(s,id => art.push(id));
    assert.deepEqual(art.filter(id => cast.some(([,sprite]) => sprite === id)).sort(),
      recruited.map(([,id]) => id).sort());
    assert.ok(art.includes('farm-lottie-stew') && art.includes('farm-stew-cauldron'));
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

test('both climbing solutions require a completed Crow Sight vision', () => {
  const atBarn = at('farm-barn',{womanGone:true,permission:true,secondRequest:true},['living-scarecrow','troll']);
  assert.match(hint(atBarn),/crow/i);
  for (const abilityId of ['troll','spider-creature']) {
    let s = at('farm-woods',{womanGone:true,permission:true,secondRequest:true},['living-scarecrow',abilityId]);
    move(s,'farm-tower');
    assert.match(hint(s),/crow/i);
    finish(s);
    assert.equal(inspect(s,'tower','hand',ability(abilityId)),'');
    assert.match(s.dialogue.lines[0][1],/crow/i); finish(s);
    assert.equal(farm(s).towerAccess,undefined);
    assert.equal(farm(s).web,undefined);
    assert.equal(travel(s,'farm-study'),false);
    closeCrowSight(s);
    assert.equal(farm(s).sawTower,undefined);
    move(s,'farm-woods');
    inspect(s,'distant-tower','hand',ability('living-scarecrow'));
    assert.equal(farm(s).sawTower,undefined);
    s = restore(s);
    closeCrowSight(s);
    assert.match(s.dialogue.lines[0][1],/Somebody actually lives/);
    finish(s);
    move(s,'farm-tower');
    assert.match(hint(s),/vines.*window/);
    finish(s);
    assert.match(act(s,'tower',ability(abilityId))[0],abilityId === 'troll' ? /vines grow/ : /ladder made of silk/);
    assert.equal(farm(s).web,abilityId === 'spider-creature');
    move(s,'farm-study');
  }
});

test('legacy study access survives loading without Crow Sight', () => {
  for (const [room, flags] of [['farm-study',{}],['farm-tower',{towerAccess:true}]]) {
    const s = restore(at(room,flags,['troll','living-scarecrow'],['dog-bone']));
    assert.equal(farm(s).sawTower,undefined);
    if (room === 'farm-study') move(s,'farm-tower');
    move(s,'farm-study');
    act(s,'witch',item('dog-bone'));
    assert.ok(s.finished);
  }
});

test('Flight does not climb, Create Web persists, and Witch requires both bone and Scarecrow', () => {
  let s = at('farm-tower',{sawTower:true},['troll','gargoyle','spider-creature'],['dog-bone']);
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
  const s = at('farm-woods',{womanGone:true,permission:true,secondRequest:true},['living-scarecrow','spider-creature','medusa','witch']);
  assert.deepEqual(loadoutEntries(s,'ability').map(entry => entry.src),[
    './art/ability-scarecrow.webp','./art/ability-spider.webp','./art/ability-medusa.webp','./art/ability-witch.webp',
  ]);
  assert.doesNotMatch(hint(s),/mirror|spider|medusa|petrify|silk/i);
});


test('the three Scarecrow items can be delivered in any order with a save between each handoff', () => {
  const ids = ['bonnet','work-gloves','worn-shoes'];
  for (const first of ids) {
    for (const second of ids.filter(id => id !== first)) {
      const order = [first,second,ids.find(id => id !== first && id !== second)];
      let s = at('farm-road',{},['troll'],ids);
      for (const [index,id] of order.entries()) {
        act(s,'scarecrow',item(id));
        assert.ok(!s.inventory.includes(id));
        assert.deepEqual(farm(s).scarecrowOutfit,order.slice(0,index+1));
        assert.equal(loadoutEntries(s,'ability').some(entry => entry.id === 'living-scarecrow'),index === 2);
        s = restore(s);
        move(s,'farm-porch','farm-road');
      }
      assert.equal(interaction(s,'scarecrow','talk'),null);
    }
  }
});

test('the outfit can be examined and spoken to without pickup, and handed-over items cannot be submitted again', () => {
  for (const [room,id] of [['farm-barn','gloves-box'],['farm-basement','worn-shoes']]) {
    const s = at(room);
    assert.ok(act(s,id,undefined,'eye').length);
    assert.ok(act(s,id,undefined,'talk').length);
    assert.ok(!s.inventory.includes(id));
    act(s,id);
    assert.ok(s.inventory.includes(id));
    assert.equal(loadoutEntries(s,'item')[0].src,`./art/item-${id}.webp?v=illustrated`);
    assert.equal(interaction(s,id,'hand'),null);
    const outfit = id === 'gloves-box' ? 'work-gloves' : id;
    if (id === 'gloves-box') assert.ok(openWorkshopContainer(s,id));
    s.room = 'farm-road';
    act(s,'scarecrow',item(outfit));
    s.inventory.push(outfit); // Simulate a redundant item in an imported save.
    assert.match(inspect(s,'scarecrow','hand',item(outfit)),/already gave/);
    assert.deepEqual(farm(s).scarecrowOutfit,[outfit]);
    assert.ok(!s.found.includes('living-scarecrow'));
  }
});

test('existing Scarecrow recruits retain Crow Sight and an old in-flight handoff retains the bonnet', () => {
  const recruited = restore(at('farm-barn',{},['troll','living-scarecrow']));
  assert.equal(interaction(recruited,'gloves-box','hand'),null);
  recruited.room = 'farm-basement';
  assert.equal(interaction(recruited,'worn-shoes','hand'),null);
  recruited.room = 'farm-woods';
  farm(recruited).womanGone = true;
  inspect(recruited,'distant-tower','hand',ability('living-scarecrow'));
  assert.equal(recruited.dialogue.sceneEffect,'farm-crow-sight');

  let pending = at('farm-road',{bonnetTaken:true},['troll'],['work-gloves','worn-shoes']);
  pending.acquired.push('bonnet');
  pending.dialogue = {after:'living-scarecrow',index:1,lines:[['Scarecrow','An old recruitment line.']]};
  pending = restore(pending);
  assert.equal(pending.dialogue,null);
  assert.deepEqual(farm(pending).scarecrowOutfit,['bonnet']);
  assert.ok(!pending.found.includes('living-scarecrow'));
  act(pending,'scarecrow',item('work-gloves'));
  assert.ok(!pending.found.includes('living-scarecrow'));
  act(pending,'scarecrow',item('worn-shoes'));
  assert.ok(pending.found.includes('living-scarecrow'));
});

test('the final dialogue keeps only the working flashlight and preserves progress', () => {
  const s = at('farm-study',{towerAccess:true,sawTower:true},['troll','living-scarecrow','medusa'],
    ['light','crowbar','worm','dog-bone']);
  assert.equal(inspect(s,'witch','hand',item('dog-bone')),'');
  while (s.dialogue.after === 'witch') advance(s);
  assert.deepEqual(s.inventory,['light','crowbar','worm']);
  assert.deepEqual(restore(s).inventory,s.inventory);
  const acquired = [...s.acquired];
  const found = [...s.found];
  finish(s);
  assert.deepEqual(s.inventory,['light']);
  assert.deepEqual(s.acquired,acquired);
  assert.deepEqual(s.found,found);
  assert.ok(s.finished && farm(s).complete && farm(s).towerAccess && farm(s).sawTower);
  assert.match(loadoutEntries(s,'item')[0].name,/Working Flashlight/);
});
