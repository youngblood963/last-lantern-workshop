// Pure geometry: percentages of the scene, never expanded to match the art.
export const containsPoint=([x,y,w,h],p)=>p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h;
export const center=([x,y,w,h])=>({x:x+w/2,y:y+h/2});
const overlap=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.001&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.001;
const contained=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[0]+a[2]<=b[0]+b[2]&&a[1]+a[3]<=b[1]+b[3];
// Only documented conflicts change base movement geometry. Others retain the audited bounds.
export function spectralClickBounds(room,destination,bounds){
  if(room==='cornfield-road'&&destination==='farm-road')return [58,45,15,23];
  if(room==='six-upper'&&destination==='six-housekeeper')return [3,33,12,25];
  return bounds;
}
export function spectralRevealBounds(room,destination,bounds){
  if(room==='bedroom'&&destination==='living')return [78,33,22,65];
  const [x,y,w,h]=bounds;const l=Math.max(0,x-5),t=Math.max(0,y-9),r=Math.min(100,x+w+5),b=Math.min(100,y+h+9);
  return [l,t,r-l,b-t];
}
// Preserve a route when its center is already accessible; scale down only where
// a rendered object blocks that center or would be wholly covered by a later exit.
export function fitNavigationBounds(base,targets){
  const collisions=targets.filter(t=>overlap(base,t.bounds));
  if(!collisions.some(t=>(t.above&&containsPoint(t.bounds,center(base)))||(!t.above&&contained(t.bounds,base))))return base;
  const [x,y,w,h]=base;const xs=[x,x+w],ys=[y,y+h];
  for(const {bounds:[a,b,c,d]} of collisions){xs.push(Math.max(x,a),Math.min(x+w,a+c));ys.push(Math.max(y,b),Math.min(y+h,b+d));}
  const X=[...new Set(xs)].sort((a,b)=>a-b),Y=[...new Set(ys)].sort((a,b)=>a-b);
  let best=null,area=0;
  for(let i=0;i<X.length;i++)for(let j=i+1;j<X.length;j++)for(let k=0;k<Y.length;k++)for(let l=k+1;l<Y.length;l++){
    const r=[X[i],Y[k],X[j]-X[i],Y[l]-Y[k]],a=r[2]*r[3];
    if(r[2]<Math.min(5,w)||r[3]<Math.min(6,h)||a<Math.min(w*h*.20,30)||a<=area||collisions.some(t=>overlap(r,t.bounds)))continue;
    best=r;area=a;
  }
  // No safe free rectangle: keep the prior native hit-order rather than inventing a route.
  return best??base;
}
export function nearestReveal(routes,p){
  return routes.filter(r=>containsPoint(r.reveal,p)).sort((a,b)=>{
    const c=center(a.bounds),d=center(b.bounds);
    return Math.hypot(c.x-p.x,c.y-p.y)-Math.hypot(d.x-p.x,d.y-p.y);
  })[0];
}
// Native DOM hit order is authoritative. A selected valid item/ability on an
// actual object takes priority over the exit, but not over a modal/cinematic.
export function resolvedNavigationHit(stack,selected){
  const first=stack[0];if(!first)return null;
  if(first.kind==='exit'&&selected){const object=stack.find(e=>e.kind==='target'&&e.valid);if(object)return object;}
  return first;
}
