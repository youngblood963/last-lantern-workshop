import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {voiceAssets} from '../voice-assets.mjs';
import {ghostDialogue,abominationDialogue} from '../chapter-six.mjs';
import {epiloguePages} from '../epilogue.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const manifest=JSON.parse(fs.readFileSync(process.env.MBN_LOTTIE_ARCHIVE??path.join(root,'docs/audio-archive/chapter-six-lottie/manifest.json'),'utf8'));
const key=(s,t)=>s+'\0'+t;
const map=new Map(voiceAssets.map(a=>[key(a.speaker,a.text),a]));
test('all 110 new Lottie recordings are unique exact mappings, plus five prior clips',()=>{
 assert.equal(manifest.recordings.length,110);assert.equal(manifest.reused.length,5);
 assert.equal(new Set(manifest.recordings.map(r=>r.text)).size,110);
 assert.equal(new Set(manifest.recordings.map(r=>r.generationId)).size,110);
 assert.equal(new Set(manifest.recordings.map(r=>r.sha256)).size,110);
 assert.equal(map.size,voiceAssets.length);
 for(const r of manifest.recordings){assert.equal(r.speaker,'Lottie');assert.equal(r.voiceId,manifest.voiceId);assert.equal(r.model,'eleven_v4');assert.equal(r.prompt.replace(/^\[[^\]]+\]\s*/,''),r.text);assert.ok(r.alignmentVerified);assert.equal(map.get(key(r.speaker,r.text)).file,r.r2Url);assert.ok(r.r2Url.includes(r.sha256));assert.equal(map.get(key(r.speaker,r.text)).generationId,r.generationId);}
 for(const r of manifest.reused)assert.equal(map.get(key(r.speaker,r.text)).file,r.file);
 for(const [speaker,text] of [...ghostDialogue,...abominationDialogue,...epiloguePages.flatMap(p=>p.lines)])if(speaker==='Lottie')assert.ok(map.has(key(speaker,text)),text);else if(speaker==='You'||speaker==='')assert.ok(!map.has(key(speaker,text)),text);
 assert.equal(manifest.recordings.filter(r=>r.section==='Epilogue').length,8);
});
test('real voice dispatcher selects each exact Lottie clip and respects disabled voices and player silence',async()=>{
 const previousAudio=globalThis.Audio,previousStorage=globalThis.localStorage;let plays=[];
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.Audio=class {constructor(url){this.src=url;}addEventListener(){}pause(){}removeAttribute(){}load(){}play(){plays.push(this.src);return Promise.resolve();}};
 try{const voice=await import('../voice.mjs?v=lottie-finale-test');
  for(const r of manifest.recordings){voice.syncDialogueVoice({lines:[['Lottie',r.text]],index:0});assert.equal(plays.at(-1),r.r2Url);}
  for(const r of manifest.reused){voice.syncDialogueVoice({lines:[['Lottie',r.text]],index:0});assert.equal(plays.at(-1),r.file);}
  assert.equal(plays.length,115);voice.setVoiceEnabled(false);voice.syncDialogueVoice({lines:[['Lottie',manifest.recordings[0].text]],index:0});assert.equal(plays.length,115);voice.setVoiceEnabled(true);voice.syncDialogueVoice({lines:[['You','Well, that certainly was an adventure.']],index:0});assert.equal(plays.length,115);voice.clearDialogueVoice();
 }finally{globalThis.Audio=previousAudio;globalThis.localStorage=previousStorage;}
});
