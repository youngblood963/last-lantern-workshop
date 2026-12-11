// Station Nine maintenance compound and its existing tower quest.
const StationNine={
 node:'west-ridge',
 state(){const f=player.flags;const q=f.r18Station||(f.r18Station={parts:{},hunters:'active',restored:false});return q.facility||(q.facility={});},
 atFixed(){const g=lanternState();return !!g&&!g.currentEdgeId&&g.nodeId===this.node;},
 canEnter(){const g=lanternState();return !!player.flags.r18Station&&!!g&&!g.pending&&(this.atFixed()||r18StationAvailable());},
 save(){updateHud();lanternSave();},
 enter(){if(!this.canEnter()){add('Discover the Dirt Path through the Broken Radio, then reach Station Nine’s West Ridge approach or your recorded entrance.','system');return false;}const s=this.state();s.discovered=true;s.visited=true;s.inside=true;s.area='main';if(this.atFixed())s.fixedEntranceVisited=true;this.menu();this.save();return true;},
 leave(){const s=this.state();s.inside=false;delete s.towerVisit;s.area='main';const g=lanternState();if(g?.currentEdgeId)lanternRoadMenu();else lanternNodeMenu();this.save();return true;},
 menu(){const s=this.state();stage='stationNine';add('STATION NINE — HIGHWAY MAINTENANCE DIVISION','place');
  if(['vehicle','storage','office','yard'].includes(s.area))s.area='main'; // Resume retired areas at the compound.
  if(s.area==='main'){add('The Tomorrow Project has set up inside the old highway maintenance compound. Light spills from the open garage, past the old maintenance trucks. '+(s.securityDefeated?'The clicking from the garage has stopped.':'A faint electronic clicking comes from inside the garage.'),'system');add('Salvage searches cost one action turn. Inspection and leaving are free.','system');r5DirectChoices(['INSPECT MAINTENANCE GARAGE','VISIT COMMUNICATIONS TOWER','OPERATIONS ROOM','SUPPLY DEPOT','LEAVE STATION']);outputQueue=outputQueue.then(()=>{delete currentHotkeys.b;});return;}
  if(s.area==='operations'){
   add('OPERATIONS ROOM','place');
   add('A relay operator checks the regional map while a repair bot sorts a jumble of connectors. A runner watches over the next outbound dispatch.','system');
   r5DirectChoices(['TALK TO OPERATIONS CREW','BACK']);return;
  }
  if(s.area==='depot'){
   add('SUPPLY DEPOT','place');
   add('Rivet Kessler has set up between salvaged shelves and crates of spare electronics.','system');
   r5DirectChoices(['TALK TO NETWORK TRADER','BACK']);return;
  }
  if(s.area==='garage'){add('MAINTENANCE GARAGE','place');add('Tomorrow Project mechanics and their bots work on salvaged machinery. In the old service bay, a pre-collapse security unit marked GOVERNMENT MAINTENANCE PROPERTY still guards the tool cabinets. '+(s.securityDefeated?'The unit lies permanently disabled.':'Its relay clicks. Activating it will identify you as an unauthorized intruder.'),'system');r5DirectChoices([...(s.securityDefeated?['SEARCH GARAGE CABINETS']:['ACTIVATE SECURITY UNIT']),'BACK']);}

 },
 depot(){
  if(!player.flags.r18Station?.restored){add('The Supply Depot opens after the Communications Tower is restored.','system');return false;}
  const s=this.state();
  delete s.towerVisit;s.area='depot';this.menu();this.save();return true;
 },
 claim(key,items){const s=this.state();if(s[key]){add('This area has already been searched; its useful supplies are gone.','system');return false;}if(!spendTurn()){add('No action turns remain for searching. You can still inspect or return to the highway.','system');return false;}s[key]=true;for(const [name,quantity]of items)for(let i=0;i<quantity;i++)r18RetainRoadReward(name,'material');this.save();return true;},
 fight(){const s=this.state();if(s.securityDefeated){add('The security unit remains disabled.','system');return false;}const base=combatSpecs['SECURITY DRONE'],level=Math.max(2,Math.min(base.level,Number(player.level)||1));s.area='garage';add('SECURITY UNIT > UNAUTHORIZED INTRUDER. GOVERNMENT MAINTENANCE EQUIPMENT IS PROTECTED.','danger');startCombat({name:'STATION NINE SECURITY UNIT',level,hp:Math.max(20,Math.round(base.hp*level/base.level)),min:Math.max(2,Math.round(base.min*level/base.level)),max:Math.max(4,Math.round(base.max*level/base.level)),xp:base.xp,bolts:0,stationNineSecurity:true,end:'The security unit locks in place, its government warning cutting off mid-word.'},'stationNineSecurity');this.save();return true;},
 command(cmd){const s=this.state();if(s.area==='main'&&['return to highway','leave station'].includes(cmd))return this.leave();if(s.area!=='main'&&['back to station nine','back','b'].includes(cmd)){s.area='main';this.menu();this.save();return true;}
  if(s.area==='main'&&cmd==='inspect maintenance garage'){s.area='garage';this.menu();this.save();return true;}
  if(s.area==='main'&&cmd==='operations room'){s.area='operations';this.menu();this.save();return true;}
  if(s.area==='main'&&cmd==='supply depot')return this.depot();
  if(s.area==='depot'&&cmd==='talk to network trader'){
   if(player.flags.r18Station.restored)r18StationTrader();
   return true;
  }
  if(s.area==='operations'&&cmd==='talk to operations crew'){
   add('RELAY OPERATOR > Even the busted radios are good for parts. Leave them by the workbench.','bright');
   this.menu();return true;
  }
  if(s.area==='main'&&cmd==='visit communications tower'){s.towerVisit=true;stage='r18Station';r18StationMenu();this.save();return true;}
  if(s.area==='garage'&&cmd==='activate security unit')return this.fight();
  if(s.area==='garage'&&cmd==='search garage cabinets'){if(!s.securityDefeated)add('The security unit still guards the cabinets.','danger');else this.claim('garageSearched',[['Scrap Metal',2],['Wire',1]]);}
  else add('Choose one of the displayed Station Nine actions.','system');
  this.menu();this.save();return true;
 }
};
const stationNineOldAtOrigin=r18StationAtOrigin;r18StationAtOrigin=function(){return !!player.flags.r18Station&&StationNine.atFixed()||stationNineOldAtOrigin();};
const stationNineOldEnter=r18StationEnter;r18StationEnter=function(){return StationNine.enter();};
const stationNineOldReturn=r18StationReturn;r18StationReturn=function(){if(player.flags.r18Station?.facility?.towerVisit){const s=StationNine.state();delete s.towerVisit;s.area='main';StationNine.menu();StationNine.save();return;}return stationNineOldReturn();};
const stationNineRender=renderCurrentChoices;renderCurrentChoices=function(){if(stage==='stationNine')return StationNine.menu();return stationNineRender();};
const stationNineCore=handleCommandCore;handleCommandCore=async function(raw){const cmd=r5Mapped(raw);if(!busy&&['lanternNode','lanternRoad'].includes(stage)&&['enter station nine','visit station nine'].includes(cmd))return StationNine.enter();if(!busy&&stage==='stationNine'&&!/^(save|load|inventory|status|map|quests|help|use)(?: |$)/.test(cmd))return StationNine.command(cmd);return stationNineCore(raw);};
// Only this location's new robot is intercepted. All damage, attacks, death and
// base XP resolution run through the existing combat engine unchanged.
const stationNineCombat=handleCombat;handleCombat=function(cmd){const c=combatState,ours=!!c?.stationNineSecurity;const result=stationNineCombat(cmd);if(!ours)return result;const s=StationNine.state();if(!combatState&&c.hp<=0&&stage!=='fallen'){if(!s.securityDefeated){s.securityDefeated=true;for(const name of ['Scrap Metal','Wire','Electronics'])r18RetainRoadReward(name,'material');}s.area='garage';StationNine.menu();StationNine.save();}else if(!combatState&&stage!=='fallen'){s.area='garage';StationNine.menu();StationNine.save();}else if(stage==='fallen'){s.inside=false;delete s.towerVisit;StationNine.save();}return result;};
const stationNineQuests=showQuests;showQuests=function(){stationNineQuests();if(player.flags.r18Station?.facility?.discovered)add('DISCOVERED LOCATION — STATION NINE: West Ridge Road. Your previously recorded dirt path remains available.','system');};

// Restore the approved post-repair replies without changing tower quest rewards.
StationNine.transmissions=function(){const q=player.flags.r18Station;if(!q?.restored)return false;add('STATION NINE — RESTORED EMERGENCY CHANNEL','place');add('EVELYN CROSS > We have a reply. Listen.','bright');add('RELAY SEVENTEEN > Station Nine, your signal is received.','system');add('AUTOMATED TRANSMISSION > Tomorrow Network link detected. Await routing.','system');q.restoredTransmissionsHeard=true;this.save();return true;};
const stationNineTowerMenu=r18StationMenu;r18StationMenu=function(){stationNineTowerMenu();if(!player.flags.r18Station?.facility?.towerVisit)outputQueue=outputQueue.then(()=>{delete currentHotkeys.b;});if(player.flags.r18Station?.restored)lanternAppendChoices(['LISTEN TO RESTORED TRANSMISSIONS']);};
const stationNineTowerCommand=r18StationCommand;r18StationCommand=function(cmd){const restored=!!player.flags.r18Station?.restored;if(stage==='r18Station'&&cmd==='listen to restored transmissions'){StationNine.transmissions();return r18StationMenu();}if(stage==='r18StationTrader'&&['back','b','return to station'].includes(cmd)&&StationNine.state().area==='depot'){StationNine.menu();return StationNine.save();}const result=stationNineTowerCommand(cmd);if(!restored&&player.flags.r18Station?.restored)StationNine.transmissions();return result;};
