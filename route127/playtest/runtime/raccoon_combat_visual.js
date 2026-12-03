/* Rabid Raccoons sprites and artwork-relative placement. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST'||!/^\/route127\/playtest\/(?:index\.html)?$/.test(location.pathname)||typeof GraphicalUI==='undefined')return;
const art=new URL('../devtest/assets/enemies/rabid_raccoon.png',document.baseURI).href;
const spots=[[22,65,1,false],[50,58,1.05,true],[78,65,1,false]];
const style=document.createElement('style');
style.textContent=`
.gfx-art{position:relative}
.r127-raccoon-layer{position:absolute;inset:0;z-index:4;pointer-events:none;overflow:visible}
.gfx-frame button.r127-raccoon-unit{position:absolute;width:30%;height:80%;transform:translate(-50%,-50%);background:transparent!important;background-image:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;min-height:0!important;color:white;pointer-events:auto;cursor:pointer;padding:0!important;filter:drop-shadow(-2px -2px 1px rgba(255,198,126,.65)) drop-shadow(3px 8px 5px #000b)}
.r127-raccoon-unit img{width:100%;height:100%;max-height:none;object-fit:contain;display:block}
.r127-raccoon-unit.flipped img{transform:scaleX(-1)}
.gfx-frame.r127-raccoon-combat-active .gfx-combat,.gfx-frame.r127-raccoon-combat-active .gfx-main>.gfx-combat{display:none!important}
.r127-raccoon-unit:hover,.r127-raccoon-unit:focus-visible{outline:2px solid #f5c56d}
@media(max-width:600px){.gfx-frame button.r127-raccoon-unit{width:30%}.r127-raccoon-unit img{max-height:none}}
.gfx-frame .r127-raccoon-label{position:absolute;bottom:0;left:50%;transform:translateX(-50%);z-index:2;white-space:nowrap;background:#32100e;color:#ffaaa4;border:1px solid #aa413b;border-radius:3px;padding:2px 4px;font:700 clamp(9px,1vw,12px) sans-serif}

/* Favor the side with the car when the Central artwork has a horizontal cover crop. */
.gfx-frame .gfx-art:has(>.r127-raccoon-layer[data-art-anchors])>.gfx-image{
 object-position:left center!important;
}
.gfx-frame .gfx-art>.r127-raccoon-layer[data-art-anchors]{inset:0}
.gfx-frame .gfx-art>.r127-raccoon-layer[data-art-anchors]>.r127-raccoon-unit{
 left:var(--raccoon-x)!important;top:var(--raccoon-y)!important;
 width:var(--raccoon-width)!important;height:auto!important;
 transform:translate(-50%,-100%)!important;scale:none!important;
}
.gfx-frame .gfx-art>.r127-raccoon-layer[data-art-anchors]>[data-raccoon-index="1"]{z-index:3!important}
.gfx-frame .gfx-art>.r127-raccoon-layer[data-art-anchors]>.r127-raccoon-unit>img{
 width:100%;height:auto!important;flex:none;
}
.gfx-frame .gfx-art>.r127-raccoon-layer[data-art-anchors] .r127-raccoon-label{
 position:absolute!important;top:100%;bottom:auto;left:50%;
 transform:translateX(-50%)!important;
}
.gfx-frame .gfx-art>.r127-raccoon-layer[data-art-anchors]>.r127-raccoon-unit::after{display:none}
`;document.head.append(style);
// Positions measured on the Central overlay: car roof, middle lane, foreground lane.
const landmarks=[[.12,.477,.21],[.42,.58,.22],[.56,.79,.27]];
let observedFigure;
function anchorToArt(){
 const {figure,img}=GraphicalUI.element||{};
 const layer=figure?.querySelector('.r127-raccoon-layer');
 if(!layer)return;
 const width=figure.clientWidth,height=figure.clientHeight;
 const aligned=width>0&&height>0&&(width<600||width/height<1.8)&&
  /\/central_overlay\.png(?:[?#]|$)/i.test(img?.src||'')&&img.naturalWidth>0;
 layer.toggleAttribute('data-art-anchors',aligned);
 if(!aligned)return;
 const scale=Math.max(width/img.naturalWidth,height/img.naturalHeight);
 const artWidth=img.naturalWidth*scale,artHeight=img.naturalHeight*scale;
 for(const unit of layer.children){
  const [x,y,size]=landmarks[Number(unit.dataset.raccoonIndex)];
  const spriteWidth=Math.min(size*width,artWidth*.22);
  // Keep the feet and their counter in view when the crop narrows the road.
  const center=Math.max(spriteWidth/2,Math.min(width-spriteWidth/2,x*artWidth));
  const feet=Math.min(height-25,(height-artHeight)/2+y*artHeight);
  unit.style.setProperty('--raccoon-x',center+'px');
  unit.style.setProperty('--raccoon-y',feet+'px');
  unit.style.setProperty('--raccoon-width',spriteWidth+'px');
 }
}
const resize=typeof ResizeObserver==='function'?new ResizeObserver(anchorToArt):null;
let last=null;const sync=GraphicalUI.sync;
GraphicalUI.sync=function(...args){
 const result=sync.apply(this,args);
 try{
 const e=this.element;if(!e?.figure)return result;
 if(observedFigure!==e.figure){
  resize?.disconnect();resize?.observe(e.figure);observedFigure=e.figure;
  e.img?.addEventListener('load',anchorToArt);
 }
 let layer=e.figure.querySelector('.r127-raccoon-layer');
 const c=typeof combatState!=='undefined'?combatState:null;
 const active=!!c&&/^RABID RACCOONS$/i.test(c.name||'')&&Array.isArray(c.enemies)&&c.enemies.length===3&&!e.frame.hidden;
 e.frame.classList.toggle('r127-raccoon-combat-active',active);
 const title=typeof stage!=='undefined'&&stage==='encounter'&&typeof currentEncounter==='function'
  ?String(currentEncounter()?.title||'').replace(/^EAST ROAD — /,'').toUpperCase():'';
 if(!active&&title==='RABID RACCOONS'&&!c&&!e.frame.hidden){
  if(!layer||layer.dataset.preview!=='1'){
   layer?.remove();layer=document.createElement('div');layer.className='r127-raccoon-layer';layer.dataset.preview='1';e.figure.append(layer);
   spots.forEach((pos,index)=>{
    const preview=document.createElement('button');preview.type='button';preview.tabIndex=-1;preview.setAttribute('aria-hidden','true');
    preview.dataset.raccoonIndex=String(index);
    preview.className='r127-raccoon-unit'+(pos[3]?' flipped':'');
    preview.style.left=pos[0]+'%';preview.style.top=pos[1]+'%';preview.style.scale=String(pos[2]);preview.style.pointerEvents='none';
    const img=document.createElement('img');img.src=globalThis.LastLanternArtwork?.resolve(art+'?v=road-repair-1',document.baseURI)??(art+'?v=road-repair-1');img.alt='';
    img.onerror=()=>{img.dataset.failed='true';img.hidden=true;GraphicalUI.element?.frame.classList.add('r127-sprite-failed')};preview.append(img);layer.append(preview);
   });
  }
  anchorToArt();
  return result;
 }
 if(!active){layer?.remove();last=null;return result}
 if(!layer||last!==c||layer.dataset.preview==='1'){layer?.remove();layer=document.createElement('div');layer.className='r127-raccoon-layer';e.figure.append(layer);last=c}
 for(let i=0;i<3;i++){
 const enemy=c.enemies[i],hp=Math.max(0,Number(enemy.hp)||0),max=Math.max(1,Number(enemy.maxHp)||hp);
 let b=layer.querySelector('[data-raccoon-index="'+i+'"]');
 if(hp<=0){b?.remove();continue}
 if(!b){
 b=document.createElement('button');b.type='button';b.className='r127-raccoon-unit'+(spots[i][3]?' flipped':'');b.dataset.raccoonIndex=String(i);
 b.style.left=spots[i][0]+'%';b.style.top=spots[i][1]+'%';b.style.scale=String(spots[i][2]);
 const img=document.createElement('img');img.src=globalThis.LastLanternArtwork?.resolve(art+'?v=road-repair-1',document.baseURI)??(art+'?v=road-repair-1');img.alt='';
    img.onerror=()=>{img.dataset.failed='true';img.hidden=true;GraphicalUI.element?.frame.classList.add('r127-sprite-failed')};
 const label=document.createElement('span');label.className='r127-raccoon-label';
 b.append(img,label);
 b.addEventListener('click',()=>{if(typeof busy!=='undefined'&&busy)return;if(typeof handleCommand==='function')handleCommand('attack '+(i+1))});layer.append(b)
 }
 b.setAttribute('aria-label','Attack raccoon '+(i+1)+', '+hp+' of '+max+' HP');
 b.querySelector('.r127-raccoon-label').textContent=hp+'/'+max+' HP';
 }
 anchorToArt();
 }catch(error){console.warn('Raccoon combat visual:',error)}
 return result;
};
})();