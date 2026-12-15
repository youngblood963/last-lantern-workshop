import assert from 'node:assert/strict';
import { test } from 'node:test';
import { castleLocations,castleStart,castleCharacterSprites,castleTargetVisible,castleExitAllowed,castleSceneArt,abominationDialogue,startChapterSix } from '../chapter-six.mjs';
import { newGame,readProgress,travel,inspect,advance,combine,bios } from '../world.mjs';
import { applyCastleInventoryAbility } from '../chapter-six.mjs';
const all=['mumbles','living-doll','monster-under-the-bed','shadow-creature','doppelganger','werewolf','undertaker','skeleton','zombie','troll','gargoyle','siren','banshee','witch','living-scarecrow','spider-creature','medusa','living-machine','marionettist','the-hollow-stag','living-slime'];
function fresh(){const s={...newGame(),chapter:5,room:'funhouse',finished:true,found:[...all],story:{workshop:{complete:true}}};assert(startChapterSix(s));return s;}
function drain(s){let n=0;while(s.dialogue){assert(++n<30);advance(s);}return s;}
function move(s,r){assert(travel(s,r),s.room+' -> '+r);drain(s);}
function act(s,t,mode='hand',id=null,type='ability'){assert(castleTargetVisible(s,t),s.room+' '+t);inspect(s,t,mode,id?{id,type}:null);drain(s);}
const item=(s,t,id)=>act(s,t,'hand',id,'item');
const ability=(s,t,id)=>act(s,t,'hand',id);
function reload(s){assert.deepEqual(readProgress(JSON.stringify(s)),s);}
function opening(s,alt=false){
 move(s,'six-entrance');assert(!castleExitAllowed(s,'six-grand-hall'));assert(!castleExitAllowed(s,'six-garden'));move(s,'six-side');move(s,'six-kitchen');assert.equal(s.room,'six-side');
 ability(s,'doggie-door',alt?'mumbles':'living-doll');assert(!castleExitAllowed(s,'six-kitchen'));
 for(let i=0;i<3;i++)act(s,'kitchen-window','eye');ability(s,'doggie-door',alt?'mumbles':'living-doll');move(s,'six-kitchen');
 act(s,'six-grapes');act(s,'six-dog-biscuit');move(s,'six-boiler');act(s,'six-rubber-patch');move(s,'six-kitchen');move(s,'six-tapestry');move(s,'six-upper');
 ability(s,'study-door',alt?'siren':'marionettist');move(s,'six-study');act(s,'six-deflated-ball');act(s,'six-bedroom-key');
 if(alt){assert(applyCastleInventoryAbility(s,'living-slime','six-deflated-ball'));drain(s);}else{assert.equal(combine(s,'six-deflated-ball','six-rubber-patch'),'six-dog-ball');drain(s);}
 move(s,'six-upper');reload(s);
 if(alt)ability(s,'bathroom-door','spider-creature');
 move(s,'six-tapestry');move(s,'six-kitchen');move(s,'six-boiler');if(!alt)act(s,'boiler-control');move(s,'six-kitchen');move(s,'six-tapestry');assert(castleTargetVisible(s,'hellhound'));
}
function ghost(s,alt=false,optional=false){
 if(optional)item(s,'hellhound','six-dog-ball');assert(s.inventory.includes('six-dog-ball'));
 move(s,'six-upper');if(optional)ability(s,'dog','hellhound');else item(s,'dog','six-dog-ball');
 assert(castleExitAllowed(s,'six-housekeeper'));move(s,'six-housekeeper');move(s,'six-upper');act(s,'housekeeper-door');assert(s.story.castle.dogSecured);assert(!castleExitAllowed(s,'six-housekeeper'));move(s,'six-bathroom');act(s,'six-empty-glass');move(s,'six-upper');move(s,'six-study');
 if(alt)ability(s,'contraption','living-machine');else{ability(s,'crow','living-scarecrow');act(s,'contraption');}
 move(s,'six-observatory');act(s,'telescope');if(optional){assert.equal(combine(s,'six-grapes','six-empty-glass'),'six-grape-juice');drain(s);item(s,'table','six-grape-juice');assert(s.found.includes('vampire'));}
 move(s,'six-upper');
 if(alt)ability(s,'caretaker-door','shadow-creature');else item(s,'caretaker-door','six-bedroom-key');
 move(s,'six-caretaker');ability(s,'secret-wall',alt?'the-hollow-stag':'undertaker');act(s,'stone-button');move(s,'six-tower');act(s,'ghost','talk');assert(s.found.includes('ghost'));reload(s);
}
function finish(s,route,repair){
 if(route==='floor'){move(s,'six-caretaker');move(s,'six-upper');act(s,'floorboard','eye');ability(s,'floorboard','skeleton');}
 else if(route==='rot'){move(s,'six-caretaker');move(s,'six-upper');act(s,'floorboard','eye');ability(s,'floorboard','zombie');act(s,'floorboard');}
 else{move(s,'six-caretaker');move(s,'six-upper');move(s,'six-tapestry');move(s,'six-kitchen');move(s,'six-boiler');ability(s,'basement-wall','undertaker');ability(s,'basement-wall',route==='sonic'?'banshee':'ghost');if(route==='sonic')move(s,'six-storage');act(s,'six-rusted-key');assert(applyCastleInventoryAbility(s,route==='vampire'?'vampire':'witch','six-rusted-key'));drain(s);move(s,'six-boiler');move(s,'six-kitchen');move(s,'six-tapestry');move(s,'six-upper');}
 move(s,'six-tapestry');move(s,'six-grand-hall');act(s,'front-door');move(s,'six-entrance');item(s,'garden-gate','six-garden-key');move(s,'six-garden');ability(s,'soil','monster-under-the-bed');assert(castleCharacterSprites(s)[0].silhouette);inspect(s,'bulb','hand',{type:'ability',id:'troll'});assert.deepEqual(s.dialogue.lines,abominationDialogue);assert(!s.found.includes('abomination'));for(let i=0;i<4;i++)advance(s);assert.equal(castleCharacterSprites(s)[0].art,'six-abomination-flower-holding');reload(s);drain(s);assert(s.found.includes('abomination'));move(s,'six-entrance');move(s,'six-grand-hall');move(s,'six-tapestry');move(s,'six-upper');move(s,'six-caretaker');move(s,'six-tower');assert(!castleExitAllowed(s,'six-rooftop'));ability(s,'tapestry','werewolf');ability(s,'brick-wall','abomination');move(s,'six-rooftop');ability(s,'crossing',repair);ability(s,'sky','gargoyle');assert(s.story.castle.homecoming);assert(!s.finished);reload(s);
}
test('main route without optional monsters; all three encounters queued while missed',()=>{const s=fresh();s.found=s.found.filter(id=>['living-doll','monster-under-the-bed','werewolf','undertaker','troll','gargoyle','witch','living-scarecrow','living-machine','marionettist'].includes(id));opening(s);ghost(s);finish(s,'phase','troll');assert(!s.found.includes('vampire'));assert(!s.found.includes('hellhound'));assert.deepEqual(s.story.castle.hellSeen,[1,2,3]);});
test('all four monsters, early Furry Friends, alternate entry and Rejuvenation',()=>{const s=fresh();opening(s,true);ghost(s,true,true);finish(s,'vampire','vampire');for(const id of ['ghost','abomination','vampire','hellhound'])assert(s.found.includes(id));assert.equal(bios.hellhound[2],'Furry Friends');});
for(const [route,repair] of [['floor','medusa'],['rot','living-slime'],['sonic','troll']])test(route+' and '+repair,()=>{const s=fresh();opening(s,true);ghost(s,true);finish(s,route,repair);});
test('biscuit replenishment and ball retention',()=>{const s=fresh();opening(s);item(s,'hellhound','six-dog-biscuit');assert(!s.inventory.includes('six-dog-biscuit'));move(s,'six-kitchen');act(s,'six-dog-biscuit');assert.equal(s.inventory.filter(x=>x==='six-dog-biscuit').length,1);assert(s.inventory.includes('six-dog-ball'));});
test('all navigation edges reciprocal, bounded and concealment intact',()=>{assert.equal(Object.keys(castleLocations).length,18);for(const [room,data] of Object.entries(castleLocations))for(const [dest,[dir,[x,y,w,h]]] of Object.entries(data.exits)){assert(castleLocations[dest].exits[room]);assert(x>=0&&y>=0&&x+w<=100&&y+h<=100);}const s=fresh();s.room='six-tower';assert(!castleExitAllowed(s,'six-rooftop'));});

test('old unrestricted preview save starts castle puzzle progression without losing prior roster or inventory',()=>{const s=fresh();s.room='six-rooftop';delete s.story.castle; s.inventory=['light'];const before=[...s.found];const loaded=readProgress(JSON.stringify(s));assert.equal(loaded.room,castleStart);assert.deepEqual(loaded.found,before);assert.deepEqual(loaded.inventory,['light']);assert.equal(loaded.story.castle.gameplayVersion,1);});
