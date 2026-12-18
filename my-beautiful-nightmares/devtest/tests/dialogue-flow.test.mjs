import test from 'node:test';
import assert from 'node:assert/strict';
import {ordinaryDialogue,dialogueBlocks,interactionView,retireOrdinaryDialogue,readingDuration,createDialogueLifetime} from '../dialogue-flow.mjs';
import {newGame,inspect,interaction,readProgress,advance,travel} from '../world.mjs';
const line=(text='Short line.',props={})=>({lines:[['You',text]],index:0,after:null,...props});
test('classification preserves multi-beat conversations, pending transactions, staged effects, tutorial and cinematic beats',()=>{
 const s=newGame();s.dialogue=line();assert(ordinaryDialogue(s));assert(!dialogueBlocks(s));assert.equal(interactionView(s).dialogue,null);
 for(const d of [line('Hi',{after:'living-doll'}),line('Hi',{sceneEffect:'chest-memory'}),line('Hi',{sceneEffect:'six-gargoyle-discovery'}),line('Hi',{sceneEffect:'unknown-future-effect'}),{lines:[['You','First'],['Lottie','Second']],index:1}]){s.dialogue=d;assert(dialogueBlocks(s));assert(!retireOrdinaryDialogue(s));assert.equal(s.dialogue,d);}
 s.dialogue=line();s.pending='living-doll';assert(dialogueBlocks(s));s.pending=null;
 s.tutorial=2;assert(dialogueBlocks(s));s.dialogue.presentation='feedback';assert(ordinaryDialogue(s));s.tutorial=undefined;
 s.story.castle={homecoming:true};assert(dialogueBlocks(s));s.story.castle={};s.finished=true;assert(dialogueBlocks(s));
});
test('real scene feedback can be replaced without resolving a reward or changing story, including loaded saves',()=>{
 const s={...newGame(),room:'bedroom',intro:true};
 inspect(s,'bed','hand');assert(ordinaryDialogue(s));const first=s.dialogue;
 const saved=readProgress(JSON.stringify(s));assert.deepEqual(saved.dialogue,first);assert(ordinaryDialogue(saved));
 assert(interaction(interactionView(s),'flashlight','hand'));assert(retireOrdinaryDialogue(s,first));inspect(s,'flashlight','hand');assert(s.inventory.includes('flashlight'));assert(ordinaryDialogue(s));
 assert(!retireOrdinaryDialogue(s,first));const snapshot=structuredClone(s);assert(retireOrdinaryDialogue(s));assert.deepEqual(s,{...snapshot,dialogue:null});assert(travel(s,'living'));
 const c={...newGame(),chapter:2,room:'cottage-interior',intro:true,story:{cemetery:{door:true,wolf:true}}};
 inspect(c,'undertaker','talk');assert(dialogueBlocks(c));advance(c);assert(dialogueBlocks(c));while(c.dialogue)advance(c);
 c.acquired.push('shovel');c.story.cemetery.excavated=true;inspect(c,'undertaker','talk');assert(ordinaryDialogue(c));assert(retireOrdinaryDialogue(c));assert(c.story.cemetery.metUndertaker);
});
function fixture(){
 let clock=0,serial=0,queue=new Map(),phases=new Map(),events=[];
 const f=createDialogueLifetime({now:()=>clock,schedule:(fn,delay)=>{const key=++serial;queue.set(key,{at:clock+delay,fn});return key;},cancel:key=>queue.delete(key),status:d=>phases.get(d)??'silent',abortVoice:d=>{phases.set(d,'failed');events.push(['abort',d]);},onFade:d=>events.push(['fade',d]),onExpire:d=>events.push(['expire',d])});
 function elapsed(ms){const end=clock+ms;while(true){const next=[...queue].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;queue.delete(next[0]);clock=next[1].at;next[1].fn();}clock=end;}
 return {f,elapsed,phases,events,queue};
}
test('reading time scales with text length; a single fade expires and an old timer cannot dismiss replacement',()=>{
 const {f,elapsed,events,queue}=fixture();const first=line(),second=line('This is a much longer response that takes more time to read than a short one.');
 assert(readingDuration(second.lines[0][1])>readingDuration(first.lines[0][1]));
 f.observe(first);elapsed(2400);f.observe(first);elapsed(100);assert.deepEqual(events,[['fade',first]]);assert(f.isFading(first));
 f.observe(second);elapsed(320);assert(!events.some(([e,d])=>e==='expire'&&d===first));elapsed(readingDuration(second.lines[0][1])-320);assert(f.isFading(second));elapsed(320);assert.deepEqual(events.at(-1),['expire',second]);assert.equal(queue.size,0);
});
test('real audio end holds 1.5 seconds; loading and stall failures use reading fallback',()=>{
 const {f,elapsed,phases,events}=fixture();const d=line();phases.set(d,'loading');f.observe(d);elapsed(4000);assert(!events.length);
 phases.set(d,'playing');elapsed(25000);assert(!events.length);phases.set(d,'ended');elapsed(100);elapsed(1499);assert(!events.length);elapsed(1);assert.deepEqual(events.at(-1),['fade',d]);elapsed(320);assert.deepEqual(events.at(-1),['expire',d]);
 const missing=line();phases.set(missing,'loading');f.observe(missing);elapsed(8000);assert.deepEqual(events.at(-1),['abort',missing]);elapsed(readingDuration(missing.lines[0][1])+320);assert.deepEqual(events.at(-1),['expire',missing]);
 const stalled=line();phases.set(stalled,'playing');f.observe(stalled);elapsed(1000);phases.set(stalled,'waiting');elapsed(100);elapsed(8000);assert.deepEqual(events.at(-1),['abort',stalled]);f.stop();elapsed(60000);assert.equal(events.at(-1)[0],'abort');
});
test('voice lifecycle records natural end, failures and stale events without restarting on same dialogue',async t=>{
 const previous={Audio:globalThis.Audio,localStorage:globalThis.localStorage};t.after(()=>Object.assign(globalThis,previous));globalThis.localStorage={getItem:()=>null,setItem(){}};
 const clips=[];globalThis.Audio=class extends EventTarget{volume=1;constructor(url){super();this.src=url;clips.push(this)}play(){return Promise.resolve()}pause(){}removeAttribute(){}load(){}};
 const v=await import('../voice.mjs?dialogue-flow-test');const d={lines:[['Lottie','I don’t think that’ll work.']],index:0};
 v.syncDialogueVoice(d);assert.equal(v.dialogueVoiceStatus(d),'loading');v.syncDialogueVoice(d);assert.equal(clips.length,1);
 clips[0].dispatchEvent(new Event('playing'));assert.equal(v.dialogueVoiceStatus(d),'playing');
 clips[0].ended=true;clips[0].dispatchEvent(new Event('pause'));assert.equal(v.dialogueVoiceStatus(d),'playing');
 clips[0].dispatchEvent(new Event('ended'));assert.equal(v.dialogueVoiceStatus(d),'ended');v.syncDialogueVoice(d);assert.equal(clips.length,1);
 const newer={...d};v.syncDialogueVoice(newer);clips[0].dispatchEvent(new Event('error'));assert.equal(v.dialogueVoiceStatus(newer),'loading');
 v.abortDialogueVoice(newer);assert.equal(v.dialogueVoiceStatus(newer),'failed');clips[1].dispatchEvent(new Event('playing'));assert.equal(v.dialogueVoiceStatus(newer),'failed');
 v.syncDialogueVoice(line());assert.equal(v.dialogueVoiceStatus(line()),'silent');v.clearDialogueVoice();
});
