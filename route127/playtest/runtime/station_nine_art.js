/* Dedicated scene artwork for the Station Nine outpost, crew and NPCs. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST')return;

const artRoot=new URL('../devtest/assets/station-nine/',document.baseURI);
const artwork=file=>{
 const url=new URL(file+'.webp',artRoot).href;
 return globalThis.LastLanternArtwork?.resolve(url)??url;
};
const backdrop={
 outpost:'outpost-crew',
 garage:'maintenance-garage',
 operations:'operations-crew',
 evelyn:'evelyn-communications-mohawk',
 depot:'supply-depot',
 trader:'rivet-supply-depot'
};
const titles={
 operations:'Station Nine — Operations Room',
 depot:'Station Nine — Supply Depot',
 trader:'Rivet Kessler — Supply Depot'
};
function view(){
 if(combatState)return null;
 if(stage==='r18StationEvelyn')return 'evelyn';
 if(stage==='r18StationTrader')return 'trader';
 if(stage!=='stationNine')return null;
 switch(player.flags.r18Station?.facility?.area){
  case 'operations':return 'operations';
  case 'depot':return 'depot';
  case 'main':return 'outpost';
  case 'garage':return 'garage';
  default:return null;
 }
}
if(typeof RouteIdentity!=='undefined'){
 Object.assign(RouteIdentity.npc,{'Evelyn Cross':'Evelyn Cross','Rivet Kessler':'Rivet Kessler'});
 const previousChoices=GraphicalUI.renderChoices;
 GraphicalUI.renderChoices=function(choices,container,...args){
  const result=previousChoices.call(this,choices,container,...args);
  for(const [index,choice] of choices.entries()){
   const label=container.children[index]?.querySelector('.gfx-choice-label');
   if(!label)continue;
   if(choice.command==='talk to evelyn cross')RouteIdentity.paint(label,label.textContent);
  }
  return result;
 };
}
const previousModel=GraphicalUI.model;
GraphicalUI.model=function(...args){
 const model=previousModel.apply(this,args),room=view();
 if(backdrop[room]){
  model.art=artwork(backdrop[room]);
  model.regionalSky=null;
  model.scenarioBackdrop=null;
  model.causewayBacking=false;
  if(titles[room])model.title=titles[room];
 }
 return model;
};
// Keep the full portrait and garage composition visible in short windows.
const style=document.createElement('style');
style.textContent='body.full-graphics .gfx-frame figure.gfx-art > img.gfx-image:is([data-art-source$="/rivet-supply-depot.webp"],[data-art-source$="/maintenance-garage.webp"]){object-fit:contain!important;object-position:center!important}';
document.head.append(style);
})();
