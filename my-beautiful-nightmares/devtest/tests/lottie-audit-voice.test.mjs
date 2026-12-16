import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {voiceAssets} from '../voice-assets.mjs';
const manifest=JSON.parse(fs.readFileSync(process.env.MBN_LOTTIE_AUDIT_ARCHIVE??new URL('../../../docs/audio-archive/lottie-audit-corrections/manifest.json',import.meta.url),'utf8'));
test('all eight audited Lottie lines use exact approved recordings',async()=>{
 const records=manifest.recordings;assert.equal(records.length,8);assert.equal(new Set(records.map(r=>r.text)).size,8);
 const map=new Map(voiceAssets.map(r=>[r.speaker+'\u0000'+r.text,r]));assert.equal(map.size,voiceAssets.length);
 let plays=[];globalThis.Audio=class {constructor(url){this.src=url} addEventListener(){} pause(){} removeAttribute(){} load(){} play(){plays.push(this.src);return Promise.resolve()}};
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 const voice=await import('../voice.mjs?v=lottie-audit-test');
 for(const r of records){assert.equal(r.speaker,'Lottie');assert.ok(r.alignmentVerified);assert.equal(map.get('Lottie\u0000'+r.text).file,r.r2Url);voice.syncDialogueVoice({lines:[['Lottie',r.text]],index:0});assert.equal(plays.at(-1),r.r2Url)}
 assert.equal(plays.length,8);voice.setVoiceEnabled(false);voice.syncDialogueVoice({lines:[['Lottie',records[0].text]],index:0});assert.equal(plays.length,8);voice.clearDialogueVoice();
});
