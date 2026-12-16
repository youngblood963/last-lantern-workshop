import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {voiceAssets} from '../voice-assets.mjs';
const archive=process.env.MBN_HOUSEKEEPER_ARCHIVE??path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../docs/audio-archive/chapter-six-housekeeper/manifest.json');
const manifest=JSON.parse(fs.readFileSync(archive,'utf8'));
const source=fs.readFileSync(new URL('../chapter-six.mjs',import.meta.url),'utf8');
const lines=[...source.matchAll(/\['Housekeeper',\s*("(?:[^"\\]|\\.)*")\]/g)].map(m=>JSON.parse(m[1]));
test('six unique Bella recordings cover all exact Housekeeper source dialogue',()=>{
 assert.equal(lines.length,6);
 assert.deepEqual(manifest.recordings.map(r=>r.text),lines);
 const clips=voiceAssets.filter(r=>r.speaker==='Housekeeper');
 assert.equal(clips.length,6);
 assert.equal(new Set(clips.map(r=>r.text)).size,6);
 assert.equal(new Set(manifest.recordings.map(r=>r.sha256)).size,6);
 for(const r of manifest.recordings) {
   assert.equal(r.voiceId,'hpp4J3VqNfWAUOO0d1Us');
   assert.equal(r.model,'eleven_v4');assert.ok(r.alignmentVerified);
   assert.equal(r.prompt.replace(/^\[[^\]]+\]\s*/,''),r.text);
   const a=clips.find(a=>a.text===r.text);assert.equal(a.file,r.r2Url);
   assert.equal(a.generationId,r.generationId);assert.equal(a.voiceId,r.voiceId);assert.ok(r.r2Url.includes(r.sha256));
 }
});
test('Housekeeper exact speaker mapping, disabled voice and player silence',async()=>{
 const previousAudio=globalThis.Audio, previousStorage=globalThis.localStorage;let plays=[];
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.Audio=class {constructor(url){this.src=url;}addEventListener(){}pause(){}removeAttribute(){}load(){}play(){plays.push(this.src);return Promise.resolve();}};
 try{const voice=await import('../voice.mjs?v=housekeeper-voice-test');
 for(const r of manifest.recordings){voice.syncDialogueVoice({lines:[['Housekeeper',r.text]],index:0});assert.equal(plays.at(-1),r.r2Url);}
 assert.equal(plays.length,6);voice.setVoiceEnabled(false);voice.syncDialogueVoice({lines:[['Housekeeper',lines[0]]],index:0});assert.equal(plays.length,6);
 voice.setVoiceEnabled(true);voice.syncDialogueVoice({lines:[['You',lines[0]]],index:0});assert.equal(plays.length,6);voice.clearDialogueVoice();
 }finally{globalThis.Audio=previousAudio;globalThis.localStorage=previousStorage;}
});
