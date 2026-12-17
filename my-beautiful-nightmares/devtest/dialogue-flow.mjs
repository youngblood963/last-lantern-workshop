// Ordinary feedback is presentation only. Never run progression callbacks from
// expiry; unknown effects, story transactions, tutorial instructions and
// multi-beat dialogue are protected conservatively (including their final beat).
const feedbackEffects=new Set(['teddy-purr','crow-caw','farm-gracie-play','six-den-peek','six-telescope']);
export function ordinaryDialogue(state,d=state?.dialogue){
  if(!d||state.pending!=null||d.after!=null||state.finished||state.story?.castle?.homecoming||
     !Array.isArray(d.lines)||d.lines.length!==1||(d.index??0)!==0||
     d.sceneEffect&&!feedbackEffects.has(d.sceneEffect)||d.slimeRelease)return false;
  return !state.tutorial||d.temporary===true||d.presentation==='feedback';
}
export const dialogueBlocks=state=>Boolean(state.dialogue&&!ordinaryDialogue(state));
export const interactionView=state=>ordinaryDialogue(state)?{...state,dialogue:null}:state;
export function retireOrdinaryDialogue(state,expected=state.dialogue){
  if(state.dialogue!==expected||!ordinaryDialogue(state,expected))return false;
  state.dialogue=null;return true;
}
// About 200 words/minute, plus orientation time; short lines have a 2.5s floor.
export function readingDuration(text){
  const words=String(text??'').trim().split(/\s+/u).filter(Boolean).length;
  return Math.max(2500,1000+words*300);
}
export const voiceTailMs=1500, voiceStallMs=8000, fadeMs=320;
// Poll the real media lifecycle only while waiting for the current recording;
// no wall-clock approximation is used while it is actually playing. An
// identity guard invalidates queued tick/fade callbacks on every replacement.
export function createDialogueLifetime({now=()=>performance.now(),schedule=setTimeout,cancel=clearTimeout,status,abortVoice,onFade,onExpire}){
  let active=null;
  const stop=()=>{if(active){cancel(active.timer);active=null;}};
  function observe(d){
    if(active?.dialogue===d)return;
    stop();if(!d)return;
    const record={dialogue:d,phase:null,since:now(),timer:null,fading:false};
    active=record;
    const later=(fn,ms)=>{record.timer=schedule(()=>{if(active===record)fn();},ms);};
    const fade=()=>{record.fading=true;onFade(d);later(()=>{active=null;onExpire(d);},fadeMs);};
    const tick=()=>{
      const phase=status(d);
      if(phase!==record.phase){record.phase=phase;record.since=now();}
      if(phase==='playing'){later(tick,100);return;}
      if(phase==='loading'||phase==='waiting'){
        if(now()-record.since<voiceStallMs){later(tick,100);return;}
        abortVoice(d);record.phase='failed';record.since=now();
      }
      const delay=record.phase==='ended'?voiceTailMs:readingDuration(d.lines[0][1]);
      const remain=delay-(now()-record.since);
      // Observe changes (e.g. voice toggle in Options) throughout the hold.
      if(remain>0)later(tick,Math.min(100,remain));else fade();
    };
    tick();
  }
  return {observe,stop,isFading:d=>active?.dialogue===d&&active.fading};
}
