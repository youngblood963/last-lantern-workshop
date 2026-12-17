import assert from 'node:assert/strict';
import { test } from 'node:test';
import { castleLocations,castleStart,castleCharacterSprites,castleFlowerCinematic,castleTargetVisible,castleExitAllowed,castleSceneArt,castleFootprints,abominationDialogue,startChapterSix } from '../chapter-six.mjs';
import { newGame,readProgress,travel,inspect,advance,combine,bios } from '../world.mjs';
import { applyCastleInventoryAbility } from '../chapter-six.mjs';
const all=['mumbles','living-doll','monster-under-the-bed','shadow-creature','doppelganger','werewolf','undertaker','skeleton','zombie','troll','gargoyle','siren','banshee','witch','living-scarecrow','spider-creature','medusa','living-machine','marionettist','the-hollow-stag','living-slime'];
function fresh(){const s={...newGame(),chapter:5,room:'funhouse',finished:true,found:[...all],story:{workshop:{complete:true}}};assert(startChapterSix(s));assert.equal(s.dialogue.sceneEffect,"six-castle-intro");drain(s);return s;}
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
 act(s,'six-grapes');act(s,'six-dog-biscuit');move(s,'six-boiler');act(s,'six-rubber-patch');move(s,'six-kitchen');move(s,'six-tapestry');
 ability(s,'den-door',alt?'siren':'marionettist');assert.equal(s.room,'six-kitchen');move(s,'six-tapestry');move(s,'six-den');act(s,'six-deflated-ball');act(s,'six-bedroom-key');
 if(alt){assert(applyCastleInventoryAbility(s,'living-slime','six-deflated-ball'));drain(s);}else{assert.equal(combine(s,'six-deflated-ball','six-rubber-patch'),'six-dog-ball');drain(s);}
 move(s,'six-tapestry');reload(s);
 assert(castleTargetVisible(s,'hellhound')); // Earlier basement visit survives the Den puzzle.
}
function ghost(s,alt=false,optional=false){
 if(optional)item(s,'hellhound','six-dog-ball');assert(s.inventory.includes('six-dog-ball'));
 move(s,'six-upper');if(optional)ability(s,'housekeeper-door','hellhound');else item(s,'housekeeper-door','six-dog-ball');
 assert(castleExitAllowed(s,'six-housekeeper'));move(s,'six-housekeeper');move(s,'six-upper');act(s,'housekeeper-door');assert(s.story.castle.dogSecured);assert(!castleExitAllowed(s,'six-housekeeper'));if(alt){ability(s,'bathroom-door','spider-creature');assert.equal(s.room,'six-tapestry');move(s,'six-upper');}else{move(s,'six-tapestry');move(s,'six-kitchen');move(s,'six-boiler');act(s,'boiler-control');move(s,'six-kitchen');move(s,'six-tapestry');move(s,'six-upper');}move(s,'six-bathroom');act(s,'six-empty-glass');move(s,'six-upper');move(s,'six-study');
 if(alt)ability(s,'contraption','living-machine');else ability(s,'contraption','living-scarecrow');
 move(s,'six-observatory');act(s,'telescope','eye');act(s,'telescope');if(optional){assert.equal(combine(s,'six-grapes','six-empty-glass'),'six-grape-juice');drain(s);item(s,'table','six-grape-juice');assert(s.found.includes('vampire'));}
 move(s,'six-study');move(s,'six-upper');
 if(alt)ability(s,'caretaker-door','shadow-creature');else item(s,'caretaker-door','six-bedroom-key');
 move(s,'six-caretaker');ability(s,'secret-wall',alt?'the-hollow-stag':'undertaker');act(s,'stone-button');move(s,'six-tower');act(s,'ghost','talk');assert(s.found.includes('ghost'));reload(s);
}
function finish(s,route,repair){
 if(route==='floor'){move(s,'six-caretaker');move(s,'six-upper');act(s,'floorboard','eye');ability(s,'floorboard','skeleton');}
 else if(route==='rot'){move(s,'six-caretaker');move(s,'six-upper');act(s,'floorboard','eye');ability(s,'floorboard','zombie');act(s,'floorboard');}
 else{move(s,'six-caretaker');move(s,'six-upper');move(s,'six-tapestry');move(s,'six-kitchen');move(s,'six-boiler');ability(s,'basement-wall','undertaker');ability(s,'basement-wall',route==='sonic'?'banshee':'ghost');if(route==='sonic')move(s,'six-storage');item(s,'storage-dark','light');act(s,'six-rusted-key');assert(applyCastleInventoryAbility(s,route==='vampire'?'vampire':'witch','six-rusted-key'));drain(s);move(s,'six-boiler');move(s,'six-kitchen');move(s,'six-tapestry');move(s,'six-upper');}
 move(s,'six-tapestry');move(s,'six-grand-hall');act(s,'front-door');move(s,'six-entrance');item(s,'garden-gate','six-garden-key');move(s,'six-garden');ability(s,'soil','monster-under-the-bed');assert(castleCharacterSprites(s)[0].silhouette);act(s,'six-flower-bulb');assert(applyCastleInventoryAbility(s,repair==='vampire'?'vampire':'troll','six-flower-bulb'));drain(s);assert(castleCharacterSprites(s)[0].silhouette);inspect(s,'abomination','hand',{type:'item',id:'six-flower'});assert.equal(castleCharacterSprites(s)[0].art,'six-abomination');assert.deepEqual(s.dialogue.lines,abominationDialogue);assert(!s.found.includes('abomination'));for(let i=0;i<4;i++)advance(s);assert.equal(castleCharacterSprites(s).length,0);assert.equal(castleFlowerCinematic(s).art,'six-abomination-flower-holding');reload(s);drain(s);assert(s.found.includes('abomination'));move(s,'six-entrance');move(s,'six-grand-hall');move(s,'six-tapestry');move(s,'six-upper');move(s,'six-caretaker');move(s,'six-tower');assert(!castleExitAllowed(s,'six-rooftop'));ability(s,'tapestry','werewolf');ability(s,'brick-wall','abomination');move(s,'six-rooftop');ability(s,'crossing',repair);act(s,'broken-gargoyle','talk');ability(s,'sky','gargoyle');assert(!s.story.castle.homecoming);ability(s,'broken-gargoyle','troll');assert(s.story.castle.gargoyleRestored);ability(s,'sky','gargoyle');assert(s.story.castle.homecoming);assert(!s.finished);reload(s);
}
test('main route without optional monsters; all three encounters queued while missed',()=>{const s=fresh();s.found=s.found.filter(id=>['living-doll','monster-under-the-bed','werewolf','undertaker','troll','gargoyle','witch','living-scarecrow','living-machine','marionettist'].includes(id));opening(s);ghost(s);finish(s,'phase','troll');assert(!s.found.includes('vampire'));assert(!s.found.includes('hellhound'));assert.deepEqual(s.story.castle.hellSeen,[1,2,3]);});
test('all four monsters, early Furry Friends, alternate entry and Rejuvenation',()=>{const s=fresh();opening(s,true);ghost(s,true,true);finish(s,'vampire','vampire');for(const id of ['ghost','abomination','vampire','hellhound'])assert(s.found.includes(id));assert.equal(bios.hellhound[2],'Furry Friends');});
for(const [route,repair] of [['floor','medusa'],['rot','living-slime'],['sonic','spider-creature']])test(route+' and '+repair,()=>{const s=fresh();opening(s,true);ghost(s,true);finish(s,route,repair);});
test('biscuit replenishment and ball retention',()=>{const s=fresh();opening(s);item(s,'hellhound','six-dog-biscuit');assert(!s.inventory.includes('six-dog-biscuit'));move(s,'six-kitchen');act(s,'six-dog-biscuit');assert.equal(s.inventory.filter(x=>x==='six-dog-biscuit').length,1);assert(s.inventory.includes('six-dog-ball'));});
test('all navigation edges reciprocal, bounded and concealment intact',()=>{assert.equal(Object.keys(castleLocations).length,18);for(const [room,data] of Object.entries(castleLocations))for(const [dest,[dir,[x,y,w,h]]] of Object.entries(data.exits)){assert(castleLocations[dest].exits[room]);assert(x>=0&&y>=0&&x+w<=100&&y+h<=100);}const s=fresh();s.room='six-tower';assert(!castleExitAllowed(s,'six-rooftop'));});

test('old unrestricted preview save starts castle puzzle progression without losing prior roster or inventory',()=>{const s=fresh();s.room='six-rooftop';delete s.story.castle; s.inventory=['light'];const before=[...s.found];const loaded=readProgress(JSON.stringify(s));assert.equal(loaded.room,castleStart);assert.deepEqual(loaded.found,before);assert.deepEqual(loaded.inventory,['light']);assert.equal(loaded.story.castle.gameplayVersion,2);});

test('Den, open bedroom doorway and bathroom conditions prevent circular dependency',()=>{
 const s=fresh();opening(s);const q=s.story.castle;assert(!q.bathDone&&!q.dogSecured);assert(castleTargetVisible(s,'hellhound'));
 move(s,'six-upper');assert.equal(castleSceneArt(s),'six-upper-hallway-open');assert(!castleExitAllowed(s,'six-bathroom'));
 ability(s,'bathroom-door','spider-creature');assert(!q.bathDone);item(s,'dog','six-dog-biscuit');assert(!q.dogIn);
 item(s,'housekeeper-door','six-dog-biscuit');assert(q.dogIn&&!q.dogSecured);assert(!s.inventory.includes('six-dog-biscuit'));
 assert(castleExitAllowed(s,'six-housekeeper'));act(s,'housekeeper-door');assert(q.dogSecured);assert.equal(castleSceneArt(s),'six-upper-hallway');assert(!castleExitAllowed(s,'six-housekeeper'));
 ability(s,'bathroom-door','spider-creature');assert(q.bathDone);assert.equal(s.room,'six-tapestry');move(s,'six-upper');assert(castleExitAllowed(s,'six-bathroom'));
 move(s,'six-study');assert.equal(castleSceneArt(s),'six-study-window-empty');ability(s,'contraption','living-scarecrow');assert(q.observatory);
 move(s,'six-observatory');assert(!castleExitAllowed(s,'six-upper'));assert(castleExitAllowed(s,'six-study'));
});

test('Hellhound opportunity survives leaving to collect bait and save/load',()=>{
 const s=fresh();opening(s);const q=s.story.castle;
 s.inventory=s.inventory.filter(id=>!['six-dog-ball','six-dog-biscuit'].includes(id));
 move(s,'six-kitchen');assert.deepEqual(q.hellQueue,[1]);act(s,'six-dog-biscuit');
 move(s,'six-tapestry');assert(castleTargetVisible(s,'hellhound'));reload(s);
 item(s,'hellhound','six-dog-biscuit');assert(s.found.includes('hellhound'));assert.deepEqual(q.hellQueue,[]);
 move(s,'six-upper');move(s,'six-tapestry');assert(!castleTargetVisible(s,'hellhound'));
});

test('Look Closer finale preserves exact storybook dialogue, roster and saves on every page',async()=>{
 const {epiloguePages,epilogueState,showEpiloguePage,nextEpiloguePage}=await import('../epilogue.mjs');
 const s=fresh();s.room='six-rooftop';s.story.castle.homecoming=true;s.found=['living-doll','werewolf','living-machine','abomination','ghost','gargoyle'];
 const roster=[...s.found],old=readProgress(JSON.stringify(s));
 assert.deepEqual(epilogueState(old),{page:0,phase:'transition'});
 assert.equal(epiloguePages.filter(p=>p.art).length,8);
 assert.deepEqual(epiloguePages[3].lines,[['You',"But Lottie... there's nothing in here."],['Lottie','Look closer.']]);
 assert.equal(epiloguePages[6].lines[0][1],"Goodnight. And don't be afraid of the dark.");
 for(let i=0;i<epiloguePages.length;i++){
  assert.equal(epilogueState(old).page,i);assert.equal(epilogueState(old).phase,'transition');
  reload(old);assert(showEpiloguePage(old));reload(old);
  const p=epiloguePages[i];
  assert(!castleExitAllowed(old,'six-tower'));assert(!castleTargetVisible(old,'sky'));
  if(p.lines.length){assert.deepEqual(old.dialogue.lines,p.lines);advance(old);reload(old);drain(old);}
  else if(!p.title)assert(nextEpiloguePage(old));
  else{assert(epilogueState(old).complete);assert(!nextEpiloguePage(old));}
  assert.deepEqual(old.found,roster);
 }
 assert.equal(epilogueState(old).page,8);assert(!old.finished);reload(old);
});

test('Ghost uses exactly the approved spoiler-free conversation and keeps Phase Walk recruitment',async()=>{
 const {ghostDialogue}=await import('../chapter-six.mjs');
 const expected=[
  ['Ghost',"Oh my gosh! A visitor! Like, nobody ever comes up here!"],
  ['Lottie',"You're a ghost! I met someone a little like you at an old church."],
  ['Ghost',"Oh, let me guess. She totally locked herself in a chest again, didn't she?"],
  ['Lottie','Yes!'],
  ['Ghost',"That's my cousin! Love her to death, but, like, family gatherings are a nightmare."],
  ['Ghost',"So, there's this old balcony just up ahead, but it's been blocked off for, like, forever. I know someone who might be able to help. He hangs out in the garden."],
  ['Lottie',"I'll go look for him!"],
  ['Ghost',"Oh! And if you ever need to walk through a wall or something, I've totally got you covered!"]
 ];
 assert.deepEqual(ghostDialogue,expected);
 for(const torn of [false,true]){
  const s=fresh();s.room='six-tower';s.story.castle.torn=torn;
  inspect(s,'ghost','talk');assert.deepEqual(s.dialogue.lines,expected);
  assert(!s.found.includes('ghost'));assert.equal(s.story.castle.torn,torn);
  const old=structuredClone(s);old.dialogue.lines=[['Ghost','obsolete spoiler']];old.dialogue.index=0;
  const restored=readProgress(JSON.stringify(old));assert.deepEqual(restored.dialogue.lines,expected);
  assert.equal(restored.story.castle.torn,torn);assert(!restored.found.includes('ghost'));
  const prior=structuredClone(s);prior.dialogue.lines=[
 ['Ghost',"Oh! A visitor! I don't get many of those up here."],
 ['Lottie',"You're a ghost! I met someone a little like you at an old church."],
 ['Ghost',"Let me guess. She locked herself in a chest again, didn't she?"],
 ['Lottie','Yes!'],
 ['Ghost',"That's my cousin. Lovely girl, but absolutely dreadful at family gatherings."],
 ['Ghost',"The old balcony is just up ahead, but it's been blocked off for years. I know someone who might be able to help. He likes to spend his time in the garden."],
 ['Lottie',"I'll go look for him!"],
 ['Ghost',"And should you ever need to pass through something solid, I'd be delighted to help."]
];
  for(const index of [0,2,4,5,7]){prior.dialogue.index=index;const resumed=readProgress(JSON.stringify(prior));assert.deepEqual(resumed.dialogue.lines,expected);assert.equal(resumed.dialogue.index,index);assert(!resumed.found.includes('ghost'));assert.equal(resumed.story.castle.torn,torn);}
  drain(s);assert(s.found.includes('ghost'));assert.equal(bios.ghost[2],'Phase Walk');
  assert.equal(s.story.castle.torn,torn);
 }
});

test('Den Mimicry remains text-only as You; reactions and retirement are unchanged, including legacy saves',async()=>{
 const s=fresh();s.room='six-tapestry';s.story.castle.window=3;
 const expected=[
  ['You',"Evening! Just stopped by to gather a few things for tomorrow's work in the garden."],
  ['Caretaker','Tomorrow? Good heavens, look at the time!'],
  ['Housekeeper',"Oh, dear! I hadn't realized it was so late."],
  ['Caretaker',"We'd best be getting to bed."]
 ];
 inspect(s,'den-door','hand',{type:'ability',id:'doppelganger'});
 assert.deepEqual(s.dialogue.lines,expected);
 assert.equal(s.dialogue.after,'six-retire');assert(!s.story.castle.retired);
 for(const index of [0,2]){
  const legacy=structuredClone(s);legacy.dialogue.lines[0][0]='Gardener';legacy.dialogue.index=index;
  const loaded=readProgress(JSON.stringify(legacy));
  assert.deepEqual(loaded.dialogue.lines,expected);assert.equal(loaded.dialogue.index,index);assert(!loaded.story.castle.retired);
  drain(loaded);assert(loaded.story.castle.retired);assert.equal(loaded.room,'six-kitchen');move(loaded,'six-tapestry');assert(castleExitAllowed(loaded,'six-den'));
 }
 const previousAudio=globalThis.Audio,previousStorage=globalThis.localStorage;const plays=[];
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.Audio=class{constructor(url){this.src=url;}addEventListener(){}pause(){}removeAttribute(){}load(){}play(){plays.push(this.src);return Promise.resolve();}};
 try{
  const {voiceAssets}=await import('../voice-assets.mjs');
  const voice=await import('../voice.mjs?v=gardener-mimicry-test');
  voice.setVoiceEnabled(true);
  voice.syncDialogueVoice(s.dialogue);assert.equal(plays.length,0);
  for(let i=1;i<expected.length;i++){
   advance(s);assert.equal(s.dialogue.index,i);voice.syncDialogueVoice(s.dialogue);
   const mapping=voiceAssets.find(r=>r.speaker===expected[i][0]&&r.text===expected[i][1]);
   assert.ok(mapping);assert.equal(plays.at(-1),mapping.file);
  }
  assert.equal(plays.length,3);advance(s);assert(s.story.castle.retired);assert(castleExitAllowed(s,'six-den'));voice.clearDialogueVoice();
 }finally{globalThis.Audio=previousAudio;globalThis.localStorage=previousStorage;}
});



test('castle crawl, tear, singing and footprint effects are dispatched only on valid puzzle actions',()=>{
 const s=fresh(), q=s.story.castle; s.room='six-side';q.kitchenLocked=true;
 inspect(s,'doggie-door','hand',{type:'ability',id:'mumbles'});assert.notEqual(s.dialogue?.sceneEffect,'six-shrink');drain(s);
 q.window=3;inspect(s,'doggie-door','hand',{type:'ability',id:'mumbles'});assert.equal(s.dialogue.sceneEffect,'six-shrink');assert(q.kitchenOpen);drain(s);
 q.kitchenOpen=false;inspect(s,'doggie-door','hand',{type:'ability',id:'living-doll'});assert.equal(s.dialogue.sceneEffect,'six-crawl');drain(s);
 s.room='six-tapestry';inspect(s,'den-door','hand',{type:'ability',id:'siren'});assert.equal(s.dialogue.sceneEffect,'six-hypnosis');drain(s);
 s.room='six-caretaker';q.dogSecured=true;q.bathDone=true;inspect(s,'secret-wall','hand',{type:'ability',id:'the-hollow-stag'});assert.equal(s.dialogue.sceneEffect,'six-footprints');assert(q.button);drain(s);
 s.found.push('ghost');s.room='six-boiler';inspect(s,'basement-wall','hand',{type:'ability',id:'the-hollow-stag'});assert.equal(s.dialogue.sceneEffect,'six-footprints');assert(q.storageFound);drain(s);
 s.room='six-tower';inspect(s,'tapestry','hand',{type:'ability',id:'werewolf'});assert.equal(s.dialogue.sceneEffect,'six-tear');assert(q.torn);drain(s);
 for(const [room,trail] of Object.entries(castleFootprints)){
  assert.equal(trail.length,6);const floor=room==='six-caretaker'?67:72;
  for(let i=0;i<trail.length;i++){const [x,y,w,h]=trail[i];assert(y>=floor&&x>=0&&x+w<=100&&y+h<=100);if(i){assert(y<trail[i-1][1]);assert(w<trail[i-1][2]);assert(h<trail[i-1][3]);}}
 }
});

test('Furry Friends animation is specific to a successful Hellhound relocation, not ordinary bait',()=>{
  const s=fresh();opening(s,true);item(s,'hellhound','six-dog-ball');move(s,'six-upper');
  inspect(s,'housekeeper-door','hand',{id:'hellhound',type:'ability'});
  assert.equal(s.dialogue.sceneEffect,'six-furry-friends');
  assert.equal(s.story.castle.dogIn,true);
  assert.ok(!s.story.castle.dogSecured);
  drain(s);
  inspect(s,'housekeeper-door','hand',{id:'hellhound',type:'ability'});
  assert.notEqual(s.dialogue?.sceneEffect,'six-furry-friends');
  const other=fresh();opening(other,true);move(other,'six-upper');
  inspect(other,'housekeeper-door','hand',{id:'six-dog-ball',type:'item'});
  assert.notEqual(other.dialogue.sceneEffect,'six-furry-friends');
  assert.equal(other.story.castle.dogIn,true);
});


test('Ghost branches on current adventure recruitment, keeps every saved beat and grants Phase Walk once',async()=>{
 const {ghostDialogue,ghostDialogueWithoutBanshee}=await import('../chapter-six.mjs');
 const {makeReplay}=await import('../postgame.mjs');
 const expected=[ghostDialogue[0],
 ['Ghost',"Hey, have you seen my cousin anywhere?"],
 ['Lottie',"I don't think so."],
 ['Ghost',"She usually hangs out at the old church. She's always locking herself in chests. It's, like, a thing with her."],
 ['Ghost',"Love her to death, but, like, family gatherings are a nightmare."],
 ...ghostDialogue.slice(5)];
 assert.deepEqual(ghostDialogueWithoutBanshee,expected);
 for(const met of [false,true]){
  const s=fresh();s.room='six-tower';if(!met)s.found=s.found.filter(id=>id!=='banshee');
  inspect(s,'ghost','talk');const target=met?ghostDialogue:expected;
  assert.deepEqual(s.dialogue.lines,target);assert.equal(s.dialogue.after,'ghost');
  for(let i=0;i<8;i++){
   assert.equal(s.dialogue.index,i);const restored=readProgress(JSON.stringify(s));assert.deepEqual(restored.dialogue,s.dialogue);assert(!restored.found.includes('ghost'));
   advance(s);
  }
  assert.equal(s.found.filter(id=>id==='ghost').length,1);assert(s.story.castle.hellQueue.includes(3));assert.equal(bios.ghost[2],'Phase Walk');
 }
 const replay=makeReplay(6,{unlocked:true,found:['banshee']});
 drain(replay);replay.room='six-tower';assert(replay.found.includes('banshee'));
 inspect(replay,'ghost','talk');assert.deepEqual(replay.dialogue.lines,expected);assert.equal(replay.dialogue.after,'ghost');
 // A legacy no-Banshee save opened on an old conversation maps to the same beat.
 const old=fresh();old.found=old.found.filter(id=>id!=='banshee');old.room='six-tower';old.dialogue={lines:ghostDialogue,index:3,after:'ghost'};
 const restored=readProgress(JSON.stringify(old));assert.deepEqual(restored.dialogue.lines,expected);assert.equal(restored.dialogue.index,3);
});
