import {bios,chapterLabel,newGame,rooms,mainIds,normalizeMonsterIds,chapterForRoom} from './world.mjs?v=playtester-repairs-20261227';
import {chapterTwoMonsters,chapterTwoRooms,enterChapterTwoRoom} from './chapter-two.mjs?v=final-playtest-1';
import {chapterThreeMonsters,chapterThreeRooms,enterChapterThreeRoom} from './chapter-three.mjs?v=final-polish-review-1';
import {chapterFourMonsters,chapterFourRooms,startChapterFour} from './chapter-four.mjs?v=playtester-repairs-20261227';
import {chapterFiveMonsters,chapterFiveRooms,startChapterFive} from './chapter-five.mjs?v=final-playtest-1';
import {chapterSixRooms,startChapterSix} from './chapter-six.mjs?v=final-polish-review-1';
import {newTutorial} from './tutorial.mjs?v=playtester-repairs-20261227';
import {startEpilogue} from './epilogue.mjs?v=look-closer-1';
export const groups=[['mumbles'],Object.values(mainIds),chapterTwoMonsters,chapterThreeMonsters,chapterFourMonsters,chapterFiveMonsters,['ghost','abomination','vampire','hellhound']];
export const rosterIds=groups.flat();
export const profileKey='llw-mbn-collection-v1';
const valid=ids=>{const normalized=normalizeMonsterIds(ids);return rosterIds.filter(id=>normalized.includes(id));};
export const earnedDiscoveries=(ids,seeds=new Set())=>normalizeMonsterIds(ids).filter(id=>!seeds.has(id));
export const sanctuaryDiscoveries=(profile,ids,seeds=new Set())=>valid([...profile.found,...earnedDiscoveries(ids,seeds)]);
export function readProfile(storage=globalThis.localStorage){
 try{const p=JSON.parse(storage.getItem(profileKey));return {unlocked:p?.unlocked===true,found:valid(p?.found)};}catch{return {unlocked:false,found:[]};}
}
export function mergeProfile(profile,ids=[],unlocked=false,storage=globalThis.localStorage){
 const disk=readProfile(storage);
 const next={unlocked:profile.unlocked||disk.unlocked||unlocked,found:valid([...profile.found,...disk.found,...ids])};
 if(JSON.stringify(next)!==JSON.stringify(disk)){try{storage.setItem(profileKey,JSON.stringify(next));}catch{}}
 return next;
}
export const chapterCount=(profile,n)=>groups[n].filter(id=>profile.found.includes(id)).length;
export const replayOptions=['A Little Nightmare',...Array.from({length:6},(_,i)=>chapterLabel({chapter:i+1})),'Epilogue','Credits'];
const mandatory=[[],[],['living-doll','monster-under-the-bed'],['undertaker','werewolf'],['gargoyle','troll'],['living-scarecrow','witch'],['living-machine','marionettist']];
export function makeReplay(n,profile,reduceMotion=false){
 if(n===0)return newTutorial(reduceMotion);
 const s=newGame();s.reduceMotion=reduceMotion;
 const chapter=Math.min(n,6);
 const earlier=groups.slice(0,chapter).flat();
 const prerequisites=mandatory.slice(0,chapter+1).flat();
 s.found=valid([...prerequisites,...profile.found.filter(id=>earlier.includes(id))]);
 if(chapter===1)return s;
 s.intro=true;s.story.chapterOneComplete=true;
 s.inventory=['light'];s.acquired=['light','flashlight','battery','music-left','music-right','music','cookie','key'];
 if(chapter===2){s.chapter=2;s.room='cemetery-entrance';s.inventory.push('key');enterChapterTwoRoom(s,s.room);}
 if(chapter===3){s.chapter=3;s.room='cathedral-exterior';s.story.cemetery={hedge:true};enterChapterThreeRoom(s,s.room);}
 if(chapter===4){s.chapter=3;s.story.cathedral={complete:true};startChapterFour(s);}
 if(chapter===5){s.chapter=4;s.story.farm={complete:true};startChapterFive(s);}
 if(chapter===6){s.chapter=5;s.story.workshop={complete:true};s.finished=true;startChapterSix(s);if(n===6&&s.found.includes('banshee'))s.story.castle.replayBansheeSeeded=true;}
 if(n>=7){s.found=valid(profile.found);startEpilogue(s);if(n===8){s.story.castle.epilogue={page:8,phase:'show',complete:true};}}
 return s;
}
export function roomChapter(room){return chapterForRoom(room);}
export function replayAllowsRoom(n,room){return n===null||n===0||roomChapter(room)===n;}
export const productionCredits=[
 ['MY BEAUTIFUL NIGHTMARES','A Last Lantern Workshop™ Production'],
 ['Creator & Creative Director','Last Lantern Workshop™'],
 ['Creative Development & Quality Assurance','Luna'],
 ['Original Game Development','Forge'],
 ['Game Development & Final Production','Vesper'],
 ['Creative & Technical Assistance','ChatGPT'],
 ['Character Voice Production','ElevenLabs'],
 ['Original Soundtrack Production','Suno']
];
export const gestures={
 mumbles:'shrink','living-doll':'wave','monster-under-the-bed':'dig','shadow-creature':'mist',doppelganger:'mirror',
 undertaker:'bow',werewolf:'chase',skeleton:'rattle',zombie:'shuffle',gargoyle:'flight',troll:'bloom',banshee:'wave',siren:'sway',
 'living-scarecrow':'crow','spider-creature':'scuttle',medusa:'sway',witch:'magic','living-machine':'steam',
 marionettist:'bow','the-hollow-stag':'wave','living-slime':'stretch',vampire:'toast',hellhound:'wag',ghost:'mist',abomination:'flower',
};
export const specialThanks=['Special Thanks','To our friends and family who believed in us, encouraged our creativity, and supported us throughout this little adventure.',"Thank you for helping bring Lottie's world to life."];
export const specialPerformances={witch:['Jen','Voice of the Witch'],abomination:['Karl','Voice of the Abomination']};
export function curtainCards(ids){
 const found=valid(ids);
 return [{type:'opening',credit:productionCredits[0]},...found.map((id,i)=>({type:'monster',id,art:bios[id][1],name:bios[id][0],ability:bios[id][2],gesture:gestures[id],special:specialPerformances[id],credit:productionCredits[1+(i%7)]})),
 ...productionCredits.slice(1+Math.min(7,found.length)).map(credit=>({type:'credit',credit})),{type:'thanks',lines:specialThanks},{type:'lottie'},{type:'results',count:found.length},{type:'secret'}];
}
