import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rosterIds} from '../postgame.mjs';
import {bios} from '../world.mjs';
import {hideRooms,hideExitBounds,hideIntroBounds} from '../hide-seek-rooms.mjs';
import {hideRoomCount,hideProfileKey,readHideProfile,unlockHideSeek,hideLocations,beginHideRound,navigateHideRound,searchHideSpot,releaseHideReveal,recordHideResult,hideElapsed,hideTime,activateHideRound,hideIntroSeen,markHideIntroSeen} from '../hide-seek.mjs';
import {mergeAchievements,readAchievements} from '../achievements.mjs';
import {availableMusicLibraryTracks,hideSeekLibraryTrack,musicLibraryTracks} from '../audio.mjs';
import {readFileSync,existsSync} from 'node:fs';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const locationsByRoom=Object.fromEntries(Object.keys(hideRooms).map(k=>[k,hideLocations.filter(x=>x.room===k)]));
const visit=['garden','pond','garden','exterior','living','bedroom','living','basement'];
test('six original artwork files, exactly 74 unique generous nonoverlapping targets, reciprocal reachable exits',()=>{
 assert.equal(rosterIds.length,25);
 assert.equal(new Set(rosterIds).size,25);
 assert.ok(rosterIds.every(id=>bios[id][1]));
 assert.equal(Object.keys(hideRooms).length,6);
 assert.equal(hideLocations.length,74);
 assert.equal(new Set(hideLocations.map(s=>s.id)).size,74);
 assert.equal(new Set(Object.values(hideRooms).map(r=>r.art)).size,6);
 for(const [room,data] of Object.entries(hideRooms)){
  assert.ok(existsSync(new URL('../art/'+data.art+'.webp',import.meta.url)));
  for(const [dest] of data.exits)assert.ok(hideRooms[dest].exits.some(([id])=>id===room));
  for(const [i,s] of locationsByRoom[room].entries()){
   const [x,y,w,h]=s.bounds;
   assert.ok(x>=0&&y>=0&&x+w<=100&&y+h<=100&&w>=9&&h>=11,s.id);
   for(const t of locationsByRoom[room].slice(i+1)){
    const [X,Y,W,H]=t.bounds;assert.ok(!(x<X+W&&x+w>X&&y<Y+H&&y+h>Y),s.id+' / '+t.id);
   }
  }
 }
 assert.ok(existsSync(new URL('../art/hide-title.webp',import.meta.url)));
 const [x,y,w,h]=hideIntroBounds;for(const spot of locationsByRoom.garden){const [X,Y,W,H]=spot.bounds;assert.ok(!(x<X+W&&x+w>X&&y<Y+H&&y+h>Y),spot.id);}
 const r=beginHideRound(rosterIds);
 for(const room of visit.slice(1))assert.equal(navigateHideRound(r,room),true);
 assert.deepEqual(new Set(visit),new Set(Object.keys(hideRooms)));
});
test('only actual 25 unique discoveries unlock; completionists permanently migrate',()=>{
 const disk=storage();assert.equal(unlockHideSeek(rosterIds.slice(0,24),rosterIds,disk).unlocked,false);
 assert.equal(unlockHideSeek(Array(25).fill(rosterIds[0]),rosterIds,disk).unlocked,false);
 assert.equal(unlockHideSeek(rosterIds,rosterIds,disk).unlocked,true);
 assert.equal(unlockHideSeek([],rosterIds,disk).unlocked,true);
 assert.equal(readHideProfile(disk).best,null);
});
test('5,000 randomized rounds contain 25 unique monsters at 25 unique targets, no fixed room counts, every assignment winnable',()=>{
 const arrangements=new Set();const distributions=new Set();let min=25,max=0;
 let seed=31337;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<5000;i++){
  const r=beginHideRound(rosterIds,{now:0,rng});
  assert.equal(r.assignment.size,25);assert.deepEqual(new Set(r.assignment.values()),new Set(rosterIds));
  for(const loc of r.assignment.keys())assert.ok(hideLocations.some(x=>x.id===loc));
  const counts=Object.keys(hideRooms).map(id=>[...r.assignment.keys()].filter(x=>x.startsWith(id+':')).length);
  distributions.add(counts.join(','));min=Math.min(min,...counts);max=Math.max(max,...counts);
  arrangements.add([...r.assignment].sort().map(([a,b])=>a+'/'+b).join('|'));
  // Sweep every room, clicking all valid spots and releasing each reveal.
  for(const room of visit){if(room!==r.room)assert.ok(navigateHideRound(r,room));for(const spot of locationsByRoom[room]){searchHideSpot(r,spot.id,1234);releaseHideReveal(r);}}
  assert.equal(r.found.size,25);assert.equal(r.ended,1234);assert.equal(hideElapsed(r,99999),1234);
 }
 assert.equal(arrangements.size,5000);assert.ok(distributions.size>100);assert.equal(min,0);assert.ok(max>8);
});
test('empty locations are no-ops, repeated or rapid clicks cannot inflate counts, navigation preserves assignment',()=>{
 const r=beginHideRound(rosterIds,{now:10,rng:()=>.3});const assignment=[...r.assignment];
 const empty=hideLocations.find(s=>s.room===r.room&&!r.assignment.has(s.id));
 assert.equal(searchHideSpot(r,empty.id,20),null);assert.equal(r.found.size,0);assert.equal(r.revealing,false);
 const full=hideLocations.find(s=>s.room===r.room&&r.assignment.has(s.id));
 assert.ok(searchHideSpot(r,full.id,30));assert.equal(r.found.size,1);
 assert.equal(searchHideSpot(r,full.id,31),null);assert.equal(navigateHideRound(r,'pond'),false);
 releaseHideReveal(r);assert.equal(searchHideSpot(r,full.id,40),null);assert.ok(navigateHideRound(r,'pond'));assert.ok(navigateHideRound(r,'garden'));
 assert.equal(searchHideSpot(r,full.id,50),null);assert.deepEqual([...r.assignment],assignment);
 assert.equal(r.found.size,1);assert.equal(hideElapsed(r,60),50);
});
test('timer, persistent personal best, faster-only updates, incomplete rounds, independent saves and existing secret achievements',()=>{
 const disk=storage();disk.setItem('llw-mbn-saves-v1:auto','protected');unlockHideSeek(rosterIds,rosterIds,disk);
 let r=beginHideRound(rosterIds,{now:100});
 assert.equal(recordHideResult(r,disk).completed,false);assert.equal(readHideProfile(disk).best,null);
 let achievement=mergeAchievements(readAchievements(disk),{found:rosterIds},rosterIds,disk).profile;
 assert.ok(achievement.earned.includes('hide-unlock'));assert.ok(!achievement.earned.includes('hide-round'));
 function finish(time){
  r=beginHideRound(rosterIds,{now:100});
  for(const room of visit){if(room!==r.room)navigateHideRound(r,room);for(const spot of locationsByRoom[room]){searchHideSpot(r,spot.id,100+time);releaseHideReveal(r);}}
  assert.equal(hideElapsed(r,999999),time);
  const res=recordHideResult(r,disk);assert.equal(res.completed,true);assert.equal(recordHideResult(r,disk).completed,false);return res;
 }
 let res=finish(61000);assert.equal(res.newBest,true);assert.equal(res.improved,false);assert.equal(hideTime(res.profile.best),'01:01');
 achievement=mergeAchievements(achievement,{earned:['hide-round']},rosterIds,disk).profile;
 assert.ok(achievement.earned.includes('hide-round'));assert.ok(!achievement.earned.includes('hide-best'));
 res=finish(85000);assert.equal(res.newBest,false);assert.equal(readHideProfile(disk).best,61000);
 res=finish(40000);assert.equal(res.improved,true);assert.equal(readHideProfile(disk).best,40000);
 achievement=mergeAchievements(achievement,{earned:['hide-best']},rosterIds,disk).profile;
 assert.ok(achievement.earned.includes('hide-best'));assert.equal(disk.getItem('llw-mbn-saves-v1:auto'),'protected');
 assert.equal(hideTime(null),'--:--');assert.equal(hideTime(3600000),'60:00');assert.ok(disk.getItem(hideProfileKey));
});
test('full-color presentation and shared voice channel; no original credit placeholder',()=>{
 const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
 assert.match(read('style.css'),/\.hide-background\{[^}]*filter:none;opacity:1/);
 assert.doesNotMatch(read('hide-seek-ui.mjs'),/grayscale|signatureRecording|playEffect|new Audio/);
 assert.doesNotMatch(read('app.mjs'),/button\('\?\?\?'/);
 assert.match(read('audio.mjs'),/Come%20Out%2C%20Come%20Out\.mp3/);
});

test('secret soundtrack is omitted until the same permanent collection unlock; no round required and ordinary music gate preserved',()=>{
 const disk=storage();
 const partial=unlockHideSeek(rosterIds.slice(0,24),rosterIds,disk);
 assert.deepEqual(availableMusicLibraryTracks(false,partial.unlocked),[]);
 assert.deepEqual(availableMusicLibraryTracks(true,partial.unlocked),musicLibraryTracks);
 const full=unlockHideSeek(rosterIds,rosterIds,disk);
 assert.equal(full.best,null);
 assert.deepEqual(availableMusicLibraryTracks(false,full.unlocked),[hideSeekLibraryTrack]);
 assert.deepEqual(availableMusicLibraryTracks(true,full.unlocked),[...musicLibraryTracks,hideSeekLibraryTrack]);
 assert.equal(hideSeekLibraryTrack[0],'Come Out, Come Out');
 assert.equal(hideSeekLibraryTrack[1],'hide-title');
 assert.ok(hideSeekLibraryTrack[2].endsWith('/Come%20Out%2C%20Come%20Out.mp3'));
 assert.deepEqual(availableMusicLibraryTracks(false,unlockHideSeek([],rosterIds,disk).unlocked),[hideSeekLibraryTrack]);
});

test('room counters derive from actual random assignments and spectral routes never overlap search targets',()=>{
 const r=beginHideRound(rosterIds);
 let total=0;
 for(const [room,data] of Object.entries(hideRooms)){
  r.room=room;
  const count=hideRoomCount(r);total+=count.total;assert.equal(count.found,0);
  for(const [id] of data.spots){searchHideSpot(r,room+':'+id);releaseHideReveal(r);}
  assert.equal(hideRoomCount(r).found,count.total);
  for(const [dest] of data.exits){
   const [x,y,w,h]=hideExitBounds[room][dest];assert.ok(x>=0&&y>=0&&x+w<=100&&y+h<=100);
   for(const [id,,[X,Y,W,H]] of data.spots)assert.ok(!(x<X+W&&x+w>X&&y<Y+H&&y+h>Y),room+':'+id+' / '+dest);
  }
 }
 assert.equal(total,25);assert.equal(r.found.size,25);
});

test('cottage living room spectral routes follow the original architecture',()=>{
 assert.deepEqual(hideRooms.living.exits,[['exterior','→'],['bedroom','↑'],['basement','↓']]);
 const b=hideExitBounds.living;assert(b.bedroom[0]<22&&b.bedroom[1]<55);assert(b.basement[0]<20&&b.basement[1]>=91);assert(b.exterior[0]>=86&&b.exterior[1]<65);
});

test('intro freezes timer and all scene interaction until activation, replay preference is isolated',()=>{
 const disk=storage(),r=beginHideRound(rosterIds,{now:null,rng:()=>.5});
 const loc=[...r.assignment.keys()].find(x=>x.startsWith('garden:'));
 assert.equal(hideElapsed(r,100000),0);assert.equal(searchHideSpot(r,loc,100000),null);assert.equal(navigateHideRound(r,'pond'),false);
 assert.equal(hideIntroSeen({best:null},disk),false);assert.equal(hideIntroSeen({best:5000},disk),true);
 assert(activateHideRound(r,5000));assert(!activateHideRound(r,6000));assert.equal(hideElapsed(r,6000),1000);
 assert.ok(searchHideSpot(r,loc,6500));assert.equal(hideElapsed(r,7000),2000);
 markHideIntroSeen(disk);assert(hideIntroSeen({best:null},disk));assert.equal(readHideProfile(disk).best,null);
});
