import {test} from 'node:test';
import assert from 'node:assert/strict';
import {achievements, futureAchievements, achievementKey, readAchievements, mergeAchievements, completionEvidence, optionalIds, alternateProbe, alternateDialogue, alternateInventory} from '../achievements.mjs';
import {rosterIds, makeReplay} from '../postgame.mjs';
import {newGame, inspect, advance} from '../world.mjs';
import {newTutorial,lessons,exitStudy} from '../tutorial.mjs';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const profile=()=>({earned:[],found:[]});
test('17 available achievements and three permanently deferred minigame definitions',()=>{
 assert.equal(achievements.length,17);assert.equal(futureAchievements.length,3);assert.equal(new Set([...achievements,...futureAchievements].map(x=>x.id)).size,20);
 assert.equal(futureAchievements[0].title,'????');assert.equal(futureAchievements[0].art,'');assert.equal(futureAchievements[0].description,'');
 const result=mergeAchievements(profile(),{earned:[...achievements,...futureAchievements].map(x=>x.id)},rosterIds,storage());
 assert.equal(result.profile.earned.length,17);
});
test('all six discovered milestones, deduplication, 12 optional monsters, first and all optional',()=>{
 assert.equal(rosterIds.length,25);assert.equal(optionalIds(rosterIds).length,12);
 const disk=storage();let p=profile();
 for(let i=1;i<=25;i++){
  const result=mergeAchievements(p,{found:[rosterIds[i-1],rosterIds[i-1],'not-a-monster']},rosterIds,disk);p=result.profile;
  for(const n of [5,10,15,20,25])assert.equal(p.earned.includes('friends-'+n),i>=n);
  assert.equal(p.earned.includes('friends-1'),i>1);
  assert.equal(p.earned.includes('optional-first'),optionalIds(rosterIds).some(id=>p.found.includes(id)));
  assert.equal(p.earned.includes('optional-all'),optionalIds(rosterIds).every(id=>p.found.includes(id)));
 }
 assert.equal(p.found.length,25);
 assert.deepEqual(readAchievements(disk),p);
 assert.deepEqual(mergeAchievements(profile(),{found:[]},rosterIds,disk).newly,[]);
});
test('skip is not a recruitment or tutorial completion; true recruitment does count',()=>{
 const disk=storage();const p=mergeAchievements(profile(),{found:['mumbles']},rosterIds,disk).profile;
 assert.deepEqual(p.earned,[]);
 const next=mergeAchievements(p,{recruited:true},rosterIds,disk);
 assert.deepEqual(next.newly,['friends-1']);assert.deepEqual(mergeAchievements(next.profile,{recruited:true},rosterIds,disk).newly,[]);
 const t=newTutorial(true);t.tutorial=lessons.leave;assert.deepEqual(completionEvidence(t),[]);exitStudy(t);while(t.dialogue)advance(t);assert.deepEqual(completionEvidence(t),['chapter-0']);
});
test('each chapter needs actual completion, later campaign saves prove earlier chapters, credits replay does not prove epilogue',()=>{
 const flags=[{chapterOneComplete:true},{cemetery:{hedge:true}},{cathedral:{complete:true}},{farm:{complete:true}},{workshop:{complete:true}},{castle:{homecoming:true}}];
 for(let i=1;i<=6;i++){
  const s=newGame();s.chapter=i;assert.deepEqual(completionEvidence(s),[]);
  s.story=flags[i-1];assert.deepEqual(completionEvidence(s),['chapter-'+i]);
  assert.deepEqual(completionEvidence(s,{replay:i}),['chapter-'+i]);
  s.dialogue={lines:[['Lottie','Wait']],index:0};assert.deepEqual(completionEvidence(s),[]);
  assert.deepEqual(completionEvidence(s,{legacy:true}),Array.from({length:i-1},(_,n)=>'chapter-'+(n+1)));
 }
 const s=newGame();s.chapter=6;s.story.castle={homecoming:true,epilogue:{complete:true}};
 assert.deepEqual(completionEvidence(s),['chapter-6','epilogue']);assert.deepEqual(completionEvidence(s,{replay:8}),[]);
 for(let n=1;n<=6;n++)assert.deepEqual(completionEvidence(makeReplay(n,{found:[],unlocked:true}),{replay:n}),[]);
});
test('successful alternate cottage-door action unlocks, failed and repeated actions cannot',()=>{
 const s=newGame();Object.assign(s,{chapter:2,room:'cottage-front',found:['shadow-creature'],story:{cemetery:{}}});
 const selection={type:'ability',id:'shadow-creature'};
 let probe=alternateProbe(s,'cottage-door',selection);assert.equal(probe(),false);
 inspect(s,'cottage-door','hand',selection);assert.equal(probe(),true);assert.equal(s.story.cemetery.door,true);
 while(s.dialogue)advance(s);
 probe=alternateProbe(s,'cottage-door',selection);inspect(s,'cottage-door','hand',selection);assert.equal(probe(),false);
 const failed=newGame();failed.chapter=2;failed.room='cottage-front';probe=alternateProbe(failed,'cottage-door',selection);inspect(failed,'cottage-door','hand',selection);assert.equal(probe(),false);
});
test('alternative flag transitions and dialogue completion, including inventory paths',()=>{
 const s=newGame();s.chapter=6;s.story.castle={};
 let probe=alternateProbe(s,'crossing',{id:'spider-creature',type:'ability'});assert.equal(probe(),false);s.story.castle.crossing='spider-creature';assert.equal(probe(),true);
 const d={sceneEffect:'six-spiders'};s.dialogue=d;s.story.castle.bathDone=true;assert.equal(alternateDialogue(s,d),false);s.dialogue=null;assert.equal(alternateDialogue(s,d),true);
 assert.equal(alternateInventory(6,'vampire','six-rusted-key'),true);assert.equal(alternateInventory(6,'witch','six-rusted-key'),false);
 assert.ok(completionEvidence(s,{legacy:true}).includes('alternate'));
});
test('malformed or inaccessible storage does not break play; stale tabs do not lose unlocks',()=>{
 const disk=storage();disk.setItem(achievementKey,'{broken');assert.deepEqual(readAchievements(disk),profile());
 const a=mergeAchievements(profile(),{earned:['chapter-0']},rosterIds,disk);assert.deepEqual(a.newly,['chapter-0']);
 const b=mergeAchievements(profile(),{earned:['chapter-1']},rosterIds,disk);assert.deepEqual(b.newly,['chapter-1']);assert.equal(b.profile.earned.length,2);
 const blocked={getItem(){throw Error()},setItem(){throw Error()}};assert.deepEqual(mergeAchievements(profile(),{earned:['chapter-2']},rosterIds,blocked).newly,['chapter-2']);
});
