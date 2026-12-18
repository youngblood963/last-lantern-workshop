import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,inspect,advance} from '../world.mjs';
import {voiceAssets} from '../voice-assets.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('the approved castle dog hand warning is unvoiced You, while other dog replies stay Lottie',()=>{
 const s={...newGame(),chapter:6,room:'six-upper',intro:true,story:{castle:{gameplayVersion:2,retired:true}}};
 inspect(s,'dog','hand');assert.deepEqual(s.dialogue.lines,[['You',"I wouldn't do that if I were you. He might start barking."]]);
 advance(s);inspect(s,'dog','eye');assert.equal(s.dialogue.lines[0][0],'Lottie');
});
test('native voice trims preserve every original URL, relative slider changes and the original signature',async t=>{
 const saved={localStorage:globalThis.localStorage,Audio:globalThis.Audio};
 t.after(()=>Object.assign(globalThis,saved));
 globalThis.localStorage={getItem:()=>null,setItem(){}};
 const clips=[];globalThis.Audio=class extends EventTarget{volume=1;constructor(url){super();this.src=url;clips.push(this)}play(){this.dispatchEvent(new Event('playing'));return Promise.resolve()}pause(){}removeAttribute(){}load(){}};
 const v=await import('../voice.mjs?final-audio-trim-test');
 for(const [speaker,db] of [['Neighbor',-6],['Gargoyle',-3.5],['Broken Gargoyle',0],['Lottie',0]]){
  for(const row of voiceAssets.filter(x=>x.speaker===speaker).slice(0,speaker==='Lottie'?1:999)){
   v.syncDialogueVoice({lines:[[speaker,row.text]],index:0});
   const clip=clips.at(-1);assert.equal(clip.src,row.file);close(clip.volume,.8*10**(db/20));
   v.setVoiceVolume(.25);close(clip.volume,.25*10**(db/20));v.setVoiceVolume(.8);
  }
 }
 const rec=v.signatureRecording('gargoyle');assert(v.toggleSignatureVoice('gargoyle',['gargoyle']));assert.equal(clips.at(-1).src,rec.url);close(clips.at(-1).volume,.8*10**(-3.5/20));v.clearDialogueVoice();
});
test('a queued old pause event cannot suppress immediate cached effect replay or lose volume/stop tracking',async t=>{
 const saved=globalThis.localStorage;t.after(()=>globalThis.localStorage=saved);globalThis.localStorage={getItem:()=>null,setItem(){}};
 const a=await import('../audio.mjs?final-audio-effect-test');
 class Clip extends EventTarget{volume=.5;paused=true;ended=false;plays=0;play(){this.paused=false;this.plays++;return Promise.resolve()}pause(){this.paused=true;queueMicrotask(()=>this.dispatchEvent(new Event('pause')))}}
 const c=new Clip();a.playEffect(c);c.pause();a.playEffect(c);assert.equal(c.plays,2);assert.equal(c.paused,false);
 await new Promise(r=>setImmediate(r));a.setEffectVolume(.2);close(c.volume,.1);a.stopActiveEffects();assert(c.paused);
 await new Promise(r=>setImmediate(r));a.playEffect(c);assert.equal(c.plays,3);close(c.volume,.1);a.setEffectsEnabled(false);assert(c.paused);
});
test('revised Undertaker and Lottie dialogue matches approved voices; original recordings are archived for legacy saves',async t=>{
 const {readFileSync}=await import('node:fs');const {createHash}=await import('node:crypto');
 const ledger=JSON.parse(readFileSync(new URL('../CHAPTER-TWO-VOICE-LEDGER.json',import.meta.url)));
 assert.equal(ledger.creditsSpent,926);
 for(const r of ledger.recordings){
  const row=voiceAssets.find(v=>v.speaker===r.speaker&&v.text===r.text);
  assert.equal(row.voiceId,r.voiceId);assert.equal(row.generationId,r.chosenGeneration);
  assert.equal(createHash('sha256').update(readFileSync(new URL('../'+r.file,import.meta.url))).digest('hex'),r.sha256);
  assert.equal(r.takes.find(t=>t.id===r.chosenGeneration).alignmentText,r.text);
 }
 const legacy=voiceAssets.find(x=>x.generationId==='vyfbaPGRY4sgRgKTNf2r');assert(legacy.legacySaveOnly);assert.equal(legacy.playbackTrimDb,-4.5);
 const s={...newGame(),chapter:2,room:'cottage-interior',intro:true,story:{cemetery:{door:true,wolf:true}}};
 inspect(s,'undertaker','talk');assert.equal(s.dialogue.lines[0][1],'What are you doing in my house?');
 const saved={localStorage:globalThis.localStorage,Audio:globalThis.Audio};t.after(()=>Object.assign(globalThis,saved));globalThis.localStorage={getItem:()=>null,setItem(){}};
 const clips=[];globalThis.Audio=class extends EventTarget{volume=1;paused=false;constructor(url){super();this.src=url;clips.push(this)}play(){this.dispatchEvent(new Event('playing'));return Promise.resolve()}pause(){this.paused=true}removeAttribute(){}load(){}};
 const v=await import('../voice.mjs?undertaker-rework-test');v.syncDialogueVoice(s.dialogue);
 assert.match(clips.at(-1).src,/ch2-01\.mp3\?v=chapter-two-release-2$/);advance(s);v.syncDialogueVoice(s.dialogue);assert.match(clips.at(-1).src,/ch2-02\.mp3\?v=chapter-two-release-2$/);
 assert.match(v.signatureRecording('undertaker').url,/ch2-16\.mp3\?v=chapter-two-release-2$/);v.clearDialogueVoice();
});
