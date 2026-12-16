import assert from 'node:assert/strict';
import { test } from 'node:test';
import { castleLocations, castleTitle } from '../chapter-six.mjs';
import { chapterLabel, newGame, travel } from '../world.mjs';

test('Home Before Midnight is the canonical title, including loaded Chapter Six saves',()=>{
 assert.equal(castleTitle,'Chapter Six — Home Before Midnight');
 assert.equal(chapterLabel({chapter:6}),castleTitle);
});

test('chapter soundtrack is a single looping source across all 17 rooms, with a clean musical boundary and existing controls',async t=>{
 const saved={window:globalThis.window,fetch:globalThis.fetch,localStorage:globalThis.localStorage};
 const sources=[],gains=[],requests=[],prefs=new Map();
 let clock=0;
 class Gain {
  constructor(){this.gain={value:1,cancelScheduledValues(){},setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v}};gains.push(this)}
  connect(){return this} disconnect(){}
 }
 class Context {
  state='running';destination={};
  get currentTime(){return clock}
  createGain(){return new Gain()}
  createBufferSource(){
   const s={loop:false,started:undefined,stopped:undefined,connect(n){return n},disconnect(){},start(n){this.started=n},stop(n){this.stopped=n}};
   sources.push(s);return s;
  }
  async decodeAudioData(b){return b}
  async resume(){}
 }
 globalThis.window={AudioContext:Context};
 globalThis.localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)};
 globalThis.fetch=async url=>{requests.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}};
 t.after(()=>{for(const [k,v] of Object.entries(saved))if(v===undefined)delete globalThis[k];else globalThis[k]=v});
 const audio=await import('../audio.mjs?v=home-before-midnight-1');
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 audio.unlockSound();await settle();
 assert.match(requests[0],/mbnintro\.m4a$/);
 assert.equal(sources[0].loop,true);
 clock=2;
 audio.selectSoundtrack(5);await settle();
 assert.match(requests[1],/the-toy-factory-waltz\.mp3$/);
 clock=2.5;
 audio.selectSoundtrack(6);
 assert.equal(sources[0].stopped,clock);
 assert.equal(sources[1].stopped,clock);
 await settle();
 assert.match(requests[2],/0ed99fcce7820d4f9ba6ddc78253cfca032dc592d65772cdfb83013f97ee2e4c\/the-keeps-lullaby\.mp3$/);
 assert.equal(sources[2].loop,true);
 assert.equal(sources[2].started,clock);
 const s={...newGame(),chapter:6,room:'six-bridge',story:{castle:{front:true,garden:true,kitchenVisited:true,kitchenOpen:true,retired:true,caretakerOpen:true,bathDone:true,observatory:true,tower:true,roof:true,storageOpen:true}}};
 const seen=new Set();
 function visit(){const room=s.room;seen.add(room);audio.selectSoundtrack(s.chapter);clock+=1;
  for(const next of Object.keys(castleLocations[room].exits)){if(seen.has(next))continue;assert(travel(s,next));visit();assert(travel(s,room));audio.selectSoundtrack(s.chapter);}
 }
 visit();await settle();
 assert.equal(seen.size,18);assert.equal(requests.length,3);assert.equal(sources.length,3);assert.equal(sources[2].stopped,undefined);
 audio.setMusicDucked(true);assert.equal(gains[0].gain.value,0.075);
 audio.setSoundEnabled(false);assert.equal(gains[0].gain.value,0);assert.equal(prefs.get('llw-mbn-sound'),'off');
 audio.setSoundEnabled(true);assert.equal(gains[0].gain.value,0.075);
 audio.setMusicDucked(false);assert.equal(gains[0].gain.value,.30);
 await settle();assert.equal(sources.length,3);
 audio.selectSoundtrack('title');await settle();assert.equal(sources[2].stopped,clock);assert.match(requests[3],/mbnintro\.m4a$/);
 assert.equal(sources[3].loop,true);
});

test('Final Lullaby fades sequentially from castle, loops across every scene and fades to silence on title',async t=>{
 const saved={window:globalThis.window,fetch:globalThis.fetch,localStorage:globalThis.localStorage};
 const sources=[],gains=[],requests=[],prefs=new Map();let clock=0;
 class Gain {
  constructor(){this.events=[];this.gain={value:1,cancelScheduledValues:n=>this.events.push(['cancel',n]),setValueAtTime:(v,n)=>{this.gain.value=v;this.events.push(['set',v,n])},linearRampToValueAtTime:(v,n)=>{this.gain.value=v;this.events.push(['ramp',v,n])},setTargetAtTime:(v,n)=>{this.gain.value=v;this.events.push(['target',v,n])}};gains.push(this)}
  connect(){return this} disconnect(){}
 }
 class Context {
  state='running';destination={};get currentTime(){return clock}
  createGain(){return new Gain()}
  createBufferSource(){const s={loop:false,started:undefined,stopped:undefined,connect(n){this.gain=n;return n},disconnect(){},start(n){this.started=n},stop(n){this.stopped=n}};sources.push(s);return s}
  async decodeAudioData(b){return b} async resume(){}
 }
 globalThis.window={AudioContext:Context};
 globalThis.localStorage={getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)};
 globalThis.fetch=async url=>{requests.push(url);return{ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}};
 t.after(()=>{for(const [k,v] of Object.entries(saved))if(v===undefined)delete globalThis[k];else globalThis[k]=v});
 const audio=await import('../audio.mjs?v=final-lullaby-test');
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 audio.selectSoundtrack(6);audio.unlockSound();await settle();
 assert.match(requests[0],/the-keeps-lullaby\.mp3$/);assert.equal(sources.length,1);
 clock=4;audio.prepareEpilogueSoundtrack();audio.prepareEpilogueSoundtrack();await settle();
 assert.match(requests[1],/068ddd2ccaca14edf68ce49c3192be085c533dcc108d48ce90d21eaadaa2543f\/the-final-lullaby\.mp3$/);
 assert.equal(sources.length,1);assert.equal(sources[0].stopped,undefined);
 audio.selectSoundtrack('epilogue');await settle();
 assert.equal(sources.length,2);assert.equal(sources[0].stopped,5.5);
 assert(sources[0].gain.events.some(e=>e[0]==='ramp'&&e[1]===0&&e[2]===5.5));
 assert.equal(sources[1].started,5.5);assert.equal(sources[1].loop,true);
 assert(sources[1].gain.events.some(e=>e[0]==='ramp'&&e[1]===1&&e[2]===7));
 const {epiloguePages}=await import('../epilogue.mjs');
 for(const p of epiloguePages.filter(p=>!p.title)){
  clock+=5;audio.selectSoundtrack('epilogue');for(const line of p.lines){clock+=4;audio.selectSoundtrack('epilogue');}
 }
 await settle();assert.equal(sources.length,2);assert.equal(requests.length,2);assert.equal(sources[1].stopped,undefined);
 audio.setMusicDucked(true);assert.equal(gains[0].gain.value,.075);
 audio.setSoundEnabled(false);assert.equal(gains[0].gain.value,0);
 audio.setSoundEnabled(true);assert.equal(gains[0].gain.value,.075);audio.setMusicDucked(false);
 assert.equal(gains[0].gain.value,.30);assert.equal(sources.length,2);
 audio.selectSoundtrack('epilogue-title');assert.equal(sources[1].stopped,clock+2.6);
 assert(sources[1].gain.events.some(e=>e[0]==='ramp'&&e[1]===0&&e[2]===clock+2.6));
 clock+=10;audio.selectSoundtrack('epilogue-title');audio.unlockSound();await settle();
 assert.equal(sources.length,2);assert.equal(requests.length,2);
 audio.selectSoundtrack('title');await settle();assert.match(requests[2],/mbnintro\.m4a$/);
});
