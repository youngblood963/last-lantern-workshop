/* One PLAYTEST quest gate for encounters, inventory and the workshop. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST')return;
const quest=CorvetteRestoration;
const eligible=()=>quest.eligible();
const active=()=>quest.active();
function announce(){
 if(!eligible()||player.flags.murphyRideAnnounced||quest.state().complete||!player.flags.interfaceUnlocked||
    ['title','wake','standing','handle','confirmHandle'].includes(stage))return;
 player.flags.murphyRideAnnounced=true;
 addImmediate('ASTRID > Murphy is looking for you. See him at the workshop, check out his photo, or look for his Corvette on the road.','bright');
}
const previousNeeds=RoadScenarioRegistry.wo3Needs;
RoadScenarioRegistry.wo3Needs=function(...args){return active()&&quest.state().found&&previousNeeds.apply(this,args);};
const previousCandidates=r10Candidates;
r10Candidates=function(region,kind){
 const candidates=previousCandidates(region,kind);
 return eligible()?candidates:candidates.filter(i=>r10Pool(region)[i]?.title!=="MURPHY'S LOST CORVETTE");
};
const previousPack=addPack;
addPack=function(name,...args){
 const matchingJob=name==='Restored Corvette Windshield'&&player.flags.v49MurphyJob?.key==='corvetteWindshield';
 if(!eligible()&&CORVETTE_PARTS.includes(name)&&!matchingJob)return false;
 return previousPack.call(this,name,...args);
};
const previousOnce=RoadScenarioRegistry.wo2Once;
RoadScenarioRegistry.wo2Once=function(key,...args){
 if(!eligible()&&['windshield','wo3Battery'].includes(key))return false;
 return previousOnce.call(this,key,...args);
};
const previousCore=handleCommandCore;
handleCommandCore=async function(raw){
 const cmd=r5Mapped(raw);
 const q=quest.state();
 if(eligible()&&!busy&&!q.complete&&stage==='mercy'&&mercyLocation==='murphy'&&
    ['inspect corvette','inspect corvette photo','corvette photo'].includes(cmd)&&!q.active){
  q.active=true;
  add('MURPHY’S RIDE — Find the Corvette along the highway, then tell Murphy where it is.','reward');
  quest.save();
 }
 return previousCore.call(this,raw);
};
const previousSync=GraphicalUI.sync;
GraphicalUI.sync=function(...args){quest.state();announce();return previousSync.apply(this,args);};
const previousXp=gainXp;
gainXp=function(...args){const old=Number(player.level),result=previousXp.apply(this,args);if(old<quest.LEVEL)announce();return result;};
globalThis.Route127MurphyGate=Object.freeze({eligible,active});
})();
