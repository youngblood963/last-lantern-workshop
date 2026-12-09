import { newGame, speak, give, consumeQuestItem } from './world.mjs?v=sanctuary-reward';

export const tutorialTitle = 'A Little Nightmare';
export const study = { name:'The Study', ratio:1672/941 };
export const lessons = Object.freeze({
  meet:1, eye:2, hand:3, talk:4, chest:5, gather:6, combine:7, give:8,
  sanctuary:9, shrink:10, hint:11, unlock:12, leave:13, complete:14,
});

const lessonNames = Object.keys(lessons);

const text = {
  eye: 'Choose Eye, then examine the study.',
  hand: 'Choose Hand and pick up the antique key on the writing desk.',
  talk: 'Choose Talk, then click Mumbles. Gently, darling.',
  chest: 'Open Inventory, select the antique key, then use it on the chest.',
  gather: 'Use Hand to take the bell and its clapper from the chest.',
  combine: 'Open Inventory. Select one bell piece, then the other, to combine them.',
  give: 'Select the repaired bell in Inventory and give it to Mumbles.',
  sanctuary: 'Open Sanctuary and select Mumbles to learn about your new friend.',
  shrink: 'Open Abilities, select Shrink, then use it on the small opening by the door.',
  hint: 'Click my Hint portrait in the upper right whenever you need a little help.',
  unlock: 'Select the door key in Inventory and use it on the study door.',
  leave: 'Hover over the exit to reveal its arrow on desktop, or tap the visible arrow on mobile.',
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
  if (state.dialogue || state.finished) return null;
  const step = state.tutorial;
  if (target === 'study-lottie') return {label:'Talk to Lottie'};
  if (target === 'environment') return mode === 'eye' && !selection && step >= lessons.eye ? {label:'Examine The Study'} : null;
  if (target === 'chest-key' && step === lessons.hand) return {label:'Pick up Antique Chest Key'};
  if (target === 'mumbles' && step >= lessons.talk && step < lessons.complete) {
    return {label:step === lessons.give && selection?.id === 'repaired-bell' ? 'Give Repaired Bell to Mumbles' : 'Talk to Mumbles'};
  }
  if (target === 'study-chest' && step === lessons.chest) return {label:'Open Chest'};
  if (step === lessons.gather && ['broken-bell','clapper'].includes(target) && !state.acquired.includes(target)) {
    return {label:target === 'clapper' ? 'Pick up Bell Clapper' : 'Pick up Broken Brass Bell'};
  }
  if (target === 'study-opening' && step >= lessons.shrink && step <= lessons.hint) return {label:'Reach into the Small Opening'};
  if (target === 'study-door' && step >= lessons.chest && step <= lessons.unlock) return {label:'Unlock Study Door'};
  return null;
}

export function tutorialHint(state) {
  if (state.dialogue || state.finished) return;
  if (state.tutorial === lessons.hint) next(state,'unlock',['Lottie','That little key should fit the study door, darling.']);
  else speak(state,[['Lottie',text[lessonNames[state.tutorial-1]] ?? 'Come and say hello, darling.']]);
}

export function examineTutorial(state,target,mode,selection) {
  if (!tutorialInteraction(state,target,mode,selection)) return '';
  const step = state.tutorial;
  const uses = (id,type = 'item') => mode === 'hand' && selection?.id === id && selection.type === type &&
    (type === 'ability' ? state.found : state.inventory).includes(id);
  if (target === 'study-lottie' && step === lessons.meet) {
    next(state,'eye',['Lottie',"Is this your first nightmare, darling? Don't worry. I'll show you how things work around here."]);
  } else if (target === 'environment') {
    const flavor = ['You','Moonlight spills across the writing desk. The books look as though they have agreed to keep each other’s secrets.'];
    if (step === lessons.eye) next(state,'hand',flavor);
    else speak(state,[flavor]);
  } else if (target === 'chest-key' && mode === 'hand' && !selection) {
    give(state,'chest-key'); next(state,'talk');
  } else if (target === 'mumbles' && step === lessons.talk && mode === 'talk') {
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
  } else if (target === 'study-opening' && step === lessons.shrink && uses('mumbles','ability')) {
    give(state,'study-key'); next(state,'hint',['Mumbles','I found a key! Being very small is rather handy.']);
  } else if (target === 'study-door' && step === lessons.unlock && uses('study-key')) {
    consumeQuestItem(state,'study-key'); next(state,'leave');
  } else {
    // Corrective dialogue uses the same guidance as the portrait without advancing the Hint lesson.
    const line = step === lessons.hint ? text.hint : text[lessonNames[step-1]];
    speak(state,[['Lottie',line ?? 'Come and say hello, darling.']]);
    return 'Try the highlighted action.';
  }
  return '';
}

export function bellCombined(state) {
  if (state.tutorial === lessons.combine) next(state,'give');
}

export function visitedMumbles(state) {
  if (state.tutorial === lessons.sanctuary) {
    next(state,'shrink',['Lottie','Befriended monsters live in the Sanctuary. Each one lends you a special ability.']);
  }
}

export function exitStudy(state) {
  if (state.tutorial !== lessons.leave || state.dialogue) return false;
  state.tutorial = lessons.complete;
  speak(state,[['Lottie',"Wonderful, darling! You're quite good at nightmares. Now, shall we try a real one?"]]);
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
