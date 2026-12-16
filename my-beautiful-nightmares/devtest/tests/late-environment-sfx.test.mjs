import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,inspect,advance,readProgress} from '../world.mjs';
import {lateCueSnapshot,lateInteractionCue,playEnvironmentalEffect,stopEnvironmentalEffect} from '../environment-sfx.mjs';
import {setSoundEnabled} from '../audio.mjs?v=independent-audio-1';
import {installGearboxPart} from '../chapter-five.mjs';
const A=id=>({type:'ability',id}), I=id=>({type:'item',id});
const fresh=(chapter,room,flags={},found=[],inventory=[])=>({...newGame(),chapter,room,story:chapter===5?{workshop:flags}:{castle:{gameplayVersion:2,...flags}},found,inventory:[...inventory],acquired:[...inventory],dialogue:null,finished:false});
function act(s,id,selection=null,mode='hand'){
 const before=lateCueSnapshot(s,id);
 const result=inspect(s,id,mode,selection);
 return mode==='hand'&&!result?lateInteractionCue(s,id,before,selection):null;
}
function drain(s){while(s.dialogue)advance(s);}
test('factory clearing, cabinetry and machinery cues reflect successful states only',()=>{
 for(const [room,id,choice,correct,expected] of [
  ['factory-rear','overgrowth',A('troll'),A('werewolf'),'branches'],
  ['factory-front','boards',A('troll'),A('zombie'),'branches'],
  ['factory-basement','cabinet',A('troll'),A('banshee'),'glass-shatter'],
  ['factory-basement','cabinet',A('troll'),I('screwdriver'),'ratchet']
 ]){
  const s=fresh(5,room,{brotherLeft:true},['troll','werewolf','zombie','banshee'],['screwdriver']);
  assert.equal(act(s,id,null,'eye'),null);drain(s);
  assert.equal(act(s,id,choice),null);drain(s);
  assert.equal(act(s,id,correct),expected);drain(s);
  assert.equal(act(s,id,correct),null);
 }
 const s=fresh(5,'factory-basement',{brotherLeft:true},[],['screwdriver','drive-chain','metal-cogwheel','winding-crank']);
 assert.equal(act(s,'machine',I('screwdriver')),'ratchet');
 assert.equal(act(s,'machine',I('screwdriver')),null);
 assert.equal(installGearboxPart(s,'metal-cogwheel','drive-chain'),false);
 assert.equal(installGearboxPart(s,'metal-cogwheel','metal-cogwheel'),true);
 assert.equal(installGearboxPart(s,'drive-chain','drive-chain'),true);
 assert.equal(act(s,'machine',I('winding-crank')),'ratchet');drain(s);
 assert.equal(act(s,'machine'),'mechanism');drain(s);
 assert.equal(act(s,'machine'),null);
});
test('castle cues trigger only once per change and retain alternative route protection',()=>{
 const scenarios=[
  ['six-side','doggie-door',{kitchenLocked:true,window:3},A('living-doll'),'doll-crawl'],
  ['six-side','doggie-door',{kitchenLocked:true,window:3},A('mumbles'),'ratchet'],
  ['six-grand-hall','front-door',{},null,'ratchet'],
  ['six-entrance','garden-gate',{},I('six-garden-key'),'key-turn'],
  ['six-upper','caretaker-door',{retired:true},I('six-bedroom-key'),'key-turn'],
  ['six-upper','housekeeper-door',{retired:true,dogIn:true},null,'door-close'],
  ['six-boiler','boiler-control',{retired:true,dogSecured:true},null,'ratchet'],
  ['six-study','contraption',{dogSecured:true,bathDone:true},A('living-machine'),'mechanism'],
  ['six-caretaker','stone-button',{button:true},null,'stone-slide'],
  ['six-boiler','basement-wall',{storageFound:true},A('banshee'),'masonry'],
  ['six-garden','soil',{},A('monster-under-the-bed'),'dig-earth'],
  ['six-tower','tapestry',{},A('werewolf'),'cloth-tear'],
  ['six-tower','brick-wall',{torn:true},A('abomination'),'masonry']
 ];
 const found=['ghost','living-machine','living-doll','mumbles','banshee','monster-under-the-bed','werewolf','abomination','shadow-creature'];
 for(const [room,id,flags,selection,cue] of scenarios){
  const s=fresh(6,room,flags,found,['six-garden-key','six-bedroom-key']);
  assert.equal(act(s,id,null,'eye'),null,id);drain(s);
  assert.equal(act(s,id,selection),cue,id);drain(s);
  const restored=readProgress(JSON.stringify(s));
  assert.equal(act(restored,id,selection),null,id+' revisit');
 }
 const hidden=fresh(6,'six-boiler',{},found);
 assert.equal(act(hidden,'basement-wall',A('banshee')),null);
 assert(!hidden.story.castle.storageOpen);
 const shadow=fresh(6,'six-upper',{retired:true},found);
 assert.equal(act(shadow,'caretaker-door',A('shadow-creature')),null);
 const premature=fresh(6,'six-side',{kitchenLocked:true,window:1},found);
 assert.equal(act(premature,'doggie-door',A('living-doll')),null);
});
test('new one-shot channel stops preceding effects and respects the existing sound switch',()=>{
 globalThis.window={};
 const clips=[];
 globalThis.Audio=class extends EventTarget{
  constructor(src){super();this.src=src;this.playCount=0;this.pauseCount=0;clips.push(this);}
  play(){this.playCount++;return Promise.resolve();}
  pause(){this.pauseCount++;this.dispatchEvent(new Event('pause'));}
 };
 setSoundEnabled(true);
 playEnvironmentalEffect('ratchet');
 playEnvironmentalEffect('ratchet');
 assert.equal(clips.length,2);
 assert.equal(clips[0].pauseCount,1);
 assert.equal(clips[1].playCount,1);
 assert(clips[1].volume<.65);
 playEnvironmentalEffect('mechanism');
 assert.equal(clips[1].pauseCount,1);
 setSoundEnabled(false);
 assert.equal(clips[2].pauseCount,1);
 playEnvironmentalEffect('glass-shatter');
 assert.equal(clips.length,3);
 setSoundEnabled(true);
 playEnvironmentalEffect('dig-earth');
 assert.equal(clips.at(-1).volume,.65*.60);
 stopEnvironmentalEffect();
 assert(clips.at(-1).pauseCount>0);
});
