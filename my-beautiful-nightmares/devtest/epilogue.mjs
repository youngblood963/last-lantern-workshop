// Storybook finale: presentation state is saved independently of the castle puzzles.
// The completed title is the reserved handoff for a future owner-approved credits sequence.
import { speak } from './progress.mjs';

export const epiloguePages = [
 {art:'six-epilogue-home',alt:'Lottie standing safely in her familiar bedroom',lines:[
  ['You','Well, that certainly was an adventure.'],
  ['Lottie',"I'm glad you came with me. I don't think I could have done it all by myself."],
  ['You','You were pretty brave, Lottie.'],
  ['Lottie',"You know, monsters aren't nearly as scary once you get to know them."],
  ['Lottie',"Oh! Before you go, there's something I want to show you."]
 ]},
 {art:'six-epilogue-retrieve',alt:'Lottie reaches under her bed for a little wooden box',hold:3400,lines:[]},
 {art:'six-epilogue-offer',alt:'Lottie offers the little wooden box',hold:3400,lines:[]},
 {art:'six-epilogue-empty',alt:'The inside of an empty wooden box',lines:[
  ['You',"But Lottie... there's nothing in here."],['Lottie','Look closer.']
 ],afterHold:2200},
 {art:'six-epilogue-garden',alt:'A sunlit garden filled with flowers and familiar monster friends',introHold:2400,afterHold:2500,lines:[
  ['You','Lottie... what is this place?'],['Lottie',"It's where my friends live."],
  ['You','Were they always there?'],['Lottie','Maybe. I think some things are just waiting for someone to find them.']
 ]},
 {art:'six-epilogue-smile',alt:'Lottie smiles while holding her treasured wooden box',lines:[
  ['You',"They're lucky to have a friend like you."],['Lottie',"I'm lucky to have friends like them."]
 ]},
 {art:'six-epilogue-goodnight',alt:'Lottie tucked comfortably into her bed',afterHold:1900,lines:[
  ['Lottie',"Goodnight. And don't be afraid of the dark."]
 ]},
 {art:'six-epilogue-dark',alt:'The quiet bedroom after the light is extinguished',hold:3500,lines:[]},
 {title:true,alt:'My Beautiful Nightmares',lines:[]}
];

export function epilogueState(s) {
 const q=s.chapter===6 && s.story?.castle;
 return q?.homecoming ? (q.epilogue??={page:0,phase:'transition'}) : null;
}
export function startEpilogue(s) {
 s.story.castle.homecoming=true;
 return epilogueState(s);
}
export function showEpiloguePage(s) {
 const e=epilogueState(s);
 if(!e||e.phase!=='transition')return false;
 const p=epiloguePages[e.page];
 e.phase='show';
 if(p.lines.length)speak(s,p.lines,'six-epilogue-page');
 if(p.title)e.complete=true;
 return true;
}
export function nextEpiloguePage(s) {
 const e=epilogueState(s);
 if(!e||e.phase!=='show'||e.page>=epiloguePages.length-1||s.dialogue)return false;
 e.page++;e.phase='transition';
 return true;
}
export function restoreEpilogue(s) {
 const e=epilogueState(s);
 if(!e)return;
 if(!Number.isInteger(e.page)||e.page<0||e.page>=epiloguePages.length||!['show','transition'].includes(e.phase)){
  s.story.castle.epilogue={page:0,phase:'transition'};s.dialogue=null;return;
 }
 const p=epiloguePages[e.page];
 if(e.phase==='show'&&p.lines.length){
  const i=s.dialogue?.after==='six-epilogue-page'&&Number.isInteger(s.dialogue.index)?s.dialogue.index:0;
  speak(s,p.lines,'six-epilogue-page');
  s.dialogue.index=Math.min(p.lines.length-1,Math.max(0,i));
 }else s.dialogue=null;
 if(e.phase==='show'&&p.title)e.complete=true;
 else delete e.complete;
}
