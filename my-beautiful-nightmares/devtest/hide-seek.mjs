// A separate completionist game. No dependencies on campaign state, inventory,
// dialogue, ability dispatch, checkpoints, or interaction-highlight settings.
import {hideRooms} from './hide-seek-rooms.mjs?v=hide-dialogue-unified-1';
export const hideProfileKey='llw-mbn-hide-seek-v1';
export const hideIntroKey='llw-mbn-hide-intro-seen-v1';
export function hideIntroSeen(profile,storage=globalThis.localStorage){try{return profile?.best!=null||storage.getItem(hideIntroKey)==='1';}catch{return profile?.best!=null;}}
export function markHideIntroSeen(storage=globalThis.localStorage){try{storage.setItem(hideIntroKey,'1');}catch{}}
export const hideTitle="Lottie's Hide-and-Seek";
export const hideLocations=Object.entries(hideRooms).flatMap(([room,{spots}])=>spots.map(([id,name,bounds])=>({id:room+':'+id,room,name,bounds})));
const clean=p=>({unlocked:p?.unlocked===true,best:Number.isSafeInteger(p?.best)&&p.best>=0?p.best:null});
export function readHideProfile(storage=globalThis.localStorage){
 try{return clean(JSON.parse(storage.getItem(hideProfileKey)));}catch{return clean(null);}
}
function persist(profile,storage){try{storage.setItem(hideProfileKey,JSON.stringify(profile));}catch{}return profile;}
export function unlockHideSeek(found,roster,storage=globalThis.localStorage){
 const profile=readHideProfile(storage);
 if(!profile.unlocked&&roster.length===25&&new Set(roster).size===25&&roster.every(id=>found.includes(id)))return persist({...profile,unlocked:true},storage);
 return profile;
}
function shuffle(values,rng){
 const result=[...values];for(let i=result.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;
}
export function beginHideRound(roster,{now=performance.now(),rng=Math.random}={}){
 if(roster.length!==25||new Set(roster).size!==25||hideLocations.length<74)throw new Error('Hide-and-seek requires 25 unique monsters and at least 74 locations.');
 const spots=shuffle(hideLocations.map(x=>x.id),rng);
 const monsters=shuffle(roster,rng);
 return {room:'garden',assignment:new Map(monsters.map((id,i)=>[spots[i],id])),found:new Set(),started:now,ended:null,revealing:false,recorded:false};
}
export function hideRoomCount(round){
 const monsters=[...round.assignment].filter(([location])=>location.startsWith(round.room+':')).map(([,id])=>id);
 return {total:monsters.length,found:monsters.filter(id=>round.found.has(id)).length};
}
export function activateHideRound(round,now=performance.now()){if(!round||round.started!==null)return false;round.started=now;return true;}
export function hideElapsed(round,now=performance.now()){if(round.started===null)return 0;return Math.max(0,Math.floor((round.ended??now)-round.started));}
export function hideTime(milliseconds){
 if(milliseconds===null)return '--:--';
 const seconds=Math.max(0,Math.floor(milliseconds/1000));
 return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
}
export function searchHideSpot(round,location,now=performance.now()){
 if(!round||round.started===null||round.ended!==null||round.revealing||!location.startsWith(round.room+':'))return null;
 const monster=round.assignment.get(location);
 if(!monster||round.found.has(monster))return null;
 round.found.add(monster);round.revealing=true;
 if(round.found.size===25)round.ended=now;
 return monster;
}
export function releaseHideReveal(round){if(round)round.revealing=false;}
export function navigateHideRound(round,destination){
 if(!round||round.started===null||round.revealing||!hideRooms[round.room].exits.some(([id])=>id===destination))return false;
 round.room=destination;return true;
}
export function recordHideResult(round,storage=globalThis.localStorage,sessionProfile=null){
 const disk=readHideProfile(storage);
 const bests=[disk.best,sessionProfile?.best].filter(n=>Number.isSafeInteger(n)&&n>=0);
 const profile={unlocked:disk.unlocked||sessionProfile?.unlocked===true,best:bests.length?Math.min(...bests):null};
 if(!profile.unlocked||!round||round.recorded||round.ended===null||round.found.size!==25)return {profile,completed:false,newBest:false,improved:false};
 round.recorded=true;
 const elapsed=hideElapsed(round),newBest=profile.best===null||elapsed<profile.best,improved=profile.best!==null&&newBest;
 const next=newBest?persist({...profile,best:elapsed},storage):profile;
 return {profile:next,completed:true,newBest,improved,elapsed};
}
