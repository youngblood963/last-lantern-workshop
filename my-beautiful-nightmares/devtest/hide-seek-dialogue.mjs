// Only the owner-approved lines. Queue every milestone; none blocks the timer,
// navigation or discovery. Use the main adventure's exclusive voice channel
// and real media/reading lifetime, not an independent music or audio element.
import {createDialogueLifetime} from './dialogue-flow.mjs?v=dialogue-flow-1';
export const hideLines=Object.freeze({
 intro:"Everyone's hiding! Can you help me find all twenty-five of my friends?",
 begin:"Ready or not, here we come!",
 first:"Found you!",
 half:"We're getting pretty good at this!",
 last:"Just one more! I wonder where they're hiding.",
 complete:"We found everyone! That was so much fun!",
 best:"That's our fastest time yet!"
});
export function hideMilestone(count,improved=false){
 return count===1?['first']:count===13?['half']:count===24?['last']:count===25?['complete',...(improved?['best']:[])]:[];
}
export function createHideDialogue({voice,show,fade,remove,onIdle=()=>{},lifetime=createDialogueLifetime}){
 let current=null,queue=[],seen=new Set();
 const clock=lifetime({status:voice.status,abortVoice:voice.abort,onFade:d=>{if(current===d)fade(d);},onExpire:d=>{
  if(current!==d)return;
  voice.clear();remove(d);current=null;next();
 }});
 function next(){
  if(current)return;
  const key=queue.shift();
  if(!key){onIdle();return;}
  current={key,lines:[['Lottie',hideLines[key]]],index:0};
  show(current);voice.play(current);clock.observe(current);
 }
 function enqueue(...keys){
  for(const key of keys)if(Object.hasOwn(hideLines,key)&&!seen.has(key)){seen.add(key);queue.push(key);}
  if(!current&&queue.length)next();
 }
 function reset(){
  clock.stop();queue=[];seen=new Set();
  voice.clear();if(current)remove(current);current=null;
 }
 return {enqueue,reset,current:()=>current};
}
