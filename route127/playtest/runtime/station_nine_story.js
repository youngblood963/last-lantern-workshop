/* PLAYTEST only. Rani's lead shares the existing Station Nine discovery record. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST')return;
const flag=()=>player.flags.stationNineBrief;
const report='MENTION SYN, LUNA AND FORGE';
const check='ASK ABOUT THE VERIFICATION';
const steps=()=>Math.min(5,Math.max(0,(lanternState()?.moveSerial||0)-(flag()?.startMove||0)));
const verified=()=>['verified','complete'].includes(flag()?.phase);
const save=()=>v49Autosave();
function brief(){
 add("SYN > I've heard the Abandoned Motel is having some trouble with the New Dominion. We have an informant there named Rani Kapoor. Find her and tell her you know me.",'bright');
 if(!flag()){player.flags.stationNineBrief={phase:'briefed'};save();}
}
function rani(cmd){
 const q=flag();
 if(!q)return false;
 if(cmd==='talk to rani kapoor'&&q.phase==='briefed'){
  add('RANI KAPOOR > Are you with the New Dominion? Who sent you?','bright');return true;
 }
 if(cmd===report.toLowerCase()&&q.phase==='briefed'){
  add("You mention Syn, Luna and Forge.",'system');
  add("RANI KAPOOR > Knowing a few names doesn't mean I can trust you. I'll send a message to my contacts and see if your story checks out. Come back later.",'bright');
  q.phase='waiting';q.startMove=lanternState()?.moveSerial||0;save();return true;
 }
 if((cmd===check.toLowerCase()||cmd==='talk to rani kapoor')&&q.phase==='waiting'){
  if(steps()<5){
   const remaining=5-steps();
   add("RANI KAPOOR > I haven't heard back yet. Give it some time.",'bright');
   add('Verification · '+remaining+' road movement '+(remaining===1?'turn':'turns')+' remaining.','system');
  }else{
   add("RANI KAPOOR > Well, looks like you weren't lying. Syn knows who you are. We've got a forward base operating north of here. Go into the back room and contact him yourself.",'bright');
   q.phase='verified';save();
  }
  return true;
 }
 return false;
}
function contact(){
 if(!verified())return;
 add("SYN > Station Nine is our forward operating base for the Tomorrow Project in this region. We're establishing a presence here, and I think it's time you saw what we've been working on. Head north to West Ridge Road and follow the dirt path.",'bright');
 if(flag().phase==='complete')return;
 const edge='west-ridge--abandoned-motel';
 if(!player.flags.r18Station){
  player.flags.r18Station={edge,step:0,parts:{},hunters:'active',restored:false};
  add('STATION NINE DISCOVERED — West Ridge Road','reward');
 }
 flag().phase='complete';save();
}
function journal(){
 const phase=flag()?.phase;
 if(!phase)return null;
 return {title:'Station Nine — Syn’s Informant',completed:phase==='complete',summary:({
  briefed:'Speak to Rani Kapoor at the Abandoned Motel. Mention Syn, Luna and Forge.',
  waiting:steps()<5?'Travel five road movement turns, then return to Rani Kapoor ('+steps()+'/5).':'Return to Rani Kapoor at the Abandoned Motel.',
  verified:'Use Rani’s back-room terminal to contact Syn.',
  complete:'Syn revealed the forward base. Follow the dirt path from West Ridge Road.'
 })[phase]};
}
globalThis.Route127StationNineStory=Object.freeze({brief,rani,contact,journal,verified,options(){
 return flag()?.phase==='briefed'?[report]:flag()?.phase==='waiting'?[check]:verified()?['ENTER BACK ROOM']:[];
}});
})();
