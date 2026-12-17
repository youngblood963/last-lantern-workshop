// Only the approved bright foreground foliage moves. The underlying Street art and cloud clock are unchanged.
import {assetHref} from './round-four-ambient.mjs?v=final-polish-review-1';
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
const between=(random,a,b)=>a+(b-a)*random();
export const nextGustDelay=random=>between(random,15000,40000);
export function planGust(random=Math.random){
 const duration=between(random,4000,8000),foliageStart=between(random,350,850);
 const foliageEnd=foliageStart+duration,windEnd=foliageEnd-between(random,250,550);
 return {duration,foliageStart,foliageEnd,windEnd,end:foliageEnd+between(random,450,1000),
  intensity:between(random,.65,1),offset:between(random,0,25),direction:random()<.5?-1:1};
}
export function gustPhase(g,t){
 const foliage=clamp((t-g.foliageStart)/g.duration);
 const wind=t<0||t>=g.windEnd?0:smooth(t/Math.min(1200,g.windEnd*.25))*smooth((g.windEnd-t)/Math.min(2200,g.windEnd*.4));
 return {foliage,foliageActive:t>g.foliageStart&&t<g.foliageEnd,wind};
}
const leafPoints=[[51.6,84.9],[209.3,72.2],[334,90.8],[451.5,88.3],[564.1,90.3]];
const initialLeaves=()=>leafPoints.map(([x,y],i)=>({x:x/9.6,y,r:i*30}));
function leafPlans(g,leaves,random){
 return leaves.map((leaf,i)=>{
  const start=g.foliageStart+between(random,400,1200)+i*55;
  const end=g.foliageEnd+between(random,-600,g.end-g.foliageEnd);
  const dir=leaf.x<8?1:leaf.x>87?-1:g.direction;
  const distance=between(random,6,18)*g.intensity;
  return {...leaf,start,end,x1:clamp(leaf.x+dir*distance,2,96),r1:leaf.r+dir*180,lift:between(random,.6,1.8)};
 });
}
function leafAt(p,t){
 const u=clamp((t-p.start)/(p.end-p.start)),v=smooth(u);
 return {x:p.x+(p.x1-p.x)*v,y:p.y-Math.sin(Math.PI*u)*p.lift,r:p.r+(p.r1-p.r)*v};
}
function makeView(plane){
 const canvas=document.createElement('canvas');canvas.width=425;canvas.height=145;canvas.className='street-gust-foliage';
 Object.assign(canvas.style,{position:'absolute',left:'19%',top:'0%',width:(425/15)+'%',height:(145/7.5)+'%',pointerEvents:'none',display:'none'});
 const ctx=canvas.getContext('2d'),patch=new Image(),atlas=new Image();
 const mix=document.createElement('canvas');mix.width=425;mix.height=145;const blend=mix.getContext('2d');
 patch.src=assetHref('street-leaf-clean.webp');atlas.src=assetHref('street-leaf-atlas.webp');
 plane.append(canvas);
 const sprites=leafPoints.map((_,i)=>{const im=new Image();im.src=assetHref('leaf-'+i+'.webp');im.alt='';im.draggable=false;im.className='street-gust-leaf';im.style.width=((6+i*1.25)*1.65/9.6)+'%';im.style.height='auto';plane.append(im);return im;});
 let last=-1;
 return {draw(phase,leaves,intensity){
  const base=intensity>=.825?48:0,position=phase.foliage*47,frame=base+Math.floor(position),fraction=position%1;
  if(phase.foliageActive&&patch.complete&&patch.naturalWidth&&atlas.complete&&atlas.naturalWidth&&ctx){
   if(last!==position){
    ctx.clearRect(0,0,425,145);ctx.drawImage(patch,0,0);
    const paint=(c,f)=>c.drawImage(atlas,(f%8)*425,Math.floor(f/8)*145,425,145,0,0,425,145);
    if(blend){blend.clearRect(0,0,425,145);blend.globalCompositeOperation='lighter';blend.globalAlpha=1-fraction;paint(blend,frame);if(fraction){blend.globalAlpha=fraction;paint(blend,frame+1);}blend.globalAlpha=1;blend.globalCompositeOperation='source-over';ctx.drawImage(mix,0,0);}else paint(ctx,frame);
    last=position;
   }
   canvas.style.display='block';
  }else{canvas.style.display='none';last=-1;}
  leaves.forEach((leaf,i)=>Object.assign(sprites[i].style,{left:leaf.x+'%',top:leaf.y+'%',transform:'translate(-50%,-50%) rotate('+leaf.r+'deg)'}));
 },close(){canvas.remove();sprites.forEach(im=>im.remove());}};
}
// One timer, at most one RAF, one non-looping sound. Re-rendering a room only rebinds the view.
export function createStreetGust({now=()=>performance.now(),random=Math.random,setTimer=setTimeout,clearTimer=clearTimeout,
 requestFrame=fn=>requestAnimationFrame(fn),cancelFrame=id=>cancelAnimationFrame(id),makeAudio=src=>new Audio(src),viewFactory=makeView}={}){
 let plane=null,view=null,timer=null,raf=null,clip=null,active=null,leaves=initialLeaves(),enabled=false,volume=0,audioAttempted=false;
 const silence=()=>{if(clip){clip.pause();clip.volume=0;}audioAttempted=false;};
 function stop(){if(timer!==null)clearTimer(timer);if(raf!==null)cancelFrame(raf);timer=raf=null;silence();clip=null;active=null;view?.close();view=plane=null;leaves=initialLeaves();}
 function sound(t,phase){
  if(!active||!enabled||volume<=0||t>=active.g.windEnd){if(clip&&!clip.paused)silence();return;}
  if(!clip){clip=makeAudio(assetHref('street-wind.ogg'));clip.loop=false;clip.preload='auto';}
  clip.volume=clamp(.42*volume*active.g.intensity*phase.wind);
  if(!audioAttempted){audioAttempted=true;try{clip.currentTime=active.g.offset+t/1000;clip.play()?.catch(()=>{});}catch{}}
 }
 function draw(t=now()){
  const elapsed=active?t-active.start:0,phase=active?gustPhase(active.g,elapsed):{foliage:0,foliageActive:false,wind:0};
  const positions=active?active.plans.map(p=>leafAt(p,elapsed)):leaves;
  view?.draw(phase,positions,active?.g.intensity??0);
  if(active)sound(elapsed,phase);
 }
 function schedule(delay){timer=setTimer(()=>{timer=null;if(!plane)return;const g=planGust(random);active={g,start:now(),plans:leafPlans(g,leaves,random),interval:nextGustDelay(random)};tick();},delay);}
 function tick(){raf=null;if(!active)return;const elapsed=now()-active.start;
  if(elapsed>=active.g.end){
   leaves=active.plans.map(p=>leafAt(p,active.g.end));const remaining=active.interval-elapsed;
   active=null;silence();draw();schedule(Math.max(0,remaining));return;
  }
  draw();raf=requestFrame(tick);
 }
 function sync({plane:nextPlane,visible=true,reduced=false,enabled:nextEnabled=true,volume:nextVolume=.6}){
  if(!visible||reduced||!nextPlane){stop();return;}
  const wasEnabled=enabled;enabled=nextEnabled;volume=clamp(nextVolume);
  if(!enabled||volume===0)silence();else if(!wasEnabled)audioAttempted=false;
  if(plane!==nextPlane){view?.close();plane=nextPlane;view=viewFactory(plane);}
  draw();
  if(timer===null&&!active)schedule(nextGustDelay(random));
 }
 return {sync,stop};
}
