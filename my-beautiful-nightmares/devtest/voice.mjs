import { setMusicDucked, voiceGainContext } from './audio.mjs?v=final-audio-audit-1';
import { voiceAssets } from './voice-assets.mjs?v=final-playtest-1';

import { signatureSelections, hellhoundBark } from './signature-audio.mjs?v=final-playtest-1';

const preferenceKey = 'llw-mbn-voice';
// Measured integrated loudness: Neighbor median -10.7 LUFS, original Gargoyle
// -16.9 LUFS, Callum -23.3 LUFS, typical dialogue around -21.4 LUFS.
// Preserve the Neighbor's shouted delivery and the Gargoyle's expressive voice
// while reducing the large level jumps. Native attenuation needs no new graph.
const speakerTrimDb = Object.freeze({Neighbor:-6,Gargoyle:-3.5});
const approvedSpeakers = new Set([
  'Lottie','Neighbor','Living Doll','Monster Under the Bed','Shadow Creature','Doppelgänger',
  'Werewolf','Undertaker','Skeleton','Zombie','Troll','Banshee','Siren','Gargoyle','Broken Gargoyle',
  'Little Girl','Upstairs Brother','Fishing Boy','Scarecrow','Medusa','Old Woman','Elderly Woman','Spider','Witch','Mumbles',
  'Living Machine','Marionettist','Living Slime','Wendigo','Housekeeper','Abomination','Vampire','Ghost',
]);
const development = typeof location !== 'undefined'
  && ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const tracks = new Map();
const clipTrimDb = new Map();
function diagnostic(message, details) {
  if (development) console.warn(`[MBN voice] ${message}`, details ?? '');
}
for (const {speaker, text, file, playbackTrimDb} of voiceAssets) {
  let url;
  try {
    url = new URL(file, import.meta.url);
    if (!['http:','https:'].includes(url.protocol)) throw new TypeError(`Unsupported protocol: ${url.protocol}`);
  } catch (error) {
    diagnostic('invalid audio URL', {speaker,text,file,error});
    continue;
  }
  if (!tracks.has(speaker)) tracks.set(speaker, new Map());
  if (tracks.get(speaker).has(text)) {
    diagnostic('duplicate speaker and dialogue mapping', {speaker,text});
    continue;
  }
  tracks.get(speaker).set(text, url.href);
  if (Number.isFinite(playbackTrimDb) && playbackTrimDb < 0) clipTrimDb.set(url.href, playbackTrimDb);
  // Corrected display spelling, same recorded pronunciation and asset.
  if (speaker === 'Lottie' || speaker === 'Troll') {
    const corrected = text.replace(/\bGracy\b/g,'Gracie').replace(/\bGRACY\b/g,'GRACIE');
    if (corrected !== text) tracks.get(speaker).set(corrected,url.href);
  }
}

let enabled = true;
try {
  enabled = localStorage.getItem(preferenceKey) !== 'off';
} catch {
  // Use the session default when browser storage is unavailable.
}

let volume=.80;
try{const v=localStorage.getItem('llw-mbn-voice-volume');if(v!==null&&Number.isFinite(Number(v)))volume=Math.max(0,Math.min(1,Number(v)));}catch{}
export function voiceVolume(){return volume;}
export function setVoiceVolume(value){
  volume=Math.max(0,Math.min(1,Number(value)||0));
  try{localStorage.setItem('llw-mbn-voice-volume',String(volume));}catch{}
  if(current){current.clip.volume=current.baseVolume*volume;setMusicDucked(Boolean(current.playing&&volume>0));}
}
let visitedDialogue;
let visitedIndex;
let visitedStatus="silent";
let current;

export function dialogueVoiceStatus(dialogue){
  return dialogue&&dialogue===visitedDialogue&&(dialogue.index??0)===visitedIndex?visitedStatus:"silent";
}
// Normalized progress of the actual playing line; no other recording can
// supply the timing for a scene cue.
export function dialogueVoiceProgress(dialogue){
  if(!dialogueVoiceActive(dialogue))return null;
  const {currentTime,duration}=current.clip;
  return Number.isFinite(duration)&&duration>0&&Number.isFinite(currentTime)?Math.min(1,Math.max(0,currentTime/duration)):null;
}
export function abortDialogueVoice(dialogue){
  if(dialogue&&dialogue===visitedDialogue&&(dialogue.index??0)===visitedIndex){if(current&&!current.signatureId)stopVoice("failed");visitedStatus="failed";}
}
export function dialogueVoiceActive(dialogue){
  return Boolean(enabled&&current&&!current.signatureId&&dialogue===visitedDialogue
    && (dialogue.index??0)===visitedIndex);
}
export function voiceEnabled() {
  return enabled;
}

export function setVoiceEnabled(value) {
  enabled = value;
  try {
    localStorage.setItem(preferenceKey, value ? 'on' : 'off');
  } catch {
    // The preference still applies to this session.
  }
  clearDialogueVoice();
}

function stopVoice(result="failed") {
  if (!current) return;
  const {clip, events, onState, source, gain} = current;
  if(!current.signatureId)visitedStatus=result;
  current = undefined;
  events.abort();
  source?.disconnect();gain?.disconnect();
  clip.pause();
  clip.removeAttribute('src');
  clip.load();
  setMusicDucked(false);
  onState?.(false);
}

export function forgetDialogueVoice(){
  if(current&&!current.signatureId)stopVoice();
  visitedDialogue=undefined;visitedIndex=undefined;visitedStatus="silent";
}
export function clearDialogueVoice() {
  stopVoice();
  visitedDialogue = undefined;
  visitedIndex = undefined;
  visitedStatus="silent";
}

// Sanctuary and dialogue use one exclusive voice channel. Pausing for a panel
// preserves the visited-dialogue marker, so closing a biography cannot replay it.
export function suspendVoiceForSanctuary(){stopVoice();}
export function stopSignatureVoice(){if(current?.signatureId)stopVoice();}
export function signatureRecording(id){
  if(id==='hellhound')return {speaker:'Hellhound',text:'Woof! Woof!',url:hellhoundBark};
  if(!Object.hasOwn(signatureSelections,id))return null;
  const [speaker,text]=signatureSelections[id];
  const url=tracks.get(speaker)?.get(text);
  return url?{speaker,text,url}:null;
}
export function toggleSignatureVoice(id,found,onState){
  if(!enabled||!Array.isArray(found)||!found.includes(id))return false;
  const record=signatureRecording(id);
  if(!record)return false;
  if(current?.signatureId===id){stopVoice();return false;}
  stopVoice();
  return startVoice(record.speaker,record.text,record.url,{signatureId:id,onState});
}

export function syncDialogueVoice(dialogue) {
  if (!dialogue) {
    clearDialogueVoice();
    return;
  }
  const index = dialogue.index ?? 0;
  if (dialogue === visitedDialogue && index === visitedIndex) return;
  stopVoice();
  visitedDialogue = dialogue;
  visitedIndex = index;
  visitedStatus="silent";
  if (!enabled) return;
  const line = dialogue.lines?.[index];
  if (!Array.isArray(line) || line.length < 2) {
    diagnostic('dialogue event is missing a speaker/text pair', {index,dialogue});
    return;
  }
  const [speaker, text] = line;
  const url = tracks.get(speaker)?.get(text);
  if (!url) {
    if (approvedSpeakers.has(speaker)) diagnostic('missing character/dialogue recording mapping', {speaker,text,index});
    return; // "You" and intentionally text-only or unapproved dialogue remain silent.
  }

  startVoice(speaker,text,url);
}

function startVoice(speaker,text,url,{signatureId,onState,nativeFallback=false}={}){
  // Measured source loudness -28.5 to -25.9 LUFS; +6.5 dB retains
  // at least 2.3 dB true-peak headroom across all four original recordings.
  const ctx=speaker==='Abomination'&&!nativeFallback?voiceGainContext():null;
  let clip,source,gain;
  if(ctx){
    try{
      clip=new Audio();clip.crossOrigin='anonymous';
      gain=ctx.createGain();gain.gain.value=10**(6.5/20);
      source=ctx.createMediaElementSource(clip);source.connect(gain).connect(ctx.destination);
      clip.src=url;
    }catch{source?.disconnect();gain?.disconnect();source=gain=null;clip=new Audio(url);}
  }else clip=new Audio(url);
  if(speaker==='Mumbles'&&text==='........'){clip.playbackRate=1.35;clip.preservesPitch=false;clip.volume=.5;}
  const events = new AbortController();
  if(signatureId==='hellhound')clip.volume=.4; // Match the gameplay bark's approved gain.
  const baseVolume=clip.volume*10**(((speakerTrimDb[speaker]??0)+(clipTrimDb.get(url)??0))/20);clip.volume=baseVolume*volume;
  current = {clip, baseVolume, events, speaker, text, url, signatureId, onState, source, gain};
  if(!signatureId)visitedStatus="loading";
  onState?.(true);
  const options = {signal: events.signal};
  clip.addEventListener('playing', () => {
    if (current?.clip === clip) {current.playing=true;if(!signatureId)visitedStatus="playing";setMusicDucked(volume>0);}
  }, options);
  const waiting=() => {
    if (current?.clip === clip) {current.playing=false;if(!signatureId)visitedStatus="waiting";setMusicDucked(false);}
  };
  clip.addEventListener('waiting',waiting,options);
  clip.addEventListener('stalled',()=>{if(clip.readyState<3)waiting();},options);
  function finish(result="failed") {
    if (current?.clip === clip) stopVoice(result);
  }
  // An origin without the CDN's CORS permission may still play the original
  // media directly. Attempt native playback once rather than losing the line.
  function recoverNative(){
    if(!source||current?.clip!==clip||nativeFallback)return false;
    stopVoice();startVoice(speaker,text,url,{signatureId,onState,nativeFallback:true});return true;
  }
  clip.addEventListener('error', () => {
    diagnostic('audio loading or decoding failed', {speaker,text,url,mediaError:clip.error?.code});
    if(!recoverNative())finish();
  }, options);
  clip.addEventListener('ended', () => finish('ended'), options);
  // Natural playback completion queues pause before ended in Chromium.
  // Do not unload the media before its real ended event can be dispatched.
  clip.addEventListener('pause', () => {if(!clip.ended)finish('failed');}, options);
  clip.play().catch(error => {
    diagnostic('audio playback failed', {speaker,text,url,error});
    if(error?.name!=='NotSupportedError'||!recoverNative())finish();
  });
  return true;
}



