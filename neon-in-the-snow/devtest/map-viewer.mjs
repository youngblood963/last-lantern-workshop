const maxZoom=4;
const ratio=1536/1024;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

export function mapViewer(viewport,plan,controls){
 let zoom=1, x=0, y=0, width=0, height=0;
 const pointers=new Map();
 function draw(){
  const w=viewport.clientWidth,h=viewport.clientHeight;
  x=width*zoom<=w?(w-width*zoom)/2:clamp(x,w-width*zoom,0);
  y=height*zoom<=h?(h-height*zoom)/2:clamp(y,h-height*zoom,0);
  plan.style.transform=`translate(${x}px,${y}px) scale(${zoom})`;
  controls.level.textContent=Math.round(zoom*100)+'%';
  controls.in.disabled=zoom>=maxZoom;
  controls.out.disabled=zoom<=1;
 }
 function fit(){
  width=Math.min(viewport.clientWidth,viewport.clientHeight*ratio);
  height=width/ratio;
  plan.style.width=width+'px';
  draw();
 }
 function scale(next,fromX,fromY,toX=fromX,toY=fromY){
  const size=clamp(next,1,maxZoom);
  const change=size/zoom;
  x=toX-(fromX-x)*change;
  y=toY-(fromY-y)*change;
  zoom=size;
  draw();
 }
 function step(factor){scale(zoom*factor,viewport.clientWidth/2,viewport.clientHeight/2);}
 function reset(){zoom=1;draw();}
 controls.in.addEventListener('click',()=>step(1.35));
 controls.out.addEventListener('click',()=>step(1/1.35));
 controls.reset.addEventListener('click',reset);
 function point(event){
  const bounds=viewport.getBoundingClientRect();
  return {x:event.clientX-bounds.left,y:event.clientY-bounds.top};
 }
 viewport.addEventListener('pointerdown',event=>{
  if(event.button!==0||pointers.size>=2)return;
  pointers.set(event.pointerId,point(event));
  viewport.setPointerCapture(event.pointerId);
 });
 viewport.addEventListener('pointermove',event=>{
  const previous=pointers.get(event.pointerId);
  if(!previous)return;
  const next=point(event);
  if(pointers.size===2){
   const other=[...pointers.values()].find(position=>position!==previous);
   const distance=Math.hypot(previous.x-other.x,previous.y-other.y);
   const updated=Math.hypot(next.x-other.x,next.y-other.y);
   if(distance>0)scale(zoom*updated/distance,(previous.x+other.x)/2,(previous.y+other.y)/2,(next.x+other.x)/2,(next.y+other.y)/2);
  }else{
   x+=next.x-previous.x;
   y+=next.y-previous.y;
   draw();
  }
  pointers.set(event.pointerId,next);
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture']){
  viewport.addEventListener(event,({pointerId})=>pointers.delete(pointerId));
 }
 viewport.addEventListener('keydown',event=>{
  const directions={ArrowLeft:[64,0],ArrowRight:[-64,0],ArrowUp:[0,64],ArrowDown:[0,-64]};
  const offset=directions[event.key];
  if(!offset)return;
  event.preventDefault();
  x+=offset[0];y+=offset[1];draw();
 });
 fit();
 const observer=new ResizeObserver(fit);
 observer.observe(viewport);
 viewport.focus({preventScroll:true});
 return ()=>observer.disconnect();
}
