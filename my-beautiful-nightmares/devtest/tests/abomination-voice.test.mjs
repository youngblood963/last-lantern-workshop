import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {voiceAssets} from '../voice-assets.mjs';
import {abominationDialogue,castleCharacterSprites} from '../chapter-six.mjs';
const archive=process.env.MBN_ABOMINATION_ARCHIVE??path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../docs/audio-archive/chapter-six-abomination/manifest.json');
const manifest=JSON.parse(fs.readFileSync(archive,'utf8'));
const lines=abominationDialogue.filter(([s])=>s==='Abomination').map(([,t])=>t);
test('four exact anonymous Abomination clips preserve approved recruitment dialogue',()=>{
 assert.equal(lines.length,4);
 assert.deepEqual(manifest.recordings.map(r=>r.text),lines);
 const clips=voiceAssets.filter(r=>r.speaker==='Abomination');
 assert.equal(clips.length,4);
 assert.equal(new Set(clips.map(r=>r.text)).size,4);
 assert.equal(new Set(manifest.recordings.map(r=>r.sha256)).size,4);
 for(const r of manifest.recordings){
  assert.equal(r.model,'eleven_v4');assert.ok(r.alignmentVerified);
  assert.equal(r.prompt.replace(/^(?:\[[^\]]+\]\s*)+/,''),r.text);
  const a=clips.find(a=>a.text===r.text);assert.equal(a.file,r.r2Url);
  assert.deepEqual(Object.keys(a).sort(),['file','speaker','text']);
  for(const k of ['voiceId','generationId','flowId','owner','voiceName']){assert.ok(!Object.hasOwn(r,k));assert.ok(!Object.hasOwn(manifest,k));}
  assert.ok(r.r2Url.includes(r.sha256));
 }
});
test('voice dispatcher matches four clips, stages are silent and voice disable is honored',async()=>{
 const previousAudio=globalThis.Audio,previousStorage=globalThis.localStorage;let plays=[];
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.Audio=class{constructor(url){this.src=url;}addEventListener(){}pause(){}removeAttribute(){}load(){}play(){plays.push(this.src);return Promise.resolve();}};
 try{const voice=await import('../voice.mjs?v=abomination-voice-test');
 for(const r of manifest.recordings){voice.syncDialogueVoice({lines:[['Abomination',r.text]],index:0});assert.equal(plays.at(-1),r.r2Url);}
 assert.equal(plays.length,4);const narration=abominationDialogue.find(([s])=>s==='');voice.syncDialogueVoice({lines:[narration],index:0});assert.equal(plays.length,4);
 voice.setVoiceEnabled(false);voice.syncDialogueVoice({lines:[['Abomination',lines[0]]],index:0});assert.equal(plays.length,4);
 voice.setVoiceEnabled(true);voice.syncDialogueVoice({lines:[['You',lines[0]]],index:0});assert.equal(plays.length,4);voice.clearDialogueVoice();
 }finally{globalThis.Audio=previousAudio;globalThis.localStorage=previousStorage;}
});
