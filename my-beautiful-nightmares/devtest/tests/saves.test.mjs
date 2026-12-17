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
  const opening = { ...legacy, room:'bedroom', dialogue:{ index:0, lines:[['Lottie','Hi.']], after:'living-doll' }, pending:'living-doll' };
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
  const expectedFarmRecord = {...farmRecord,progress:{...farmSave,story:{farm:{...farmSave.story.farm,narrativeVersion:1,permission:true,towerIntro:true}},inventory:['light']}};
  for (const slot of ['auto',8]) {
    const key = `llw-mbn-saves-v1:${slot}`;
    data.set(key,JSON.stringify(farmRecord));
    assert.deepEqual(getSave(slot),expectedFarmRecord);
    assert.deepEqual(JSON.parse(data.get(key)),{...farmRecord,progress:{...farmSave,inventory:['light']}});
    assert.deepEqual(getSave(slot),expectedFarmRecord);
  }
  const inProgress = {...farmSave, finished:false, story:{farm:{...farmSave.story.farm,complete:false}}};
  assert.ok(putSave(9,'Farm in progress',inProgress));
  assert.deepEqual(getSave(9).progress,{...inProgress,story:{farm:{...inProgress.story.farm,narrativeVersion:1,permission:true,towerIntro:true}}});

});

import {readProgress,advance,rooms,chapterForRoom} from '../world.mjs';
import {newCampaignTutorial} from '../campaign.mjs';
import {makeReplay,earnedDiscoveries,sanctuaryDiscoveries,mergeProfile,profileKey} from '../postgame.mjs';
import {motionPreference,setMotionPreference,initializeMotionPreference,motionPreferenceKey} from '../motion-preference.mjs';

test('PI-01: repair damaged dialogue cursors, keep pending reward uncommitted, retain exact source',t=>{
  const data=new Map();
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});
  t.after(()=>old?Object.defineProperty(globalThis,'localStorage',old):delete globalThis.localStorage);
  const restore=s=>readProgress(JSON.stringify(s));
  const base={...newGame(),room:'bedroom',pending:'living-doll',dialogue:{index:2,lines:[['Living Doll','You missed a note.']],after:'living-doll'}};
  for(const index of [2,-1,1.5,'0',null,undefined]){
    const s=restore({...base,dialogue:{...base.dialogue,index}});
    assert.equal(s.dialogue.index,0);assert.deepEqual(s.found,[]);assert.equal(s.pending,'living-doll');
    advance(s);assert.deepEqual(s.found,['living-doll']);assert.equal(s.pending,null);advance(s);assert.equal(s.found.length,1);
  }
  assert.equal(restore({...base,dialogue:{...base.dialogue,lines:[['Lottie']]}}),null);
  assert.equal(restore({...base,dialogue:null}),null);
  assert.equal(restore({...base,dialogue:{...base.dialogue,after:'ghost'}}),null);
  const record={version:1,name:'Damaged',timestamp:null,progress:base};
  const key='llw-mbn-saves-v1:2',backup='llw-mbn-saves-v1:recovery:2',raw=JSON.stringify(record);
  data.set(key,raw);assert.equal(getSave(2).progress.dialogue.index,0);assert.equal(data.get(backup),raw);assert.equal(data.get(key),raw);
  const damaged=JSON.stringify({...record,progress:{...base,dialogue:{...base.dialogue,lines:null}}});
  data.set(key,damaged);assert.equal(getSave(2),null);assert.equal(data.get(key),damaged);assert.equal(data.get(backup+':1'),damaged);
  assert.ok(putSave(2,'replacement',newGame()));assert.equal(data.get(backup+':1'),damaged);
  const tutorial=newCampaignTutorial(true);tutorial.dialogue={lines:[['Lottie','Hello.']],index:99};
  assert.ok(putSave(3,'Tutorial',tutorial));assert.equal(getSave(3).progress.dialogue.index,0);
  const memory={...newGame(),chapter:5,room:'carousel-rear',story:{workshop:{factoryLayout:2}},dialogue:{index:0,after:'five-memory',lines:[],sceneEffect:'five-puppet-memory'}};
  assert.equal(restore(memory).dialogue.after,'five-memory');
  const castle={...newGame(),chapter:6,room:'six-tower',story:{castle:{gameplayVersion:2}},dialogue:{index:99,after:'ghost',lines:[['Ghost','Hello.']]}};
  const recovered=restore(castle);assert.equal(recovered.dialogue.index,0);assert.equal(recovered.dialogue.after,'ghost');assert.deepEqual(recovered.found,[]);
});

test('PI-02: all room ownership boundaries, legacy chapter strings and carousel migration',()=>{
  const restore=s=>readProgress(JSON.stringify(s));
  for(const room of Object.keys(rooms)){
    const chapter=chapterForRoom(room);
    for(let n=1;n<=6;n++)if(n!==chapter)assert.equal(restore({...newGame(),chapter:n,room}),null,room+' '+n);
    const s={...newGame(),chapter:String(chapter),room,story:{castle:{gameplayVersion:2},workshop:{factoryLayout:2}}};
    assert.equal(restore(s)?.chapter,chapter,room);
  }
  for(const chapter of [true,[],{},0,7,1.5,'01','1.0','unknown'])assert.equal(restore({...newGame(),chapter}),null);
  assert.equal(restore({...newGame(),chapter:'5',room:'carousel'}).room,'marionette-stage');
  assert.equal(restore({...newGame(),chapter:undefined}).chapter,1);
});

test('PI-03/04: replay abilities are not permanent discoveries, canonical roster only',()=>{
  const storage={getItem:()=>null,setItem:()=>{}};
  const profile={unlocked:true,found:['mumbles']};
  const replay=makeReplay(6,profile),seed=new Set(replay.found);
  assert.ok(replay.found.includes('living-doll'));assert.ok(replay.found.includes('marionettist'));
  assert.deepEqual(sanctuaryDiscoveries(profile,replay.found,seed),['mumbles']);
  assert.deepEqual(earnedDiscoveries(replay.found,seed),[]);
  replay.found.push('ghost');
  assert.deepEqual(earnedDiscoveries(replay.found,seed),['ghost']);
  assert.deepEqual(mergeProfile(profile,earnedDiscoveries(replay.found,seed),false,storage).found,['mumbles','ghost']);
  assert.deepEqual(sanctuaryDiscoveries(profile,replay.found,seed),['mumbles','ghost']);
  const state=readProgress(JSON.stringify({...newGame(),found:['mumbles','mumbles',' Living Doll ','Doppelgänger','Wendigo','the-hollow-stag','not-a-monster',null,{}]}));
  assert.deepEqual(state.found,['mumbles','living-doll','doppelganger','the-hollow-stag']);
});

test('PI-05: migrate preference once, toggle independently of older save and replay',async()=>{
  const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  assert.equal(initializeMotionPreference(true,storage),true);
  assert.equal(motionPreference(false,storage),true);
  setMotionPreference(false,storage);
  assert.equal(initializeMotionPreference(true,storage),false);
  assert.equal(data.get(motionPreferenceKey),'off');
  const reload=await import('../motion-preference.mjs?test-reload');
  assert.equal(reload.motionPreference(true,storage),false);
  assert.equal(makeReplay(6,{unlocked:true,found:[]},reload.motionPreference(true,storage)).reduceMotion,false);
});
