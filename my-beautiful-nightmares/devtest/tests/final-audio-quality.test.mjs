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
test('owner-approved Human Undertaker greeting is mapped once, level-matched and leaves the nine original recordings intact',async t=>{
 const intro="Oh, wonderful. Children breaking into my cottage. Just what I needed. Well, since you're here, you might as well make yourselves useful.";
 const s={...newGame(),chapter:2,room:'cottage-interior',intro:true,story:{cemetery:{door:true}}};
 inspect(s,'undertaker','talk');assert.deepEqual(s.dialogue.lines[0],['Undertaker',intro]);
 const rows=voiceAssets.filter(x=>x.speaker==='Undertaker');
 assert.equal(rows.length,10);const originals=rows.filter(x=>x.voiceId==='MFiiJSSZhEl3FDVI8TEV');
 assert.equal(originals.length,9);assert.deepEqual(originals.map(x=>x.generationId),['dm7ElAApFRK9gUZnzOL5','caQC8LRJyhRj6osmTiol','PvWYTxbrjBBn3wCn2PFv','aWgoVqgFYfwjpylcCiU3','0CVUnwDZ6J8sSdAAhbsz','faC0M6aRRTkTJIyzq6Ed','c6oCzHx9vcrduFfHUz3c','7G7TnAC9dqvEtJDV44jP','4DprUNqQCFDjgfOu0xSk']);
 const row=rows.find(x=>x.text===intro);assert.equal(row.voiceId,'EHv5lWelUfHBY3RU1D50');assert.equal(row.generationId,'vyfbaPGRY4sgRgKTNf2r');
 const {readFileSync}=await import('node:fs');const {createHash}=await import('node:crypto');
 const file=readFileSync(new URL('../../../docs/audio-archive/undertaker-human-intro/undertaker-human-intro.mp3',import.meta.url));
 assert.ok(row.file.includes(createHash('sha256').update(file).digest('hex')));
 const saved={localStorage:globalThis.localStorage,Audio:globalThis.Audio};t.after(()=>Object.assign(globalThis,saved));globalThis.localStorage={getItem:()=>null,setItem(){}};
 const clips=[];globalThis.Audio=class extends EventTarget{volume=1;paused=false;constructor(url){super();this.src=url;clips.push(this)}play(){this.dispatchEvent(new Event('playing'));return Promise.resolve()}pause(){this.paused=true}removeAttribute(){}load(){}};
 const v=await import('../voice.mjs?undertaker-intro-test');v.syncDialogueVoice(s.dialogue);
 assert.equal(clips.at(-1).src,row.file);close(clips.at(-1).volume,.8*10**(-4.5/20));v.setVoiceVolume(.25);close(clips.at(-1).volume,.25*10**(-4.5/20));
 const first=clips.at(-1);advance(s);v.syncDialogueVoice(s.dialogue);assert.ok(first.paused);assert.equal(clips.at(-1).src,originals[0].file);close(clips.at(-1).volume,.25);
 assert.equal(v.signatureRecording('undertaker').url,originals[0].file);
 while(s.dialogue)advance(s);inspect(s,'undertaker','talk');assert.equal(s.dialogue.lines.length,1);assert.notEqual(s.dialogue.lines[0][1],intro);v.clearDialogueVoice();
});
