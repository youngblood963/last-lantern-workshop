import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rooms,newGame} from '../world.mjs';
import {exits} from '../scene-layout.mjs';
import {chapterTwoExits,cottageSideExits} from '../chapter-two.mjs';
import {chapterThreeExits} from '../chapter-three.mjs';
import {farmExits} from '../chapter-four.mjs';
import {workshopExits} from '../chapter-five.mjs';
import {castleLocations} from '../chapter-six.mjs';
import {studyExit} from '../tutorial.mjs';
import {navigationBounds} from '../interaction-geometry.mjs';
import {navigationPreference,setNavigationPreference,navigationOpacity} from '../navigation-preference.mjs';
import {containsPoint,center,spectralClickBounds,spectralRevealBounds,fitNavigationBounds,nearestReveal,resolvedNavigationHit} from '../navigation-geometry.mjs';
const maps={...exits,...chapterTwoExits,...chapterThreeExits,...farmExits,...workshopExits,...Object.fromEntries(Object.entries(castleLocations).map(([id,scene])=>[id,scene.exits]))};
const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
const source=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
test('every 66 chapter room and tutorial routes retain identity, direction, bounds contained by reveal; 135 defined arrows',()=>{
 assert.equal(Object.keys(maps).length,66);assert.equal(Object.keys(rooms).length,66);
 let count=1,changed=[];
 for(const [room,links] of Object.entries(maps)){
  const pairs=Object.entries(links);
  if(cottageSideExits[room])pairs.push(cottageSideExits[room]);
  if(room==='street')pairs.push(['cemetery-entrance',['up',[43,8,14,28]]]);
  for(const [destination,[direction,original]] of pairs){
   count++;assert(rooms[destination]);assert(['up','down','left','right'].includes(direction));
   const b=navigationBounds({...newGame(),room},destination,original);
   const adjusted=spectralClickBounds(room,destination,b);
   if(adjusted!==b)changed.push(room+'/'+destination);
   const reveal=spectralRevealBounds(room,destination,adjusted);
   assert(adjusted[2]>0&&adjusted[3]>0);assert(containsPoint(reveal,center(adjusted)));
   assert(containsPoint(reveal,{x:adjusted[0],y:adjusted[1]}));
   assert(containsPoint(reveal,{x:adjusted[0]+adjusted[2],y:adjusted[1]+adjusted[3]}));
   assert(reveal[0]>=0&&reveal[1]>=0&&reveal[0]+reveal[2]<=100.001&&reveal[1]+reveal[3]<=100.001);
  }
 }
 assert.equal(count,135);assert.deepEqual(changed,['six-upper/six-housekeeper','cornfield-road/farm-road'].sort((a,b)=>Object.keys(maps).indexOf(a.split('/')[0])-Object.keys(maps).indexOf(b.split('/')[0])));
 assert(containsPoint(spectralRevealBounds('study','study-exit',studyExit[1]),center(studyExit[1])));
});
test('bedroom rocking horse lies in generous reveal but outside click; road bone stays accessible',()=>{
 const b=spectralClickBounds('bedroom','living',[86,70,14,28]);const reveal=spectralRevealBounds('bedroom','living',b);
 assert(containsPoint(reveal,{x:91,y:55}));assert(!containsPoint(b,{x:91,y:55}));assert(containsPoint(b,{x:92,y:83}));
 const road=spectralClickBounds('cornfield-road','farm-road',[49,37,25,34]);assert(!containsPoint(road,{x:64,y:70}));assert(containsPoint(road,{x:64,y:55}));
 const door=spectralClickBounds('six-upper','six-housekeeper',[3,23,12,46]);assert(!containsPoint(door,{x:8,y:26}));assert(!containsPoint(door,{x:8,y:63}));assert(containsPoint(door,{x:8,y:45}));
});
test('no relocation of existing clear routes, center collision trimmed to safe portion, exact shared door keeps accessible remainder',()=>{
 const b=[10,10,20,20];assert.equal(fitNavigationBounds(b,[{bounds:[29,29,10,10],above:true}]),b);
 const safe=fitNavigationBounds(b,[{bounds:[18,10,5,20],above:true}]);assert.notEqual(safe,b);assert(!containsPoint([18,10,5,20],center(safe)));
 assert.equal(fitNavigationBounds(b,[{bounds:[0,0,100,100],above:true}]),b);
});
test('preference defaults, invalid inputs and storage isolation; Always constant 65 regardless of pointer',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 assert.equal(navigationPreference(storage,false),'hover');assert.equal(navigationPreference(storage,true),'always');
 for(const value of ['hover','always','off']){assert.equal(setNavigationPreference(value,storage),value);assert.equal(navigationPreference(storage,true),value);}
 assert.equal(data.size,1);assert(data.has('llw-mbn-navigation-visibility'));
 assert.equal(setNavigationPreference('bogus',storage),'off');
 for(const revealed of [false,true])for(const active of [false,true]){
  assert.equal(navigationOpacity('always',{revealed,active}),65);assert.equal(navigationOpacity('off',{revealed,active}),0);
  assert.equal(navigationOpacity('hover',{revealed,active}),active?65:revealed?30:0);
 }
});
test('native hit stack respects real objects; only valid selected object overrides an exit',()=>{
 const exit={kind:'exit'},target={kind:'target',valid:true},invalid={kind:'target',valid:false};
 assert.equal(resolvedNavigationHit([target,exit],false),target);
 assert.equal(resolvedNavigationHit([exit,target],false),exit);
 assert.equal(resolvedNavigationHit([exit,target],true),target);
 assert.equal(resolvedNavigationHit([exit,invalid],true),exit);
 assert.equal(resolvedNavigationHit([{kind:'blocked'},exit,target],true).kind,'blocked');
 assert.equal(nearestReveal([{reveal:[0,0,30,30],bounds:[5,5,5,5]},{reveal:[0,0,30,30],bounds:[20,20,5,5]}],{x:23,y:23}).bounds[0],20);
});
test('CSS independent opacity and labels, sprites shared and source stays fixed on hover',()=>{
 assert.match(css,/transition:opacity 200ms ease/);assert.match(css,/data-opacity="30"[^}]+opacity:\.30/);assert.match(css,/data-opacity="65"[^}]+opacity:\.65/);
 assert.match(css,/spectral-destination[^}]+opacity:1/);assert.match(source,/navigation-spectral-static/);assert.match(source,/navigation-spectral-animated/);
 assert(matchWebp('navigation-spectral-animated'));assert(matchWebp('navigation-spectral-static'));
 function matchWebp(n){const b=readFileSync(new URL('../art/'+n+'.webp',import.meta.url));return b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WEBP';}
 assert(!source.includes('createElementNS(icon.namespaceURI'));assert.match(source,/setNavigationPreference\(navSelect.value\)/);
});

test('unlocked shed door is a navigation exit instead of an overlapping inspection hotspot',()=>{
 assert.match(source,/state\.room === 'gravedigger-shed' && target === 'shed-door' && cemetery\(state\)\.shedUnlocked/);
 assert.match(source,/if \(action && !doorExit && !towerExit\)/);
});
