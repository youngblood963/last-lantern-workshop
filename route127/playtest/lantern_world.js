/* Lantern Highway development branch. Graph state lives in existing character flags.
 * No account/backend schema changes; legacy travel fields are projections only. */
const LG_NODES=Object.fromEntries(LANTERN_WORLD_GRAPH.nodes.map(n=>[n.id,n]));
const LG_EDGES=Object.fromEntries([...(LANTERN_WORLD_GRAPH.legacyEdges||[]),...LANTERN_WORLD_GRAPH.edges].map(e=>[e.id,e]));
function lanternState(){return player.flags.lanternTravel;}
function lanternQuestEdge(){return lanternEdge()||LG_EDGES[lanternState()?.markerContext?.edge];}
function lanternEdge(){return LG_EDGES[lanternState()?.currentEdgeId];}
function lanternConnections(node){return LANTERN_WORLD_GRAPH.edges.filter(e=>e.a===node||e.b===node);}
function lanternOther(e,node){return e.a===node?e.b:e.a;}
function lanternAllowed(e){return !e.requires||!!player.flags[e.requires];}
function lanternMark(kind,id){const g=lanternState();if(!g[kind].includes(id))g[kind].push(id);}
function lanternCompass(a,b){const x=b[0]-a[0],y=b[1]-a[1];return (Math.abs(y)>Math.abs(x)*.45?(y>0?'south':'north'):'')+(Math.abs(x)>Math.abs(y)*.45?(x>0?'east':'west'):'');}
function lanternDestination(){const g=lanternState(),e=lanternEdge();return e?LG_NODES[g.direction>0?e.b:e.a].name:LG_NODES[g.nodeId]?.name||'the road';}
function lanternProgressText(){const g=lanternState(),e=lanternEdge();if(!e)return LG_NODES[g.nodeId].name;const to=g.direction>0?e.b:e.a,from=g.direction>0?e.a:e.b;return `${LG_NODES[e.a].name} ↔ ${LG_NODES[e.b].name} — heading ${lanternCompass(LG_NODES[from].anchor,LG_NODES[to].anchor)} toward ${LG_NODES[to].name}. ${g.direction>0?e.distanceTurns-g.stepIndex:g.stepIndex} / ${e.distanceTurns} movement turns remain.`;}
// Physical steps can move in a later graph revision. These values are the
// persistent script slots used by existing quest, XP and patrol save flags.
const LANTERN_SCRIPT_STEPS = {
 'house--solace': [0,1,2,3,4,5,6,7,8,9,10],
 'house--solace-upper-junction': [0,1,2,3,4,5,6],
 'solace-upper-junction--solace': [6,7,8,9,10],
 'solace--works-junction': [0,null,1,null,null,2,null,3],
 'works-junction--factory': [3,null,null,4,null,5,null,null,6],
 'factory--boulder-junction': [0,null,null,1,null,2,null,null,3],
 'boulder-junction--seaport': [3,null,null,null,null,null,4,null,null,null,null,null,5],
 'works-junction--scrap-yard': [null,1,2],
 'old-service-junction--old-service-road': [null,1,null,2,null,null]
};
const LANTERN_COAST_SLOTS = {
 gamblerCamp: 1, scavengerPatrol: 2, freightSpur: 3, serviceBox: 4,
 dronePatrol: 4, arrival: 5
};
function lanternScriptSlot(edge, step) {
 return LANTERN_SCRIPT_STEPS[edge.id]?.[step] ?? null;
}
function lanternLegacyProgress(edge, step) {
 for(let index=step;index>=0;index--){
  const slot=lanternScriptSlot(edge,index);
  if(slot!==null)return slot;
 }
 return step;
}
// Append one migration per revision. Its edge tables map old integer steps
// to new integer steps, including both endpoints and any scripted positions.
// Change the tables, script slots and graph costs in the same commit.
const LANTERN_POSITION_MIGRATIONS = [{}, {"solace--works-junction":[0,2,5,7],"works-junction--factory":[0,3,5,8],"old-service-junction--old-service-road":[0,1,3,4,5],"old-service-junction--iron-pit-arena":[0,2,4,6,7,9,11,13],"arena-lower-junction--arena-east-junction":[0,2,3,5,6],"iron-pit-arena--lowlands":[0,2,4,6,8,10,12],"arena-lower-junction--factory-west":[0,2,4,5,7],"scrap-yard--industrial-road":[0,1,2,4,5,6],"trade-route--industrial-junction":[0,2,4,5,7,9],"industrial-junction--east-coast-junction":[0,2,4,6,8],"industrial-road--factory-east":[0,1,3,4],"east-coast-junction--watchtower-ruins":[0,3,5,8,10],"factory-east--east-coast-lower":[0,3,6,8,11],"factory-west--west-coast-junction":[0,2,5,7,10,12],"lowlands--broken-bridge":[0,2,5,7],"lowlands--factory-west":[0,2,4,6,9,11,13,15],"factory--boulder-junction":[0,3,5,8],"boulder-junction--seaport":[0,6,12],"old-service-road--motel-interior-junction":[0,2,4],"trade-junction--east-highway-junction":[0,2,4]}];
// Revision 2 expands 20 geographic roads. Existing save positions are remapped
// proportionally; logical quest slots above remain attached to named milestones.
function lanternMigratePosition(g, flags, migrations=LANTERN_POSITION_MIGRATIONS) {
 for(let revision=g.positionRevision??0;revision<migrations.length;revision++){
  const maps=migrations[revision];
  const step=(edge,index)=>maps[edge]?.[index]??index;
  if(g.currentEdgeId){
   const edgeId=g.currentEdgeId;
   const oldStep=Number(g.stepIndex)||0;
   const newStep=step(edgeId,oldStep);
   const mapping=maps[edgeId];
   const edge=LG_EDGES[edgeId];
   if(mapping&&edge){
    const oldDistance=mapping.length-1;
    const direction=g.direction<0?-1:1;
    const oldProgress=direction>0?oldStep:oldDistance-oldStep;
    const newProgress=direction>0?newStep:edge.distanceTurns-newStep;
    const addedTurns=Math.max(0,newProgress-oldProgress);
    if(addedTurns>0)spendTurns(Math.min(addedTurns,Math.max(0,Number(player.turns)||0)));
   }
   g.stepIndex=newStep;
  }
  const seen=new WeakSet();
  function migrateOrigins(value){
   if(!value||typeof value!=='object'||seen.has(value))return;
   seen.add(value);
   if(typeof value.edge==='string'&&Number.isInteger(value.step)){
    value.step=step(value.edge,value.step);
   }
   for(const [key,child] of Object.entries(value)){
    if(key!=='wo5LegacyMarker')migrateOrigins(child);
   }
  }
  migrateOrigins(flags);
  g.positionRevision=revision+1;
 }
 return g;
}
function lanternProject(){const g=lanternState(),e=lanternQuestEdge();if(!g||!e)return;const savedStep=g.currentEdgeId?g.stepIndex:g.markerContext.step;if(r6Road())r6Road().active=false;roadTurnCharged=true;player.flags.eastReturning=g.direction<0;
 const p=e.plot?lanternLegacyProgress(e,savedStep):savedStep;
 if(e.plot==='house'){roadGoal=g.direction>0?'mercy':'house';roadTripLength=10;roadTurn=Math.max(0,(g.direction>0?p:10-p)-1);}
 else{roadGoal='east';roadTripLength=e.plot==='coast'?5:6;roadTurn=Math.max(0,Math.min(roadTripLength-1,p-1));}
}
// WO5: retain the old edge lookup, but migrate its saved physical position to
// the two live segments before rendering or moving. No travel turn is charged.
function lanternRoadCompletionMigrate(g,flags=player.flags){
 if(!g)return g;const splits=LANTERN_WORLD_GRAPH.roadCompletion?.splits||{};if(g.wo5RoadRevision===(LANTERN_WORLD_GRAPH.roadCompletion?.revision||1)&&!splits[g.currentEdgeId])return g;
 function position(id,step,direction=1,pending=false){
  const split=splits[id];if(!split)return {edge:id,step};
  const first=step<split.at||(step===split.at&&(pending?direction>0:direction<0));
  return {edge:first?split.first:split.second,step:first?step:step-split.at};
 }
 if(splits[g.currentEdgeId]){g.wo5LegacyMarker={edge:g.currentEdgeId,step:Number(g.stepIndex)||0};const p=position(g.currentEdgeId,Number(g.stepIndex)||0,g.direction,g.pending);g.currentEdgeId=p.edge;g.stepIndex=p.step;const e=LG_EDGES[p.edge];g.nodeId=g.direction>0?e.a:e.b;}
 // Preserve existing hidden-site/quest origins on the same physical road step.
 const seen=new WeakSet();function origins(obj){if(!obj||typeof obj!=='object'||seen.has(obj))return;seen.add(obj);
  if(typeof obj.edge==='string'&&splits[obj.edge]&&Number.isFinite(obj.step)){const p=position(obj.edge,obj.step,-1,false);obj.edge=p.edge;obj.step=p.step;}
  for(const [key,val]of Object.entries(obj))if(key!=='wo5LegacyMarker'&&val&&typeof val==='object')origins(val);
 }
 origins(flags);
 for(const [id,s]of Object.entries(splits))if(g.discoveredEdges?.includes(id))g.discoveredEdges=[...new Set([...g.discoveredEdges,s.first,s.second])];
 g.wo5RoadRevision=LANTERN_WORLD_GRAPH.roadCompletion?.revision||1;return g;
}
function lanternMigrate(saved){
 let g=lanternState();if(g){if(g.version!==1)throw Error('Unsupported Lantern travel version; original save retained.');return lanternMigratePosition(lanternRoadCompletionMigrate(g),player.flags);}
 const s=saved||{stage:gameplayStageForSave(),roadGoal,roadTurn,roadTripLength,roadTurnCharged,player};const f=player.flags;
 let node='house';if(f.mercyDiscovered)node='solace';
 if(/^factory|^eastEnd/.test(s.stage))node='factory';if(/^port|^seaport|^r11/.test(s.stage)&&f.seaportRoute?.arrived)node='seaport';
 if(s.stage==='fork')node='old-service-junction';if(s.stage==='serviceRoad'||s.combatState?.source==='serviceBoss')node='scrap-yard';if(s.stage==='relayBranch')node='old-service-road';
 g=f.lanternTravel={version:1,nodeId:node,currentEdgeId:null,stepIndex:0,direction:1,pending:false,encounterIndex:null,discoveredNodes:['house',...(f.mercyDiscovered?['solace']:[])],discoveredEdges:[],lastSettlement:f.mercyDiscovered?'solace':'house',solaceAdmitted:!!(f.solaceCheckpointSaved||f.mercyDiscovered&&!['settlement'].includes(s.stage)&&!f.solaceGateChallenge&&s.combatState?.source!=='gateGuards'&&s.stage!=='fallen'),approachGate:'north',migrationSource:s.version||'new'};
 if(node==='seaport'){f.portRoadCleared=true;g.lastSettlement='seaport';} // Only an actually arrived legacy harbor proves clearance.
 const q=f.r6Road,roadStages=['encounter','between','turnComplete','wandererRoad','questRoadComplete','r6Road','combat'];
 if(q?.active||roadStages.includes(s.stage)&&!(s.combatState&&['houseBoss','serviceBoss','gateGuards','townWanderer','factoryFight'].includes(s.combatState.source))){
  let id,pos,dir=1;if(q?.active){dir=q.dir;pos=q.pos;id=q.leg==='coast'?(pos<=3?'factory--boulder-junction':'boulder-junction--seaport'):(pos<=3?'solace--works-junction':'works-junction--factory');if(pos>3)pos-=3;}
  else if(s.roadGoal==='east'){dir=f.eastReturning?-1:1;const p=Math.max(0,Math.min(6,(s.roadTurn||0)+(s.roadTurnCharged?1:0)));id=p<=3?'solace--works-junction':'works-junction--factory';pos=p<=3?p:p-3;}
  else{id='house--solace';const len=Math.max(1,s.roadTripLength||9),v=Math.min(len,(s.roadTurn||0)+(s.roadTurnCharged?1:0));pos=Math.round(v/len*10);dir=s.roadGoal==='house'?-1:1;if(dir<0)pos=10-pos;}
  const e=LG_EDGES[id];Object.assign(g,{nodeId:dir>0?e.a:e.b,currentEdgeId:id,stepIndex:Math.max(0,Math.min(e.distanceTurns,pos)),direction:dir,pending:!!(q?.pending||['encounter','wandererRoad','combat'].includes(s.stage)&&s.roadTurnCharged),encounterIndex:q?.pending?q.index:(s.roadEncounterOrder||roadEncounterOrder)[s.roadTurn||0]});
  if(g.pending){g.encounterRegion=q?.active?(q.leg==='coast'?'coast':'east'):s.roadGoal==='east'?'east':'early';}lanternMark('discoveredEdges',id);
 }
 if(q?.active&&q.leg==='coast')f.portRoadCleared=true;
 if(['serviceRoad','relayBranch'].includes(s.stage)&&(s.serviceRoadDepth??serviceRoadDepth)<3){const depth=Math.max(0,s.serviceRoadDepth??serviceRoadDepth),id=s.stage==='serviceRoad'?'works-junction--scrap-yard':'old-service-junction--old-service-road',e=LG_EDGES[id];Object.assign(g,{nodeId:e.a,currentEdgeId:id,stepIndex:Math.round(depth/3*e.distanceTurns),direction:f.branchReturning?-1:1,pending:false,encounterRegion:e.region});lanternMark('discoveredEdges',id);}
 if(q)q.active=false;lanternMark('discoveredNodes',node);lanternMigratePosition(lanternRoadCompletionMigrate(g),f);lanternProject();return g;
}
function lanternSave(){if(typeof v49Autosave==='function')v49Autosave();}
function lanternNodeMenu(){const g=lanternState();if(g.nodeId==='solace'&&!g.currentEdgeId&&!g.solaceAdmitted)return arriveSettlement();if(g.currentEdgeId)return lanternRoadMenu();stage='lanternNode';const n=LG_NODES[g.nodeId];add(n.name.toUpperCase(),'place');
 if(n.futureInterior&&n.id!=='abandoned-motel')add(n.id==='broken-bridge'?'The broken span is impassable. The approach roads remain open; there is no crossing or interior here.':'You can inspect the exterior and take the connecting roads. The interior is reserved for future expansion.','system');
 if(g.nodeId==='boulder-junction')add(player.flags.portRoadCleared?'The shared harbor passage is clear.':'All harbor approach lanes meet here. One boulder seals the only city passage. Prepare the charge with Forge at the Factory.','system');
 const options=[...renderRoadMarkerActions(),...r11RoadQuestOptions(),...lanternConnections(g.nodeId).map(e=>'TAKE ROAD TO '+LG_NODES[lanternOther(e,g.nodeId)].name.toUpperCase())];
 if(typeof r18AshAvailable==='function'&&r18AshAvailable())options.unshift('VISIT ASH CEMETERY');
 if(typeof r18TournamentOptions==='function')options.unshift(...r18TournamentOptions());
 if(typeof r18StationAvailable==='function'&&r18StationAvailable())options.unshift('FOLLOW DIRT PATH TO STATION NINE');
 if(['house','solace','factory','seaport'].includes(g.nodeId))options.unshift('ENTER '+n.name.toUpperCase());
 if(g.nodeId==='scrap-yard')options.unshift('INSPECT SCRAP YARD');if(g.nodeId==='old-service-road')options.unshift('INSPECT SIGNAL CABINET');if(g.nodeId==='boulder-junction'&&!player.flags.portRoadCleared)options.unshift('USE DYNAMITE');
 r5DirectChoices(options);for(const e of lanternConnections(g.nodeId))add(`${LG_NODES[lanternOther(e,g.nodeId)].name}: ${e.distanceTurns} movement turns${lanternAllowed(e)?'':' — BLOCKED BY BOULDER'}`,'system');
}
function lanternRoadMenu(){const g=lanternState();stage='lanternRoad';const preview=typeof r18AshPreviewState==='function'?r18AshPreviewState():null;
 if(preview)return r18AshPreviewMenu(preview);
 add(lanternProgressText(),'system');const actions=['CONTINUE ROAD','REVERSE DIRECTION'];if(typeof r18DepotResumeAvailable==='function'&&r18DepotResumeAvailable())actions.push('RETURN TO COUNTY DEPOT');if(typeof r18StationAvailable==='function'&&r18StationAvailable())actions.push('FOLLOW DIRT PATH TO STATION NINE');if(typeof r18TournamentOptions==='function')actions.push(...r18TournamentOptions());if(typeof r18AshAvailable==='function'&&r18AshAvailable())actions.push('VISIT ASH CEMETERY');if(g.stepIndex===0||g.stepIndex===lanternEdge().distanceTurns)actions.push('RETURN TO JUNCTION');const markers=renderRoadMarkerActions();const branch=lanternBranchContext();if(branch){serviceRoadDepth=branch.depth;actions.push(branch.kind==='service'?(branch.depth===1?'INSPECT TRUCK':'INSPECT WRECKAGE'):(branch.depth===1?'INSPECT DRAINAGE WALL':'INSPECT TRACKS'),branch.kind==='service'?(branch.depth===1?'SEARCH ROADSIDE':'SEARCH DEBRIS'):(branch.depth===1?'SEARCH TOOL CRATE':'SEARCH UTILITY VAN'));}actions.push(...markers,...r11RoadQuestOptions());const finn=globalThis.Route127OldManFinn?.roadAction();if(finn)actions.push(finn);r5DirectChoices(actions);}
function lanternChoose(id){const g=lanternState(),e=LG_EDGES[id];if(g.nodeId==='solace'&&!g.solaceAdmitted){add('The watch must admit you before you can use the town gates.','system');return false;}if(!e||!LANTERN_WORLD_GRAPH.edges.some(road=>road.id===id)||g.currentEdgeId||![e.a,e.b].includes(g.nodeId)||g.pending)return false;if(!lanternAllowed(e)){add('The single harbor passage is blocked. Clear the boulder at Boulder Junction.','danger');return false;}const dir=e.a===g.nodeId?1:-1;if(typeof route127RememberRegion==='function')route127RememberRegion(g,e,g.nodeId);delete g.wo5LegacyMarker;Object.assign(g,{currentEdgeId:id,stepIndex:dir>0?0:e.distanceTurns,direction:dir,pending:false,encounterIndex:null,encounterRegion:e.region});g.markerContext=null;lanternMark('discoveredEdges',id);lanternProject();lanternRoadMenu();lanternSave();return true;}
function lanternStep(){const g=lanternState(),e=lanternEdge();if(!e||g.pending)return false;if(!lanternAllowed(e)){add('The harbor passage is blocked in both directions.','danger');return false;}const next=g.stepIndex+g.direction;if(next<0||next>e.distanceTurns)return lanternArrive(g.direction>0?e.b:e.a);if(!spendTurn()){add('NO MOVEMENT TURNS REMAIN. Reverse, inspect the map, or use the existing overnight options.','danger');noTurnsMenu();return false;}
 if(player.flags.r18Station?.restored&&Math.random()<.08)add('STATION NINE > Highway travelers, this is Evelyn Cross. The Tomorrow Network is listening.','bright');
 globalThis.Route127MapFog?.recordStep(g,e,next);
 delete g.wo5LegacyMarker;g.stepIndex=next;g.moveSerial=(g.moveSerial||0)+1;g.sceneId=e.id+':'+next+':'+g.moveSerial;g.pending=true;g.encounterRegion=e.region;g.encounterIndex=null;lanternProject();globalThis.BountyPursuit?.roadMoved(g.moveSerial);delete player.encounterDone[roadTurn];moveWanderers();resumeSavedEncounter=false;
 if(e.plot==='coast'){const s=portState(),p=lanternScriptSlot(e,g.stepIndex);s.position=lanternLegacyProgress(e,g.stepIndex);if(g.direction>0&&p!==null&&p<LANTERN_COAST_SLOTS.arrival&&!s.seen[p]){s.seen[p]=true;gainXp(48);}/* Coast patrol enemies now occur through the random SEAPORT encounter pool. Legacy seen/cleared flags remain untouched for save compatibility. */port55Travel(s);}
 showEncounter();lanternSave();return true;}
async function lanternArrive(id){const g=lanternState(),e=lanternEdge();if(id==='seaport'&&!player.flags.portRoadCleared){add('The boulder blocks city entry.','danger');return false;}if(id==='solace')g.approachGate=e?.solaceGate||g.approachGate;if(e&&typeof route127RememberRegion==='function')route127RememberRegion(g,e,id);g.markerContext=e?{edge:e.id,step:g.stepIndex}:null;delete g.wo5LegacyMarker;Object.assign(g,{nodeId:id,currentEdgeId:null,stepIndex:0,pending:false,encounterIndex:null});lanternMark('discoveredNodes',id);if(r6Road())r6Road().active=false;
 if(id==='solace')await arriveSettlement();else if(id==='house')arriveHouse();else if(id==='factory'){g.lastSettlement='factory';r6Crossroads();saveFactoryAutosave();}else if(id==='seaport'){g.lastSettlement='seaport';portArrive();}else lanternNodeMenu();lanternSave();return true;}
const lgRegion=r10Region;r10Region=function(){return lanternEdge()?lanternState().encounterRegion||lanternEdge().region:lgRegion();};
const lgPrepare=r10PrepareEncounter;r10PrepareEncounter=function(){const g=lanternState();if(g?.pending&&resumeSavedEncounter&&Number.isInteger(g.encounterIndex)){roadEncounterOrder[currentRoadEncounterIndex()]=g.encounterIndex;return true;}const result=lgPrepare();if(lanternState()?.pending&&result)lanternState().encounterIndex=roadEncounterOrder[currentRoadEncounterIndex()];return result;};
const lgEncounter=currentEncounter;currentEncounter=function(){const g=lanternState();return g?.pending&&Number.isInteger(g.encounterIndex)?r10Pool(g.encounterRegion||lanternEdge().region)[g.encounterIndex]:lgEncounter();};
const lgRefresh=storyRefreshTravelerEncounter;storyRefreshTravelerEncounter=function(){const g=lanternState(),e=currentEncounter();if(g?.pending&&e?.title==='THE TRAVELER'&&!storyValeRoadAvailable()){g.encounterIndex=r10Pool(r10Region()).findIndex(x=>x.title==='OLD BILLBOARD');roadEncounterOrder[currentRoadEncounterIndex()]=g.encounterIndex;return currentEncounter();}return lgRefresh();};
const lgProgress=updateNewQuestRoadProgress;updateNewQuestRoadProgress=function(){if(lanternState()&&(!lanternQuestEdge()||!['house','factory'].includes(lanternQuestEdge().plot)))return;return lgProgress();};
// A Station Nine radio encounter owns the current movement turn. A quest
// marker passed over on that turn gets priority the next time it is eligible.
function lanternRoadQuestClaim(kind){
 const g=lanternState();
 return !!g?.sceneId&&g.questRoadClaim?.scene===g.sceneId&&g.questRoadClaim.kind===kind;
}
function lanternClaimMarker(cmd){
 const g=lanternState();
 if(g?.sceneId){
  if(g.deferredQuestMarker?.toLowerCase()===cmd)delete g.deferredQuestMarker;
  g.questRoadClaim={scene:g.sceneId,kind:'marker'};
 }
}
function lanternRawQuestMarkers(){
 const e=lanternQuestEdge();
 return e&&['house','factory'].includes(e.plot)?lgMarkers():[];
}
function lanternRadioEncounter(){
 const g=lanternState();
 return g?.pending&&Number.isInteger(g.encounterIndex)&&r10CanonicalTitle(currentEncounter()?.title)==='BROKEN RADIO';
}
function lanternRadioHasDeferredMarker(){
 const g=lanternState();
 return !!g?.pending&&lanternRawQuestMarkers().some(([,action])=>g.deferredQuestMarker===action);
}
function lanternFinishRadioTurn(g){
 if(!lanternRadioEncounter())return;
 g.questRoadClaim={scene:g.sceneId,kind:'radio'};
 const marker=lanternRawQuestMarkers()[0];
 if(marker)g.deferredQuestMarker=marker[1];
}
const lgMarkers=questRoadMarkers;
questRoadMarkers=function(){
 if(!lanternState())return lgMarkers().slice(0,1);
 if(lanternRadioEncounter()||lanternRoadQuestClaim('radio')||lanternRoadQuestClaim('marker'))return [];
 return lanternRawQuestMarkers().slice(0,1);
};
const lgComplete=completeRoadTurn;completeRoadTurn=function(){const g=lanternState();if(!g)return lgComplete();if(!g.pending)return g.currentEdgeId?lanternRoadMenu():lanternNodeMenu();updateNewQuestRoadProgress();lanternFinishRadioTurn(g);g.pending=false;resumeSavedEncounter=false;const e=lanternEdge();if(g.stepIndex===0||g.stepIndex===e.distanceTurns)return lanternArrive(g.stepIndex===0?e.a:e.b);add('──────── TURN COMPLETE ────────','system');lanternRoadMenu();lanternSave();};
const lgRoadMenu=r6RoadMenu;r6RoadMenu=function(){if(lanternState())return lanternEdge()?lanternRoadMenu():lanternNodeMenu();return lgRoadMenu();};
const lgRoadQuests=r11RoadQuestOptions;r11RoadQuestOptions=function(){
 if(!lanternState())return lgRoadQuests();
 const g=lanternState(),e=lanternQuestEdge();
 if(!e||e.plot!=='coast'||!portRecruitUnlocked())return [];
 const p=lanternScriptSlot(e,g.currentEdgeId?g.stepIndex:g.markerContext.step),s=r11QuestState();
 const onCrossing=g.currentEdgeId==='boulder-junction--seaport';
 // The cargo is actually on the Causeway, not at the Boulder Junction gate.
 // The gambler appears around the Causeway -> Seaport coastal transition;
 // allow three neighboring road positions so either direction can find him.
 const cargo=onCrossing&&g.stepIndex===5;
 const gambler=onCrossing&&g.stepIndex>=9&&g.stepIndex<=11;
 return [
  ...(s.shipment==='active'&&cargo?['SEARCH FREIGHT SPUR']:[]),
  ...(s.houseRules==='active'&&gambler?['SEARCH GAMBLER CAMP']:[])
 ];
};
const lgSettlement=arriveSettlement;arriveSettlement=async function(){const g=lanternMigrate();add(`SOLACE — ${g.approachGate.toUpperCase()} GATE. All four gates answer to the same watch.`,'place');if(!player.flags.mercyDiscovered){stage='settlement';return lgSettlement();}if(!g.solaceAdmitted){stage='settlement';add('GUARD > Same watch, same questions. State your business before you enter.','bright');add('(P) APPROACH GATE','system');return;}g.lastSettlement='solace';return lgSettlement();};
// Add road links after the existing menu has registered its choices. A separate
// queueChoiceLine would clear the town/house/Factory numeric and hotkey bindings.
function lanternAppendChoices(labels){outputQueue=outputQueue.then(()=>{for(const label of labels){const n=Object.keys(numberedChoices).length+1;numberedChoices[String(n)]=label.toLowerCase();addImmediate(`[${n}] ${label}`,'system');}});}
const lgBoundary=v49Boundary;v49Boundary=function(){const g=lanternState();if(g&&['settlement','lanternGate'].includes(gameplayStageForSave()))return 'SOLACE — '+(stage==='lanternGate'?g.selectedGate:g.approachGate).toUpperCase()+' GATE';return lgBoundary();};
const lgTown=mercyMenu;mercyMenu=function(){const g=lanternMigrate();if(g.nodeId==='solace'){g.solaceAdmitted=true;g.lastSettlement='solace';}lgTown();lanternAppendChoices(['NORTH GATE','SOUTH GATE']);};
const lgHouse=arriveHouse;arriveHouse=function(...a){const g=lanternMigrate();if(!g.currentEdgeId)g.nodeId='house';g.lastSettlement='house';lgHouse(...a);lanternAppendChoices(['EXPLORE ROADS']);};
const lgCross=r6Crossroads;r6Crossroads=function(){const g=lanternMigrate();if(g.nodeId==='boulder-junction')return lanternNodeMenu();if(!g.pending)Object.assign(g,{nodeId:'factory',currentEdgeId:null,stepIndex:0});lgCross();lanternAppendChoices(['EXPLORE ROADS']);};showFactory=r6Crossroads;
startRoadTrip=function(goal){const g=lanternMigrate();if(g.currentEdgeId)return lanternRoadMenu();if(g.nodeId==='house')return lanternChoose('house--solace-upper-junction');if(g.nodeId==='solace')return lanternChoose(goal==='house'?'solace-upper-junction--solace':'solace--works-junction');return lanternNodeMenu();};
r6Begin=function(){return lanternNodeMenu();};
const lgClear=portClearRoad;portClearRoad=function(){const g=lanternMigrate();if(g.nodeId!=='boulder-junction'||g.currentEdgeId){add('Place the charge at Boulder Junction, where every harbor approach meets.','system');return;}if(player.flags.portRoadCleared){add('The boulder is already gone. No charge is spent.','system');return lanternNodeMenu();}lgClear();if(player.flags.portRoadCleared)add('QUEST COMPLETE — FACTORY: PREPARE THE DYNAMITE','reward');lanternNodeMenu();lanternSave();};
portMove=function(){const g=lanternMigrate();if(g.nodeId==='seaport')return lanternChoose('boulder-junction--seaport');return lanternNodeMenu();};
portCombatWin=function(){const e=lanternEdge();const slot=e?.plot==='coast'?lanternScriptSlot(e,lanternState().stepIndex):null;if(slot!==null)portState().cleared[slot]=true;completeRoadTurn();};
const lgBlocked=portBlockedMenu;portBlockedMenu=function(){if(lanternState())return lanternNodeMenu();return lgBlocked();};
const lgSave=saveSnapshot;saveSnapshot=function(){if(player.flags.interfaceUnlocked)lanternMigrate();return lgSave();};
const lgLoad=loadGame;loadGame=function(slot=activeSaveSlot){
 const originalData=getSaveData(slot);if(!originalData)return lgLoad(slot);
 if(originalData.player?.flags?.lanternTravel&&originalData.player.flags.lanternTravel.version!==1){add('This save uses an unsupported road graph. Load it in its original version; the save has not been altered.','danger');return;}
 let data=originalData;
 if(data.player?.flags?.lanternTravel)lanternMigratePosition(lanternRoadCompletionMigrate(data.player.flags.lanternTravel,data.player.flags),data.player.flags);
 // Migrate before legacy rendering: a saved between-segments menu must never spend
 // an unpaid movement turn just because the old loader redraws an encounter.
 if(!data.player?.flags?.lanternTravel){
  const oldFlags=player.flags,oldRoad=[roadGoal,roadTurn,roadTripLength,roadTurnCharged];
  try{player.flags=JSON.parse(JSON.stringify(data.player?.flags||{}));lanternMigrate(data);data={...data,player:{...data.player,flags:player.flags}};}
  finally{player.flags=oldFlags;[roadGoal,roadTurn,roadTripLength,roadTurnCharged]=oldRoad;}
  const g=data.player.flags.lanternTravel;
  if(g.currentEdgeId&&!g.pending&&['turnComplete','r6Road','between','questRoadComplete','serviceRoad','relayBranch'].includes(data.stage))data={...data,stage:'lanternRoad'};
  if(data.stage==='fork')data={...data,stage:'lanternNode'};
 }
 if(!originalData.player?.flags?.lanternTravel&&data.stage==='mercy'&&['gate','eastGate'].includes(data.mercyLocation)){data.player.flags.lanternTravel.selectedGate=data.mercyLocation==='gate'?'north':'south';data={...data,stage:'lanternGate'};}
 if(data.player.flags.lanternTravel.nodeId==='solace'&&!data.player.flags.lanternTravel.currentEdgeId&&!data.player.flags.lanternTravel.solaceAdmitted&&!['combat','fallen','zeroTurns','overnightConfirm'].includes(data.stage))data={...data,stage:'settlement'};
 if(['lanternRoad','lanternNode'].includes(data.stage))data={...data,stage:data.player.flags.lanternTravel.currentEdgeId?'lanternRoad':'lanternNode'};
 const reader=getSaveData;getSaveData=function(which){return which===slot?data:reader(which);};
 try{lgLoad(slot);}finally{getSaveData=reader;}
 const g=lanternMigrate(data);lanternProject();
 // The base loader already redraws current graph menus. Legacy stages still
 // need the graph-specific road menu after projection.
 if(g.currentEdgeId&&!g.pending&&['turnComplete','r6Road','between','questRoadComplete'].includes(data.stage))lanternRoadMenu();
};
function lanternEncounterChoices(){const options=encounterChoices(currentEncounter()).split(/\s{2,}/).filter(Boolean).map(choiceCommand);options.push(...questRoadMarkers().map(row=>row[1].toLowerCase()));r5DirectChoices([...new Set(options)]);if(options.includes('back away'))outputQueue=outputQueue.then(()=>{currentHotkeys.b='back away';});}
const lgRender=renderCurrentChoices;renderCurrentChoices=function(){if(stage==='encounter'&&lanternState()?.pending)return lanternEncounterChoices();if(stage==='lanternRoad')return lanternRoadMenu();if(stage==='lanternNode')return lanternNodeMenu();if(stage==='lanternGate'){const g=lanternState();return lanternGateMenu(g.selectedGate||g.approachGate);}return lgRender();};
function lanternGateMenu(gate){const g=lanternMigrate();g.selectedGate=gate;stage='lanternGate';add(`SOLACE — ${gate.toUpperCase()} GATE`,'place');add(g.solaceAdmitted?'The watch recognizes you. Beyond the gate, the connecting roads remain open.':'The watch is waiting for your answer.','system');r5DirectChoices([...lanternConnections('solace').filter(e=>e.solaceGate===gate).map(e=>'TAKE ROAD TO '+LG_NODES[lanternOther(e,'solace')].name.toUpperCase()),'RETURN TO TOWN']);}
function lanternAtSite(cmd){const g=lanternState();if(g.nodeId==='scrap-yard'&&cmd==='inspect scrap yard'){stage='serviceRoad';serviceRoadDepth=3;add('SCRAP YARD — COUNTY MAINTENANCE ENCLOSURE','place');add(player.flags.serviceBossDead?'The Yardman is gone. The old motor assemblies remain.':'A heavy wrench scrapes concrete behind the fence. The Yardman still holds this yard.','system');add(serviceRoadChoices(),'system');return true;}if(g.nodeId==='old-service-road'&&cmd==='inspect signal cabinet'){stage='relayBranch';serviceRoadDepth=3;add('OLD SERVICE ROAD — SIGNAL CABINET','place');if(player.flags.relayPartsRevealed)awardRelayPart('branch','SHIELDED FEED COUPLER');else add('The feed hardware means little until you have diagnosed the Relay.','system');add(branchLandmarkChoices(),'system');return true;}return false;}
function lanternBranchContext(){const e=lanternEdge(),g=lanternState();if(!e||g.pending)return null;const kind=e.id==='works-junction--scrap-yard'?'service':e.id==='old-service-junction--old-service-road'?'lower':null;const depth=lanternScriptSlot(e,g.stepIndex);return kind&&depth!==null?{kind,depth}:null;}
const lgServiceChoices=serviceRoadChoices;serviceRoadChoices=function(){if(lanternState()?.nodeId==='scrap-yard'&&!lanternEdge())return [!player.flags.serviceBossDead?'CONTINUE UP ROAD — FACE YARDMAN (1 ACTION TURN)':player.flags.relayPartsRevealed&&!ensureRelayParts().yard||!player.flags.maintenanceYardSearched?'SEARCH MAINTENANCE YARD':'', 'BACK TO SCRAP YARD ROADS (FREE)'].filter(Boolean).join('   ');return lgServiceChoices();};
const lgBranchChoices=branchLandmarkChoices;branchLandmarkChoices=function(){return lanternState()?.nodeId==='old-service-road'&&!lanternEdge()?'BACK TO OLD SERVICE ROAD (FREE)':lgBranchChoices();};
const lgCore=handleCommandCore;handleCommandCore=async function(raw){const cmd=r5Mapped(raw);if(busy)return;const g=player.flags.interfaceUnlocked?lanternMigrate():lanternState();
 // Existing utility controls must reach the shared interface even when an older
 // merchant/crafting handler consumes otherwise-unrecognized commands.
 const utility={inventory:'inventory',status:'status',map:'map',quests:'quests',m:'map',q:'quests'};
 if(g&&stage!=='combatItems'&&utility[cmd])return openInterface(utility[cmd]);
 if(g&&['factoryRusty','r11Craft'].includes(stage)&&['i','s'].includes(cmd))return openInterface(cmd==='i'?'inventory':'status');
 if(g&&stage==='interfaceMap'&&['classic map','graphic map'].includes(cmd)){g.mapMode=cmd.startsWith('classic')?'classic':'graphic';showMap();return;}
 if(g&&stage==='fallen'&&['1','get up','get','continue'].includes(cmd)){if(g.nodeId==='factory')return v49FactoryRoom();if(g.nodeId==='seaport'){stage='seaport';return portMenu();}}
 if(g&&stage==='roadReady'&&/^(r|road|go|south|begin journey)$/.test(cmd)){if(!lanternChoose('house--solace-upper-junction'))return;return lanternStep();}
 if(g&&stage==='house'&&/^(explore roads — north of solace|explore roads|head east.*|head south.*|leave house|road)$/.test(cmd))return lanternNodeMenu();
 if(g&&stage==='mercy'&&g.nodeId==='solace'){
  const gates={'e':'west','g':'east','west gate':'west','east gate':'east','north gate':'north','south gate':'south','gate':'west'};if(gates[cmd])return lanternGateMenu(gates[cmd]);
  if(/^head (east|south).*factory/.test(cmd))return lanternChoose('solace--works-junction');if(/^head (west|north).*house/.test(cmd))return lanternChoose('solace-upper-junction--solace');
 }
 if(g&&['eastEnd','factoryWorkshop'].includes(stage)&&['explore roads','head west — solace','head east — seaport','return west','head west','head east','head north — solace','head south — seaport','north','south','road to seaport','west','east','seaport'].includes(cmd))return lanternNodeMenu();
 if(g&&['seaport','port55Harbor'].includes(stage)&&/^(return west|leave seaport|explore roads|head west.*)$/.test(cmd))return lanternNodeMenu();
 if(g&&['serviceRoad','relayBranch'].includes(stage)&&['r','f','back','walk back','return to fork','fast return'].some(x=>cmd===x||cmd.startsWith(x+' ')))return lanternNodeMenu();
 if(g&&['lanternNode','lanternGate','lanternRoad'].includes(stage)){
  if(cmd==='m'||cmd==='map')return openInterface('map');
  if(['use dynamite','place dynamite','use charge','clear road'].includes(cmd))return portClearRoad();if(cmd==='inspect road'){add(g.currentEdgeId?lanternProgressText():LG_NODES[g.nodeId].name,'system');return;}
  if(stage==='lanternRoad'&&typeof r18AshPreviewState==='function'){
   const preview=r18AshPreviewState();
   if(preview&&r18AshPreviewCommand(cmd,preview))return;
  }
  if(cmd==='visit ash cemetery'&&typeof r18AshAvailable==='function'&&r18AshAvailable())return r18AshEnter();
  if(typeof r18TournamentRoadCommand==='function'&&r18TournamentRoadCommand(cmd))return;
  if(r11RoadQuest(cmd))return;
  if(questRoadMarkers().some(row=>row[1].toLowerCase()===cmd)){stage='turnComplete';await lgCore(raw);if(stage==='turnComplete')g.currentEdgeId?lanternRoadMenu():lanternNodeMenu();return;}
  if(stage==='lanternGate'&&['return to town','back','b'].includes(cmd)){stage='mercy';mercyLocation='town';return mercyMenu();}
  if(stage==='lanternRoad'){
   if(cmd==='return to county depot'&&r18DepotResumeAvailable())return r18DepotEnter();
   if(cmd==='follow dirt path to station nine'&&r18StationAvailable())return r18StationEnter();
   const branch=lanternBranchContext();if(branch&&/^(inspect (truck|wreckage|drainage wall|tracks)|search (roadside|debris|tool crate|utility van))$/.test(cmd)){serviceRoadDepth=branch.depth;branchLandmark(branch.kind,cmd);lanternRoadMenu();lanternSave();return;}
   if(['continue road','continue','c'].includes(cmd))return lanternStep();
   if(['reverse direction','reverse','r'].includes(cmd)){if(g.pending)return;g.direction*=-1;lanternProject();lanternRoadMenu();lanternSave();return;}
   if(cmd==='return to junction'&&(g.stepIndex===0||g.stepIndex===lanternEdge().distanceTurns))return lanternArrive(g.stepIndex===0?lanternEdge().a:lanternEdge().b);
   if(r11RoadQuest(cmd))return;
   if(questRoadMarkers().some(row=>String(row[1]).toLowerCase().replace(/^\([^)]*\)\s*/,'')===cmd)||/^search (cart|checkpoint|ambulance)/.test(cmd)){stage='turnComplete';await lgCore(raw);if(stage==='turnComplete')lanternRoadMenu();return;}
  }else{
   if(cmd==='follow dirt path to station nine'&&r18StationAvailable())return r18StationEnter();
   if(cmd.startsWith('take road to ')){const target=cmd.slice(13);const e=lanternConnections(g.nodeId).find(e=>LG_NODES[lanternOther(e,g.nodeId)].name.toLowerCase()===target&&(stage!=='lanternGate'||e.solaceGate===g.selectedGate));if(e)return lanternChoose(e.id);}
   if(lanternAtSite(cmd))return;
   if(cmd.startsWith('enter ')){if(g.nodeId==='house')return arriveHouse();if(g.nodeId==='solace')return arriveSettlement();if(g.nodeId==='factory')return v49FactoryRoom();if(g.nodeId==='seaport'){stage='seaport';return portMenu();}}
  }
  // Global inventory, map, status, saves, overnight and other established commands remain delegated.
 }
 await lgCore(raw);
};
function lanternShortest(from,to,cleared=!!player.flags.portRoadCleared){const d={[from]:0},todo=new Set(Object.keys(LG_NODES));while(todo.size){let u=null;for(const id of todo)if(d[id]!==undefined&&(u===null||d[id]<d[u]))u=id;if(u===null)return Infinity;if(u===to)return d[u];todo.delete(u);for(const e of lanternConnections(u)){if(e.requires&&!cleared)continue;const v=lanternOther(e,u),n=d[u]+e.distanceTurns;if(d[v]===undefined||n<d[v])d[v]=n;}}return Infinity;}
// Horse travel uses the current graph and only previously reached cities.
function r18HorseDistance(destination){const g=lanternState();if(!g||g.pending||!player.flags.r18HorseOwned||!['lanternRoad','lanternNode','mercy','seaport'].includes(returnStage)||!g.discoveredNodes?.includes(destination))return Infinity;if(destination==='solace'&&!g.solaceAdmitted||destination==='seaport'&&!player.flags.portRoadCleared)return Infinity;const e=lanternEdge();if(e){if(!lanternAllowed(e))return Infinity;return Math.min(g.stepIndex+lanternShortest(e.a,destination),e.distanceTurns-g.stepIndex+lanternShortest(e.b,destination));}return lanternShortest(g.nodeId,destination);}
function r18HorseTravelMenu(){stage='r18HorseTravel';const dest=player.flags.r18HorseConfirm;add('HORSE TRAVEL — ONE FREE TRIP','place');if(dest){add('Ride to '+dest.toUpperCase()+'? The horse leaves after this trip.','system');return r5DirectChoices(['CONFIRM HORSE TRAVEL','CANCEL HORSE TRAVEL']);}const choices=['solace','seaport'].filter(d=>{const distance=r18HorseDistance(d);return Number.isFinite(distance)&&distance>0;}).map(d=>'RIDE TO '+d.toUpperCase());if(!choices.length)add('No previously discovered accessible city is available from here.','system');r5DirectChoices(choices.concat(['RETURN TO STATUS']));}
async function r18HorseTravelCommand(cmd){if(['return to status','back','b','cancel horse travel'].includes(cmd)){delete player.flags.r18HorseConfirm;if(cmd==='cancel horse travel')return r18HorseTravelMenu();stage='interfaceStatus';showStatus();showInterfaceNav();return;}if(cmd==='ride to solace'||cmd==='ride to seaport'){const dest=cmd.slice(8),distance=r18HorseDistance(dest);if(!Number.isFinite(distance)||distance<=0){add('That destination is inaccessible.','danger');return r18HorseTravelMenu();}player.flags.r18HorseConfirm=dest;return r18HorseTravelMenu();}if(cmd==='confirm horse travel'){const dest=player.flags.r18HorseConfirm,distance=r18HorseDistance(dest);if(!dest||!Number.isFinite(distance)||distance<=0){delete player.flags.r18HorseConfirm;add('The route is no longer available.','danger');return r18HorseTravelMenu();}const g=lanternState();delete player.flags.r18HorseConfirm;delete player.flags.r18HorseOwned;player.flags.worldHour=((Number(player.flags.worldHour)||0)+distance)%24;Object.assign(g,{currentEdgeId:null,stepIndex:0,pending:false,encounterIndex:null,markerContext:null,nodeId:dest});add('The horse carries you to '+dest.toUpperCase()+' and returns to the wild.','reward');await lanternArrive(dest);if(typeof v49Autosave==='function')v49Autosave();return;}return r18HorseTravelMenu();}
function lanternRescuePlan(){const g=lanternState();if(!g)return null;let node=g.lastSettlement||'house';if(node==='factory')node=g.solaceAdmitted?'solace':'house';if(node==='seaport'&&!player.flags.portRoadCleared)node=g.solaceAdmitted?'solace':'house';const e=lanternEdge();const travel=e?Math.min(g.stepIndex+lanternShortest(e.a,node),(e.distanceTurns-g.stepIndex)+lanternShortest(e.b,node)):lanternShortest(g.nodeId,node);return {node,travel:Number.isFinite(travel)?travel:0};}
const lgDeath=handlePlayerDeath;handlePlayerDeath=function(){const plan=lanternRescuePlan();lgDeath();if(plan&&stage==='fallen'){Object.assign(lanternState(),{nodeId:plan.node,currentEdgeId:null,stepIndex:0,pending:false,markerContext:null});lanternSave();}};
function lanternEdgePoint(e,step){const pts=e.polyline,lens=pts.slice(1).map((p,i)=>Math.hypot((p[0]-pts[i][0])*1312,(p[1]-pts[i][1])*1199)),total=lens.reduce((a,b)=>a+b,0);let left=total*step/e.distanceTurns;for(let i=0;i<lens.length;i++){if(left<=lens[i]||i===lens.length-1){const t=lens[i]?left/lens[i]:0;return pts[i].map((v,k)=>v+(pts[i+1][k]-v)*t);}left-=lens[i];}return pts.at(-1);}
// WO5B: artwork-native coordinates are isolated from gameplay anchors/steps.
function lanternVisualNode(id){const p=LANTERN_MAP_VISUAL.nodes[id];return p?[p[0]/LANTERN_MAP_VISUAL.width,p[1]/LANTERN_MAP_VISUAL.height]:LG_NODES[id].anchor;}
function lanternVisualEdgePoint(e,step){const v=LANTERN_MAP_VISUAL,pts=v.edges[e.id]||v.legacyEdges[e.id];if(!pts)return lanternEdgePoint(e,step);const lens=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])),total=lens.reduce((a,b)=>a+b,0);let left=total*Math.max(0,Math.min(e.distanceTurns,step))/e.distanceTurns;for(let i=0;i<lens.length;i++){if(left<=lens[i]||i===lens.length-1){const t=lens[i]?left/lens[i]:0;return [(pts[i][0]+(pts[i+1][0]-pts[i][0])*t)/v.width,(pts[i][1]+(pts[i+1][1]-pts[i][1])*t)/v.height];}left-=lens[i];}return [pts.at(-1)[0]/v.width,pts.at(-1)[1]/v.height];}
function lanternMarker(){const g=lanternMigrate(),e=lanternEdge();if(e&&g.wo5LegacyMarker&&LG_EDGES[g.wo5LegacyMarker.edge])return lanternVisualEdgePoint(LG_EDGES[g.wo5LegacyMarker.edge],g.wo5LegacyMarker.step);return e?lanternVisualEdgePoint(e,g.stepIndex):lanternVisualNode(g.nodeId);}
function lanternVisualSiteMarker(q,label){const e=q&&LG_EDGES[q.edge];if(!e)return '';const v=LANTERN_MAP_VISUAL,p=lanternVisualEdgePoint(e,q.step),x=p[0]*v.width,y=p[1]*v.height,dx=x>v.width-180?-58:58,dy=y>v.height-100?-42:42;return `<line x1="${x}" y1="${y}" x2="${x+dx}" y2="${y+dy}" stroke="#e4bb68" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${x+dx}" cy="${y+dy}" r="7" fill="#e4bb68" stroke="#201409" stroke-width="2"/><text x="${x+dx+10}" y="${y+dy-10}" fill="#ffe0a0" stroke="#10151c" stroke-width="5" paint-order="stroke" font-size="18">${label}</text>`;}
function r18StationMapMarker(){return lanternVisualSiteMarker(player.flags.r18Station,'STATION NINE');}
showMap=function(){const g=lanternMigrate();add('ROUTE 127 — WORLD MAP','place');add(g.currentEdgeId?lanternProgressText():'YOU ARE HERE — '+LG_NODES[g.nodeId].name,'bright');add(`Harbor passage: ${player.flags.portRoadCleared?'CLEARED':'BLOCKED — Boulder Junction'}. Amber: current position. Teal: active road guide. The printed key describes the artwork; painted locks are not live quest status.`,'system');if(lanternEdge()&&LANTERN_MAP_VISUAL.approximateEdges[lanternEdge().id])add('This road is playable, but the approved artwork does not show its full alignment. Its dashed guide is approximate.','system');
 if(g.mapMode!=='classic')outputQueue=outputQueue.then(()=>{const v=LANTERN_MAP_VISUAL,W=v.width,H=v.height,figure=document.createElement('figure');figure.className='lantern-map';figure.setAttribute('aria-label','Approved Route 127 map with current position');const p=lanternMarker();const paths=LANTERN_WORLD_GRAPH.edges.filter(e=>e.id===g.currentEdgeId).map(e=>`<polyline data-active-road="${e.id}" points="${v.edges[e.id].map(q=>q.join(',')).join(' ')}" fill="none" stroke="${lanternAllowed(e)?'#37bdae':'#ef7777'}" stroke-width="2" ${v.approximateEdges[e.id]?'stroke-dasharray="5 6"':''} opacity=".65"><title>${LG_NODES[e.a].name} to ${LG_NODES[e.b].name}: ${e.distanceTurns} turns</title></polyline>`).join('');const dots=LANTERN_WORLD_GRAPH.nodes.map((n,index)=>{const q=v.nodes[n.id],number=index+1;return `<g class="canonical-map-node" data-map-node="${n.id}" data-node-number="${number}" role="img" aria-label="Node ${number}: ${n.name}"><circle cx="${q[0]}" cy="${q[1]}" r="16" fill="#10181f" stroke="#10181f" stroke-width="3"/><circle cx="${q[0]}" cy="${q[1]}" r="13" fill="#10181f" stroke="${g.discoveredNodes.includes(n.id)?'#ffd487':'#aebdc7'}" stroke-width="2"/><text x="${q[0]}" y="${q[1]+4}" text-anchor="middle" fill="#f6e8c7" font-size="12" font-family="monospace" font-weight="bold">${number}</text><title>Node ${number}: ${n.name}${n.futureInterior?' — exterior only':''}</title></g>`;}).join('');figure.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="You are here: ${g.currentEdgeId?lanternProgressText():LG_NODES[g.nodeId].name}"><image href="${v.image||LANTERN_WORLD_GRAPH.image}" width="${W}" height="${H}"/>${paths}${dots}${r18StationMapMarker()}${lanternVisualSiteMarker(player.flags.r18Ash,'ASH CEMETERY')}${globalThis.Route127OldManFinn?.mapMarker()||''}<circle id="lantern-player-marker" cx="${p[0]*W}" cy="${p[1]*H}" r="20" fill="none" stroke="#ffbd4a" stroke-width="3"/><text x="${p[0]*W+15}" y="${p[1]*H-16}" fill="#ffcf70" stroke="#10151c" stroke-width="5" paint-order="stroke" font-size="20" font-weight="bold">YOU ARE HERE</text></svg>`;screen.appendChild(figure);globalThis.Route127MapFog?.apply(figure,g);});
 if(player.flags.r18Ash){const q=player.flags.r18Ash,e=LG_EDGES[q.edge];if(e)add('ASH CEMETERY: '+LG_NODES[e.a].name+' ↔ '+LG_NODES[e.b].name+', position '+q.step+' of '+e.distanceTurns+'.','system');}
 if(player.flags.r18Station){const q=player.flags.r18Station,e=LG_EDGES[q.edge];if(e)add('THE DIRT PATH — STATION NINE: '+LG_NODES[e.a].name+' ↔ '+LG_NODES[e.b].name+', position '+q.step+' of '+e.distanceTurns+'.','system');}
 for(const n of LANTERN_WORLD_GRAPH.nodes)if(g.discoveredNodes.includes(n.id)||(!globalThis.Route127MapFog&&n.futureInterior))add(`${n.name}${n.futureInterior?' — exterior only, future interior': ' — discovered'}`,'system');const here=g.currentEdgeId?g.direction>0?lanternEdge().b:lanternEdge().a:g.nodeId;for(const e of lanternConnections(here))add(`${LG_NODES[e.a].name} ↔ ${LG_NODES[e.b].name}: ${e.distanceTurns} turns${lanternAllowed(e)?'':' [BLOCKED]'}`,'system');r5DirectChoices(['GRAPHIC MAP','CLASSIC MAP','BACK']);};
const lgLive=v49LiveMap;v49LiveMap=function(){if(lanternState()){const el=document.querySelector('#live-map');if(el)el.textContent=lanternEdge()?lanternProgressText():'YOU ARE HERE — '+LG_NODES[lanternState().nodeId].name;return;}return lgLive();};
