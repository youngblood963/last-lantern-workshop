// Visual-only departure after the existing farewell has committed.
// Transient motion is not serialized, and the Singing route never fabricates a wheelbarrow.
const active=new WeakMap();
export const womanDepartureDuration=5000;
export function womanDeparturePose(ms){
 const u=Math.max(0,Math.min(1,ms/womanDepartureDuration));
 return {x:50.5+6.5*u,y:86-17*u,h:45.6-31.6*u,frame:Math.floor(ms/210)%4,opacity:Math.min(1,(1-u)*5)};
}
export function beginWomanDeparture(s,{reduced=false,now=performance.now()}={}){
 const q=s.story?.farm;
 if(reduced||s.room!=='farm-woods'||!q?.womanGone||!q.shawl||!q.wheelbarrow)return false;
 active.set(s,now);return true;
}
export function mountWomanDeparture(stage,s,art,{reduced=false}={}){
 const start=active.get(s);
 if(reduced||s.room!=='farm-woods'||start===undefined||performance.now()-start>=womanDepartureDuration){active.delete(s);return null;}
 const node=document.createElement('div');node.className='farm-woman-departure';node.setAttribute('aria-hidden','true');
 node.style.backgroundImage='url("'+art('farm-woman-wheelbarrow-walk')+'")';
 stage.append(node);
 function draw(){
  if(!node.isConnected)return;
  const ms=performance.now()-start;
  if(s.room!=='farm-woods'||ms>=womanDepartureDuration||active.get(s)!==start){active.delete(s);node.remove();return;}
  const p=womanDeparturePose(ms);
  Object.assign(node.style,{left:p.x+'%',top:p.y+'%',height:p.h+'%',width:(p.h*543/724*9/16)+'%',backgroundPosition:(p.frame*100/3)+'% 0',opacity:p.opacity});
  requestAnimationFrame(draw);
 }
 draw();return node;
}
