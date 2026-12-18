(function(root){
'use strict';
const E=root.AdventureEngine;
const clean=t=>String(t).replace(/\*\*([^*]+)\*\*/g,'$1').replace(/\*([^*]+)\*/g,'$1');
function create({onEnd=()=>{},onError=()=>{},onStatus=()=>{}}={}){
 let audio=null,ctx=null,gain=null,utterance=null,token=0,volume=.8,playing=false,paused=false,segments=[],segment=0,tts=false;
 const synth=root.speechSynthesis;
 function stop(){token++;playing=false;paused=false;if(audio){const a=audio;audio=null;a.onended=a.onerror=null;a.pause();a.removeAttribute('src');a.load();}if(ctx){ctx.close().catch(()=>{});ctx=null;gain=null;}if(utterance){synth?.cancel();utterance=null;}segments=[];}
 function end(t){if(t!==token)return;playing=false;paused=false;onEnd();}
 function fail(t,message){if(t!==token)return;playing=false;paused=false;onError(message);}
 function speak(t){if(t!==token||paused)return;if(segment>=segments.length){end(t);return;}try{
  utterance=new SpeechSynthesisUtterance(segments[segment]);utterance.volume=volume;utterance.rate=.88;
  utterance.onend=()=>{if(t!==token)return;utterance=null;segment++;if(!paused)speak(t);};
  utterance.onerror=e=>{if(t===token)fail(t,'Browser narration stopped ('+e.error+'). Press Play to retry.');};
  synth.speak(utterance);
 }catch{fail(t,'Browser narration is unavailable. Assign a recorded narration asset.');}}
 function play(d,p,s){stop();playing=true;const t=token,src=d.assets[E.narration(p,s)]?.src;
  if(src){tts=false;onStatus('Recorded narration');const a=audio=new Audio(src);audio.preload='auto';try{const C=root.AudioContext||root.webkitAudioContext;if(C&&(src.startsWith('data:')||new URL(src,location.href).origin===location.origin)){ctx=new C();const source=ctx.createMediaElementSource(audio);gain=ctx.createGain();source.connect(gain);gain.connect(ctx.destination);gain.gain.value=volume;ctx.resume().catch(()=>{});}}catch{gain=null;}if(!gain)audio.volume=volume;audio.onended=()=>end(t);
   const fallback=()=>{if(t!==token||audio!==a)return;const wasPaused=paused;stop();playing=true;paused=wasPaused;startSpeech(d,p,s,token);};
   audio.onerror=fallback;audio.play().catch(fallback);return;}
  startSpeech(d,p,s,t);
 }
 function startSpeech(d,p,s,t){
  tts=true;onStatus('Browser voice · prototype');if(!synth||!root.SpeechSynthesisUtterance){fail(t,'No browser voice available. Assign a recorded narration asset.');return;}
  const text=clean(E.narrative(p,s)).trim();if(!text){end(t);return;}
  // Short chunks avoid long-utterance limits and allow volume changes between segments.
  segments=(text.match(/[^.!?\n]+[.!?]*|[.!?]+/g)||[text]).flatMap(x=>x.trim().match(/.{1,180}(?:\s|$)|\S{1,180}/g)||[]).map(x=>x.trim()).filter(Boolean);
  segment=0;synth.cancel();speak(t);
 }
 function pause(){if(!playing||paused)return;paused=true;if(audio)audio.pause();else if(utterance)synth.pause();}
 function resume(){if(!playing||!paused)return false;paused=false;if(audio){ctx?.resume().catch(()=>{});audio.play().catch(()=>fail(token,'Recording could not resume. Press Play to retry.'));}else if(utterance)synth.resume();else speak(token);return true;}
 function setVolume(v){volume=Math.max(0,Math.min(1,v));if(gain)gain.gain.value=volume;else if(audio)audio.volume=volume;}
 return {play,stop,pause,resume,setVolume,get active(){return playing;},get tts(){return tts;}};
}
root.AdventureNarration={create};
})(globalThis);
