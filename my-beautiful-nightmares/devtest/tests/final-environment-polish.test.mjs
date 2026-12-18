import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,inspect,interaction,advance,readProgress,travel} from '../world.mjs';
import {castleTargetSpecs,castleExitAllowed,castleSceneArt,storageDark,storageDarkLine,castleSceneProps} from '../chapter-six.mjs';
import {interactionBounds} from '../interaction-geometry.mjs';
import {makeReplay} from '../postgame.mjs';
import {prepareNextChapter} from '../campaign.mjs';
import {loadoutEntries} from '../loadout.mjs';
import {finishChapterThreeDialogue} from '../chapter-three.mjs';
import {wetFarmRooms,postRainRooms,finalAmbientChoice,flamePoints,puddles} from '../final-environment-polish.mjs';
import {createRoomAmbience,leavesEnabled} from '../round-four-ambient.mjs';
import {voiceAssets} from '../voice-assets.mjs';
const drain=s=>{while(s.dialogue)advance(s);};
const use=(s,t,id,type='item')=>inspect(s,t,'hand',{id,type});
const make=(chapter,room,story={},inventory=[],found=[])=>({...newGame(),chapter,room,story,inventory,acquired:[...inventory],found,intro:true});
test('casket worm is collected only once with reused recording; legacy reentry and three worms inventory',()=>{
 let s=make(2,'casket',{cemetery:{excavated:true,hedge:true}},['light']);
 assert(interaction(s,'casket-worm','hand'));inspect(s,'casket-worm','hand');assert(s.story.cemetery.casketWorm);assert.deepEqual(s.dialogue.lines,[['Lottie','Aww, he’s adorable! A little slimy, but adorable.']]);drain(s);
 assert(s.inventory.includes('worm'));s=readProgress(JSON.stringify(s));assert.equal(interaction(s,'casket-worm','hand'),null);
 s.room='meadow';const next=prepareNextChapter(s);assert(next.inventory.includes('worm'));
 next.inventory.push('worm','worm');assert.equal(loadoutEntries(next,'item').find(x=>x.id==='worm').name,'Worm ×3');
 finishChapterThreeDialogue(next,'troll');assert(!next.inventory.includes('worm'));
});
test('casket worm works in either Chapter Three puzzle; other worms are consumed one at a time',()=>{
 let a=make(3,'moonlit-dock',{cathedral:{}},['worm','worm']);use(a,'fisher','worm');drain(a);assert(a.story.cathedral.fisherGone);assert.equal(a.inventory.filter(x=>x==='worm').length,1);
 let b=make(3,'moonlit-dock',{cathedral:{fisherGone:true,sirenArmed:true,sirenActive:true,sirenReliability:1}},['worm','worm']);use(b,'dock-water','worm');assert.equal(b.inventory.filter(x=>x==='worm').length,1);drain(b);assert(b.found.includes('siren'));
});
test('both hidden storage entry routes preserve access; missing old flashlight safely recovered; no loot in dark',()=>{
 for(const enter of ['ghost','banshee']){
  let s=make(6,'six-boiler',{castle:{gameplayVersion:2,storageFound:true}},[],['ghost',enter]);
  use(s,'basement-wall',enter,'ability');drain(s);if(enter==='banshee'){assert(travel(s,'six-storage'));drain(s);}
  assert(storageDark(s));assert(s.inventory.includes('light'));assert(castleExitAllowed(s,'six-boiler'));
  inspect(s,'six-rusted-key','hand');assert(!s.inventory.includes('six-rusted-key'));assert.equal(s.dialogue.lines[0][1],storageDarkLine);drain(s);
  s=readProgress(JSON.stringify(s));assert(storageDark(s));use(s,'storage-dark','light');assert(!storageDark(s));assert.equal(castleSceneArt(s),'six-storage-unlit');
  const key=castleSceneProps(s).find(x=>x.art==='six-item-rusted-key');const target=castleTargetSpecs(s).find(x=>x.id==='six-rusted-key');
  const b=interactionBounds(s,target.id,target.bounds);assert(b[0]<=key.bounds[0]&&b[1]<=key.bounds[1]&&b[0]+b[2]>=key.bounds[0]+key.bounds[2]&&b[1]+b[3]>=key.bounds[1]+key.bounds[3]);
  inspect(s,'six-rusted-key','hand');drain(s);assert(s.inventory.includes('six-rusted-key'));assert(!storageDark(readProgress(JSON.stringify(s))));
 }
 const replay=makeReplay(6,{found:[],unlocked:true});assert(replay.inventory.includes('light'));
 assert(voiceAssets.some(x=>x.text===storageDarkLine&&x.voiceId==='GQNFiEnrzP0WCUrsW5tE'));
});
test('before hallway dog appears bathroom is locked in text only; state-dependent audio starts/stops',()=>{
 const s=make(6,'six-upper',{castle:{gameplayVersion:2}});
 inspect(s,'bathroom-door','eye');assert.deepEqual(s.dialogue.lines,[['You',"It's locked."]]);drain(s);assert(!finalAmbientChoice(s));
 s.story.castle.retired=true;assert.equal(finalAmbientChoice(s).file,'polish-shower.ogg');
 s.story.castle.bathDone=true;assert(!finalAmbientChoice(s));
 s.room='six-caretaker';assert.equal(finalAmbientChoice(s).file,'polish-snore.ogg');
 s.dialogue={sceneEffect:'six-stone',index:0};assert(!finalAmbientChoice(s));s.dialogue.index=1;assert(finalAmbientChoice(s));
});
test('weather scope excludes sheltered scenes, reduced motion and approved meadow leaves correction',()=>{
 assert(!leavesEnabled('wolf-meadow'));assert(leavesEnabled('street'));
 assert(!wetFarmRooms.includes('farm-barn'));assert(!wetFarmRooms.includes('farm-interior'));
 assert(!postRainRooms.includes('funhouse'));assert(!postRainRooms.includes('factory-basement'));
 assert(!flamePoints['six-storage']);assert(!flamePoints['six-garden']);assert(puddles['factory-interior'].length<=2);
});

import {localRegions} from '../localized-polish.mjs';
import {beginWomanDeparture,womanDeparturePose,womanDepartureDuration} from '../farm-woman-departure.mjs';
import {existsSync} from 'node:fs';
test('localized artwork stays within scene boundaries and leaves approved Street and Garden unchanged',()=>{
 for(const entries of Object.values(localRegions))for(const {box:[x,y,w,h]} of entries){
  assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100);
 }
 assert(!localRegions.street);assert(!localRegions['six-castle-garden']);
});
test('dormant clothing artwork and dark cathedral/cup-free cottage are separate tracked variants',()=>{
 for(const name of ['farm-scarecrow-dormant','farm-scarecrow-dormant-gloves','farm-scarecrow','cathedral-interior','cathedral-interior-dim','cottage-interior','cottage-interior-no-cup','farm-woman-wheelbarrow-walk'])assert(existsSync(new URL('../art/'+name+'.webp',import.meta.url)),name);
});
test('wheelbarrow departure occurs solely after successful delivery; reduced motion and Singing preserve progression',()=>{
 const s={room:'farm-woods',story:{farm:{womanGone:true,shawl:true,wheelbarrow:true}}};
 const before=structuredClone(s);assert(beginWomanDeparture(s,{now:1}));assert.deepEqual(s,before);
 assert(!beginWomanDeparture(s,{reduced:true}));s.story.farm.wheelbarrow=false;assert(!beginWomanDeparture(s));
 s.story.farm.wheelbarrow=true;s.story.farm.womanGone=false;assert(!beginWomanDeparture(s));
 const p=womanDeparturePose(0),end=womanDeparturePose(womanDepartureDuration);assert(end.x>p.x&&end.y<p.y&&end.h<p.h);assert.equal(end.opacity,0);
});
