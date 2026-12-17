import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {voiceAssets} from '../voice-assets.mjs';
import * as narrative from '../final-narrative.mjs';
import {newGame,advance,travel,inspect} from '../world.mjs';
import {startChapterSix} from '../chapter-six.mjs';
const archive=new URL('../../../docs/audio-archive/original-gargoyle-final-batch-three/',import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('manifest.json',archive)));
const rows=voiceAssets.filter(r=>r.speaker==='Gargoyle');
const map=new Map(rows.map(r=>[r.text,r]));
const events=['gargoyleDeparture','gargoyleReturn','castleIntroduction','gargoyleDiscovery','gargoyleRestored','gargoyleFarewell'];
test('all 16 original Gargoyle dialogue keys use the exact approved Skeleton voice; no duplicate signature recording',()=>{
 assert.equal(rows.length,16);assert.equal(map.size,16);assert.equal(manifest.recordings.length,16);
 assert.equal(manifest.voiceId,'tw70uZj7FBQcBN1Ygaio');assert.equal(manifest.totalCredits,517);
 assert.equal(new Set(manifest.recordings.map(r=>r.sha256)).size,16);
 for(const r of manifest.recordings){
  assert.ok(r.alignmentVerified);assert.equal(r.voiceId,manifest.voiceId);
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(new URL(r.filename,archive))).digest('hex'),r.sha256);
  const a=map.get(r.text);assert.equal(a.file,r.r2Url);assert.equal(a.generationId,r.generationId);assert.equal(a.voiceId,manifest.voiceId);
 }
 for(const e of events)for(const [speaker,text] of narrative[e])if(speaker==='Gargoyle')assert.ok(map.has(text));
 for(const r of manifest.retiredMappings)assert.ok(!voiceAssets.some(a=>a.generationId===r.generationId||a.file===r.file));
 assert.equal(manifest.retiredMappings.length,3);
 assert.equal(voiceAssets.filter(r=>r.speaker==='Broken Gargoyle'&&r.voiceId==='N2lVS1w4EtoT3dr4eOWO').length,5);
});
test('native transitions and all rooftop restoration alternatives reach only the intended original Gargoyle keys',()=>{
 const seen=new Set();const state=(chapter,room,story,found=[],inventory=[])=>({...newGame(),chapter,room,story,found,intro:true,inventory,acquired:[...inventory]});
 const drain=s=>{for(const [speaker,text] of s.dialogue?.lines??[])if(speaker==='Gargoyle'){assert.ok(map.has(text),text);seen.add(text)}while(s.dialogue)advance(s)};
 let s=state(3,'cathedral-rooftop',{cathedral:{sisterGone:true}},[],['bus-ticket']);
 inspect(s,'gargoyle','talk');drain(s);inspect(s,'gargoyle','hand',{type:'item',id:'bus-ticket'});drain(s);assert.ok(s.found.includes('gargoyle'));
 s=state(4,'farm-porch',{farm:{}},['gargoyle']);assert(travel(s,'farm-backyard'));drain(s);assert.ok(s.story.farm.flightAway);
 s=state(5,'carnival-midway',{farm:{flightAway:true},workshop:{factoryLayout:2}},['gargoyle']);assert(travel(s,'ferris-wheel'));drain(s);assert.equal(s.story.farm.flightAway,false);
 s=state(5,'funhouse',{workshop:{complete:true}},['gargoyle']);assert(startChapterSix(s));drain(s);
 for(const id of ['troll','vampire','living-slime','medusa']){
  s=state(6,'six-rooftop',{castle:{gameplayVersion:2,roof:true,crossing:'troll'}},['gargoyle',id]);
  inspect(s,'original-gargoyle','talk');drain(s);assert(s.story.castle.gargoyleMet);
  inspect(s,'broken-gargoyle','hand',{type:'ability',id});drain(s);assert(s.story.castle.gargoyleRestored&&s.story.castle.gargoyleFarewell);
 }
 assert.equal(seen.size,16);
});
test('actual voice module uses the exact recast clips for dialogue and Sanctuary, not Skeleton dialogue or the second Gargoyle',async()=>{
 const played=[];
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.Audio=class extends EventTarget {constructor(url){super();this.src=url;this.volume=1;played.push(this)}play(){this.dispatchEvent(new Event('playing'));return Promise.resolve()}pause(){this.dispatchEvent(new Event('pause'))}removeAttribute(){}load(){}};
 const voice=await import('../voice.mjs?v=original-gargoyle-test');
 for(const r of manifest.recordings){voice.syncDialogueVoice({lines:[['Gargoyle',r.text]],index:0});assert.equal(played.at(-1).src,r.r2Url);assert.equal(played.at(-1).volume,.8*10**(-3.5/20))}
 const signature=voice.signatureRecording('gargoyle');assert.equal(signature.url,map.get(signature.text).file);assert.equal(signature.speaker,'Gargoyle');
 assert.ok(voice.toggleSignatureVoice('gargoyle',['gargoyle']));assert.equal(played.at(-1).src,signature.url);
 const skeleton=voice.signatureRecording('skeleton');assert.equal(skeleton.url,voiceAssets.find(r=>r.speaker==='Skeleton'&&r.text===skeleton.text).file);
 const second=voiceAssets.find(r=>r.speaker==='Broken Gargoyle');voice.syncDialogueVoice({lines:[[second.speaker,second.text]],index:0});assert.equal(played.at(-1).src,second.file);const count=played.length;
 voice.setVoiceEnabled(false);voice.syncDialogueVoice({lines:[['Gargoyle',manifest.recordings[0].text]],index:0});assert.equal(played.length,count);
 voice.clearDialogueVoice();
});
