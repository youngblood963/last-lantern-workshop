// Visual guidance only: the original Crow Sight puzzle and dialogue are unchanged.
export const towerClueText='That crow must have a much better view of the tower than I do.';
export const towerWindowBounds=[72.5,8,2.2,6.5];
export function towerClueVisible(state,d=state?.dialogue){
 const line=d?.lines?.[d.index??0];
 return state?.room==='farm-woods'&&state.story?.farm?.womanGone&&!state.story?.farm?.sawTower&&
   line?.[0]==='Lottie'&&line?.[1]===towerClueText;
}
// One cue per dialogue presentation, even when menus or incidental rendering
// rebuild the stage. Play at the word "tower" (approx. 72% of the recording)
// or use a short text-only fallback. Never change story or advance dialogue.
export function createTowerCue({voiceStatus,voiceProgress,isVisible,show,now=()=>performance.now(),schedule=setTimeout,cancel=clearTimeout}){
 const shown=new WeakSet();
 let active=null;
 function stop(){if(active){cancel(active.timer);active=null;}}
 function observe(dialogue){
   if(active?.dialogue===dialogue)return;
   stop();
   if(!dialogue||shown.has(dialogue))return;
   const record={dialogue,start:now(),timer:null};
   active=record;
   const tick=()=>{
     if(active!==record)return;
     if(!isVisible(dialogue)){stop();return;}
     const phase=voiceStatus(dialogue),progress=voiceProgress(dialogue),elapsed=now()-record.start;
     const ready=phase==='ended'||(phase==='playing'&&progress!==null&&progress>=.72)||
       (['silent','failed'].includes(phase)&&elapsed>=700)||
       (phase==='playing'&&progress===null&&elapsed>=4000)||
       (['loading','waiting'].includes(phase)&&elapsed>=8000);
     if(ready){shown.add(dialogue);stop();show();return;}
     record.timer=schedule(tick,75);
   };
   tick();
 }
 return {observe,stop};
}
