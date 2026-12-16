import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newCampaignTutorial,chapterOneStart,nextCampaignChapter,prepareNextChapter} from '../campaign.mjs';
import {newGame,advance,combine,inspect,travel,hint,readProgress} from '../world.mjs';
import {examineTutorial,lessons,bellCombined,visitedMumbles,tutorialHint,exitStudy} from '../tutorial.mjs';
import {getSave,putSave} from '../saves.mjs';
import {makeReplay} from '../postgame.mjs';
import {canEnterChapterTwo,chapterOneDepartureReady,livingDollDepartureLine,requestChapterOneDeparture} from '../chapter-two.mjs';
import {inspectWorkshop} from '../chapter-five.mjs';

const drain=s=>{while(s.dialogue)advance(s);};
test('complete the existing tutorial or skip with identical clean Chapter One inventory and Mumbles',()=>{
 const t=newCampaignTutorial(true);
 const act=(id,mode='hand',selection)=>{examineTutorial(t,id,mode,selection);drain(t);};
 const item=id=>({id,type:'item'});
 act('study-lottie');act('environment','eye');act('chest-key');
 act('mumbles','talk');act('study-chest','hand',item('chest-key'));
 act('broken-bell');act('clapper');
 assert.equal(combine(t,'broken-bell','clapper'),'repaired-bell');
 bellCombined(t);drain(t);act('mumbles','hand',item('repaired-bell'));
 visitedMumbles(t);drain(t);act('study-opening','hand',{id:'mumbles',type:'ability'});
 tutorialHint(t);drain(t);act('study-door','hand',item('study-key'));
 assert.equal(t.tutorial,lessons.leave);assert(exitStudy(t));
 assert.equal(nextCampaignChapter(t),null);drain(t);
 assert.equal(nextCampaignChapter(t),1);
 assert.deepEqual(prepareNextChapter(t),chapterOneStart(true));
 assert.deepEqual(chapterOneStart(true).found,['mumbles']);assert.deepEqual(chapterOneStart(false).inventory,[]);
});
const cases=[
 [1,'backyard','cemetery-entrance',{chapterOneComplete:true,endingReady:true},['light','key']],
 [2,'meadow','cathedral-exterior',{cemetery:{hedge:true}},['light']],
 [3,'under-bridge','cornfield-road',{cathedral:{complete:true}},['light','crowbar']],
 [4,'farm-study','factory-woods',{farm:{complete:true}},['light','crowbar','worm']],
 [5,'funhouse','six-bridge',{workshop:{complete:true}},['light']]
];
for(const [chapter,room,destination,story,inventory] of cases){
 test('Chapter '+chapter+' prepares the exact next starting room, preserves discoveries and never adds optional monsters',()=>{
  const prior={...newGame(),chapter,room,story,inventory,acquired:[...inventory],found:['mumbles','living-doll','monster-under-the-bed'],reduceMotion:true,finished:chapter>=3};
  const before=structuredClone(prior);
  const next=prepareNextChapter(prior);
  assert.deepEqual(prior,before);assert.equal(next.chapter,chapter+1);assert.equal(next.room,destination);
  assert.equal(next.finished,false);assert.equal(next.reduceMotion,true);assert.deepEqual(next.found,prior.found);
  assert.deepEqual(next.inventory,chapter===4?['light']:inventory);
  assert.deepEqual(next.acquired,prior.acquired);
  assert.equal(next.pending,null);
  if(chapter===2||chapter===3||chapter===4)assert.ok(next.dialogue);
  assert.equal(prepareNextChapter({...prior,dialogue:{lines:[['Lottie','wait']],index:0}}),null);
 });
}
test('campaign tutorial checkpoints and starting chapters survive storage roundtrip; replay tutorial cannot overwrite them',t=>{
 const prev=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const disk=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)}});
 t.after(()=>{if(prev)Object.defineProperty(globalThis,'localStorage',prev);else delete globalThis.localStorage;});
 const s=newCampaignTutorial(true);examineTutorial(s,'study-lottie','hand');
 assert(putSave('auto','Autosave',s));assert.deepEqual(getSave('auto').progress,s);
 assert(putSave(1,'Study save',s));assert.deepEqual(getSave(1).progress,s);
 const replay=makeReplay(0,{found:[],unlocked:true},true);
 assert.equal(putSave('auto','Autosave',replay),false);
 assert.deepEqual(getSave('auto').progress,s);
 const next=chapterOneStart(true);assert(putSave('auto','Autosave',next));assert.deepEqual(getSave('auto').progress,next);
 assert.deepEqual(getSave(1).progress,s);
});
test('uncompleted chapters and Chapter Six never enter the generic handoff',()=>{
 for(let n=1;n<=6;n++)assert.equal(prepareNextChapter({...newGame(),chapter:n}),null);
 const legacy={...newGame(),chapter:5,room:'funhouse',finished:true,inventory:['light']};
 assert.equal(prepareNextChapter(legacy).room,'six-bridge');
});
test('campaign soundtrack fades to silence, waits during illustration, then starts exactly one new loop',async t=>{
 const previous={window:globalThis.window,fetch:globalThis.fetch,localStorage:globalThis.localStorage};
 let now=0;const sources=[];
 class Gain{constructor(){this.gain={cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}};}connect(){return this;}disconnect(){}}
 class Ctx{state='running';destination={};get currentTime(){return now;}createGain(){return new Gain();}resume(){return Promise.resolve();}async decodeAudioData(b){return b;}createBufferSource(){const s={connect(n){return n;},disconnect(){},start(n){this.started=n;},stop(n){this.stopped=n;}};sources.push(s);return s;}}
 globalThis.window={AudioContext:Ctx};globalThis.localStorage={getItem:()=>null,setItem(){}};
 globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)});
 t.after(()=>{for(const [k,v] of Object.entries(previous))if(v===undefined)delete globalThis[k];else globalThis[k]=v;});
 const audio=await import('../audio.mjs?campaign-test');const settle=()=>new Promise(r=>setImmediate(r));
 audio.unlockSound();await settle();assert.equal(sources.length,1);
 for(let chapter=1;chapter<=6;chapter++){
  now+=3;const departing=sources.at(-1);const stop=now+1.5;
  assert.equal(audio.fadeCampaignSoundtrack(),1500);assert.equal(departing.stopped,stop);
  await settle();assert.equal(sources.length,chapter);
  now=stop+.1;audio.selectSoundtrack(chapter);await settle();
  assert.equal(sources.length,chapter+1);assert.equal(sources.at(-1).loop,true);assert(sources.at(-1).started>=stop);
 }
 now+=2;audio.fadeCampaignSoundtrack();now+=1.6;audio.selectSoundtrack('title');await settle();
 assert.equal(sources.length,8);
});

test('Mumbles can power the flashlight and obtain the cemetery key first, but only both recruits permit departure',()=>{
 const s=chapterOneStart(true);s.intro=true;
 const act=(t,id,type='item')=>{assert.equal(inspect(s,t,'hand',id?{id,type}:null),'');drain(s)};
 const go=(...rooms)=>{for(const r of rooms)assert(travel(s,r),r)};
 go('yard','living','bedroom');act('flashlight');
 go('living');act('couch','mumbles','ability');assert.equal(combine(s,'flashlight','battery'),'light');
 go('bedroom');act('bed','light');go('living','kitchen');act('jar');go('living','bedroom');act('bed','cookie');
 go('living','yard','backyard');act('soil','monster-under-the-bed','ability');
 assert(chapterOneDepartureReady(s));assert(!canEnterChapterTwo(s));assert.equal(prepareNextChapter(s),null);
 assert(!requestChapterOneDeparture(s));assert.deepEqual(s.dialogue.lines,[['Lottie',"Wait! We can't leave yet. I promised my little friend in the bedroom we'd take her with us."]]);drain(s);
 go('yard','street');
 assert(!travel(s,'cemetery-entrance'));assert.equal(s.room,'street');assert.equal(s.dialogue.lines[0][1],livingDollDepartureLine);drain(s);
 assert(!s.finished);assert(!s.story.chapterOneComplete);assert(s.inventory.includes('key'));
 hint(s);assert.match(s.dialogue.lines[0][1],/downstairs/);drain(s);
 go('yard','living','basement');act('box');go('living');act('book');assert.equal(combine(s,'music-left','music-right'),'music');go('bedroom');
 inspect(s,'shelf','hand',{id:'music',type:'item'});
 assert(!canEnterChapterTwo(s));assert(!requestChapterOneDeparture(s));drain(s);
 assert(canEnterChapterTwo(s));assert(requestChapterOneDeparture(s));
 const next=prepareNextChapter(s);assert.equal(next.room,'cemetery-entrance');assert.deepEqual(next.found,['mumbles','monster-under-the-bed','living-doll']);
 assert(next.inventory.includes('key'));assert.equal(next.found.length,3);
});

test('both recruits are independent of the cemetery key and optional discoveries',()=>{
 for(const found of [[],['living-doll'],['monster-under-the-bed'],['mumbles','shadow-creature','doppelganger']]){
  const s={...newGame(),found,story:{endingReady:true},inventory:['key']};
  assert(!canEnterChapterTwo(s));assert.equal(nextCampaignChapter(s),null);assert.equal(prepareNextChapter(s),null);
 }
 const s={...newGame(),found:['living-doll','monster-under-the-bed']};
 assert(!canEnterChapterTwo(s));s.story.endingReady=true;assert(canEnterChapterTwo(s));
});

test('old incomplete Chapter One saves reopen exploration and preserve items; already later chapters do not rewind or fabricate a recruit',()=>{
 const old={...newGame(),intro:true,room:'street',found:['mumbles','monster-under-the-bed'],inventory:['light','key'],acquired:['light','key'],finished:true,story:{chapterOneComplete:true,endingOffered:true}};
 const migrated=readProgress(JSON.stringify(old));
 assert.equal(migrated.finished,false);assert.equal(migrated.story.chapterOneComplete,undefined);assert(migrated.story.endingReady);
 assert.deepEqual(migrated.inventory,old.inventory);assert.deepEqual(migrated.found,old.found);assert.equal(prepareNextChapter(migrated),null);
 const valid=structuredClone(old);valid.found.push('living-doll');assert.deepEqual(readProgress(JSON.stringify(valid)),valid);
 const later={...old,chapter:2,room:'cemetery-entrance',finished:false};
 const restored=readProgress(JSON.stringify(later));assert.equal(restored.chapter,2);assert.equal(restored.room,later.room);assert.deepEqual(restored.found,later.found);
});

test('chapter selection requires fresh Doll recruitment in Chapter One and supplies established friends for Chapter Five companionship',()=>{
 const p={unlocked:true,found:['mumbles','living-doll','monster-under-the-bed']};
 const first=makeReplay(1,p);assert(!first.found.includes('living-doll'));assert(!first.found.includes('monster-under-the-bed'));
 first.story.endingReady=true;assert(!requestChapterOneDeparture(first));assert.equal(first.dialogue.lines[0][1],livingDollDepartureLine);
 const five=makeReplay(5,{unlocked:true,found:[]});drain(five);
 assert(five.found.includes('living-doll'));
 five.room='funhouse';five.story.workshop.funhouseReentered=true;
 assert.equal(inspectWorkshop(five,'marionettist','talk'),'');
 assert(five.dialogue.lines.some(([speaker,text])=>speaker==='Living Doll'&&text.includes('keep you company')));
 assert(five.story.workshop.dollCompany);
 // An old campaign already beyond Chapter One remains playable, including this sequence.
 const old=structuredClone(five);old.found=old.found.filter(id=>id!=='living-doll');old.dialogue=null;old.story.workshop.dollCompany=false;
 const restored=readProgress(JSON.stringify(old));assert(!restored.found.includes('living-doll'));
 assert.equal(inspectWorkshop(restored,'marionettist','talk'),'');assert(restored.story.workshop.dollCompany);
});
