import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {environmentalMotions,phaseWalkEffect} from '../environmental-motion.mjs';
import {inspect,newGame,readProgress,advance} from '../world.mjs';
const seed=(room,found,castle,bag=[])=>({...newGame(),chapter:6,room,found,story:{castle:{gameplayVersion:2,...castle}},inventory:[...bag],acquired:[...bag],intro:true});
const drain=s=>{while(s.dialogue)advance(s)};
test('each environmental foreground, character and fallback is a tracked asset',()=>{
 for(const [id,m] of Object.entries(environmentalMotions)){
  for(const art of [m.actor,m.scene+'.webp',m.prop&&m.prop.art+'.webp',m.fallback].filter(Boolean)) assert(existsSync(new URL('../art/'+art,import.meta.url)),id+': '+art);
  assert(m.mask||m.prop?.mask);assert(m.duration>0);assert.equal(m.start.length,4);assert.equal(m.end.length,4);
 }
});
for(const item of ['six-dog-ball','six-dog-biscuit'])test('ordinary '+item+' dog entry commits without trapping, even after reload',()=>{
 const s=seed('six-upper',[],{retired:true},[item]);inspect(s,'housekeeper-door','hand',{type:'item',id:item});
 assert.equal(s.dialogue.sceneEffect,'six-dog-entry');assert(s.story.castle.dogIn);assert(!s.story.castle.dogSecured);
 assert.equal(s.inventory.includes(item),item==='six-dog-ball');
 const loaded=readProgress(JSON.stringify(s));drain(loaded);assert(!loaded.story.castle.dogSecured);
 inspect(loaded,'housekeeper-door','hand');assert(loaded.story.castle.dogSecured);
});
test('Phase Walk visual requires actual transition, never creates or opens storage',()=>{
 const s=seed('six-boiler',['ghost'],{storageFound:true});const prior=structuredClone(s);
 inspect(s,'basement-wall','hand',{type:'ability',id:'ghost'});
 assert.equal(phaseWalkEffect(prior,s,'basement-wall','ghost'),'six-phase-walk');
 assert.equal(s.room,'six-storage');assert(s.story.castle.storageVisited);assert(!s.story.castle.storageOpen);
 assert.equal(phaseWalkEffect(prior,prior,'basement-wall','ghost'),null);
 assert.equal(phaseWalkEffect(prior,s,'basement-wall','banshee'),null);
 assert.equal(readProgress(JSON.stringify(s)).room,'six-storage');
});
test('spiders and boiler retain the same bathroom outcome; chase remains its original effect',()=>{
 for(const alt of [false,true]){
  const s=seed(alt?'six-upper':'six-boiler',['spider-creature'],{retired:true,dogIn:true,dogSecured:true});
  inspect(s,alt?'bathroom-door':'boiler-control','hand',alt?{type:'ability',id:'spider-creature'}:null);
  assert.equal(s.dialogue.sceneEffect,alt?'six-spiders':'six-boiler');drain(s);assert(s.story.castle.bathDone);
 }
 const s=seed('six-upper',['hellhound'],{retired:true});
 inspect(s,'housekeeper-door','hand',{type:'ability',id:'hellhound'});
 assert.equal(s.dialogue.sceneEffect,'six-furry-friends');assert(!s.story.castle.dogSecured);
});
