import test from 'node:test';
import assert from 'node:assert/strict';
import { itemClass, itemDefinitions, rooms, roster, mainIds, newGame, restore, inspect, combine, travel, visibleTarget, advance, interaction, porchOpen, hint } from '../world.mjs';

const item = id => ({ id,type:'item' });
const ability = id => ({ id,type:'ability' });
const settle = state => { while (state.dialogue) advance(state); };
const use = (state,target,selected,cursor = target === 'lottie' || target === 'neighbor' ? 'talk' : 'hand') => { const feedback = inspect(state,target,cursor,selected); settle(state); return feedback; };
const save = state => restore(JSON.stringify(state));
function visit(s,...route) { for (const room of route) assert.equal(travel(s,room),true,room); }

function main(s,reverse = false) {
  use(s,'lottie');
  visit(s,'yard','living','basement');
  use(s,'box'); use(s,'box');
  assert.deepEqual(s.inventory,['music-left']);
  visit(s,'living');
  use(s,'book');
  s = save(s);
  assert.equal(combine(s,...(reverse ? ['music-right','music-left'] : ['music-left','music-right'])),'music');
  assert.deepEqual(s.inventory,['music']);
  visit(s,'bedroom');
  use(s,'flashlight');
  assert.ok(use(s,'shelf',item('flashlight')));
  assert.equal(s.found.length,0);
  inspect(s,'shelf','hand',item('music'));
  assert.equal(s.found.length,0);
  assert.deepEqual(s.inventory,['flashlight']);
  s = save(s);
  assert.deepEqual(s.inventory,['flashlight']);
  settle(s);
  assert.deepEqual(s.found,[mainIds.doll]);
  visit(s,'living');
  assert.ok(use(s,'couch',item('flashlight')));
  use(s,'couch',ability(mainIds.doll));
  assert.equal(combine(s,...(reverse ? ['flashlight','battery'] : ['battery','flashlight'])),'light');
  assert.deepEqual(s.inventory,['light']);
  visit(s,'kitchen');
  use(s,'jar');
  visit(s,'living','bedroom');
  assert.equal(inspect(s,'bed','hand',item('cookie')),'');
  assert.deepEqual(s.dialogue.lines,[['Lottie','It’s too dark to see who’s under there.']]);
  assert.equal(s.pending,null);
  settle(s);
  assert.equal(s.found.length,1);
  assert.deepEqual(s.inventory,['light','cookie']);
  use(s,'bed',item('light'));
  inspect(s,'bed','hand',item('cookie'));
  assert.deepEqual(s.inventory,['light']);
  s = save(s);
  assert.deepEqual(s.inventory,['light']);
  settle(s);
  use(s,'bed',item('cookie'));
  assert.deepEqual(s.found,[mainIds.doll,mainIds.bed]);
  assert.deepEqual(s.inventory,['light']);
  visit(s,'living','kitchen','backyard');
  assert.ok(use(s,'soil',ability(mainIds.doll)));
  use(s,'soil',ability(mainIds.bed));
  use(s,'soil',ability(mainIds.bed));
  assert.equal(s.story.endingReady,true);
  assert.deepEqual(s.inventory,['light','key']);
  return s;
}
function shadow(s) {
  s.room = 'street';
  assert.ok(use(s,'shadow',item('key')));
  assert.ok(s.inventory.includes('key'));
  assert.equal(s.shadow,0);
  use(s,'shadow',item('light'));
  assert.equal(visibleTarget(s,'shadow'),false);
  s = save(s);
  visit(s,'yard');
  use(s,'shadow',item('light'));
  assert.equal(visibleTarget(s,'shadow'),false);
  visit(s,'backyard');
  use(s,'shadow',item('light'));
  assert.ok(s.found.includes(mainIds.shadow));
  assert.equal(s.shadow,3);
  return s;
}
function double(s) {
  s.room = 'street';
  visit(s,'porch');
  use(s,'knock'); assert.equal(s.story.ask,1);
  use(s,'neighbor');
  assert.equal(s.door,false);
  use(s,'knock'); assert.equal(s.story.ask,2);
  use(s,'neighbor');
  s = save(s);
  use(s,'knock'); assert.equal(s.door,false);
  s = save(s);
  use(s,'knock'); assert.equal(s.door,true);
  visit(s,'street','porch');
  s = save(s);
  assert.equal(visibleTarget(s,'elbow'),true);
  use(s,'elbow');
  assert.equal(visibleTarget(s,'elbow'),false);
  assert.ok(s.found.includes(mainIds.double));
  return s;
}
test('canonical roster and return routes',() => {
  assert.equal(Object.keys(rooms).length,66);
  assert.equal(new Set(roster.flat()).size,24);
  for (const [room,[,,neighbors]] of Object.entries(rooms))
    for (const neighbor of neighbors) {
      if (room === 'casket' || neighbor === 'street') continue;
      if (room === 'farm-barn' && neighbor === 'farm-porch') continue;
      if (room === 'farm-backyard' && neighbor === 'farm-interior') continue;
      assert.ok(rooms[neighbor][2].includes(room));
    }
});
test('complete main path with two monsters and no neighbor interaction',() => {
  const state = main(newGame());
  assert.equal(state.found.length,2);
  assert.equal(state.knocks,0);
});
test('combine in reverse order and recover saves during discovery',() => main(newGame(),true));
test('Shadow Creature independently gives a three-monster ending',() => assert.equal(shadow(main(newGame())).found.length,3));
test('Doppelgänger is available during the main story without the cookie clue',() => {
  const state = double(newGame());
  assert.deepEqual(state.inventory,[]);
  assert.deepEqual(state.found,[mainIds.double]);
});
test('Doppelgänger independently gives a three-monster ending',() => assert.equal(double(main(newGame())).found.length,3));
test('both optional discoveries and all four abilities persist',() => {
  const state = save(double(shadow(main(newGame()))));
  assert.deepEqual(state.found,Object.values(mainIds));
  state.finished = true;
  assert.equal(travel(state,'street'),false);
  assert.ok(state.inventory.includes('key'));
});
test('hints move from cryptic to direct without revealing optional encounters',() => {
  const state = newGame();
  use(state,'lottie');
  hint(state,'talk');
  const cryptic = state.dialogue.lines[0][1];
  settle(state);
  hint(state,'talk');
  assert.notEqual(state.dialogue.lines[0][1],cryptic);
  assert.match(state.dialogue.lines[0][1],/storage box/);
  const complete = main(newGame());
  hint(complete,'talk'); settle(complete); hint(complete,'talk');
  assert.match(complete.dialogue.lines[0][1],/finish Chapter One/);
});
test('invalid saves, wrong variants and forged ability state are handled',() => {
  assert.deepEqual(restore('{'),newGame());
  const state = newGame();
  state.room = 'backyard';
  assert.equal(visibleTarget(state,'shadow'),false);
  assert.equal(inspect(state,'soil','hand',ability(mainIds.bed)),'');
  assert.equal(state.inventory.length,0);
  assert.equal(combine(state,'flashlight','battery'),null);
});

test('the crossed-arm hotspot works during the fourth knock and after reloading',() => {
  const fresh = newGame();
  visit(fresh,'porch');
  for (let i = 0; i < 2; i++) {
    use(fresh,'knock');
    assert.equal(visibleTarget(fresh,'elbow'),false);
    use(fresh,'neighbor');
  }
  use(fresh,'knock');
  inspect(fresh,'knock','hand');
  const restored = save(fresh);
  assert.ok(restored.dialogue);
  assert.equal(visibleTarget(restored,'elbow'),true);
  inspect(restored,'elbow','hand');
  assert.equal(restored.pending,mainIds.double);
  assert.equal(visibleTarget(restored,'elbow'),false);
  settle(restored);
  assert.deepEqual(restored.found,[mainIds.double]);
});


test('cursor rules protect pickups, examination, and story dialogue in the engine', () => {
  const state = newGame();
  for (const cursor of ['eye','hand','talk']) {
    const opening = newGame();
    assert.equal(interaction(opening,'lottie',cursor).label,'Talk to Lottie');
    inspect(opening,'lottie',cursor);
    assert.deepEqual(opening.dialogue.lines[0],['Lottie','Oh! You can see me.']);
    settle(opening);
    assert.equal(opening.intro,true);
    assert.equal(interaction(opening,'lottie',cursor),null);
  }
  for (const [room,target] of [['basement','box'],['living','book'],['bedroom','flashlight'],['kitchen','jar']]) {
    state.room = room;
    inspect(state,target,'eye');
    assert.equal(state.dialogue.lines[0][0],'You');
    settle(state);
    assert.equal(interaction(state,target,'talk'),null);
    inspect(state,target,'talk');
    assert.equal(state.dialogue,null);
    assert.deepEqual(state.inventory,[]);
  }
  state.room = 'bedroom';
  assert.equal(interaction(state,'shelf','talk'),null);
  for (const cursor of ['eye','hand']) {
    inspect(state,'shelf',cursor);
    assert.deepEqual(state.dialogue.lines,[
      ['You','One of the dolls seems to watch you.'],
      ['Lottie','Nobody sings her little song anymore.'],
    ]);
    settle(state);
  }
  use(state,'flashlight');
  assert.deepEqual(state.inventory,['flashlight']);
});

test('Neighbor requests are neutral until Talk begins the appropriate dialogue', () => {
  const state = {...newGame(),room:'porch'};
  inspect(state,'knock','talk');
  assert.equal(state.knocks,0);
  for (const [request,answer] of [[/cookies/,/SCRAM/],[/flashlight/,/get out of here/]]) {
    use(state,'knock');
    assert.equal(interaction(state,'neighbor','talk').label,'Talk to Neighbor');
    use(state,'neighbor',undefined,'eye');
    inspect(state,'neighbor','hand');
    assert.equal(state.dialogue,null);
    assert.equal(porchOpen(state),true);
    inspect(state,'neighbor','talk');
    assert.match(state.dialogue.lines[0][1],request);
    assert.match(state.dialogue.lines[1][1],answer);
    settle(state);
    assert.equal(porchOpen(state),false);
  }
  assert.deepEqual(state.inventory,[]);
});

test('Pinch rejects Eye, Talk and an active item, even during the fourth-knock bark', () => {
  const state = {...newGame(),room:'porch',knocks:3,inventory:['cookie']};
  inspect(state,'knock','hand');
  for (const cursor of ['eye','talk','hand']) {
    const selected = cursor === 'hand' ? item('cookie') : undefined;
    inspect(state,'elbow',cursor,selected);
    assert.equal(interaction(state,'elbow',cursor,selected),null);
    assert.equal(state.pending,null);
    assert.equal(state.dialogue.lines[0][0],'Neighbor');
  }
  inspect(state,'elbow','hand');
  assert.equal(state.pending,mainIds.double);
});

test('A held item or ability requires Hand and must actually be owned', () => {
  const state = {...newGame(),room:'bedroom',inventory:['light']};
  for (const cursor of ['eye','talk']) inspect(state,'bed',cursor,item('light'));
  inspect(state,'bed','hand',ability('light'));
  assert.equal(state.story.bedSeen,undefined);
  use(state,'bed',item('light'));
  assert.equal(state.story.bedSeen,true);
  state.room = 'living';
  inspect(state,'couch','hand',ability(mainIds.doll));
  assert.deepEqual(state.inventory,['light']);
  state.found.push(mainIds.doll);
  use(state,'couch',ability(mainIds.doll));
  assert.deepEqual(state.inventory,['light','battery']);
});

test('Doppelgänger departs only after recruitment and exit, including legacy saves', () => {
  const state = {...newGame(),room:'porch',knocks:4,door:true};
  visit(state,'street','porch');
  assert.equal(porchOpen(state),true);
  inspect(state,'elbow','hand');
  const recruitInProgress = save(state);
  assert.equal(travel(recruitInProgress,'street'),false);
  assert.equal(recruitInProgress.story.doubleDeparted,undefined);
  assert.deepEqual(recruitInProgress.found,[]);
  settle(recruitInProgress);
  const recruited = save(recruitInProgress);
  assert.equal(porchOpen(recruited),true);
  assert.deepEqual(recruited.found,[mainIds.double]);
  visit(recruited,'street','porch');
  const returned = save(recruited);
  assert.equal(returned.story.doubleDeparted,true);
  assert.equal(porchOpen(returned),false);
  for (const target of ['elbow','neighbor','knock']) assert.equal(visibleTarget(returned,target),false);
  assert.deepEqual(returned.found,[mainIds.double]);
  const legacy = save({...recruited,room:'street',door:true,story:{}});
  visit(legacy,'porch');
  assert.equal(porchOpen(legacy),false);
});

test('All rooms offer unique, repeatable Eye scenery examinations', () => {
  const descriptions = new Set();
  for (const [room,[label,,,description]] of Object.entries(rooms)) {
    // Chapter Six currently provides unrestricted navigation, not scenery dialogue.
    if (room.startsWith('six-')) {
      const state = {...newGame(),chapter:6,room,story:{castle:{storageLit:true}}};
      assert.equal(interaction(state,'environment','eye'),null);
      continue;
    }
    const state = {...newGame(),room};
    const original = structuredClone(state);
    assert.ok(description && !descriptions.has(description));
    descriptions.add(description);
    assert.equal(interaction(state,'environment','hand'),null);
    assert.equal(interaction(state,'environment','talk'),null);
    assert.deepEqual(interaction(state,'environment','eye'),{kind:'examine',label:`Examine ${label}`});
    for (let attempt = 0; attempt < 2; attempt++) {
      inspect(state,'environment','eye');
      assert.deepEqual(state.dialogue.lines,[['You',description]]);
      assert.equal(interaction(state,'environment','eye'),null);
      settle(state);
      assert.deepEqual(state,original);
    }
  }
});

test('legacy music is removed only once its puzzle has succeeded', () => {
  const state = {...newGame(),room:'bedroom',inventory:['music','light'],acquired:['music','light']};
  assert.deepEqual(save(state).inventory,['music','light']);
  assert.equal(combine(state,'music','light'),null);
  assert.deepEqual(state.inventory,['music','light']);
  inspect(state,'shelf','hand',item('music'));
  // Simulate a save made by the old release during the recruitment dialogue.
  state.inventory.unshift('music');
  assert.deepEqual(save(state).inventory,['light']);
  settle(state);
  const completed = save(state);
  assert.deepEqual(completed.inventory,['light']);
  assert.deepEqual(completed.found,[mainIds.doll]);
  assert.deepEqual(completed.acquired,['music','light']);
  assert.equal(itemDefinitions.light.classification,itemClass.reusableTool);
  assert.equal(itemDefinitions.music.classification,itemClass.consumableQuest);
});

test('the couch battery is a single reward shared by Small Spaces and Shrink', () => {
  for (const first of [mainIds.doll,'mumbles']) {
    const second = first === 'mumbles' ? mainIds.doll : 'mumbles';
    let state = {...newGame(),room:'living',intro:true,found:[mainIds.doll,'mumbles'],
      inventory:['flashlight'],acquired:['flashlight'],hints:{couch:true}};
    hint(state);
    assert.match(state.dialogue.lines[0][1],/Shrink or the Living Doll’s Small Spaces/);
    settle(state);
    inspect(state,'couch','hand',ability(first));
    assert.equal(state.dialogue.lines[0][0], first === 'mumbles' ? 'Mumbles' : 'Living Doll');
    assert.equal(state.dialogue.sceneEffect, first === 'mumbles' ? 'mumbles-couch' : 'doll-crawl');
    state = save(state);
    settle(state);
    assert.deepEqual(state.inventory,['flashlight','battery']);
    assert.equal(combine(state,'flashlight','battery'),'light');
    assert.ok(use(state,'couch',ability(second)));
    assert.deepEqual(state.inventory,['light']);
    assert.equal(state.acquired.filter(id => id === 'battery').length,1);
  }
});

test('Mumbles can retrieve the battery before the Living Doll is recruited', () => {
  const state = {...newGame(),room:'living',intro:true,found:['mumbles'],
    inventory:['flashlight','music'],acquired:['flashlight','music'],hints:{couch:true}};
  hint(state);
  assert.match(state.dialogue.lines[0][1],/favorite tune/);
  settle(state);
  use(state,'couch',ability('mumbles'));
  visit(state,'bedroom');
  use(state,'shelf',item('music'));
  assert.deepEqual(state.found,['mumbles',mainIds.doll]);
  assert.deepEqual(state.inventory,['flashlight','battery']);
});

