import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {voiceAssets} from '../voice-assets.mjs';
const archive=process.env.MBN_GHOST_ARCHIVE??path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../docs/audio-archive/chapter-six-ghost/manifest.json');
const manifest=JSON.parse(fs.readFileSync(archive,'utf8'));
const source=fs.readFileSync(new URL('../chapter-six.mjs',import.meta.url),'utf8');
const current=source.match(/export const ghostDialogue=\[([\s\S]*?)\n\];/)[1];
const lines=[...current.matchAll(/\['Ghost',('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")\]/g)].map(m=>m[1].slice(1,-1));
test('all five Ghost unique clips match Chapter Six dialogue',()=>{
 assert.equal(lines.length,5);
 assert.deepEqual(manifest.recordings.map(r=>r.text),lines);
 const clips=voiceAssets.filter(r=>r.speaker==='Ghost');
 assert.equal(clips.length,8); // five unchanged originals plus three alternate Ghost lines
 for(const r of manifest.recordings){
  assert.equal(r.model,'eleven_v4');assert.ok(r.alignmentVerified);
  assert.equal(r.prompt.replace(/^(?:\[[^\]]+\]\s*)+/,''),r.text);
  assert.equal(clips.find(a=>a.text===r.text).file,r.r2Url);
  assert.ok(r.r2Url.includes(r.sha256));
 }
});
test('all five recordings dispatch with voice controls preserved',async()=>{
 const oldAudio=globalThis.Audio,oldStorage=globalThis.localStorage;let plays=[];
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.Audio=class{constructor(url){this.src=url;}addEventListener(){}pause(){}removeAttribute(){}load(){}play(){plays.push(this.src);return Promise.resolve();}};
 try{const voice=await import('../voice.mjs?v=ghost-voice-test');
 for(const r of manifest.recordings){voice.syncDialogueVoice({lines:[['Ghost',r.text]],index:0});assert.equal(plays.at(-1),r.r2Url);}
 assert.equal(plays.length,5);
 voice.setVoiceEnabled(false);voice.syncDialogueVoice({lines:[['Ghost',lines[0]]],index:0});assert.equal(plays.length,5);
 voice.setVoiceEnabled(true);voice.syncDialogueVoice({lines:[['You',lines[0]]],index:0});assert.equal(plays.length,5);voice.clearDialogueVoice();
 }finally{globalThis.Audio=oldAudio;globalThis.localStorage=oldStorage;}
});

// Owner-approved alternate branch: exactly four additions, all archive-backed.
test('alternate Ghost conversation uses the four exact recordings and retains the common ending',async()=>{
 const {ghostDialogue,ghostDialogueWithoutBanshee}=await import('../chapter-six.mjs');
 const {createHash}=await import('node:crypto');
 const folder=process.env.MBN_GHOST_ALTERNATE_ARCHIVE??path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../docs/audio-archive/chapter-six-ghost-alternate');
 const alt=JSON.parse(fs.readFileSync(path.join(folder,'manifest.json'),'utf8'));
 assert.equal(alt.recordings.length,4);
 assert.equal(ghostDialogueWithoutBanshee.length,8);
 assert.deepEqual(ghostDialogueWithoutBanshee[0],ghostDialogue[0]);
 assert.deepEqual(ghostDialogueWithoutBanshee.slice(5),ghostDialogue.slice(5));
 assert.deepEqual(ghostDialogueWithoutBanshee.slice(1,5),alt.recordings.map(r=>[r.speaker,r.text]));
 for(const r of alt.recordings){
  assert.equal(r.voiceId,r.speaker==='Ghost'?'somXctfkydzjnTPwyxlG':'GQNFiEnrzP0WCUrsW5tE');
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(folder,r.filename))).digest('hex'),r.sha256);
  const m=voiceAssets.filter(a=>a.speaker===r.speaker&&a.text===r.text);
  assert.equal(m.length,1);assert.equal(m[0].file,r.r2Url);assert.equal(m[0].generationId,r.generationId);assert.equal(m[0].playbackTrimDb,r.playbackTrimDb);
 }
 const oldAudio=globalThis.Audio,oldStorage=globalThis.localStorage;let plays=[];
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.Audio=class{constructor(url){this.src=url;this.volume=1;}addEventListener(){}pause(){}removeAttribute(){}load(){}play(){plays.push(this);return Promise.resolve();}};
 try{
  const voice=await import('../voice.mjs?v=ghost-alternate-voice-test');
  for(const r of alt.recordings){
   voice.syncDialogueVoice({lines:[[r.speaker,r.text]],index:0});
   assert.equal(plays.at(-1).src,r.r2Url);assert.ok(Math.abs(plays.at(-1).volume-.8*10**(r.playbackTrimDb/20))<1e-8);
  }
  assert.equal(plays.length,4);voice.clearDialogueVoice();
 }finally{globalThis.Audio=oldAudio;globalThis.localStorage=oldStorage;}
});
