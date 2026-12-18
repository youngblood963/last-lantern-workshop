import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {voiceAssets} from '../voice-assets.mjs';
const archive=new URL('../../../docs/audio-archive/lottie-final-batch-one/',import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('manifest.json',archive)));
const pending=JSON.parse(fs.readFileSync(new URL('../../../docs/mbn-artistic-playthrough/final-audio-manifest.json',import.meta.url)));
test('all 36 final Lottie recordings have exact, unique archived mappings and preserve prior voice assets',async()=>{
 const map=new Map(voiceAssets.map(r=>[r.speaker+'\0'+r.text,r]));
 assert.equal(map.size,voiceAssets.length);
 assert.equal(manifest.recordings.length,36);
 assert.equal(manifest.totalCredits,735);
 assert.equal(manifest.finalAvailableCredits,5664);
 assert.equal(new Set(manifest.recordings.map(r=>r.generationId)).size,36);
 assert.equal(new Set(manifest.recordings.map(r=>r.sha256)).size,36);
 assert.equal(voiceAssets.filter(r=>r.speaker==='Lottie'&&!r.file.includes('/lottie-hide-')).length,464);
 assert.equal(voiceAssets.filter(r=>r.speaker==='Lottie'&&r.text==="I don't think so."&&r.voiceId===manifest.voiceId).length,1);
 for(const r of manifest.recordings){
  assert.equal(r.speaker,'Lottie');assert.equal(r.voiceId,manifest.voiceId);assert.equal(r.model,manifest.model);
  assert.equal(r.alignmentVerified,true);
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(new URL(r.filename,archive))).digest('hex'),r.sha256);
  assert.deepEqual(map.get('Lottie\0'+r.text),{speaker:'Lottie',text:r.text,file:r.r2Url,generationId:r.generationId});
  const locations=r.locations.filter(l=>l.endsWith('.mjs:0')||/\.mjs:\d+$/.test(l));
  assert.ok(locations.some(l=>fs.readFileSync(new URL('../'+l.split(':')[0],import.meta.url),'utf8').includes(r.text))||pending.retiredDialogue?.some(x=>x.speaker===r.speaker&&x.dialogue===r.text),r.text);
 }
 assert.equal(pending.finalPlaythroughRecords.filter(r=>r.speaker==='Lottie'&&r.recordingStatus==='recorded-and-mapped-lottie-final-batch-one').length,24);
 assert.ok(pending.finalPlaythroughRecords.filter(r=>!['Lottie','Old Woman','Gargoyle','Broken Gargoyle'].includes(r.speaker)).every(r=>!r.completedAudioAsset));
});
test('each final recording plays at existing voice volume, ducks soundtrack, releases on interruption, and respects mute',async()=>{
 const gains=[],clips=[];
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.window={AudioContext:class {state='running';destination={};currentTime=0;createGain(){const g={gain:{value:1,cancelScheduledValues(){},setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v}},connect(){}};gains.push(g);return g}}};
 globalThis.Audio=class extends EventTarget {constructor(url){super();this.src=url;this.volume=1;clips.push(this)}play(){this.dispatchEvent(new Event('playing'));return Promise.resolve()}pause(){this.dispatchEvent(new Event('pause'))}removeAttribute(){}load(){}};
 const audio=await import('../audio.mjs?v=final-audio-audit-1');
 const voice=await import('../voice.mjs?v=lottie-final-test');
 audio.enterMusicLibrary();audio.unlockSound();assert.equal(gains[0].gain.value,.30);
 for(const r of manifest.recordings){
  const d={lines:[['Lottie',r.text]],index:0};
  voice.syncDialogueVoice(d);
  assert.equal(clips.at(-1).src,r.r2Url);assert.equal(clips.at(-1).volume,.8);
  assert.equal(gains[0].gain.value,.075);assert.ok(voice.dialogueVoiceActive(d));
  voice.setVoiceVolume(0);assert.equal(gains[0].gain.value,.30);
  voice.setVoiceVolume(.8);assert.equal(gains[0].gain.value,.075);
  clips.at(-1).dispatchEvent(new Event('ended'));assert.equal(gains[0].gain.value,.30);
  assert.equal(voice.dialogueVoiceActive(d),false);
 }
 voice.setVoiceEnabled(false);const n=clips.length;
 voice.syncDialogueVoice({lines:[['Lottie',manifest.recordings[0].text]],index:0});
 assert.equal(clips.length,n);
 voice.clearDialogueVoice();
});
