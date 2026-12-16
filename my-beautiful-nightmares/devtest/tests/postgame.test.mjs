import test from 'node:test';
import assert from 'node:assert/strict';
import {groups,rosterIds,readProfile,mergeProfile,makeReplay,curtainCards,chapterCount,replayAllowsRoom,replayOptions,profileKey,productionCredits} from '../postgame.mjs';
import {bios} from '../world.mjs';
import {musicLibraryTracks} from '../audio.mjs';

test('credits use registry exactly, hide all undiscovered characters and display each credited ability',()=>{
 assert.equal(rosterIds.length,25);assert.equal(new Set(rosterIds).size,25);assert.deepEqual([...rosterIds].sort(),Object.keys(bios).sort());
 for(const ids of [[],['ghost','mumbles','ghost','unknown'],rosterIds]){
  const cards=curtainCards(ids),monsters=cards.filter(c=>c.type==='monster'),known=rosterIds.filter(id=>ids.includes(id));
  assert.deepEqual(monsters.map(m=>m.id),known);
  for(const m of monsters){assert.equal(m.art,bios[m.id][1]);assert.equal(m.ability,bios[m.id][2]);assert.ok(m.gesture);}
  assert.equal(cards.at(-2).count,known.length);assert.equal(cards.at(-1).type,'secret');assert.equal(cards.at(-3).type,'lottie');
  for(const credit of productionCredits)assert.ok(cards.some(c=>c.credit===credit));
 }
});
test('permanent discoveries and completion unlock survive fresh sessions and cannot be erased by alternate saves',()=>{
 const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
 let p=readProfile(storage);assert.equal(p.unlocked,false);
 p=mergeProfile(p,['ghost','mumbles','bad-id'],false,storage);assert.equal(chapterCount(p,6),1);
 p=mergeProfile(p,[],true,storage);assert.equal(readProfile(storage).unlocked,true);
 p=mergeProfile({found:[],unlocked:false},['vampire'],false,storage);assert.deepEqual(p.found,['mumbles','ghost','vampire']);assert.equal(p.unlocked,true);assert.ok(mem.has(profileKey));
});
test('replay starts at correct environment and only earlier chapter abilities can be equipped',()=>{
 const p={unlocked:true,found:rosterIds};
 const starts=['study','street','cemetery-entrance','cathedral-exterior','cornfield-road','factory-woods','six-bridge','six-bridge','six-bridge'];
 assert.equal(replayOptions.length,9);
 for(let i=0;i<9;i++){
  const s=makeReplay(i,p);assert.equal(s.room,starts[i]);
  if(i>=1&&i<=6){assert.deepEqual(s.found,groups.slice(0,i).flat());assert.ok(groups[i].every(id=>!s.found.includes(id)));}
  if(i===2)assert.deepEqual(s.inventory,['light','key']);
  if(i>=3&&i<=6)assert.deepEqual(s.inventory,['light']);
  if(i===5)assert.equal(s.story.workshop.slime,undefined);
  if(i===6)assert.equal(s.story.castle.homecoming,undefined);
  if(i===7)assert.equal(s.story.castle.epilogue.page,0);
  if(i===8)assert.equal(s.story.castle.epilogue.complete,true);
 }
 assert.equal(replayAllowsRoom(2,'street'),false);assert.equal(replayAllowsRoom(2,'graveyard'),true);assert.equal(replayAllowsRoom(2,'cathedral-exterior'),false);
});
test('soundtrack library has nine unique approved asset URLs, shared tutorial score not duplicated',()=>{
 assert.equal(musicLibraryTracks.length,9);assert.equal(new Set(musicLibraryTracks.map(t=>t[2])).size,9);
 assert.match(musicLibraryTracks.at(-1)[2],/40bb950ce416500875c55ea881208eb555c75e5cd65885af4d8a9a152253be8b\/the-monsters-curtain-call.mp3$/);
});

test('curtain call is one looping source, with sequential fade and ending silence',async t=>{
 const prior={window:globalThis.window,fetch:globalThis.fetch,localStorage:globalThis.localStorage};
 let now=0;const sources=[],requests=[];
 class Gain{constructor(){this.gain={cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}};}connect(){return this;}disconnect(){}}
 class Ctx{ state='running';destination={};get currentTime(){return now;}createGain(){return new Gain();}resume(){return Promise.resolve();}async decodeAudioData(b){return b;}createBufferSource(){const s={connect(n){return n;},disconnect(){},start(n){this.started=n;},stop(n){this.stopped=n;}};sources.push(s);return s;}}
 globalThis.window={AudioContext:Ctx};globalThis.localStorage={getItem:()=>null,setItem(){}};
 globalThis.fetch=async url=>{requests.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}};
 t.after(()=>{for(const [k,v] of Object.entries(prior))if(v===undefined)delete globalThis[k];else globalThis[k]=v;});
 const audio=await import('../audio.mjs?curtain-test');const settle=()=>new Promise(r=>setImmediate(r));
 audio.unlockSound();await settle();now=2;audio.selectSoundtrack('epilogue');await settle();
 now=5;audio.selectSoundtrack('epilogue-title');assert.equal(sources[1].stopped,7.6);
 now=6;audio.selectSoundtrack('credits');await settle();assert.equal(sources[2].loop,true);assert.equal(sources[1].stopped,7.6);assert.ok(sources[2].started>=7.6);
 for(let i=0;i<25;i++){now++;audio.selectSoundtrack('credits');}await settle();
 assert.equal(requests.filter(url=>url.includes('curtain-call')).length,1);
 audio.selectSoundtrack('credits-end');assert.equal(sources[2].stopped,now+2.6);
 audio.enterMusicLibrary();audio.unlockSound();await settle();assert.equal(sources.length,3);
});

test('Special Voice Performances are equally attributed only on the corresponding discovered monster cards',()=>{
 const full=curtainCards(rosterIds);
 assert.deepEqual(full.find(c=>c.id==='witch').special,['Jen','Voice of the Witch']);
 assert.deepEqual(full.find(c=>c.id==='abomination').special,['Karl','Voice of the Abomination']);
 assert.equal(full.filter(c=>c.special).length,2);
 assert.ok(curtainCards(['mumbles']).every(c=>!c.special));
 assert.deepEqual(productionCredits[1],['Creator & Creative Director','Last Lantern Workshop™']);
});

test('approved Special Thanks wording appears just before Lottie’s goodbye without exposing undiscovered monsters',()=>{
 const cards=curtainCards(['mumbles']);
 assert.equal(cards.at(-4).type,'thanks');
 assert.deepEqual(cards.at(-4).lines,['Special Thanks','To our friends and family who believed in us, encouraged our creativity, and supported us throughout this little adventure.',"Thank you for helping bring Lottie's world to life."]);
 assert.equal(cards.at(-3).type,'lottie');
});

test('voice ducking, environmental effects and game use exactly the same audio module instance',async()=>{
 const fs=await import('node:fs/promises');
 const imports=await Promise.all(['app.mjs','voice.mjs','environment-sfx.mjs'].map(async f=>(await fs.readFile(new URL('../'+f,import.meta.url),'utf8')).match(/from ['"](\.\/audio\.mjs[^'"]*)['"]/)[1]));
 assert.equal(new Set(imports).size,1);
});
