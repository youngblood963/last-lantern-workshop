// Presentation of owner-approved Funhouse foreground departure; no new dialogue or rewards.
// Key by workshop flags, not a copied interaction view. Saves retain the already committed reunion.
const active=new WeakMap();
export const siblingDuration=11400;
const actors=[
 {id:'girl',art:'five-sister-ribbon-worried',x:52.5,y:92,h:49,start:3.6,end:11.4,pause:0,ex:55.8,ey:165,eh:75,speed:7.1},
 {id:'older',art:'five-fisher',x:75.5,y:88,h:49,start:.65,end:5.7,pause:0,ex:52.5,ey:164,eh:78,speed:7.4},
 {id:'younger',art:'five-brother',x:27.5,y:88,h:51,start:1.5,end:10.2,pause:1.2,ex:43.5,ey:169,eh:80,speed:6.7}
];
const key=s=>s.story.workshop;
export function siblingPose(a,t){
 if(t<a.start)return {static:true,x:a.x,y:a.y,h:a.h,frame:0};
 if(t>=a.end)return null;
 const v=t-a.start,walk=v-Math.min(a.pause,Math.max(0,v-2)),u=Math.min(1,walk/(a.end-a.start-a.pause));
 const frame=a.pause&&v>=2&&v<2+a.pause?0:Math.floor(walk*a.speed)%6;
 return {static:false,x:a.x+(a.ex-a.x)*u,y:a.y+(a.ey-a.y)*u,h:Math.min(256/540*100,a.h+(a.eh-a.h)*u),frame};
}
export function siblingDepartureActive(s){
 return s.room==='funhouse'&&!!key(s)&&((active.get(key(s))?.until??0)>performance.now());
}
export function cancelSiblingDeparture(s){
 const q=key(s),r=q&&active.get(q);if(r){clearTimeout(r.timer);active.delete(q);}
}
export function beginSiblingDeparture(s,done,{reduced=false}={}){
 const q=key(s);if(s.room!=='funhouse'||!q?.childrenGone)return false;
 cancelSiblingDeparture(s);
 // The reunion is committed; legacy saves still support the old leave-and-return route.
 // Marionettist visibility is held only while presentational animation is active.
 q.funhouseReentered=true;
 if(reduced)return false;
 const record={start:performance.now(),until:performance.now()+siblingDuration,timer:null};
 active.set(q,record);record.timer=setTimeout(()=>{if(active.get(q)!==record)return;active.delete(q);done();},siblingDuration);
 return true;
}
const sheet=id=>new URL('./ambient-assets/sibling-'+id+'.webp',import.meta.url).href;
export function mountSiblingDeparture(stage,s,art){
 if(!siblingDepartureActive(s))return null;
 const record=active.get(key(s));
 const plane=document.createElement('div');plane.className='funhouse-sibling-departure';plane.setAttribute('aria-hidden','true');
 plane.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';
 const nodes=actors.map(a=>{
  const actor=document.createElement('div');actor.style.cssText='position:absolute;pointer-events:none;transform:translate(-50%,-100%);background-repeat:no-repeat;background-size:600% 100%';
  const still=new Image();still.alt='';still.src=art(a.art);still.style.cssText='height:100%;width:100%;object-fit:contain;object-position:center bottom;pointer-events:none';
  actor.append(still);plane.append(actor);return {a,actor,still};
 });
 stage.append(plane);
 function paint(){
  if(!plane.isConnected||!siblingDepartureActive(s)||active.get(key(s))!==record){plane.remove();return;}
  const t=(performance.now()-record.start)/1000;
  for(const {a,actor,still} of nodes){
   const p=siblingPose(a,t);if(!p){actor.hidden=true;continue;}
   actor.hidden=false;actor.style.left=p.x+'%';actor.style.top=p.y+'%';actor.style.height=p.h+'%';actor.style.width=(p.h*(p.static?1:230/256)*540/960)+'%';
   still.hidden=!p.static;if(p.static){actor.style.backgroundImage='none';}else{actor.style.backgroundImage='url("'+sheet(a.id)+'")';actor.style.backgroundPosition=(p.frame*20)+'% 0';}
  }
  requestAnimationFrame(paint);
 }
 paint();return plane;
}
export const siblingActors=actors;
