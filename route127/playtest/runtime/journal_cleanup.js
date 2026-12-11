/* DEVTEST: canonical, state-driven graphical journal.
 * Presentation only: no quest flags, map positions, rewards or saves mutated.
 * One Relay entry, one location per site, no scraped prose as fake quests.
 */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST'||typeof TravelerPanels==='undefined')return;
const panel=TravelerPanels;
const seaportObjectives={
 shipment:'Search the abandoned loading area on the Causeway between Boulder Junction and Seaport.',
 houseRules:'Search the gambler’s camp on the coastal approach to Seaport, near the Causeway.',
 lights:'Buy the communications module from Old Man Finn on the Causeway for 100 Bolts.'
};
const done=state=>['done','complete','completed'].includes(String(state||'').toLowerCase());
const visible=state=>state!==undefined&&state!==null&&state!==false&&
  !['','locked','upcoming','new'].includes(String(state).toLowerCase());
const relayNames={
 ask:'Ask Tim, Jen, or Murphy about the Relay Station in Solace.',
 find:'Investigate the Relay Station behind Solace’s north wall.',
 stabilize:'Recover all four Relay components and return to the station.'
};
function relayDetails(){
 const f=player.flags,details=[];
 if(f.relayQuest==='complete'){
  details.push('Connection stabilized.');
  for(const name of ['Power Regulator','Antenna Servo','Shielded Feed Coupler','Signal-Conditioning Module'])details.push(name+' — Status: Installed');
  return details;
 }
 if(f.relayQuest==='stabilize'){
  const parts=f.relayParts||{};
  const count=['johnny','yard','branch','east'].filter(k=>!!parts[k]).length;
  const systems={johnny:'console',yard:'antenna',branch:'cables',east:'monitor'};
  const names={johnny:'Power Regulator',yard:'Antenna Servo',branch:'Shielded Feed Coupler',east:'Signal-Conditioning Module'};
  const places={johnny:'Johnny in Solace',yard:'the Scrap Yard',branch:'the signal cabinet on Old Service Road',east:'old communications equipment at the Factory crossroads'};
  details.push('Components recovered: '+count+'/4.');
  let undiscovered=false;
  for(const key of Object.keys(systems)){
   const known=!!(f.relayPartsRevealed||f.relayInspected?.[systems[key]]||parts[key]);
   const state=f.relayQuest==='complete'?'Installed':parts[key]?'Acquired':known?places[key]:'???';
   if(state==='???')undiscovered=true;
   details.push(names[key]+' — '+(['Acquired','Installed'].includes(state)?'Status: '+state:'Location: '+state));
  }
  if(undiscovered)details.push('Examine the damaged components at the Relay Station to determine where replacement parts might be found.');
  if(count===4)details.push('Return to the Relay Station to stabilize the connection.');
 }else details.push(relayNames[f.relayQuest]||'Investigate the Relay Station in Solace.');
 return details;
}
const descriptions={
 r18CountyQuest:'Follow the county rescue leads to Eli Mercer.',
 r18DanielQuest:'Follow the clues to Daniel Bennett.',
 mainSolaceQuest:'Reach the settlement of Solace.',
 timQuest:'Find Tim’s Old Badge and return it to him in Solace.',
 murphyQuest:'Recover the usable serpentine belt and return it to Murphy.',
 jenQuest:'Track the missing supplies and runner for Jen.',
 johnnyQuest:'Recover Johnny’s missing ledger.',
 amiiQuest:'Recover the missing bank satchel.',
 waynePatientQuest:'Find medicine for Wayne’s patient.',
 houseQuest:'Investigate the occupied abandoned house.',
 timHouseBounty:'Resolve the old-house bounty and report to Tim.',
 terribleBillyBounty:'Find Terrible Billy and return proof to Tim.',
 jenUnpaidTab:'Settle the unpaid tavern tab.',
 jenFamiliarFace:'Follow Jen’s lead on the familiar traveler.'
};
const relayCount=f=>['johnny','yard','branch','east'].filter(key=>f.relayParts?.[key]).length;
const turnIn={
 timQuest:'Return the badge to Tim.',
 murphyQuest:'Return the belt to Murphy.',
 johnnyQuest:'Deliver the ledger to Johnny.',
 amiiQuest:'Deliver the satchel to Amii.',
 waynePatientQuest:'Deliver the medicine to Wayne.',
 timHouseBounty:'Report back to Tim.',
 terribleBillyBounty:'Return proof to Tim or Kaiden.'
};
const searches={
 timQuest:'Find Tim’s old badge.',
 murphyQuest:'Find a usable serpentine belt.',
 johnnyQuest:'Find Johnny’s missing ledger.',
 amiiQuest:'Find the missing bank satchel.',
 waynePatientQuest:'Find medicine for Wayne’s patient.'
};
function sideObjective(key,state){
 if(key==='jenQuest')return jenQuestObjective();
 if(key==='houseQuest'&&state==='cleared')return 'Check the loose floorboard.';
 if(['found','recovered','proof','ready'].includes(state)&&turnIn[key])return turnIn[key];
 return searches[key]||descriptions[key];
}
function corvetteObjective(q,requirements){
 if(!q.retrieved&&!(q.retrievalEndsAt&&q.retrievalEndsAt<=Date.now())){
  return q.retrievalEndsAt?'Wait for Astrid to recover the Corvette.':
   q.found?'Report the Corvette’s location to Murphy.':'Find the abandoned Corvette.';
 }
 const labels=['Collect tires','Find a battery','Repair the windshield','Collect scrap metal'];
 for(const [i,[name,needed,type]] of requirements.entries()){
  const count=CorvetteRestoration.count(name,type);
  if(count>=needed)continue;
  const installed=i===0?4-needed:0;
  return labels[i]+(i===0||i===3?' ('+(installed+count)+'/'+(installed+needed)+')':'')+'.';
 }
 return CorvetteRestoration.paints().length?'Return to Murphy to restore the Corvette.':'Find a can of paint.';
}
function factoryObjective(f){
 if(f.portChargePrepared)return 'Use dynamite at the collapsed overpass.';
 if(f.r5ChargeJob)return 'Return to Forge when the charge is ready.';
 if(!f.v49FactoryMet)return 'Find Forge at the Factory.';
 if(!f.v49TerminalRead)return 'Investigate the Factory terminal.';
 if(!f.r5ForgeBriefed)return 'Speak to Forge about the blocked road.';
 const count=Object.values(R5_CHARGE_SITES).filter(name=>f.r5ChargeParts?.[name]).length;
 if(count<4)return 'Recover charge materials ('+count+'/4).';
 return f.factoryDungeon?.done?.length>=4?'Return to Forge to craft dynamite.':'Clear the Factory to reach the Foreman.';
}
function seaportObjective(f){
 if(!f.seaportRoute?.arrived)return 'Follow the freight line to Seaport.';
 switch(f.seaport55?.stage){
  case 'free':return 'Free the survivors at Harbor Docks.';
  case 'confront':return 'Confront the fishermen at Harbor Docks.';
  default:return 'Investigate the fishermen at Harbor Docks.';
 }
}
function storyProgress(){
 const f=player.flags;
 // Later milestones are proof of earlier progress, even if old save slots
 // retained a stale Solace/Relay flag. Read-only: never rewrite the cloud save.
 const seaportLiberated=!!(f.seaport55?.freed||f.chapterOneComplete);
 const boulderCleared=!!(f.portRoadCleared||seaportLiberated);
 const factoryReached=!!(f.v49FactoryMet||f.factoryQuest==='active'||
   done(f.factoryQuest)||f.portChargePrepared||boulderCleared);
 return {seaportLiberated,boulderCleared,factoryReached};
}
function objective(){
 const f=player.flags,p=storyProgress();
 if(p.seaportLiberated){
  if(globalThis.Route127Dominion?.eligible())return Route127Dominion.cleared()?
   'Continue exploring.':Route127Dominion.objective();
  if(f.chapterTwoTransmission)return 'Continue exploring.';
  if(f.tomorrowProjectChoice)return 'Check the Seaport terminal for a new transmission.';
  return portQuestObjective();
 }
 if(p.boulderCleared)return seaportObjective(f);
 if(p.factoryReached||done(f.relayQuest))return factoryObjective(f);
 if(!done(f.mainSolaceQuest)&&!visible(f.relayQuest))return 'Reach Solace and find shelter.';
 if(f.relayQuest==='stabilize'){
  const count=relayCount(f);
  if(count===4)return 'Return to the Relay Station.';
  if(f.relayPartsRevealed||count)return 'Recover Relay components ('+count+'/4).';
  return 'Inspect the Relay Station systems.';
 }
 return relayNames[f.relayQuest]||'Speak to Tim about the Relay.';
}
function build(page){
 const f=player.flags,rows=[],seen=new Set();
 function push(title,details,summary,main=false){
  const key=title.toLowerCase().replace(/[^a-z0-9]/g,'');
  if(seen.has(key))return;
  seen.add(key);rows.push({id:key,title,details:Array.isArray(details)?details:[details],summary,main});
 }
 if(page==='locations'){
  if(f.wo4Hospital?.discovered){
   const q=f.wo4Hospital;
   push('St. Mercy Hospital',['Trade Route. '+(q.cleared?'Entrance cleared.':'Entrance still guarded.')]);
  }
  if(f.wo6Sites?.freshMartDiscovered||f.wo2?.freshMartClue)
   push('Fresh Mart',['Industrial Road. Discovered location.']);
  if(f.r18Station?.facility?.discovered)
   push('Station Nine',['West Ridge Road. Discovered location.']);
  if(f.wo2?.wo4BrokenBridge)push('Broken Bridge',['Discovered location. No onward route established.']);
  return rows;
 }
 const completed=page==='completed';
 const stationBrief=globalThis.Route127StationNineStory?.journal();
 const checkpointPending=globalThis.Route127Dominion?.eligible()&&!Route127Dominion.cleared();
 if(stationBrief&&stationBrief.completed===completed)
  push(stationBrief.title,[stationBrief.summary],stationBrief.summary,!completed&&!checkpointPending);
 const progress=storyProgress();
 // Main story milestones are independent from Chapter One completion. In particular,
 // liberating Seaport must stay completed while the transmitter remains unfinished.
 if(completed){
  if(progress.boulderCleared)
   push('Factory — Prepare the Dynamite',['The charge was prepared and the boulder at Boulder Junction was destroyed. Road to Seaport opened.','Completed.']);
  if(progress.seaportLiberated)
   push('Liberate Seaport',['Fishermen defeated; prisoners freed. Seaport liberated.','Completed.']);
 }else if(progress.seaportLiberated){
  if(!f.chapterTwoTransmission)push('The Road to Seaport — Tomorrow Project',[objective()],objective(),true);
 }else if(progress.boulderCleared){
  push('Liberate Seaport',['Travel to Seaport, defeat the fishermen enforcers and free the survivors at Harbor Docks.'],objective(),true);
 }else if(progress.factoryReached){
  const detail=objective();
  const details=[detail];
  if(f.r5ForgeBriefed&&detail.startsWith('Recover charge materials'))
   details.push('Search the Shipping Office, Maintenance Workshop, Observation Room and Underground Storage.');
  push('Factory — Prepare the Dynamite',details,detail,true);
 }else if(done(f.relayQuest)){
  push('Reach the Factory',['Follow the southern road to the Factory and find Forge in the entrance workshop.'],'Find Forge at the Factory.',true);
 }else if(!done(f.mainSolaceQuest)&&!visible(f.relayQuest)){
  push('Head to Solace',['Reach Solace and find shelter.'],'Reach Solace and find shelter.',true);
 }else if(!visible(f.relayQuest)){
  push('Restore the Relay',[objective()],'Speak to Tim about the Relay.',true);
 }
 // Quest flags are authoritative; raw log strings and location breadcrumbs are not.
 if(typeof R5_QUESTS!=='undefined')for(const [key,name] of R5_QUESTS){
  if(key==='relayQuest'||key==='mainSolaceQuest'&&!completed)continue;
  const state=f[key];if(!visible(state)||done(state)!==completed)continue;
  const guidance=completed?null:solaceRoadQuestObjective(key,state);
  const summary=guidance?.summary||sideObjective(key,state)||'Quest status: '+String(state)+'.';
  const details=[guidance?.detail||descriptions[key]||summary];
  if(completed)details.push('Completed.');
  else if(!guidance&&details[0]!==summary)details.unshift(summary);
  push(name,details,summary);
 }
 if(visible(f.relayQuest)&&done(f.relayQuest)===completed)
  push('Restore the Relay',completed?[...relayDetails(),'The Factory is the next lead.']:relayDetails(),
   f.relayQuest==='stabilize'&&!progress.factoryReached?objective():relayNames[f.relayQuest],!progress.factoryReached);
 if(globalThis.Route127Dominion?.eligible()&&Route127Dominion.cleared()===completed)
  {
  const detail=Route127Dominion.objective();
  push('Papers, Please',[detail],detail.split(' Known providers:')[0],true);
 }
 for(const entry of [globalThis.Route127OriginalInvention?.journal(),globalThis.Route127BartenderName?.journal()])
  if(entry?.completed===completed)push(entry.title,entry.details,entry.summary);
 if(completed){
  if(f.tomorrowProjectChoice)push('The Road to Seaport',['Demo complete.']);
  if(f.r18Courier?.delivered?.tim&&f.r18Courier?.delivered?.jen&&f.r18Courier?.delivered?.docks)
   push('Neither Rain Nor Ruin',['Delivered all three items. Solace Post Office opened.']);
  if(f.r18Station?.restored)push('Station Nine',['Communications restored.']);
 }else{
  if(f.r18Courier?.phase==='initial'){
   const d=f.r18Courier.delivered||{};
   const remaining=[['tim','Tim in Solace'],['jen','Jen in Solace'],
    ['docks','Seaport docks (after liberation)']].filter(([k])=>!d[k]).map(([,v])=>v);
   if(remaining.length)push('Neither Rain Nor Ruin',['Deliver the remaining sealed mail: '+remaining.join('; ')+'.'],
    'Deliver sealed mail ('+(3-remaining.length)+'/3).');
  }
  if(f.r18Courier?.job){
   push('Postal Delivery',['Destination: '+f.r18Courier.job.destination+
      '. Status: '+f.r18Courier.job.status+'.'+(f.r18Courier.job.status==='delivered'?
      ' Return to Solace Post Office for payment.':'')],
    f.r18Courier.job.status==='delivered'?'Return to the Solace Post Office.':'Deliver mail to '+f.r18Courier.job.destination+'.');
  }
  if(f.r18Station&&!f.r18Station.restored&&f.r18Station.hunters)
   push('Station Nine',['Resolve the Signal Hunters and repair the tower.']);
 }
 const corvette=f.wo3Corvette;
 if(completed&&corvette?.complete){
  const color=(CORVETTE_PAINT[corvette.paint]||CORVETTE_PAINT.blue).replace(/ Paint$/,'');
  push('Murphy’s Ride',[(corvette.name||'The Corvette')+' was restored in '+color+'.','Astrid’s Road Flare pickup is available.']);
 }else if(!completed&&corvette?.active&&!corvette.complete&&CorvetteRestoration.eligible()){
  const objectives=[corvette.retrieved?'Corvette recovered.':
   corvette.retrievalEndsAt?'Wait for Astrid to recover the Corvette (24 hours from reporting).':
   corvette.found?'Report the Corvette’s location to Murphy.':'Find and inspect the abandoned Corvette.'];
  const requirements=CorvetteRestoration.required({...corvette,tiresSubmitted:corvette.tiresSubmitted||0,delivered:corvette.delivered||{}});
  const needed=requirements.filter(([,n])=>n>0).map(([name,n])=>n+' '+name);
  if(needed.length)objectives.push('Remaining parts: '+needed.join(', ')+'.');
  objectives.push('Any one paint color is accepted. Return to Murphy to restore the car.');
  push('Murphy’s Ride',objectives,corvetteObjective(corvette,requirements));
 }
 if(typeof R11_QUESTS!=='undefined'&&f.r11Quests)for(const [key,state] of Object.entries(f.r11Quests)){
  if(visible(state)&&done(state)===completed&&R11_QUESTS[key])
   push(R11_QUESTS[key].name,completed?['Completed.']:
    [key==='lights'&&state==='ready'?'Use FIX COMPUTER in the Rusty Anchor back room.':
     state==='ready'?'Return to '+R11_QUESTS[key].giver+' to report your findings.':seaportObjectives[key]]);
 }
 return rows.sort((a,b)=>Number(b.main)-Number(a.main));
}
panel.journalOutput=async function(entryId){
 this.working=true;
 if(this.closeButton)this.closeButton.disabled=true;
 try{
  this.questEntries=build(this.page);
  const selected=this.questEntries.findIndex(entry=>entry.id===entryId);
  if(selected>=0)this.questIndex=selected;
  this.questIndex=Math.min(Math.max(0,this.questIndex||0),Math.max(0,this.questEntries.length-1));
  this.mainObjective=objective();
 }finally{
  this.working=false;
  if(this.closeButton)this.closeButton.disabled=false;
 }
};
const previousJournal=panel.journal;
panel.journal=function(){
 if(this.page==='locations'){
  const left=this.node('section','traveler-list-section');
  left.appendChild(this.tabs(['Active','Completed','Locations'],'Locations',
   label=>this.journalPage(label.toLowerCase())));
  left.appendChild(this.node('p','traveler-main-objective','DISCOVERED LOCATIONS — recorded separately from quests.'));
  const list=this.node('div','traveler-list');
  for(const [i,e] of (this.questEntries||[]).entries()){
   const b=this.button(e.title,()=>{this.questIndex=i;this.render();},'traveler-quest');
   b.setAttribute('aria-pressed',String(i===this.questIndex));list.appendChild(b);
  }
  if(!this.questEntries?.length)list.appendChild(this.node('p','traveler-empty','No discovered sites recorded.'));
  left.appendChild(list);this.body.appendChild(left);
  const right=this.node('section','traveler-detail');right.appendChild(this.art('quests'));
  const selected=this.questEntries?.[this.questIndex];
  right.appendChild(this.node('h2','',selected?.title||'Discovered locations'));
  for(const detail of selected?.details||[])right.appendChild(this.node('p','',detail));
  this.body.appendChild(right);return;
 }
 // Existing visual design, with a third tab for actual locations.
 const originalTabs=this.tabs;
 this.tabs=function(labels,selected,fn){
  if(labels.length===2&&labels[0]==='Active'&&labels[1]==='Completed')
   labels=['Active','Completed','Locations'];
  return originalTabs.call(this,labels,selected,fn);
 };
 try{return previousJournal.call(this)}
 finally{this.tabs=originalTabs}
};
globalThis.Route127JournalFix=Object.freeze({build,objective});
})();
