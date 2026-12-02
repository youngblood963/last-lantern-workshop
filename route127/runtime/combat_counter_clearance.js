/* Keep the approved counters readable in the seven audited compositions. */
(()=>{
'use strict';

const clearance = new Set([
 'LOOTERS','INDUSTRIAL SPIDERS','FACTORY ENFORCERS','SCRAP TORCHERS','ALLIGATORS','SNAPPING TURTLES'
]);
const compact = '.r127-human-hp,.r127-road-hp';
const narrow = matchMedia('(max-width:900px)');
const styles = document.createElement('style');
styles.textContent = `
.gfx-art[data-counter-clearance] :is(.r127-human-layer,.r127-road-art){overflow:visible}
.gfx-art[data-seagull-counter-strip]{
 --gull-strip-height:0px;
 min-height:calc(85px + var(--gull-strip-height))!important;
}
.gfx-art[data-seagull-counter-strip] > .gfx-image{
 left:0!important;top:0!important;width:100%!important;
 height:calc(100% - var(--gull-strip-height))!important;
 transform:none!important;object-fit:contain!important;object-position:center!important;
}
.gfx-art[data-seagull-counter-strip] > .gfx-art-caption{
 top:4px;bottom:auto;pointer-events:none;
}
.gfx-art[data-seagull-counter-strip] > .r127-scene-hp-list{
 display:grid;grid-template-columns:repeat(3,minmax(0,1fr));
 inset:auto 0 0;gap:3px;padding:3px;
 background:#11100e;
}
.gfx-art[data-seagull-counter-strip] .r127-scene-hp-list > .r127-factory-boss-hp{
 max-width:none;padding:2px 3px;
}
`;
document.head.append(styles);

let observed;
const moved=new Set();
function placeCounters(){
 const figure=GraphicalUI.element?.figure;
 if(!figure)return;
 const active=['combat','combatItems'].includes(stage)&&combatState;
 const title=String(active?.name||'').toUpperCase();
 const fitted=clearance.has(title);
 const list=figure.querySelector('.r127-scene-hp-list');
 const strip=title==='AGGRESSIVE SEAGULLS'&&narrow.matches&&!!list;
 figure.toggleAttribute('data-counter-clearance',fitted);
 figure.toggleAttribute('data-seagull-counter-strip',strip);
 if(strip)figure.style.setProperty('--gull-strip-height',list.offsetHeight+'px');
 const labels=figure.querySelectorAll(compact);
 for(const label of moved)label.style.removeProperty('translate');
 moved.clear();
 if(!fitted)return;
 const bounds=figure.getBoundingClientRect();
 const caption=figure.querySelector('.gfx-art-caption');
 const occupied=caption?.checkVisibility()?[caption.getBoundingClientRect()]:[];
 const visible=[...labels].filter(label=>label.offsetWidth&&label.offsetHeight);
 const overlaps=(a,b)=>a.left<b.right+3&&a.right>b.left-3&&a.top<b.bottom+3&&a.bottom>b.top-3;
 const inside=rect=>rect.left>=bounds.left+3&&rect.right<=bounds.right-3&&
  rect.top>=bounds.top+3&&rect.bottom<=bounds.bottom-3;
 const shifted=(r,x,y)=>({left:r.left+x,right:r.right+x,top:r.top+y,bottom:r.bottom+y});
 const pending=[];
 for(const label of visible){
  const rect=label.getBoundingClientRect();
  // The rear Enforcer's feet are behind the front soldier on narrow screens.
  const img=label.parentElement.querySelector('img[src*="/factory_enforcer_2.png"]');
  if(img?.naturalWidth&&narrow.matches){
   const box=img.getBoundingClientRect();
   const artHeight=Math.min(box.height,box.width*img.naturalHeight/img.naturalWidth);
   pending.push({label,rect,anchorY:box.bottom-artHeight-rect.height-3});
  }else if(inside(rect)&&!occupied.some(other=>overlaps(rect,other)))occupied.push(rect);
  else pending.push({label,rect});
 }
 for(const {label,rect,anchorY} of pending){
  const scale=rect.height/label.offsetHeight;
  if(!scale)continue;
  const dx=Math.max(bounds.left+3-rect.left,Math.min(0,bounds.right-3-rect.right));
  const preferredTop=anchorY??rect.top;
  const dy=Math.max(bounds.top+3,Math.min(preferredTop,bounds.bottom-3-rect.height))-rect.top;
  const step=rect.width/2+3, row=rect.height+3;
  const candidates=[0,-step,step,-2*step,2*step].flatMap(x=>
   [0,-row,-2*row].map(y=>[dx+x,dy+y]));
  candidates.sort(([x1,y1],[x2,y2])=>Math.abs(x1)+Math.abs(y1)*1.5-Math.abs(x2)-Math.abs(y2)*1.5);
  const [x,y]=candidates.find(([x,y])=>{
   const next=shifted(rect,x,y);
   return inside(next)&&!occupied.some(other=>overlaps(next,other));
  })||[dx,dy];
  occupied.push(shifted(rect,x,y));
  label.style.translate=(x/scale)+'px '+(y/scale)+'px';
  moved.add(label);
 }
}
const resize=typeof ResizeObserver==='function'?new ResizeObserver(placeCounters):null;
const sync=GraphicalUI.sync;
GraphicalUI.sync=function(...args){
 const result=sync.apply(this,args);
 const figure=this.element?.figure;
 if(figure&&figure!==observed){
  resize?.disconnect();
  resize?.observe(figure);
  observed=figure;
 }
 placeCounters();
 return result;
};
})();
