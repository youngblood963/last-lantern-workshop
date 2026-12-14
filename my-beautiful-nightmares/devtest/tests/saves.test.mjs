import test from 'node:test';
import assert from 'node:assert/strict';
import { localKey, newGame } from '../world.mjs';
import { manualSlots, getSave, putSave, deleteSave, unlockMumbles, applyTutorialReward } from '../saves.mjs';

test('legacy saves migrate independently and chapter snapshots remain isolated', t => {
  const data = new Map();
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{
    configurable:true,
    value:{ getItem:key => data.get(key) ?? null, setItem:(key,value) => data.set(key,value) },
  });
  t.after(() => {
    if (previousStorage) Object.defineProperty(globalThis,'localStorage',previousStorage);
    else delete globalThis.localStorage;
  });

  const { chapter, ...legacy } = newGame();
  const opening = { ...legacy, room:'bedroom', dialogue:{ index:2, lines:[['Lottie','Hi.']] }, pending:'living-doll' };
  data.set(localKey,JSON.stringify(opening));
  data.set(`${localKey}-manual`,JSON.stringify(legacy));
  assert.equal(manualSlots,10);
  assert.deepEqual(getSave('auto').progress,{...opening,chapter});
  assert.deepEqual(getSave(1).progress,{...legacy,chapter});
  assert.equal(getSave('auto').timestamp,null);

  const later = {
    ...newGame(), room:'backyard', inventory:['light','key'], acquired:['music-left','music-right','music','flashlight','battery','light','key'],
    found:['living-doll','monster-under-the-bed','shadow-creature'], hints:{ door:2 },
    story:{ chapterOneComplete:true, endingReady:true, endingOffered:true, bedSeen:true }, finished:true,
  };
  assert.ok(putSave(10,'Chapter complete',later));
  assert.ok(putSave('auto','Autosave',newGame()));
  assert.equal(getSave('auto').progress.room,'street');
  assert.deepEqual(getSave(10).progress,later);
  assert.deepEqual(getSave(1).progress,{...legacy,chapter});
  assert.equal(getSave(10).name,'Chapter complete');
  assert.ok(Number.isFinite(Date.parse(getSave(10).timestamp)));

  assert.ok(deleteSave(1));
  assert.equal(getSave(1),null);
  assert.ok(data.has(`${localKey}-manual`));
  assert.equal(deleteSave('auto'),false);
  assert.ok(getSave('auto'));

  const existing = getSave(10).progress;
  applyTutorialReward(existing);
  assert.deepEqual(existing,later);
  unlockMumbles();
  unlockMumbles();
  applyTutorialReward(existing);
  applyTutorialReward(existing);
  assert.deepEqual(existing,{...later,found:[...later.found,'mumbles']});
  assert.deepEqual(getSave(10).progress,later);
  const tutorial = {...newGame(),tutorial:9,inventory:['repaired-bell']};
  applyTutorialReward(tutorial);
  assert.deepEqual(tutorial.found,[]);
  assert.equal(putSave(10,'Tutorial',tutorial),false);
  assert.deepEqual(getSave(10).progress,later);
  const farmSave = {
    ...newGame(), chapter:4, room:'farm-study', finished:true,
    story:{farm:{towerAccess:true,complete:true,spiderEncounters:{used:[],active:null,towerReached:true}}},
    inventory:['light','crowbar','worm'], acquired:['light','crowbar','worm'],
    found:['troll','living-scarecrow','witch','medusa'],
  };
  const farmRecord = {version:1,name:'Farm finished',timestamp:'2026-12-01T12:00:00Z',progress:farmSave};
  const expectedFarmRecord = {...farmRecord,progress:{...farmSave,inventory:['light']}};
  for (const slot of ['auto',8]) {
    const key = `llw-mbn-saves-v1:${slot}`;
    data.set(key,JSON.stringify(farmRecord));
    assert.deepEqual(getSave(slot),expectedFarmRecord);
    assert.deepEqual(JSON.parse(data.get(key)),expectedFarmRecord);
    assert.deepEqual(getSave(slot),expectedFarmRecord);
  }
  const inProgress = {...farmSave, finished:false, story:{farm:{...farmSave.story.farm,complete:false}}};
  assert.ok(putSave(9,'Farm in progress',inProgress));
  assert.deepEqual(getSave(9).progress,inProgress);

});
