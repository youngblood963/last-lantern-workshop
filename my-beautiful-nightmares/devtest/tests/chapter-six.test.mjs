import assert from 'node:assert/strict';
import { test } from 'node:test';
import { castleLocations,castleStart,castleTravel,chapterSixRooms } from '../chapter-six.mjs';
test('all 17 castle scenes are reachable; every exit has a return route and in-bounds hotspot',()=>{
 assert.equal(Object.keys(chapterSixRooms).length,17);
 const seen=new Set(),todo=[castleStart];
 while(todo.length){const room=todo.shift();if(seen.has(room))continue;seen.add(room);
  for(const [destination,[direction,[x,y,w,h]]] of Object.entries(castleLocations[room].exits)){
   assert(castleLocations[destination].exits[room]);assert(['left','right','up','down'].includes(direction));
   assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100);
   assert.equal(castleTravel(room,destination),destination);todo.push(destination);
  }
 }
 assert.equal(seen.size,17);
 assert.equal(castleTravel(castleStart,'six-rooftop'),castleStart);
});


import { canStartChapterSix, startChapterSix } from '../chapter-six.mjs';
import { newGame, readProgress, chapterLabel, rooms, travel, interaction, inspect, hint, combine } from '../world.mjs';
import { getSave, putSave } from '../saves.mjs';

const completedFive=(finished=true,complete=true)=>({...newGame(),chapter:5,room:'funhouse',finished,
 found:['mumbles','living-doll','living-machine','marionettist','the-hollow-stag'],
 inventory:['light','crowbar','captured-slime','wire'],acquired:['light','crowbar','captured-slime','wire','glue'],
 story:{workshop:{factoryLayout:2,complete,slime:{status:'bottled'}}},hints:{prior:2}});

test('existing Chapter Five completion saves unlock Chapter Six, without replay or lost inventory',()=>{
 for(const [finished,complete] of [[true,true],[true,false],[false,true]]){
  const loaded=readProgress(JSON.stringify(completedFive(finished,complete)));
  assert(canStartChapterSix(loaded));const {inventory,found,acquired,hints}=structuredClone(loaded);
  assert(startChapterSix(loaded));assert.equal(loaded.chapter,6);assert.equal(loaded.room,castleStart);
  assert.equal(loaded.finished,false);assert.equal(loaded.dialogue,null);assert.equal(loaded.story.workshop.complete,true);
  assert.deepEqual(loaded.inventory,inventory);assert.deepEqual(loaded.found,found);assert.deepEqual(loaded.acquired,acquired);assert.deepEqual(loaded.hints,hints);
  assert(!canStartChapterSix(loaded));assert(!startChapterSix(loaded));
  assert.equal(chapterLabel(loaded),'Chapter Six — Home Before Midnight');
 }
 const unfinished=completedFive(false,false);const before=structuredClone(unfinished);
 assert(!startChapterSix(unfinished));assert.deepEqual(unfinished,before);
 const dialogue=completedFive();dialogue.dialogue={lines:[['Lottie','Wait']],index:0};assert(!startChapterSix(dialogue));
});

test('normal game travel reaches every castle room and saves each without triggering a finale',()=>{
 const s=completedFive();assert(startChapterSix(s));const found=[...s.found],items=[...s.inventory];const visited=new Set();let directed=0;
 function visit(room){assert.equal(s.room,room);visited.add(room);
  assert(rooms[room]);assert(!s.finished);assert.equal(s.dialogue,null);
  assert.deepEqual(readProgress(JSON.stringify(s)),s);
  assert.equal(interaction(s,'environment','eye'),null);assert.equal(inspect(s,'environment','eye'),'');hint(s);assert.equal(s.dialogue,null);
  assert.equal(combine(s,'wire','crowbar'),null);
  for(const next of Object.keys(castleLocations[room].exits)){
   assert(travel(s,next));directed++;
   if(!visited.has(next))visit(next);
   assert(travel(s,room));
  }
 }
 visit(castleStart);
 assert.equal(visited.size,17);assert.equal(directed,36);
 assert(!travel(s,'six-rooftop'));assert(!travel(s,'funhouse'));
 assert.deepEqual(s.inventory,items);assert.deepEqual(s.found,found);
});

test('autosave and manual slots load Chapter Six with the saved room and retained loadout',t=>{
 const data=new Map();const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});
 t.after(()=>{if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage;});
 const old=completedFive();assert(putSave(1,'Completed Five',old));const s=getSave(1).progress;
 assert(startChapterSix(s));assert(travel(s,'six-entrance'));assert(travel(s,'six-grand-hall'));
 assert(putSave('auto','Autosave',s));assert(putSave(2,'Castle Hall',s));
 assert.deepEqual(getSave('auto').progress,s);assert.deepEqual(getSave(2).progress,s);
 assert.equal(getSave(1).progress.chapter,5);assert(canStartChapterSix(getSave(1).progress));
 assert.equal(readProgress(JSON.stringify({...s,room:'street'})),null);
 assert.equal(readProgress(JSON.stringify({...s,chapter:5})),null);
});

import { forgePlaqueBounds, forgePlaqueDialogue, forgeCreditsTribute } from '../chapter-six.mjs';
import { advance, visibleTarget } from '../world.mjs';
test('Forge plaque is optional, Eye-only, repeatable and grants no progression or inventory',()=>{
 const s=completedFive(); startChapterSix(s);
 assert.equal(interaction(s,'forge-plaque','eye'),null);
 s.room='six-boiler';
 assert(visibleTarget(s,'forge-plaque'));
 for(const mode of ['hand','talk']) assert.equal(interaction(s,'forge-plaque',mode),null);
 for(const selection of [{type:'item',id:'light'},{type:'ability',id:'mumbles'}])
  assert.equal(interaction(s,'forge-plaque','eye',selection),null);
 const before=structuredClone(s);
 assert.equal(interaction(s,'forge-plaque','eye').kind,'examine');
 assert.equal(inspect(s,'forge-plaque','eye'),'');
 assert.deepEqual(s.dialogue.lines,[['You','Installed by Forge. Never serviced.'],['Lottie',"Well, I hope he knows what he's doing!"]]);
 assert.deepEqual(s.dialogue.lines,forgePlaqueDialogue);
 assert.equal(s.dialogue.after,null);
 assert.equal(travel(s,'six-kitchen'),false);
 advance(s);
 assert.deepEqual(readProgress(JSON.stringify(s)),s);
 advance(s);
 assert.deepEqual(s,before);
 inspect(s,'forge-plaque','eye');advance(s);advance(s);
 assert.deepEqual(s,before);
 assert(travel(s,'six-kitchen'));
 assert.equal(interaction(s,'forge-plaque','eye'),null);
 assert.equal(forgeCreditsTribute,'In recognition of Forge — who built the worlds we dreamed up.');
 const [x,y,w,h]=forgePlaqueBounds;
 assert(x>=0&&y>=0&&w>=8&&h>=8&&x+w<58&&y+h<=100);
});


test('castle entrance and tower arrows align with the double doors and bricked passage',()=>{
 assert.deepEqual(castleLocations['six-entrance'].exits['six-grand-hall'],['up',[49,43,17,34]]);
 assert.deepEqual(castleLocations['six-tower'].exits['six-rooftop'],['up',[69,14,13,30]]);
 assert.deepEqual(castleLocations['six-tower'].exits['six-caretaker'],['down',[41,80,17,19]]);
 assert.equal(castleTravel('six-caretaker','six-tower'),'six-tower');
 assert.equal(castleTravel('six-tower','six-rooftop'),'six-rooftop');
});


import { castleCharacters,castleCharacterSprites } from '../chapter-six.mjs';
test('castle characters have the approved initial locations and hidden monsters are not rendered or interactive',()=>{
 const s=completedFive();startChapterSix(s);
 const expected={'six-kitchen':['housekeeper','german-shepherd'],'six-study':['caretaker'],'six-tower':['ghost']};
 for(const room of Object.keys(castleLocations)){
  s.room=room;
  assert.deepEqual(castleCharacterSprites(s).map(p=>p.id),expected[room]??[]);
  for(const id of Object.keys(castleCharacters)){
   assert.equal(visibleTarget(s,id),false);
   assert.equal(interaction(s,id,'eye'),null);
   assert.equal(interaction(s,id,'hand'),null);
   assert.equal(interaction(s,id,'talk'),null);
  }
 }
 for(const id of ['abomination','hellhound','vampire']) assert.equal(castleCharacters[id].initial.visible,false);
 assert.equal(castleCharacters.abomination.ability,'Strength');
 assert.equal(castleCharacters.hellhound.ability,'Fire Breath');
 assert.equal(castleCharacters.vampire.ability,'Rejuvenation');
 assert.equal(castleCharacters.ghost.ability,'Invisibility / Phase');
 assert(castleCharacters.ghost.initial.grayscale);
});

test('future sleeping placements are exclusive and inert until explicitly selected, with valid scene bounds',()=>{
 const s=completedFive();startChapterSix(s);
 for(const room of ['six-caretaker','six-housekeeper']){
  s.room=room;assert.deepEqual(castleCharacterSprites(s),[]);
 }
 s.story.castle={characters:{caretaker:'sleeping',housekeeper:'sleeping','german-shepherd':'bedroom'}};
 for(const room of ['six-kitchen','six-study']){s.room=room;assert.deepEqual(castleCharacterSprites(s),[]);}
 s.room='six-caretaker';assert.deepEqual(castleCharacterSprites(s).map(p=>p.id),['caretaker']);
 s.room='six-housekeeper';assert.deepEqual(castleCharacterSprites(s).map(p=>p.id),['housekeeper','german-shepherd']);
 assert.deepEqual(castleCharacterSprites(readProgress(JSON.stringify(s))),castleCharacterSprites(s));
 s.story.castle.characters.caretaker='invalid';s.room='six-study';assert.equal(castleCharacterSprites(s)[0].id,'caretaker');
 for(const c of Object.values(castleCharacters)){
  for(const p of [c.initial,...Object.values(c.alternate??{})]){
   assert(Object.hasOwn(castleLocations,p.room));
   const [x,y,w,h]=p.bounds;assert(x>=0&&y>=0&&x+w<=100&&y+h<=100&&w>0&&h>0);
   for(const [,[a,b,c,d]] of Object.values(castleLocations[p.room].exits)){
    if(p.visible) assert(x+w<=a||a+c<=x||y+h<=b||b+d<=y,'sprite avoids navigation hotspot');
   }
  }
 }
});
