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
 assert.equal(clips.length,5);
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
