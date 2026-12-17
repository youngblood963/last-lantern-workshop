import {siblingDepartureActive} from './sibling-departure.mjs?v=final-1';
import {departureActive} from './workshop-departure.mjs?v=1';
import {gargoyleReturn} from './final-narrative.mjs';
import {sceneryAction, sceneryInspect} from "./environmental-interactions.mjs?v=environmental-1";
import { consume, give, speak, progressiveClue } from './progress.mjs?v=clue-corrections-1';

export const chapterFiveMonsters = ['living-machine','marionettist','the-hollow-stag','living-slime'];
export const workshop = s => s.story.workshop ??= {};
const location = (name,art,neighbors) => ({name,art,neighbors});
export const workshopLocations = {
  'factory-woods':location('Factory Woods','five-woods',['factory-gate']),
  'factory-gate':location('Factory Gate','five-gate',['factory-woods','factory-front']),
  'factory-front':location('Factory Front','five-front',['factory-gate','factory-rear','factory-interior']),
  'factory-rear':location('Factory Rear','five-rear',['factory-front','factory-parking','factory-interior']),
  'factory-interior':location('Factory Interior','five-factory-floor',['factory-front','factory-rear','factory-basement','factory-parking']),
  'factory-basement':location('Factory Basement','five-interior',['factory-interior']),
  'factory-parking':location('Factory Parking Lot','five-parking',['factory-rear','factory-interior','carnival-midway']),
  'carnival-midway':location('Carnival Midway','five-midway',['factory-parking','ferris-wheel','marionette-stage','funhouse']),
  'ferris-wheel':location('Ferris Wheel','five-wheel',['carnival-midway']),
  'carousel-rear':location('Behind the Merry-go-round','five-carousel-rear',['marionette-stage']),
  'marionette-stage':location('Marionette Stage','five-stage',['carnival-midway','carousel-rear']),
  funhouse:location('Funhouse','five-funhouse',['carnival-midway']),
};
const roomDescriptions = {
  "factory-woods": "Twisted branches crowd the moonlit path. Beyond them, the factory rises above the trees.",
  "factory-gate": "A chain-link fence cuts across the path. The old brick factory looms on the other side.",
  "factory-front": "Tall arched windows stare across a yard full of rainwater.",
  "factory-rear": "Roots and ivy have crept right up to the dark brick walls.",
  "factory-interior": "Bare lamps shine over idle machinery. Iron stairs and catwalks line the walls.",
  "factory-basement": "Pipes run along the low ceiling. The damp floor catches the light from the workbench.",
  "factory-parking": "Puddles cover the old lot. Beyond the factory wall, carnival lights glimmer in the distance.",
  "carnival-midway": "Strings of lights reflect in the puddles between the funhouse and the rides.",
  "ferris-wheel": "The wheel towers over the midway, its gondolas outlined in lights against the night sky.",
  "carousel-rear": "An old generator sits behind the rides, out of sight of the midway.",
  "marionette-stage": "Moon and star decorations hang above a little stage framed by curtains.",
  "funhouse": "Painted grins and spirals line the passage. Their reflections ripple across the wet floor."
};
const objectDescriptions = {
  "wendigo": "Something unusually large is hiding among the trees.",
  "fence": "The old gate blocks the entrance to the factory grounds.",
  "friend": "It's Lottie's friend. She looks worried about something.",
  "boards": "Wooden boards have been fastened across the entrance.",
  "overgrowth": "Thick, tangled vegetation conceals whatever lies behind it.",
  "empty-bottle": "An empty bottle. It might come in handy.",
  "cog": "A wooden cogwheel. It resembles a real mechanical component.",
  "glue": "A container of glue that could be useful for repairs.",
  "wheel": "The highest gondola offers a clear view of the surrounding area.",
  "toolbox": "An old toolbox left behind by a maintenance worker.",
  "stage-teddy": "A little stuffed bear that could use a new friend.",
  "prop-chain": "A decorative chain made from papier-mâché.",
  "winding-crank": "A removable crank designed to wind a mechanical device.",
  "children": "I recognize the boy from the church balcony.",
  "fishingChild": "I recognize the boy who was fishing at the dock.",
  "marionettist": "A melancholy puppeteer who seems to be missing something dear to him."
};
export const chapterFiveRooms = Object.fromEntries(Object.entries(workshopLocations).map(([id,{name,neighbors}]) =>
  [id,[name,16/9,neighbors,roomDescriptions[id]]]));
export const workshopExits = {
  'factory-woods':{'factory-gate':['up',[52,52,16,21]]},
  'factory-gate':{'factory-woods':['down',[35,83,22,17]],'factory-front':['up',[47,53,17,25]]},
  'factory-front':{'factory-gate':['down',[41,80,18,20]],'factory-rear':['left',[7,46,16,24]],'factory-interior':['up',[49,47,11,19]]},
  'factory-rear':{'factory-front':['down',[56,78,20,21]],'factory-parking':['up',[23,57,19,24]],'factory-interior':['up',[62,34,24,37]]},
  'factory-interior':{'factory-front':['down',[49,82,24,18]],'factory-rear':['up',[68,45,17,21]],'factory-basement':['down',[17,68,20,19]],'factory-parking':['right',[86,65,13,21]]},
  'factory-basement':{'factory-interior':['up',[2,17,20,35]]},
  'factory-parking':{'factory-rear':['left',[10,61,19,26]],'factory-interior':['down',[47,81,18,19]],'carnival-midway':['up',[51,47,22,21]]},
  'carnival-midway':{'factory-parking':['down',[40,83,20,17]],'ferris-wheel':['up',[45,48,19,21]],'marionette-stage':['right',[61,53,12,14]],funhouse:['left',[3,41,19,30]]},
  'ferris-wheel':{'carnival-midway':['down',[37,83,26,17]]},
  'carousel-rear':{'marionette-stage':['down',[30,80,19,20]]},
  'marionette-stage':{'carnival-midway':['down',[39,85,22,15]],'carousel-rear':['right',[82,45,17,27]]},
  funhouse:{'carnival-midway':['down',[43,92,14,8]]},
};
export const chapterFiveItems = {
  'gloves-box':['Small Box','Something soft rustles inside. Select the box in Inventory to open it.'],
  'empty-bottle':['Empty Bottle','A glass bottle with a stopper.'],
  'captured-slime':['Bottle of Black Goo','A bottle containing a strange, thick black substance.'],
  toolbox:['Maintenance Toolbox','Click to open it.'],
  wire:['Wire','Thin enough for marionette controls.'],
  screwdriver:['Screwdriver','Its flat tip fits screws and narrow gaps.'],
  'wooden-cogwheel':['Wooden Cogwheel','The teeth are cut from wood.'],
  'metal-cogwheel':['Metal Cogwheel','A sturdy clockwork gear.'],
  'prop-chain':['Papier-Mâché Chain','A theatrical chain, light enough to lift with one finger.'],
  'drive-chain':['Metal Drive Chain','A functional chain for a drive mechanism.'],
  'winding-crank':['Winding Crank','A handle for winding clockwork.'],
  'stage-teddy':['Stuffed Teddy Bear','An old bear with a well-worn ear.'],
  'broken-marionette':['Broken Marionette','The wooden body and its control strings need repairs.'],
  'bonded-marionette':['Bonded Marionette','The body is fixed. It still needs control strings.'],
  'restrung-marionette':['Restrung Marionette','The strings are fixed. The body still needs bonding.'],
  'repaired-marionette':['Repaired Marionette','Ready to go back to its friend.'],
  glue:['Glue','It should hold the broken wooden parts together.'],
};
export const chapterFiveBios = {
  'living-machine':['Living Machine','five-machine','Mechanize','Activates functional but dormant mechanical devices.','Wound back to life in the old factory.','Clockwork','Missing pieces','Factory Basement','What a lovely noise.'],
  marionettist:['Marionettist','five-marionettist','Pulling Strings','Uses supernatural strings to control another creature’s physical movements until it completes the designated action.','A puppeteer reunited with his favorite companion.','His marionette','Broken strings','Funhouse','I know every knot.'],
  'the-hollow-stag':['Wendigo','five-wendigo','Heightened Senses','Reveals concealed tracks, scents and environmental traces.','A shy creature who found comfort in a little bear.','Soft toys','Sudden noises','Factory Woods','May I hold him?'],
  'living-slime':['Living Slime','five-slime','Adhesion','Bonds broken objects together using a sticky substance.','An eloquent woman who takes pride in sticking broken things back together.','Company','Drains','Factory Parking Lot','I stick around.'],
};
const target = (name,bounds,art) => ({name,bounds,art});
export const workshopTargets = {
  'factory-woods':{wendigo:target('Dark shape',[17,25,31,63],'five-wendigo')},
  'factory-gate':{fence:target('Factory gate',[7,33,91,50])},
  'factory-front':{friend:target('Little Girl',[29,50,13,39],'five-sister'),boards:target('Boarded entrance',[49,47,11,19])},
  'factory-rear':{overgrowth:target('Overgrowth',[60,26,29,46],'five-overgrowth'),'empty-bottle':target('Empty Bottle',[30,75,7,12],'item-empty-bottle')},
  'factory-parking':{slime:target('Dark ooze',[12,70,15,23],'five-slime')},
  'factory-interior':{cog:target('Wooden Cogwheel',[70,31,7,11],'item-wooden-cogwheel')},
  'factory-basement':{machine:target('Living Machine',[61,38,36,57],'five-machine'),
    cabinet:target('Jammed cabinet',[49,30,12,20],'five-cabinet'),glue:target('Glue',[54,40,6,10],'item-glue')},
  'ferris-wheel':{wheel:target('Ferris wheel upper structure',[20,0,65,48]),toolbox:target('Maintenance Toolbox',[66,70,12,14],'item-toolbox')},
  'marionette-stage':{'stage-teddy':target('Stuffed Teddy Bear',[87.5,63,7,13],'item-stage-teddy'),
    'prop-chain':target('Papier-Mâché Chain',[29,56,11,10],'item-prop-chain'),'winding-crank':target('Winding Crank',[45,55,8,10],'item-winding-crank')},
  'carousel-rear':{youngerBrother:target('Younger Brother',[70,45,13,43],'five-brother'),puppet:target('Damaged marionette',[50,66,21.25,27.5],'item-broken-marionette')},
  funhouse:{children:target('Younger Brother',[20,37,15,51]),fishingChild:target('Older Brother',[68,39,15,49]),sister:target('Little Girl',[46,43,13,49]),marionettist:target('Marionettist',[39,31,28,61],'five-marionettist')},
};
const narrate = (s,text) => speak(s,[['You',text]]);
const lottie = (s,text,after) => speak(s,[['Lottie',text]],after);
const childrenDepartureHint = 'I bet my friend can convince her brothers to go home.';
function scene(s,effect) {s.dialogue.sceneEffect = effect;}

export function startChapterFive(s) {
  s.chapter = 5;
  s.room = 'factory-woods';
  s.inventory = ['light'];
  s.finished = false;
  workshop(s).factoryLayout = 2;
  lottie(s,"Look! The old toy factory is just through those trees! Imagine all the wonderful toys they used to make there. I wonder if any of them are still waiting for someone to play with. Come on! Let's go find out!");
  scene(s,'five-intro');
}
function youngerEncounter(s) {
  const q=workshop(s);
  if(!q.youngerLeft&&!q.childrenGone&&!s.dialogue){speak(s,[['Upstairs Brother','What are you looking at?']],'five-younger-left');scene(s,'five-younger-encounter');}
}
export function restoreWorkshop(s) {
  if (s.chapter !== 5) return;
  const q = workshop(s);
  slimeEncounter(s);
  if(s.story.farm?.flightAway&&(q.wendigoSeen||s.room==='ferris-wheel'&&!s.dialogue)) {s.story.farm.flightAway=false;q.gargoyleReturned=true;}
  if(q.childrenGone)q.youngerLeft=true;
  // A save made during the briefly misplaced encounter resumes in its original room.
  if(s.room==='marionette-stage'&&s.dialogue?.after==='five-younger-left')s.dialogue=null;
  if(s.room==='carousel-rear')youngerEncounter(s);
  if (q.factoryLayout === 2) return;
  if (s.room === 'factory-interior' && !['five-crow-startle','five-cog-drop'].includes(s.dialogue?.sceneEffect)) {
    s.room = 'factory-basement';
  }
  q.factoryLayout = 2;
}

export function workshopExitAllowed(s,destination) {
  if (s.chapter !== 5) return true;
  const q = workshop(s);
  if (s.room === 'factory-gate' && destination === 'factory-front') return Boolean(q.crossing);
  if (s.room === 'factory-front' && !q.companion && ['factory-interior','factory-rear'].includes(destination)) return false;
  if ((s.room === 'factory-parking' && destination === 'factory-interior') ||
      (s.room === 'factory-interior' && destination === 'factory-parking')) return Boolean(q.opening || q.boards);
  if (destination === 'factory-interior' && s.room !== 'factory-basement') return s.room === 'factory-front' ? Boolean(q.boards) : Boolean(q.opening);
  if (s.room === 'factory-interior' && destination !== 'factory-basement') return destination === 'factory-front' ? Boolean(q.boards) : Boolean(q.opening);
  return true;
}
const slimeDuration = 24000;
const slimeVisits = [1,3,5];
function slimeEncounter(s) {
  const e = workshop(s).slime ??= {visits:0,used:[],status:'waiting',elapsed:0,hold:0};
  // Legacy saves know how many opportunities occurred, not how many arrivals.
  // Preserve those opportunities and map their count onto the new schedule.
  if (!Number.isInteger(e.visits)) {
    const count = Math.min(3,new Set(e.used ?? []).size);
    e.used = slimeVisits.slice(0,count);
    e.visits = count ? slimeVisits[count-1] : 0;
  }
  if (s.found.includes('living-slime')) e.status = 'recruited';
  else if (s.inventory.includes('captured-slime') && e.status !== 'restoring') e.status = 'bottled';
  return e;
}
export function enterWorkshopRoom(s,room,previous) {
  const q = workshop(s);
  const slime = slimeEncounter(s);
  if (previous !== room) {
    if (previous === 'factory-parking' && slime.status === 'moving') slime.status = 'waiting';
    if (room === 'factory-parking') {
      const visit = ++slime.visits;
      if (slime.status === 'waiting' && slimeVisits.includes(visit) && !slime.used.includes(visit)) {
        slime.used.push(visit);
        Object.assign(slime,{status:'moving',elapsed:0,hold:0});
      }
    }
  }
  if (room === 'factory-interior' && !q.brotherLeft) {
    speak(s,[['Fishing Boy','Bet I can make that crow move.'],
      ['Little Girl',"Put that stone down! I'm telling Mom."],
      ['Fishing Boy',"Fine. I'm going to find my brother."]], 'five-brother-left');
    scene(s,'five-crow-startle');
  }
  if(room==='ferris-wheel'&&s.story.farm?.flightAway&&!q.gargoyleReturned){speak(s,gargoyleReturn,'five-gargoyle-return');scene(s,'five-gargoyle-return');}
  if(room==='carousel-rear')youngerEncounter(s);
  if (room === 'funhouse' && q.childrenGone && previous !== 'funhouse') q.funhouseReentered = true;
}
export function advanceSlime(s,ms,paused) {
  if (s.room !== 'factory-parking' || paused || s.dialogue || s.finished) return;
  const slime = slimeEncounter(s);
  if (slime.status !== 'moving') return;
  const resting = Math.min(slime.hold,ms);
  slime.hold -= resting;
  slime.elapsed += ms - resting;
  // Keep the ooze catchable while the player remains in the lot. It patrols
  // back across the scene instead of disappearing on a hidden deadline.
  slime.elapsed %= slimeDuration * 2;
}
export function workshopBounds(s,id) {
  if (id === 'cog' && workshop(s).cogDropped) return [65,71,9,13];
  if (id === 'slime') {
    const phase = (slimeEncounter(s).elapsed % (slimeDuration*2)) / slimeDuration;
    const progress = phase <= 1 ? phase : 2-phase;
    return [12 + progress * 73,70 - progress * 10,15,23];
  }
  return workshopTargets[s.room]?.[id]?.bounds;
}
const pickups = new Set(['empty-bottle','toolbox','stage-teddy','prop-chain','winding-crank']);
export function workshopTargetVisible(s,id) {
  const q = workshop(s);
  if (id === 'friend') return !q.companion;
  if (id === 'fence') return !q.crossing;
  if (pickups.has(id)) return !s.acquired.includes(id);
  if (id === 'wendigo') return q.wendigoSeen && !s.found.includes('the-hollow-stag');
  if (id === 'slime') return ['moving','stone','restoring'].includes(slimeEncounter(s).status);
  if (id === 'cog') return q.brotherLeft && !s.acquired.includes('wooden-cogwheel');
  if (id === 'glue') return q.cabinet && !s.acquired.includes('glue');
  if (id === 'puppet') return s.dialogue?.after !== 'five-younger-left' && !departureActive(s) && !s.acquired.includes('broken-marionette');
  if(id==='youngerBrother')return s.room==='carousel-rear'&&!q.youngerLeft&&!q.childrenGone;
  if(id==='children')return !!q.youngerLeft&&!q.childrenGone;
  if(id==='fishingChild')return !!q.brotherLeft&&!q.childrenGone;
  if(id==='sister')return !!(q.brotherLeft&&q.youngerLeft&&q.companion&&q.witnessed&&s.found.includes('living-machine')&&!q.childrenGone);
  if (id === 'machine') return q.brotherLeft && !s.found.includes('living-machine');
  if (id === 'marionettist') return q.funhouseReentered && !siblingDepartureActive(s) && !s.found.includes('marionettist');
  if (id === 'overgrowth') return !q.opening;
  if (id === 'boards') return !q.boards;
  return true;
}
export function workshopInteraction(s,id,mode,selection) {
  const ordinary = sceneryAction(s,id,mode,selection); if(ordinary) return ordinary;
  if (s.dialogue || s.finished) return null;
  if (id === 'environment') return mode === 'eye' && !selection ? {kind:'examine',label:`Examine ${chapterFiveRooms[s.room][0]}`} : null;
  const entry = workshopTargets[s.room]?.[id];
  if (!entry || !workshopTargetVisible(s,id) || (selection && mode !== 'hand')) return null;
  if (id === 'wendigo' && !workshop(s).wendigoRevealed) return {label:'Examine the darkness',tooltip:false};
  return {label:selection ? `Use on ${entry.name}` : `Interact with ${entry.name}`};
}
const bond = { 'broken-marionette':'bonded-marionette','restrung-marionette':'repaired-marionette' };
export const workshopRecipes = [
  {parts:['broken-marionette','glue'],result:'bonded-marionette'},
  {parts:['broken-marionette','wire'],result:'restrung-marionette'},
  {parts:['restrung-marionette','glue'],result:'repaired-marionette'},
  {parts:['bonded-marionette','wire'],result:'repaired-marionette'},
];
export function applyWorkshopInventoryAbility(s,ability,id) {
  if (s.chapter !== 5 || s.dialogue || s.finished || !s.found.includes(ability) || !s.inventory.includes(id)) return false;
  const result = ability === 'witch' ? {'wooden-cogwheel':'metal-cogwheel','prop-chain':'drive-chain'}[id]
    : ability === 'living-slime' ? bond[id] : undefined;
  if (!result || !give(s,result)) return false;
  consume(s,id);
  lottie(s,ability === 'witch' ? "It's real metal now!" : "It's holding together!");
  return true;
}
function releaseSlime(s,source) {
  slimeEncounter(s).status = 'restoring';
  speak(s,[
      ["Lottie", "Hello again, little squish!"],
      ["Living Slime", "Ah, magnifique! It feels wonderful to be myself again!"],
      ["Living Slime", "Oh, forgive me, mademoiselle. I have a tendency to leave a lasting impression."],
      ["Living Slime", "Should you find yourself in a sticky situation, I would be delighted to assist. Broken things are something of a specialty of mine."],
      ["Lottie", "Would you like to come with us?"],
      ["Living Slime", "But of course! I do tend to stick around."],
      ["You", "Oh, great. Another comedian."],
    ], 'living-slime');
  scene(s,'five-slime-restore');
  s.dialogue.slimeRelease = source;
}
export function openWorkshopContainer(s,id) {
  if (s.tutorial || s.dialogue || s.finished || !s.inventory.includes(id)) return false;
  if (id === 'captured-slime') {
    if (![5,6].includes(s.chapter) || s.found.includes('living-slime')) return false;
    consume(s,id);
    releaseSlime(s,'bottle');
    return true;
  }
  const contents = {'gloves-box':['work-gloves'],toolbox:['wire','screwdriver']}[id];
  if (!contents) return false;
  consume(s,id);
  for (const item of contents) give(s,item);
  return true;
}
export const gearboxParts = ['metal-cogwheel','drive-chain'];
export const machineParts = [...gearboxParts,'winding-crank'];
export function machineGearboxReady(s) {
  return gearboxParts.every(id => workshop(s).machineParts?.includes(id));
}
export function installGearboxPart(s,slot,selected) {
  const q = workshop(s);
  if (s.chapter !== 5 || s.room !== 'factory-basement' || !q.panel || q.awake ||
      s.dialogue || s.finished || !gearboxParts.includes(slot) || selected !== slot ||
      !s.inventory.includes(slot) || q.machineParts?.includes(slot)) return false;
  consume(s,slot);
  (q.machineParts ??= []).push(slot);
  return true;
}
function windingHint(s) {
  return workshop(s).machineParts.includes('winding-crank') ? "Now I can wind him up."
    : s.inventory.includes('winding-crank') ? "We have the crank! Let's see if it fits."
    : "I think he needs winding up, but I don't see a crank anywhere.";
}
function machineAction(s,use,hand) {
  const q = workshop(s);
  if (q.awake) return lottie(s,'He’s still ticking.');
  if (use('screwdriver')) { q.panel = true; return; }
  if (q.panel) {
    q.machineParts ??= [];
    if (use('winding-crank') && machineGearboxReady(s) && !q.machineParts.includes('winding-crank')) {
      consume(s,'winding-crank');
      q.machineParts.push('winding-crank');
      return narrate(s,"The winding crank is securely attached.");
    }
    if (gearboxParts.some(id => use(id))) return narrate(s,"These parts belong inside the gearbox, not on the machine itself.");
    if (use('winding-crank')) return narrate(s,"Both parts need to be installed before attaching the crank.");
    if (hand && machineParts.every(id => q.machineParts.includes(id))) {
      q.awake = true;
      speak(s,[
        ["Living Machine", "Well, hello there! Thanks for fixing me up."],
        ["You", "Um... is that your voice?"],
        ["Living Machine", "Yeah. I was born with it. Why?"],
        ["You", "No, nothing. Just curious."],
        ["Lottie", "You're asking some awfully silly questions today."],
        ["Little Girl", "Oh my gosh, Lottie! I believed you, but I've never actually seen a monster before. He's a little scary!"],
        ["Lottie", "Don't be scared! Just because someone looks scary doesn't mean they're bad."],
        ["Living Machine", "I haven't heard my own gears in years. It feels good to be moving again."],
        ["Lottie", "See? I told you he was friendly."],
        ["Little Girl", "He actually seems quite nice!"],
        ["Living Machine", "If you find another machine asleep, I know how to wake it."],
      ], 'living-machine');
      scene(s,'five-awakening');
      return;
    }
  }
  if (q.panel) return lottie(s,machineGearboxReady(s) ? windingHint(s) : "He's missing some of his insides!");
  return narrate(s,'The access panel is held in place by screws.');
}
export function inspectWorkshop(s,id,mode,selection) {
  if(sceneryInspect(s,id,mode,selection)) { return ''; }
  if (!workshopInteraction(s,id,mode,selection)) return '';
  if (id === 'environment') { speak(s,[['You',chapterFiveRooms[s.room][3]]]); return ''; }
  const q = workshop(s);
  const hand = mode === 'hand' && !selection;
  const use = (item,type='item') => mode === 'hand' && selection?.id === item && selection.type === type &&
    (type === 'ability' ? s.found : s.inventory).includes(item);
  const ability = item => use(item,'ability');
  if (id === 'slime') {
    const slime = slimeEncounter(s);
    slime.hold = 3000;
    if (slime.status === 'stone' && hand) releaseSlime(s,'stone');
    else if (slime.status === 'moving' && use('empty-bottle')) {
      consume(s,'empty-bottle');
      give(s,'captured-slime');
      slime.status = 'bottled';
      lottie(s,'Got you!');
    } else if (slime.status === 'moving' && ability('medusa')) {
      slime.status = 'stone';
      lottie(s,"Hold still a second. We'll get you moving again.");
    } else if (slime.status === 'stone') narrate(s,'I can pick her up now.');
    else lottie(s,"He's too slippery! It's like trying to catch jelly!");
    return '';
  }
  if (id === 'friend' && !selection && (hand || mode === 'talk')) {
    speak(s,[['Lottie','Hey! What are you doing here?'],
      ['Little Girl',"My brothers came in here to play. We're not supposed to be here. I'm scared we're going to get in trouble."],
      ['Lottie',"You can come with me! We'll find them together."],
      ['Little Girl',"Okay. But don't leave me alone!"]], 'five-companion');
  } else if (id === 'fence' && (ability('troll') || ability('spider-creature')) && !q.crossing) {
    q.crossing = ability('troll') ? 'vines' : 'web';
    lottie(s,q.crossing === 'vines' ? "Look! We can climb up those vines!" : 'A silk ladder!');
  } else if (id === 'overgrowth' && ability('werewolf')) {
    q.opening = true;
    speak(s,[['Werewolf','Ach, that was nothing, lass! Much easier than scratching those blasted fleas!']]);
    scene(s,'five-clear-growth');
  } else if (id === 'boards' && ability('zombie')) {
    q.boards = true; narrate(s,"The rotten boards crumble away."); scene(s,'five-rot');
  } else if (id === 'cog' && ability('living-scarecrow') && !q.cogDropped) {
    q.cogDropped = true; lottie(s,"Thank you, Mr. Crow!"); scene(s,'five-cog-drop');
  } else if (id === 'cog' && hand && q.cogDropped) {
    give(s,'wooden-cogwheel'); narrate(s,"I picked up the wooden cogwheel.");
  } else if (id === 'machine'&&mode==='eye'&&!selection) narrate(s,"Look at the size of that thing! Someone must have had a rather ambitious idea of what a wind-up toy should be.");
  else if (id === 'machine') machineAction(s,use,hand);
  else if (pickups.has(id) && hand) {
    give(s,id); narrate(s,`I picked up the ${chapterFiveItems[id][0].toLowerCase()}.`);
  } else if (id === 'wheel' && ability('gargoyle') && !q.wendigoSeen) {
    q.wendigoSeen = true;
    lottie(s,"Wait! Something moved down there in the trees!");
    scene(s,'five-woodland-view');
  } else if (id === 'wendigo' && !q.wendigoRevealed && (use('light') || ability('siren'))) {
    q.wendigoRevealed = true;
    speak(s,[['Wendigo',"Don't hurt me! I'm just a baby!"],['Lottie',"I won't hurt you, silly! Are you all right?"]]);
    if(ability('siren')) scene(s,'five-hypnosis');
  } else if (id === 'wendigo' && !q.wendigoRevealed) {
    lottie(s,"I saw something move!");
  } else if (id === 'wendigo' && q.wendigoRevealed && use('stage-teddy')) {
    consume(s,'stage-teddy');
    speak(s,[['Wendigo',"A teddy bear! Can I cuddle him?"],['Wendigo',"He's so soft! I'm gonna love him forever!"],
      ['Wendigo',"I'm really good at finding things! I can smell things you can't even see!"]], 'the-hollow-stag');
  } else if (id === 'puppet' && mode === 'eye') {
    q.puppetInspected = true;
    lottie(s,q.memory ? "Now that we've seen what happened, we can pick him up." : "I wonder if the little marionette remembers what happened to him.");
  } else if (id === 'puppet' && ability('undertaker') && !q.memory) {
    speak(s,[], 'five-memory'); scene(s,'five-puppet-memory');
  } else if (id === 'puppet' && hand && q.memory) {
    give(s,'broken-marionette'); lottie(s,"Don't worry. We'll fix you up.");
  } else if (id === 'cabinet' && !q.cabinet && (use('screwdriver') || ability('banshee'))) {
    q.cabinet = ability('banshee') ? 'shattered' : 'open';
    narrate(s,"The cabinet is now open."); scene(s,q.cabinet === 'shattered' ? 'five-glass' : 'five-cabinet-open');
  } else if ((id === 'cabinet' && !s.acquired.includes('glue') && ability('skeleton')) || (id === 'glue' && hand)) {
    give(s,'glue'); narrate(s,"I picked up the glue.");
  } else if(id==='youngerBrother'&&!selection){speak(s,[['Upstairs Brother','What are you looking at?']],'five-younger-left');scene(s,'five-younger-encounter');
  } else if (id === 'children' || id === 'fishingChild' || id==='sister') {
    if (!s.found.includes('living-machine') || !q.witnessed || !q.youngerLeft || !q.brotherLeft || !q.companion) {
      lottie(s,"Let's find my friend at the factory first.");
    } else if (mode === 'talk') {
      speak(s,[['Little Girl',"Come on. It's late."],['Upstairs Brother','We just got here!'],
        ['Little Girl',"Then I'll tell Mom where you got to."],['Fishing Boy',"All right, we're coming."],
        ['Little Girl',"Thanks for helping me find them, Lottie. I hope we can play again soon!"]], 'five-children-gone');
    } else if (mode === 'eye') narrate(s,objectDescriptions[id]);
    else if (hand) lottie(s,childrenDepartureHint);
    else return 'That doesn’t seem to work here.';
  } else if (id === 'marionettist' && mode === 'talk' && !q.dollCompany) {
    q.dollCompany = true;
    speak(s,[['Marionettist',"My poor little marionette! They broke him, and these old hands cannot put him back together."],
      ['Lottie',"My friend can keep you company while I try to fix him."],['Living Doll',"Now, you're not putting any strings on me, thank you very much! But I suppose I can keep you company for a little while."]]);
  } else if (id === 'marionettist' && q.dollCompany && use('repaired-marionette')) {
    consume(s,'repaired-marionette');
    speak(s,[['Living Doll','Oh, thank goodness! Just in the nick of time. He was getting rather clingy!']], 'five-doll-return');
  } else if (id === 'puppet') lottie(s,"I wonder what happened to him.");
  else if (id === 'cabinet') lottie(s,"The catch is jammed. Something thin and flat might ease it open.");
  else if (mode === 'eye' && objectDescriptions[id]) narrate(s,objectDescriptions[id]);
  else return 'That doesn’t seem to work here.';
  return '';
}
export function finishWorkshopDialogue(s,after) {
  const q = workshop(s);
  if(after==='five-gargoyle-return'){if(s.story.farm)s.story.farm.flightAway=false;q.gargoyleReturned=true;}
  if (after === 'five-doll-return') {
    q.dollCompany = false;
    speak(s,[['Marionettist',"His hands! Look! They move again! Ah, magnificent!"],
      ['Marionettist',"Thank you, my little friend. It has been so long since I last saw him dance."],
      ['Marionettist',"You see, my little friend, everything has strings. Most just cannot see them. Should someone stand in your way, allow me to pull a few."]], 'marionettist');
  }
  if (after === 'five-companion') q.companion = true;
  if (after === 'five-brother-left') q.brotherLeft = true;
  if(after==='five-younger-left')q.youngerLeft=true;
  if (after === 'five-memory') { q.memory = true; lottie(s,"Now that we've seen what happened, we can pick him up."); }
  if (after === 'living-machine') q.witnessed = true;
  if (after === 'living-slime') slimeEncounter(s).status = 'recruited';
  if (after === 'five-children-gone') { q.childrenGone = true; lottie(s,"Let's give them a little privacy. We can come back in a minute."); }
  if (after === 'marionettist') {
    q.dollCompany = false;
    speak(s,[['Marionettist',"Beyond these woods stands a magnificent old castle. But be warned, my little friend. They say it is home to some truly frightening monsters."],
      ['Lottie',"New monsters?! I can't wait to meet new friends!"],
      ['You','Lottie, are you sure? It could be dangerous.'],
      ['Lottie',"Oh, come on! Name one evil monster we've met."],
      ['You',"Well… you haven't met these monsters yet."],
      ['Lottie',"Exactly! That's why we have to go!"]], 'five-complete');
  }
  if (after === 'five-complete') { q.complete = true; s.finished = true; }
}
export function hintWorkshop(s) {
  if (s.dialogue || s.finished) return;
  const q = workshop(s), bag=id=>s.inventory.includes(id);
  const clue=(id,first,next)=>progressiveClue(s,'five-'+id,first,next);
  let text;
  if (s.room==='carousel-rear' && !s.acquired.includes('broken-marionette'))
    text=q.memory ? "Now that we've seen what happened, we can pick him up." : clue('puppet',"I wonder if the little marionette remembers what happened to him.","Last Memory might show us what happened to him.");
  else if (!q.crossing) text="I bet we could grow something to climb over that fence!";
  else if (s.room === 'factory-front' && !q.companion) text="Hey! That's my friend over there. Let's see what's wrong.";
  else if (!q.opening && !q.boards) text="I wonder what's hiding behind all those vines.";
  else if (!q.awake && (bag('wooden-cogwheel') || bag('prop-chain'))) text=clue('metal',"These look like the right pieces, but they're not made of metal. I wonder if one of our friends could change that.","Try Transmutation on the pieces in Inventory.");
  else if (!q.awake && s.room === 'factory-interior' && q.brotherLeft && !s.acquired.includes('wooden-cogwheel')) text=q.cogDropped ? "Look down there! That's where the cogwheel fell." : "Maybe Mr. Crow could help us get that cogwheel down.";
  else if (!q.awake && s.room === 'factory-interior') text="Have we looked down those stairs yet?";
  else if (!q.awake && s.room==='factory-basement' && q.panel && machineGearboxReady(s)) text=windingHint(s);
  else if (!q.awake) text="Our mechanical friend is missing some pieces. Maybe there's something we can use around the carnival or the factory.";
  else if (!q.childrenGone) text=childrenDepartureHint;
  else if (!q.funhouseReentered) text="Let's give them a little privacy. We can come back in a minute.";
  else if (!q.dollCompany) text="He looks lonely. Maybe one of our friends could keep him company.";
  else if (!q.memory) text=clue('puppet',"I wonder if the little marionette remembers what happened to him.","Last Memory might show us what happened to him.");
  else if (!s.acquired.includes('broken-marionette')) text="Now that we've seen what happened, we can pick him up.";
  else if (!s.acquired.includes('glue') && !q.cabinet) text="The catch is jammed. Something thin and flat might ease it open.";
  else if (bag('repaired-marionette')) text="Let's bring him back to his friend.";
  else text="He needs his strings fixed and his little body put back together.";
  lottie(s,text);
  s.dialogue.hint=true;
}

