import {openFloor} from './infrastructure.mjs?v=restoration-audit-1';
import {phase,roomState} from './campaign.mjs?v=restoration-audit-1';

export const spriteCells={
 'sleeping-bag':[0,0],'insulated-bag':[0,0],'double-bag':[0,0],'small-tent':[0,0],'family-tent':[0,0],
 bed:[50,0],bunk:[100,0],heater:[0,50],lamp:[50,50],cot:[100,50],
 planter:[0,100],crop:[50,100],entertainment:[100,100]
};
const bounds={
 food:[.26,.61,.78,.96],
 '101':[.33,.68,.76,.97],'102':[.34,.66,.73,.97],'103':[.36,.67,.76,.97],
 '104':[.30,.66,.78,.97],'105':[.35,.69,.76,.97],'106':[.35,.65,.76,.97],
 '107':[.35,.67,.76,.97],'108':[.31,.69,.77,.97],'109':[.48,.63,.73,.97],
 '110':[.32,.68,.75,.97]
};
export const placementBounds=id=>bounds[id]||[.30,.70,.75,.96];
export function validPosition(id,pos){
 const [left,right,top,bottom]=placementBounds(id);
 return Number.isFinite(pos?.x)&&Number.isFinite(pos?.y)&&pos.x>=left&&pos.x<=right&&pos.y>=top&&pos.y<=bottom;
}
export function placements(state,id){
 const room=roomState(state,id);
 if(room.placements)return room.placements;
 const [left,right,top,bottom]=placementBounds(id);
 const list=[];
 for(const [item,count] of Object.entries(room.installed)){
  for(let i=0;i<count;i++){
   const slot=list.length;
   list.push({item,x:left+(right-left)*(slot%3)/2,y:bottom-(bottom-top)*(Math.floor(slot/3)%3)/2});
  }
 }
 return room.placements=list;
}
export const positionOccupied=(list,pos,skip=-1)=>list.some((entry,index)=>index!==skip&&Math.hypot(entry.x-pos.x,(entry.y-pos.y)*.6)<.031);
export function placePosition(state,id,index,pos){
 if(phase(state).results||state.location!==id||state.era!=='future'||(!state.inside&&!openFloor(id)))return false;
 const list=placements(state,id);
 if(!list[index]||!validPosition(id,pos)||positionOccupied(list,pos,index)||Object.values(phase(state).workers).some(w=>w.job?.room===id&&w.job.spec.position&&positionOccupied([w.job.spec.position],pos)))return false;
 Object.assign(list[index],pos);
 return true;
}
export function rememberPlacement(state,id,item,pos){
 const list=placements(state,id);
 const [left,right,top,bottom]=placementBounds(id);
 const fallback=[bottom,(top+bottom)/2,top].flatMap(y=>[left,(left+right)/2,right].map(x=>({x,y})));
 const next=[pos,...fallback].find(p=>validPosition(id,p)&&!positionOccupied(list,p))||fallback[0];
 list.push({item,...next});
}
