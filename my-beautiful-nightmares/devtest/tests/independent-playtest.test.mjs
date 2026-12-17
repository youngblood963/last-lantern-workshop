import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,inspect,interaction,hint,advance} from '../world.mjs';
import {voiceAssets} from '../voice-assets.mjs';
test('independent volume and mute preferences, active effects and relative ducking',async()=>{
 const prefs=new Map([['llw-mbn-sound','off']]);globalThis.localStorage={getItem:k=>prefs.get(k)??null,setItem:(k,v)=>prefs.set(k,v)};
 const gains=[],sources=[];globalThis.window={AudioContext:class{
  currentTime=0;state='running';destination={};
  createGain(){const g={gain:{value:1,cancelScheduledValues(){},setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v}},connect(){return this},disconnect(){}};gains.push(g);return g}
  createBufferSource(){const s={connect(n){return n},start(){},stop(){}};sources.push(s);return s}
  async decodeAudioData(b){return b}
 }};
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});
 const a=await import('../audio.mjs?independent-test');
 assert.equal(a.musicVolume(),.30);assert.equal(a.effectVolume(),.60);
 assert.equal(a.musicEnabled(),false);assert.equal(a.soundEnabled(),false);
 a.setMusicEnabled(true);await new Promise(r=>setImmediate(r));assert.equal(sources.length,1);assert.equal(a.soundEnabled(),false);
 a.setMusicVolume(.4);a.setMusicDucked(true);assert.equal(gains[0].gain.value,.1);
 a.setMusicEnabled(false);assert.equal(gains[0].gain.value,0);assert.equal(a.musicVolume(),.4);
 a.setMusicEnabled(true);assert.equal(sources.length,1);assert.equal(gains[0].gain.value,.1);
 a.setEffectsEnabled(true);
 class Effect extends EventTarget{volume=.5;play(){return Promise.resolve()}pause(){this.dispatchEvent(new Event('pause'))}}
 const clip=new Effect();a.playEffect(clip);assert.equal(clip.volume,.3);a.setEffectVolume(.8);assert.equal(clip.volume,.4);
 clip.pause();a.playEffect(clip);assert.equal(clip.volume,.4);a.setMusicVolume(0);
 a.setEffectsEnabled(false);assert.equal(a.effectVolume(),.8);assert.equal(a.musicEnabled(),true);
 const fresh=await import('../audio.mjs?independent-reload');assert.equal(fresh.musicVolume(),0);assert.equal(fresh.effectVolume(),.8);assert.equal(fresh.soundEnabled(),false);assert.equal(fresh.musicEnabled(),true);
});
test('dialogue volume persists independently and changes a playing voice without restarting',async()=>{
 const prefs=new Map();globalThis.localStorage={getItem:k=>prefs.get(k)??null,setItem:(k,v)=>prefs.set(k,v)};
 const clips=[];globalThis.Audio=class extends EventTarget{volume=1;constructor(){super();clips.push(this)}play(){this.dispatchEvent(new Event('playing'));return Promise.resolve()}pause(){}removeAttribute(){}load(){}};
 const v=await import('../voice.mjs?independent-voice-test');assert.equal(v.voiceVolume(),.8);
 const line=voiceAssets.find(x=>x.speaker==='Lottie');v.syncDialogueVoice({index:0,lines:[[line.speaker,line.text]]});
 assert.equal(clips[0].volume,.8);v.setVoiceVolume(.23);assert.equal(clips[0].volume,.23);assert.equal(clips.length,1);v.setVoiceEnabled(false);assert.equal(v.voiceVolume(),.23);
 const fresh=await import('../voice.mjs?independent-voice-reload');assert.equal(fresh.voiceVolume(),.23);assert.equal(fresh.voiceEnabled(),false);
});
test('balcony flight targeting and contextual recorded hints, with original progression gates',()=>{
 const s={...newGame(),chapter:3,room:'cathedral-rooftop',intro:true,found:['mumbles'],story:{cathedral:{sisterGone:true,brotherGone:true,fisherGone:true,bucketWorm:true}}};
 const flight={id:'gargoyle',type:'ability'};
 assert(!interaction(s,'roof-flight','hand',flight));inspect(s,'roof-flight','eye');
 assert.match(s.dialogue.lines[0][1],/old bridge/);s.dialogue=null;
 s.found.push('gargoyle');s.inventory.push('crow-feather');
 hint(s);assert.match(s.dialogue.lines[0][1],/bridge/);assert(voiceAssets.some(x=>x.speaker==='Lottie'&&x.text===s.dialogue.lines[0][1]));s.dialogue=null;
 hint(s);assert.match(s.dialogue.lines[0][1],/fly/);s.dialogue=null;
 inspect(s,'roof-flight-west','hand',flight);assert.equal(s.room,'aerial-lake');
 const c={...newGame(),chapter:6,room:'six-rooftop',intro:true,found:['gargoyle'],story:{castle:{gameplayVersion:2,roof:true}}};
 assert(!interaction(c,'sky','hand',flight));c.story.castle.crossing='stone';hint(c);assert.match(c.dialogue.lines[0][1],/friend/);c.dialogue=null;c.story.castle.gargoyleRestored=true;hint(c);assert.match(c.dialogue.lines[0][1],/fly/);c.dialogue=null;
 inspect(c,'sky','hand',flight);assert.equal(c.dialogue.after,'six-gargoyle-ready');while(c.dialogue)advance(c);inspect(c,'sky','hand',flight);assert(c.story.castle.homecoming);
});
