import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {voiceAssets} from '../voice-assets.mjs';
import {fileURLToPath} from 'node:url';
const archive=process.env.MBN_CLUE_ARCHIVE??path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../docs/audio-archive/lottie-clue-corrections');
const manifest=JSON.parse(fs.readFileSync(path.join(archive,'manifest.json'),'utf8'));
test('all new and reused Lottie clue recordings map exactly with distinct verified archived MP3s',async()=>{
 const map=new Map(voiceAssets.map(r=>[r.speaker+'\0'+r.text,r]));
 assert.equal(map.size,voiceAssets.length);
 assert.equal(manifest.recordings.length,43);
 assert.equal(manifest.totalCredits,1212);
 assert.equal(new Set(manifest.recordings.map(r=>r.generationId)).size,43);
 assert.equal(new Set(manifest.recordings.map(r=>r.sha256)).size,43);
 const source= ['chapter-two','chapter-three','chapter-four','chapter-five','chapter-six'].map(f=>fs.readFileSync(new URL('../'+f+'.mjs',import.meta.url),'utf8')).join('\n');
 const plays=[];
 globalThis.Audio=class {constructor(url){this.src=url} addEventListener(){} pause(){} removeAttribute(){} load(){} play(){plays.push(this.src);return Promise.resolve()}};
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 const voice=await import('../voice.mjs?v=clue-test');
 for(const r of manifest.recordings){
  assert.equal(r.speaker,'Lottie');assert.ok(r.alignmentVerified);assert(source.includes(r.text),r.text);
  assert.equal(r.voiceId,manifest.voiceId);
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(archive,r.filename))).digest('hex'),r.sha256);
  assert.equal(map.get('Lottie\0'+r.text).file,r.r2Url);
  voice.syncDialogueVoice({lines:[['Lottie',r.text]],index:0});
  assert.equal(plays.at(-1),r.r2Url);
 }
 for(const r of manifest.reused){
  assert.equal(map.get('Lottie\0'+r.text).file,r.file);
 }
 voice.setVoiceEnabled(false);
 const n=plays.length;
 voice.syncDialogueVoice({lines:[['Lottie',manifest.recordings[0].text]],index:0});
 assert.equal(plays.length,n);
 voice.clearDialogueVoice();
});
