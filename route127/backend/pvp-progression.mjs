// Matches DEVTEST's current-level XP and base HP progression in app.js.
const early=[100,150,225,338,507,761,1142,1713,2570];
const milestones=[[1,100],[5,180],[10,350],[20,900],[30,1700],[40,2750],[50,4000]];
export const MAX_XP=1000000000;
export const xpThreshold=level=>level>=50?0:level<10?early[level-1]:3855+(level-10)*500;
function hpAt(level){
 const index=milestones.findIndex(([high],i)=>i>0&&level<=high);
 const [high,hp]=milestones[index],[low,base]=milestones[index-1];
 return Math.round(base+(hp-base)*(level-low)/(high-low));
}
let total=0;
export const progression=Array.from({length:50},(_,index)=>{
 const level=index+1,row={level,total,hp:hpAt(level)};
 total+=xpThreshold(level);
 return row;
});
export function savedExperience(snapshot){
 const p=snapshot.player;
 const level=Number.isSafeInteger(p.level)?Math.min(50,Math.max(1,p.level)):1;
 const xp=Number.isSafeInteger(p.xp)?Math.max(0,p.xp):0;
 return Math.min(MAX_XP,progression[level-1].total+xp);
}
export function levelAt(xp){
 return progression.findLast(row=>row.total<=xp).level;
}
// [defeated level minus winner level, Bolt basis points, XP basis points]
const rewardTable=[
 [-Infinity,250,100],[-5,500,250],[-2,1000,500],[3,1250,600],[6,1500,750],[10,2000,1000]
];
export function rewards(victor,defeated){
 const [,bolts,xp]=rewardTable.findLast(([minimum])=>defeated-victor>=minimum);
 return {bolts,xp};
}
