import assert from 'node:assert/strict';
import {test} from 'node:test';
import {rosterIds,mergeProfile,readProfile} from '../postgame.mjs';
import {voiceAssets} from '../voice-assets.mjs';
import {signatureSelections,hellhoundBark} from '../signature-audio.mjs';
import {signatureRecording,toggleSignatureVoice,stopSignatureVoice,suspendVoiceForSanctuary,syncDialogueVoice,clearDialogueVoice,voiceEnabled,setVoiceEnabled} from '../voice.mjs';
import {unlockSound,setSoundEnabled,setMusicVolume} from '../audio.mjs?v=final-audio-audit-1';

const instances=[];
class FakeAudio extends EventTarget{
  constructor(url){super();this.src=url;this.paused=true;this.volume=1;instances.push(this);}
  play(){this.paused=false;this.dispatchEvent(new Event('playing'));return Promise.resolve();}
  pause(){this.paused=true;this.dispatchEvent(new Event('pause'));}
  removeAttribute(name){if(name==='src')this.src='';}
  load(){}
}
globalThis.Audio=FakeAudio;
const gains=[];
globalThis.window={AudioContext:class{
  currentTime=0;state='running';destination={};
  createGain(){const rows=[];gains.push(rows);return {connect(){return this;},disconnect(){},gain:{cancelScheduledValues(){},setValueAtTime(v){rows.push(v);},setTargetAtTime(v){rows.push(v);},linearRampToValueAtTime(v){rows.push(v);}}};}
  resume(){return Promise.resolve();}
  async decodeAudioData(b){return b;}
  createBufferSource(){return {connect(n){return n;},disconnect(){},start(){},stop(){}};}
}};
const originalFetch=globalThis.fetch;
globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});
const active=()=>instances.filter(x=>!x.paused);
const playing=()=>active().at(0);

test('exactly 25 recruited monster ids resolve to existing approved R2 sources',()=>{
 assert.equal(rosterIds.length,25);
 assert.deepEqual(new Set([...Object.keys(signatureSelections),'hellhound']),new Set(rosterIds));
 const urls=new Set();
 for(const id of rosterIds){
  const r=signatureRecording(id);assert.ok(r,id);
  if(id==='undertaker')assert.match(r.url,/voice-chapter-two\/ch2-16\.mp3$/);else assert.match(r.url,/^https:\/\/assets\.lastlanternworkshop\.com\/my-beautiful-nightmares\/(voice|audio)\/[a-f0-9]{64}\//);
  if(id==='hellhound')assert.equal(r.url,hellhoundBark);
  else assert.equal(voiceAssets.find(v=>v.speaker===r.speaker&&v.text===r.text)?.file?.startsWith('./') ? new URL(voiceAssets.find(v=>v.speaker===r.speaker&&v.text===r.text).file,new URL('../voice.mjs',import.meta.url)).href : voiceAssets.find(v=>v.speaker===r.speaker&&v.text===r.text)?.file,r.url);
  urls.add(r.url);
 }
 assert.equal(urls.size,25);
 assert.equal(signatureRecording('not-a-monster'),null);
 assert.equal(signatureRecording('constructor'),null);
 assert.match(signatureRecording('werewolf').text,/blasted fleas/);
 assert.match(signatureRecording('ghost').text,/locked herself in a chest/);
 assert.equal(signatureRecording('living-machine').text,'Yeah. I was born with it. Why?');
 assert.match(signatureRecording('the-hollow-stag').text,/just a baby/);
 assert.equal(signatureRecording('abomination').text,"It's… still alive.");
 assert.match(signatureRecording('mumbles').text,/favorite bell/);
});

test('every signature plays, toggles off, plays again, and ends with no lingering audio',()=>{
 setVoiceEnabled(true);
 for(const id of rosterIds){
  const events=[];
  assert.equal(toggleSignatureVoice(id,rosterIds,v=>events.push(v)),true);
  assert.equal(active().length,1,id);assert.equal(playing().src,signatureRecording(id).url,id);
  if(id==='hellhound')assert.equal(playing().volume,.4*.8);
  assert.equal(toggleSignatureVoice(id,rosterIds),false);
  assert.equal(active().length,0);assert.deepEqual(events,[true,false]);
  assert.equal(toggleSignatureVoice(id,rosterIds),true);
  playing().dispatchEvent(new Event('ended'));assert.equal(active().length,0);
 }
});
test('discovery and voice setting enforce access, including cumulative profile and replay',()=>{
 const initial=instances.length;
 assert.equal(toggleSignatureVoice('ghost',[]),false);
 assert.equal(toggleSignatureVoice('not-a-monster',['not-a-monster']),false);
 assert.equal(instances.length,initial);
 const storage={getItem(){return JSON.stringify({unlocked:true,found:['ghost']});},setItem(){}};
 const merged=mergeProfile(readProfile(storage),['mumbles'],false,storage);
 assert.equal(toggleSignatureVoice('ghost',merged.found),true);
 setVoiceEnabled(false);assert.equal(active().length,0);assert.equal(voiceEnabled(),false);
 assert.equal(toggleSignatureVoice('mumbles',merged.found),false);
 assert.equal(toggleSignatureVoice('medusa',merged.found),false);
 setVoiceEnabled(true);
});
test('single channel interrupts previous signatures and dialogue; end, error, and close restore ducked music',()=>{
 setSoundEnabled(true);unlockSound();setMusicVolume(.8);
 const changes=gains[0];const a=[];
 syncDialogueVoice({lines:[['Ghost',signatureRecording('ghost').text]],index:0});
 assert.equal(active().length,1);assert.equal(changes.at(-1),.2);
 suspendVoiceForSanctuary();assert.equal(active().length,0);assert.equal(changes.at(-1),.8);
 toggleSignatureVoice('ghost',rosterIds,v=>a.push(v));assert.equal(changes.at(-1),.2);
 const old=playing();toggleSignatureVoice('mumbles',rosterIds);assert.equal(old.paused,true);assert.equal(active().length,1);assert.deepEqual(a,[true,false]);
 old.dispatchEvent(new Event('ended'));assert.equal(active().length,1);
 playing().dispatchEvent(new Event('waiting'));assert.equal(changes.at(-1),.8);
 playing().dispatchEvent(new Event('playing'));assert.equal(changes.at(-1),.2);
 playing().dispatchEvent(new Event('error'));assert.equal(active().length,0);assert.equal(changes.at(-1),.8);
 toggleSignatureVoice('hellhound',rosterIds);stopSignatureVoice();assert.equal(active().length,0);assert.equal(changes.at(-1),.8);
 const d={lines:[['Mumbles',signatureRecording('mumbles').text]],index:0};syncDialogueVoice(d);
 suspendVoiceForSanctuary();syncDialogueVoice(d);assert.equal(active().length,0);
 clearDialogueVoice();globalThis.fetch=originalFetch;
});
