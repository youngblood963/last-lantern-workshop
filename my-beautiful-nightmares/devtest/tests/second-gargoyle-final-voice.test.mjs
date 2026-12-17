import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {voiceAssets} from '../voice-assets.mjs';
import * as narrative from '../final-narrative.mjs';
import {newGame,advance,inspect} from '../world.mjs';
const archive=new URL('../../../docs/audio-archive/second-gargoyle-final-batch-four/',import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('manifest.json',archive)));
const rows=voiceAssets.filter(r=>r.speaker==='Broken Gargoyle');
const map=new Map(rows.map(r=>[r.text,r]));
const expected=[...narrative.gargoyleDiscovery,...narrative.gargoyleRestored,...narrative.gargoyleFarewell].filter(([speaker])=>speaker==='Broken Gargoyle').map(([,text])=>text);
test('five exact second Gargoyle recordings use Callum and match archived bytes',()=>{
 assert.equal(rows.length,5);assert.equal(map.size,5);assert.equal(manifest.recordings.length,5);
 assert.equal(manifest.voiceId,'N2lVS1w4EtoT3dr4eOWO');assert.equal(manifest.totalCredits,92.5);
 assert.deepEqual(rows.map(r=>r.text),expected);
 assert.equal(new Set(manifest.recordings.map(r=>r.sha256)).size,5);
 for(const r of manifest.recordings){
  assert.ok(r.alignmentVerified);assert.equal(r.voiceId,manifest.voiceId);assert.equal(r.model,manifest.model);
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(new URL(r.filename,archive))).digest('hex'),r.sha256);
  assert.equal(map.get(r.text).file,r.r2Url);assert.equal(map.get(r.text).generationId,r.generationId);
 }
});
test('all four rooftop restoration solutions preserve the five dialogue beats without recruiting a second Gargoyle',()=>{
 for(const id of ['troll','vampire','living-slime','medusa']){
  const found=[...new Set(['gargoyle',id])];
  const s={...newGame(),chapter:6,room:'six-rooftop',story:{castle:{gameplayVersion:2,roof:true,crossing:'troll'}},found:[...found],intro:true};
  const seen=[];
  const drain=()=>{while(s.dialogue){const [speaker,text]=s.dialogue.lines[s.dialogue.index??0];if(speaker==='Broken Gargoyle'){assert.ok(map.has(text));seen.push(text)}advance(s)}};
  inspect(s,'original-gargoyle','talk');drain();assert.ok(s.story.castle.gargoyleMet);
  inspect(s,'broken-gargoyle','hand',{type:'ability',id});drain();
  assert.ok(s.story.castle.gargoyleRestored&&s.story.castle.gargoyleFarewell);assert.deepEqual(seen,expected);assert.deepEqual(s.found,found);
 }
});
test('Callum dialogue plays at existing volume through shared voice channel; no Sanctuary signature',async()=>{
 const played=[];globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.Audio=class extends EventTarget{constructor(url){super();this.src=url;this.volume=1;played.push(this)}play(){this.dispatchEvent(new Event('playing'));return Promise.resolve()}pause(){this.dispatchEvent(new Event('pause'))}removeAttribute(){}load(){}};
 const voice=await import('../voice.mjs?v=second-gargoyle-test');
 for(const r of rows){const d={lines:[[r.speaker,r.text]],index:0};voice.syncDialogueVoice(d);assert.equal(played.at(-1).src,r.file);assert.equal(played.at(-1).volume,.8);assert.ok(voice.dialogueVoiceActive(d));played.at(-1).dispatchEvent(new Event('ended'));assert.equal(voice.dialogueVoiceActive(d),false)}
 assert.equal(voice.signatureRecording('broken-gargoyle'),null);assert.equal(voice.signatureRecording('restored-gargoyle'),null);assert.equal(voice.toggleSignatureVoice('broken-gargoyle',['broken-gargoyle']),false);
 assert.equal(voice.signatureRecording('gargoyle').speaker,'Gargoyle');
 voice.setVoiceEnabled(false);voice.syncDialogueVoice({lines:[[rows[0].speaker,rows[0].text]],index:0});assert.equal(played.length,5);
 voice.clearDialogueVoice();
});
