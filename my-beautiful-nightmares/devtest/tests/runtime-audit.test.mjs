import test from 'node:test';
import assert from 'node:assert/strict';
import {voiceAssets} from '../voice-assets.mjs';
const flush=()=>new Promise(resolve=>setImmediate(resolve));
class Gain {
  gain={value:1,cancelScheduledValues(){},setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v}};
  connect(n){this.destination=n;return n;} disconnect(){this.disconnected=true;}
}
function globals(t, overrides){const saved=Object.fromEntries(Object.keys(overrides).map(k=>[k,globalThis[k]]));Object.assign(globalThis,overrides);t.after(()=>{for(const [k,v] of Object.entries(saved))if(v===undefined)delete globalThis[k];else globalThis[k]=v;});}
test('a stalled departing score never prevents starting a new score and late completion cannot replace it',async t=>{
 const requests=[],starts=[];let release;
 class Context {state='running';destination={};currentTime=0;createGain(){return new Gain()} async resume(){} async decodeAudioData(b){return b}
  createBufferSource(){return {connect:n=>n,disconnect(){},start(){starts.push(this.buffer)},stop(){}};}}
 const ok=async value=>({ok:true,arrayBuffer:async()=>value});
 globals(t,{window:{AudioContext:Context},localStorage:{getItem:()=>null,setItem(){}},fetch:(url,{signal})=>{requests.push({url,signal});if(requests.length===1)return new Promise(resolve=>release=()=>resolve(ok('obsolete')));return ok(url);}});
 const a=await import('../audio.mjs?runtime-audit-stale');a.unlockSound();assert.equal(requests.length,1);
 a.selectSoundtrack(6);assert.equal(requests.length,2);assert(requests[0].signal.aborted);
 await flush();assert.equal(starts.length,1);assert.match(starts[0],/the-keeps-lullaby/);
 release();await flush();assert.equal(starts.length,1);
 a.enterMusicLibrary();a.selectSoundtrack('title');await flush();assert.equal(starts.length,2);assert.match(starts[1],/mbnintro/);
});
test('Abomination playback gain is independent of music, preserves URLs/volume, and disconnects former voice nodes',async t=>{
 const sources=[],gains=[],clips=[];
 class Context {state='running';destination={};currentTime=0;createGain(){const g=new Gain();gains.push(g);return g;}async resume(){}createMediaElementSource(clip){const source={clip,connect(n){this.gain=n;return n},disconnect(){this.disconnected=true;}};sources.push(source);return source;}}
 class Clip extends EventTarget {constructor(src){super();this.src=src;this.volume=1;clips.push(this);}play(){this.dispatchEvent(new Event('playing'));return Promise.resolve();}pause(){}removeAttribute(){this.src='';}load(){}}
 globals(t,{window:{AudioContext:Context},Audio:Clip,localStorage:{getItem:k=>k==='llw-mbn-music-enabled'?'off':null,setItem(){}},fetch:()=>{throw Error('music disabled: unexpected fetch')}});
 const v=await import('../voice.mjs?runtime-audit-gain');
 const rows=voiceAssets.filter(x=>x.speaker==='Abomination');assert.equal(rows.length,4);
 for(const row of rows){v.syncDialogueVoice({lines:[[row.speaker,row.text]],index:0});assert.equal(clips.at(-1).src,row.file);assert.equal(clips.at(-1).crossOrigin,'anonymous');assert.equal(clips.at(-1).volume,.8);assert(Math.abs(sources.at(-1).gain.gain.value-10**(.325))<1e-9);}
 assert(sources.slice(0,-1).every(n=>n.disconnected&&n.gain.disconnected));v.setVoiceVolume(.25);assert.equal(clips.at(-1).volume,.25);
 v.setVoiceEnabled(false);assert(sources.every(n=>n.disconnected&&n.gain.disconnected));assert.equal(clips.at(-1).src,'');
});
test('Abomination falls back to one unamplified recording if the gain graph cannot load cross-origin media',async t=>{
 const sources=[],clips=[];
 class Context {state='running';destination={};currentTime=0;createGain(){return new Gain()} async resume(){}createMediaElementSource(){const s={connect:n=>n,disconnect(){this.disconnected=true}};sources.push(s);return s;}}
 class Clip extends EventTarget {constructor(src){super();this.src=src;this.volume=1;clips.push(this);}play(){return Promise.resolve()}pause(){}removeAttribute(){this.src='';}load(){}}
 globals(t,{window:{AudioContext:Context},Audio:Clip,localStorage:{getItem:()=>null,setItem(){}}});
 const v=await import('../voice.mjs?runtime-audit-gain-fallback');let row=voiceAssets.find(x=>x.speaker==='Abomination');v.syncDialogueVoice({lines:[[row.speaker,row.text]],index:0});
 // The shared AudioContext may remain from the previous test in this module;
 // inspect actual clip routing and trigger the browser's failed media event.
 assert.equal(clips.length,1);assert.equal(clips[0].crossOrigin,'anonymous');clips[0].dispatchEvent(new Event('error'));
 assert.equal(clips.length,2);assert.equal(clips[1].src,row.file);assert.equal(clips[1].crossOrigin,undefined);assert.equal(clips[1].volume,.8);
 clips[1].dispatchEvent(new Event('error'));assert.equal(clips.length,2);assert.equal(clips[1].src,'');v.clearDialogueVoice();
});
