(function(root){
'use strict';
const E=root.AdventureEngine;
const clean=t=>String(t).replace(/\*\*([^*]+)\*\*/g,'$1').replace(/\*([^*]+)\*/g,'$1');
function createRaw({onEnd=()=>{},onError=()=>{},onStatus=()=>{},persistent=false}={}){
 let audio=null,ctx=null,gain=null,reused=null,utterance=null,token=0,volume=.8,playing=false,paused=false,segments=[],segment=0,tts=false,playAttempt=0,deferredMedia=null;
 const synth=root.speechSynthesis;
 function stop(){token++;playAttempt++;deferredMedia=null;playing=false;paused=false;if(audio){const a=audio;audio=null;a.onended=a.onerror=null;a.pause();a.removeAttribute('src');a.load();}if(ctx&&!persistent){ctx.close().catch(()=>{});ctx=null;gain=null;}if(utterance){synth?.cancel();utterance=null;}segments=[];}
 function unlock(){if(!persistent)return;if(!reused){reused=new Audio();reused.crossOrigin='anonymous';reused.preload='auto';try{const C=root.AudioContext||root.webkitAudioContext;if(C){ctx=new C();const source=ctx.createMediaElementSource(reused);gain=ctx.createGain();source.connect(gain);gain.connect(ctx.destination);gain.gain.value=volume;}}catch{gain=null;}}ctx?.resume().catch(()=>{});}
 function destroy(){stop();if(ctx){ctx.close().catch(()=>{});ctx=null;gain=null;}reused=null;}
 function end(t){if(t!==token)return;playing=false;paused=false;onEnd();}
 function fail(t,message){if(t!==token)return;playing=false;paused=false;onError(message);}
 function speak(t){if(t!==token||paused)return;if(segment>=segments.length){end(t);return;}try{
  utterance=new SpeechSynthesisUtterance(segments[segment]);utterance.volume=volume;utterance.rate=.88;
  utterance.onend=()=>{if(t!==token)return;utterance=null;segment++;if(!paused)speak(t);};
  utterance.onerror=e=>{if(t===token)fail(t,'Browser narration stopped ('+e.error+'). Press Play to retry.');};
  synth.speak(utterance);
 }catch{fail(t,'Browser narration is unavailable. Assign a recorded narration asset.');}}
 // A pending play() rejection can arrive after pause or a replacement recording.
 // Only the current, unpaused attempt may change narration state.
 function playMedia(a,t,onFailure){const attempt=++playAttempt;a.play().catch(error=>{if(t!==token||audio!==a||attempt!==playAttempt||paused)return;onFailure(error);});}
 function mediaEvent(a,t,handler){if(t!==token||audio!==a)return;if(paused){deferredMedia=handler;return;}handler();}
 function play(d,p,s,opts={}){stop();playing=true;const t=token,src=d.assets[E.narration(p,s)]?.src;
  if(src){tts=false;onStatus('Recorded narration');if(persistent)unlock();const a=audio=persistent?reused:new Audio(src);if(persistent)a.src=src;audio.preload='auto';if(!persistent)try{const C=root.AudioContext||root.webkitAudioContext;if(C&&(src.startsWith('data:')||new URL(src,location.href).origin===location.origin)){ctx=new C();const source=ctx.createMediaElementSource(audio);gain=ctx.createGain();source.connect(gain);gain.connect(ctx.destination);gain.gain.value=volume;ctx.resume().catch(()=>{});}}catch{gain=null;}if(gain)gain.gain.value=volume;else audio.volume=volume;audio.onended=()=>mediaEvent(a,t,()=>end(t));
   const fallback=()=>{if(t!==token||audio!==a)return;if(opts.skipFallback){stop();onError('Announcement unavailable');return;}if(persistent){stop();onError('Recording unavailable. Press Play to retry.');return;}const wasPaused=paused;stop();playing=true;paused=wasPaused;startSpeech(d,p,s,token);};
   audio.onerror=()=>mediaEvent(a,t,fallback);playMedia(a,t,fallback);return;}
  if(opts.skipFallback){stop();onError('Announcement unavailable');return;}if(persistent){stop();onError('Recording unavailable. Press Play to retry.');return;}startSpeech(d,p,s,t);
 }
 function startSpeech(d,p,s,t){
  tts=true;onStatus('Browser voice · prototype');if(!synth||!root.SpeechSynthesisUtterance){fail(t,'No browser voice available. Assign a recorded narration asset.');return;}
  const text=clean(E.narrative(p,s)).trim();if(!text){end(t);return;}
  // Short chunks avoid long-utterance limits and allow volume changes between segments.
  segments=(text.match(/[^.!?\n]+[.!?]*|[.!?]+/g)||[text]).flatMap(x=>x.trim().match(/.{1,180}(?:\s|$)|\S{1,180}/g)||[]).map(x=>x.trim()).filter(Boolean);
  segment=0;synth.cancel();speak(t);
 }
 function pause(){if(!playing||paused)return;paused=true;playAttempt++;if(audio)audio.pause();else if(utterance)synth.pause();}
 function resume(){if(!playing||!paused)return false;paused=false;if(deferredMedia){const handler=deferredMedia;deferredMedia=null;handler();return true;}if(audio){ctx?.resume().catch(()=>{});const a=audio,t=token;playMedia(a,t,()=>fail(t,'Recording could not resume. Press Play to retry.'));}else if(utterance)synth.resume();else speak(token);return true;}
 function setVolume(v){volume=Math.max(0,Math.min(1,v));if(gain)gain.gain.value=volume;else if(audio)audio.volume=volume;}
 return {play,stop,pause,resume,setVolume,unlock,destroy,get active(){return playing;},get tts(){return tts;}};
}
const gap=(d,from,to,mode)=>{const cfg=d.pacing;if(!cfg)return 0;if(from.chapter!==to.chapter)return cfg.chapter||0;if(mode==='reader'&&!from.autoAdvance)return 0;return cfg.transitions?.[from.id+'>'+to.id]??(from.autoAdvance?cfg.automatic:cfg.decision)??0;};
function create(opts={}){
 const {onEnd=()=>{},onError=()=>{},onStatus=()=>{},onPhase=()=>{},beforeStep=()=>true,persistent=false}=opts;
 let d,p,s,phase='',pending=null,timer=0,remaining=0,started=0,active=false,paused=false,serial=0;
 const raw=createRaw({persistent,onEnd:()=>{if(!active||!beforeStep())return;if(phase==='title')afterTitle();else{active=false;phase='';onEnd();}},onError:m=>{if(!active||!beforeStep())return;if(phase==='title')afterTitle();else{active=false;phase='';onError(m);}},onStatus});
 function mark(value,wait=0){phase=value;onPhase(value,wait);}
 function stop(){serial++;clearTimeout(timer);timer=0;pending=null;remaining=0;active=false;paused=false;phase='';raw.stop();}
 function schedule(ms,fn){remaining=ms;pending=fn;const id=serial;started=Date.now();if(ms<=0){pending=null;if(active&&id===serial&&beforeStep())fn();return;}timer=setTimeout(()=>{timer=0;pending=null;remaining=0;if(active&&!paused&&id===serial&&beforeStep())fn();},ms);}
 function story(){mark('story');raw.play(d,p,s);}
 function afterTitle(){mark('afterTitle');onStatus('A moment of quiet');schedule(d.pacing?.afterTitle??0,story);}
 function title(c){mark('title');onStatus('Chapter announcement');raw.play(d,{title:c.title,text:c.announcement.text,narration:c.announcement.asset},s,{skipFallback:true});}
 function play(pkg,passage,state){stop();d=pkg;p=passage;s=state;active=true;const c=E.chapterOf(d,p),entry=c?.entry===p.id&&c?.announcement;
  const begin=()=>{if(!beforeStep())return;if(entry&&s.audioPhase!=='story'){if(s.audioPhase==='afterTitle')afterTitle();else title(c);}else story();};
  if(d.pacing&&s.audioWait>0){mark(s.audioPhase||'title',s.audioWait);onStatus('A moment of quiet');schedule(s.audioWait,begin);}else begin();
 }
 function pause(){if(!active||paused)return;paused=true;if(pending){clearTimeout(timer);timer=0;remaining=Math.max(0,remaining-(Date.now()-started));}else raw.pause();}
 function resume(){if(!active||!paused)return false;paused=false;if(pending)schedule(remaining,pending);else raw.resume();return true;}
 return {play,stop,pause,resume,unlock:raw.unlock,destroy(){stop();raw.destroy();},setVolume:raw.setVolume,get active(){return active;},get paused(){return paused;},get tts(){return raw.tts;},get phase(){return phase;}};
}
root.AdventureNarration={create,gap};
})(globalThis);
