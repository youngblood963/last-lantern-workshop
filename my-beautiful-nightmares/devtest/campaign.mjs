// Campaign handoffs reuse the established chapter initializers, never replay prerequisites.
import {newGame} from './world.mjs?v=playtester-repairs-20261227';
import {newTutorial,lessons} from './tutorial.mjs?v=playtester-repairs-20261227';
import {canEnterChapterTwo,enterChapterTwoRoom} from './chapter-two.mjs?v=final-playtest-1';
import {enterChapterThreeRoom} from './chapter-three.mjs?v=final-polish-review-1';
import {startChapterFour} from './chapter-four.mjs?v=playtester-repairs-20261227';
import {startChapterFive} from './chapter-five.mjs?v=final-playtest-1';
import {canStartChapterSix,startChapterSix} from './chapter-six.mjs?v=final-polish-review-1';

export function newCampaignTutorial(reduceMotion=false){
 return {...newTutorial(reduceMotion),campaignTutorial:true};
}
export function chapterOneStart(reduceMotion=false){
 const s=newGame();
 s.reduceMotion=reduceMotion;
 s.found=['mumbles']; // Explicit tutorial completion/skip reward; no other monsters.
 return s;
}
export function nextCampaignChapter(s){
 if(!s||s.dialogue)return null;
 if(s.tutorial)return s.tutorial===lessons.complete?1:null;
 switch(s.chapter){
  case 1:return canEnterChapterTwo(s)?2:null;
  case 2:return s.story.cemetery?.hedge?3:null;
  case 3:return s.story.cathedral?.complete?4:null;
  case 4:return s.story.farm?.complete||s.finished?5:null;
  case 5:return canStartChapterSix(s)?6:null;
  default:return null; // Chapter Six, epilogue and curtain call retain the original sequence.
 }
}
export function prepareNextChapter(previous){
 const next=nextCampaignChapter(previous);
 if(!next)return null;
 if(previous.tutorial)return chapterOneStart(previous.reduceMotion);
 const s=structuredClone(previous);
 s.finished=false;
 s.pending=null;
 if(next===2){
  s.story.chapterOneComplete=true;
  s.chapter=2;s.room='cemetery-entrance';
  enterChapterTwoRoom(s,s.room);
 }else if(next===3){
  enterChapterThreeRoom(s,'cathedral-exterior');
  s.chapter=3;s.room='cathedral-exterior';
 }else if(next===4)startChapterFour(s);
 else if(next===5)startChapterFive(s);
 else if(next===6){
  // Older Chapter Five completions may use finished without the complete flag.
  s.finished=previous.finished;
  if(!startChapterSix(s))return null;
 }
 return s;
}
