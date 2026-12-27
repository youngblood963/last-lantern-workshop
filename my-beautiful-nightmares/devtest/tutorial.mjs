import {sceneryAction, sceneryInspect} from "./environmental-interactions.mjs?v=environmental-1";
import { newGame, speak, give, consumeQuestItem } from './world.mjs?v=playtester-repairs-20261227';

export const tutorialTitle = 'A Little Nightmare';
export const study = { name:'The Study', ratio:1672/941 };
export const lessons = Object.freeze({
  meet:1, eye:2, hand:3, talk:4, chest:5, gather:6, combine:7, give:8,
  sanctuary:9, shrink:10, hint:11, unlock:12, leave:13, complete:14,
});

const lessonNames = Object.keys(lessons);

const text = {
  eye: 'Pick Eye and look around the study. Go on. The room won’t bite.',
  hand: 'See the old key on the desk? Pick Hand, then take it.',
  talk: 'Pick Talk, then click Mumbles. He scares easier than you do. Probably.',
  chest: 'Open Inventory and pick the old key. Now click the chest. Let’s see what it’s hiding.',
  gather: 'Pick Hand and take both bell pieces from the chest. That little bit is called a clapper.',
  combine: 'Open Inventory. Click one bell piece, then the other. They fit together!',
  give: 'Pick the fixed bell in Inventory, then click Mumbles to give it to him. I bet he’ll squeak.',
  sanctuary: 'Open Sanctuary and click Mumbles. Go see where he ended up!',
  shrink: 'Open Abilities and pick Shrink. Then click the little hole at the bottom of the door. Let’s see how tiny he can get.',
  hint: 'See my face in the top right? Click Hint. I know a thing or two.',
  unlock: 'Pick the door key in Inventory, then click the door. Go on. I want to see what’s out there.',
  leave: 'On a computer, move your mouse over the door, then click the arrow. On a phone, just tap the arrow. Coming?',
};

export function newTutorial(reduceMotion) {
  return { ...newGame(), room:'study', tutorial:lessons.meet, reduceMotion };
}

function next(state, lesson, ...lines) {
  state.tutorial = lessons[lesson];
  speak(state,[...lines,['Lottie',text[lesson]]]);
}

export const studyTargets = {
  'study-lottie':[18,43,18,46], 'chest-key':[39,41,7,9], mumbles:[45,63,15,24],
  'study-chest':[62,44,20,26], 'broken-bell':[64,45,7,11], clapper:[73,45,7,10],
  'study-opening':[91.5,67,6,8], 'study-door':[89,14,11,51],
};
export const studyExit = ['right',[89,15,11,60]];

export function tutorialInteraction(state,target,mode,selection) {
  const ordinary = sceneryAction(state,target,mode,selection); if(ordinary) return ordinary;
  if (state.dialogue || state.finished) return null;
  const step = state.tutorial;
  if (target === 'study-lottie') return {label:'Talk to Lottie'};
  if (target === 'environment') return mode === 'eye' && !selection && step >= lessons.eye ? {label:'Examine The Study'} : null;
  if (target === 'chest-key' && step === lessons.hand) return {label:'Pick up Antique Chest Key'};
  if (target === 'mumbles' && step >= lessons.talk && !state.found.includes('mumbles')) {
    return {label:step === lessons.give && selection?.id === 'repaired-bell' ? 'Give Repaired Bell to Mumbles' : 'Talk to Mumbles'};
  }
  if (target === 'study-chest' && (step === lessons.chest || step === lessons.gather && mode === 'hand' && !selection)) return {label:'Open Chest'};
  if (step === lessons.gather && ['broken-bell','clapper'].includes(target) && !state.acquired.includes(target)) {
    return {label:target === 'clapper' ? 'Pick up Bell Clapper' : 'Pick up Broken Brass Bell'};
  }
  if (target === 'study-opening' && step >= lessons.shrink && step <= lessons.hint) return {label:'Reach into the Small Opening'};
  if (target === 'study-door' && step >= lessons.chest && step <= lessons.unlock) return {label:'Unlock Study Door'};
  return null;
}

export function tutorialHint(state) {
  if (state.dialogue || state.finished) return;
  if (state.tutorial === lessons.hint) next(state,'unlock',['Lottie','Ooh! I bet that little key fits the door.']);
  else {
    let message = text[lessonNames[state.tutorial-1]] ?? 'Come say hi. I don’t bite.';
    if (state.tutorial === lessons.gather) {
      if (state.acquired.includes('broken-bell')) message = 'The little clapper’s still in the chest. Without it the bell just goes clunk.';
      if (state.acquired.includes('clapper')) message = 'There’s still a broken bell in the chest. Poor thing looks lonely.';
    }
    if (state.tutorial === lessons.complete) message = 'Ready for a real nightmare?';
    speak(state,[['Lottie',message]]);
  }
  state.dialogue.hint = true;

}

export function examineTutorial(state,target,mode,selection) {
  if(sceneryInspect(state,target,mode,selection)) { if(target.startsWith('env-'))state.dialogue.presentation='feedback';else { const guidance=text[lessonNames[state.tutorial-1]]; if(guidance)state.dialogue.lines.push(['Lottie',guidance]); } return ''; }
  if (!tutorialInteraction(state,target,mode,selection)) return '';
  const step = state.tutorial;
  const uses = (id,type = 'item') => mode === 'hand' && selection?.id === id && selection.type === type &&
    (type === 'ability' ? state.found : state.inventory).includes(id);
  if (target === 'study-lottie' && step === lessons.meet && !selection) {
    next(state,'eye',['Lottie',"You've never been inside a nightmare before? Hehehe... I'll show you around."]);
  } else if (target === 'environment') {
    const flavor = ['You','Moonlight spills across the writing desk. The books look as though they have agreed to keep each other’s secrets.'];
    if (step === lessons.eye) next(state,'hand',flavor);
    else {speak(state,[flavor]);state.dialogue.presentation='feedback';}
  } else if (target === 'chest-key' && mode === 'hand' && !selection) {
    give(state,'chest-key'); next(state,'talk');
  } else if (target === 'mumbles' && step === lessons.talk && mode === 'talk' && !selection) {
    next(state,'chest',['Mumbles','My favorite bell broke. I miss its little ring. It always made the dark feel less quiet.']);
  } else if (target === 'study-chest' && uses('chest-key')) {
    consumeQuestItem(state,'chest-key'); next(state,'gather');
  } else if (step === lessons.gather && ['broken-bell','clapper'].includes(target) && mode === 'hand' && !selection) {
    give(state,target);
    if (['broken-bell','clapper'].every(id => state.inventory.includes(id))) next(state,'combine');
  } else if (target === 'mumbles' && step === lessons.give && uses('repaired-bell')) {
    consumeQuestItem(state,'repaired-bell');
    state.found.push('mumbles');
    next(state,'sanctuary',['Mumbles','It rings again! Thank you. I can Shrink to fit into very small places. Would you like me to come along?']);
    state.dialogue.sceneEffect = 'mumbles-recruit';
  } else if (target === 'study-opening' && step === lessons.shrink && uses('mumbles','ability')) {
    give(state,'study-key'); next(state,'hint',['Mumbles','I found a key! Being very small is rather handy.']);
  } else if (target === 'study-door' && step === lessons.unlock && uses('study-key')) {
    consumeQuestItem(state,'study-key'); next(state,'leave');
  } else {
    if (selection) return 'That doesn’t seem to work here.';
    // Corrective dialogue uses the same guidance as the portrait without advancing the Hint lesson.
    const line = step === lessons.hint ? text.hint : text[lessonNames[step-1]];
    speak(state,[['Lottie',line ?? 'Come say hi. I don’t bite.']]);
    return '';
  }
  return '';
}

export function bellCombined(state) {
  if (state.tutorial === lessons.combine) next(state,'give');
}

export function visitedMumbles(state) {
  if (state.tutorial === lessons.sanctuary) {
    next(state,'shrink',['Lottie','My friends hang out in the Sanctuary. They all know a trick, and they’ll let you use it too.']);
  }
}

export function exitStudy(state) {
  if (state.tutorial !== lessons.leave || state.dialogue) return false;
  state.tutorial = lessons.complete;
  speak(state,[['Lottie',"That was fun! Ready for a REAL nightmare?"]]);
  return true;
}

export function tutorialHighlight(state,mode,selection) {
  if (state.dialogue) return {};
  switch (state.tutorial) {
    case lessons.meet: return { target:'study-lottie' };
    case lessons.eye: return mode === 'eye' ? {target:'environment'} : {control:'[data-mode=eye]'};
    case lessons.hand: return mode === 'hand' ? {target:'chest-key'} : {control:'[data-mode=hand]'};
    case lessons.talk: return mode === 'talk' ? {target:'mumbles'} : {control:'[data-mode=talk]'};
    case lessons.chest: return selection?.id === 'chest-key' ? {target:'study-chest'} : {control:'#inventory-button',cards:['chest-key']};
    case lessons.gather: return mode === 'hand' ? {targets:['broken-bell','clapper']} : {control:'[data-mode=hand]'};
    case lessons.combine: return {control:'#inventory-button',cards:selection ? ['broken-bell','clapper'].filter(id => id !== selection.id) : ['broken-bell','clapper']};
    case lessons.give: return selection?.id === 'repaired-bell' ? {target:'mumbles'} : {control:'#inventory-button',cards:['repaired-bell']};
    case lessons.sanctuary: return {control:'#sanctuary'};
    case lessons.shrink: return selection?.id === 'mumbles' ? {target:'study-opening'} : {control:'#abilities-button',cards:['mumbles']};
    case lessons.hint: return {control:'#guide'};
    case lessons.unlock: return selection?.id === 'study-key' ? {target:'study-door'} : {control:'#inventory-button',cards:['study-key']};
    case lessons.leave: return {target:'study-exit'};
    default: return {};
  }
}
