import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {voiceAssets} from '../voice-assets.mjs';
import {farmPermission,farmSecondRequest,farmThanks} from '../final-narrative.mjs';
import {newGame,advance,inspect} from '../world.mjs';
import {startChapterFour,farm} from '../chapter-four.mjs';
const archive=new URL('../../../docs/audio-archive/old-woman-final-batch-two/',import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('manifest.json',archive)));
const isWoman=r=>r.speaker==='Old Woman'||r.speaker==='Elderly Woman';
const key=([speaker,text])=>speaker+'\0'+text;
const mapped=new Map(voiceAssets.filter(isWoman).map(r=>[key([r.speaker,r.text]),r]));
test('Alice is the only active Old Woman voice; ten exact checksummed recordings and four retired originals',()=>{
 assert.equal(mapped.size,10);assert.equal(voiceAssets.filter(isWoman).length,10);assert.equal(manifest.recordings.length,10);
 assert.equal(manifest.voiceId,'Xb7hH8MSUJpSbSDYk0k2');assert.equal(manifest.totalCredits,466.5);assert.equal(manifest.finalAvailableCredits,5196);
 assert.equal(new Set(manifest.recordings.map(r=>r.sha256)).size,10);
 for(const r of manifest.recordings){
  assert.ok(r.alignmentVerified);assert.equal(r.voiceId,manifest.voiceId);
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(new URL(r.filename,archive))).digest('hex'),r.sha256);
  const a=mapped.get(key([r.speaker,r.text]));
  assert.equal(a.file,r.r2Url);assert.equal(a.generationId,r.generationId);assert.equal(a.voiceId,manifest.voiceId);
 }
 for(const r of manifest.retiredMappings)assert.ok(!voiceAssets.some(a=>a.generationId===r.generationId||a.file===r.file));
 assert.equal(manifest.retiredMappings.length,4);
 assert.equal([...farmPermission,...farmSecondRequest,...farmThanks].filter(l=>l[0]==='Old Woman').length,7);
 assert.ok([...farmPermission,...farmSecondRequest,...farmThanks].filter(l=>l[0]==='Old Woman').every(l=>mapped.has(key(l))));
});
test('native farmhouse interactions cover every Alice key, both delivery orders, repeat questions and the silent singing alternate',()=>{
 const seen=new Set();
 const finish=s=>{while(s.dialogue)advance(s)};
 const state=(flags={},found=['troll'],inventory=[])=>{
  const s={...newGame(),chapter:3,room:'under-bridge',finished:true,found,inventory,acquired:[...inventory],story:{cathedral:{complete:true}}};
  startChapterFour(s);finish(s);s.room='farm-woods';Object.assign(farm(s),flags);return s;
 };
 const act=(s,selection,mode='hand')=>{
  assert.equal(inspect(s,'woman',mode,selection),'');
  for(const line of s.dialogue?.lines??[])if(isWoman({speaker:line[0]})){assert.ok(mapped.has(key(line)),line[1]);seen.add(key(line));}
  finish(s);
 };
 const initial=state();act(initial,undefined,'talk');assert.ok(farm(initial).permission);
 for(const order of [['shawl','wheelbarrow'],['wheelbarrow','shawl']]){
  const s=state({permission:true},['troll','living-scarecrow'],['shawl','wheelbarrow']);
  act(s,undefined,'talk');assert.ok(farm(s).secondRequest);act(s,undefined,'talk');
  act(s,{type:'item',id:order[0]});act(s,undefined,'talk');
  act(s,{type:'item',id:order[1]});assert.ok(farm(s).womanGone);
 }
 const s=state({permission:true,secondRequest:true},['troll','living-scarecrow','siren'],['shawl','wheelbarrow']);
 act(s,{type:'ability',id:'siren'});assert.ok(farm(s).womanGone);assert.deepEqual(s.inventory,['shawl','wheelbarrow']);
 assert.equal(seen.size,10);
});
test('actual voice module resolves Alice for both speaker labels, respects mute, and never uses the original voice',async()=>{
 const played=[];
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.Audio=class extends EventTarget {constructor(url){super();this.src=url;this.volume=1;played.push(this)}play(){this.dispatchEvent(new Event('playing'));return Promise.resolve()}pause(){this.dispatchEvent(new Event('pause'))}removeAttribute(){}load(){}};
 const voice=await import('../voice.mjs?v=old-woman-test');
 for(const r of manifest.recordings){voice.syncDialogueVoice({lines:[[r.speaker,r.text]],index:0});assert.equal(played.at(-1).src,r.r2Url);assert.equal(played.at(-1).volume,.8)}
 const old=manifest.retiredMappings.find(r=>r.text.startsWith('That’s everything'));
 const n=played.length;voice.syncDialogueVoice({lines:[[old.speaker,old.text]],index:0});assert.equal(played.length,n);
 voice.setVoiceEnabled(false);voice.syncDialogueVoice({lines:[[manifest.recordings[0].speaker,manifest.recordings[0].text]],index:0});assert.equal(played.length,n);
 voice.clearDialogueVoice();
});
