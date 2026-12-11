/* PLAYTEST foreground art layered against the rendered Station Nine backdrop. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST')return;

const artRoot=new URL('../devtest/assets/station-nine/',document.baseURI);
const artwork=file=>{
 const url=new URL(file+'.webp',artRoot).href;
 return globalThis.LastLanternArtwork?.resolve(url)??url;
};
const layouts={
 outpost:[['evelyn-cross',32,75,21],['outpost-runner',46,82,24],['yard-robot',24,82,22]],
 operations:[['relay-operator',39,87,44],['repair-bot',64,84,32]],
 evelyn:[['evelyn-cross',48,92,64]],
 depot:[['network-trader',55,86,49]]
};
const backdrop={operations:'operations-room',evelyn:'operations-room',depot:'supply-depot'};
function view(){
 if(combatState)return null;
 if(stage==='r18StationEvelyn')return 'evelyn';
 if(stage==='r18StationTrader')return 'depot';
 if(stage!=='stationNine')return null;
 switch(player.flags.r18Station?.facility?.area){
  case 'operations':return 'operations';
  case 'depot':return 'depot';
  case 'main':return 'outpost';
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
  if(room==='depot')model.title=stage==='r18StationTrader'?'Rivet Kessler — Supply Depot':'Station Nine — Supply Depot';
  if(room==='operations')model.title='Station Nine — Operations Room';
 }
 return model;
};
let board,frame,shown=null;
function position(){
 if(!board||!frame)return;
 const {img,figure}=frame;
 if(!img.naturalWidth||!img.naturalHeight)return;
 const image=img.getBoundingClientRect(),area=figure.getBoundingClientRect();
 if(!image.width||!image.height)return;
 const contain=Math.min(image.width/img.naturalWidth,image.height/img.naturalHeight);
 const width=img.naturalWidth*contain,height=img.naturalHeight*contain;
 Object.assign(board.style,{left:(image.left-area.left-figure.clientLeft+(image.width-width)/2)+'px',
  top:(image.top-area.top-figure.clientTop+(image.height-height)/2)+'px',width:width+'px',height:height+'px'});
}
const style=document.createElement('style');
style.textContent='.gfx-art:has(>.station-nine-personnel){position:relative}.station-nine-personnel{position:absolute;pointer-events:none;z-index:4;overflow:hidden}.station-nine-personnel img{position:absolute;display:block;width:auto;max-width:none;transform:translate(-50%,-100%);filter:drop-shadow(1px 2px 2px #0008)}.gfx-art:not([data-load-state="loaded"])>.station-nine-personnel{visibility:hidden}';
document.head.append(style);
const observer=typeof ResizeObserver==='function'?new ResizeObserver(position):null;
const previousSync=GraphicalUI.sync;
GraphicalUI.sync=function(...args){
 const result=previousSync.apply(this,args);
 const room=this.active()?view():null;
 if(!room){
  board?.remove();board=null;shown=null;
  return result;
 }
 const next=this.element;
 if(!next?.figure||!next.img)return result;
 if(frame!==next){
  frame?.img.removeEventListener('load',position);
  observer?.disconnect();
  frame=next;
  frame.img.addEventListener('load',position);
  observer?.observe(frame.img);
 }
 if(!board){
  board=this.node('div','station-nine-personnel');
  board.setAttribute('aria-hidden','true');frame.figure.append(board);
 }
 if(shown!==room){
  board.replaceChildren();
  for(const [file,x,y,height] of layouts[room]){
   const sprite=this.node('img','station-nine-personnel-sprite');
   sprite.src=artwork(file);sprite.alt='';
   Object.assign(sprite.style,{left:x+'%',top:y+'%',height:height+'%'});
   board.append(sprite);
  }
  shown=room;
 }
 position();
 return result;
};
})();
