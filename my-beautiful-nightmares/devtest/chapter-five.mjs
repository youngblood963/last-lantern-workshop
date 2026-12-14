import { consume, give, speak } from './progress.mjs';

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
export const chapterFiveRooms = Object.fromEntries(Object.entries(workshopLocations).map(([id,{name,neighbors}]) =>
  [id,[name,16/9,neighbors,`I look around the ${name.toLowerCase()}.`]]));
export const workshopExits = {
  'factory-woods':{'factory-gate':['up',[52,52,16,21]]},
  'factory-gate':{'factory-woods':['down',[35,83,22,17]],'factory-front':['up',[47,53,17,25]]},
  'factory-front':{'factory-gate':['down',[41,80,18,20]],'factory-rear':['left',[7,46,16,24]],'factory-interior':['up',[49,47,11,19]]},
  'factory-rear':{'factory-front':['down',[71,78,20,21]],'factory-parking':['up',[23,57,19,24]],'factory-interior':['up',[62,34,24,37]]},
  'factory-interior':{'factory-front':['down',[49,82,24,18]],'factory-rear':['up',[68,45,17,21]],'factory-basement':['down',[17,68,20,19]],'factory-parking':['right',[86,65,13,21]]},
  'factory-basement':{'factory-interior':['up',[2,17,20,35]]},
  'factory-parking':{'factory-rear':['left',[10,61,19,26]],'factory-interior':['down',[47,81,18,19]],'carnival-midway':['up',[51,47,22,21]]},
  'carnival-midway':{'factory-parking':['down',[40,83,20,17]],'ferris-wheel':['up',[45,48,19,21]],'marionette-stage':['right',[67,62,13,24]],funhouse:['left',[3,41,19,30]]},
  'ferris-wheel':{'carnival-midway':['down',[37,83,26,17]]},
  'carousel-rear':{'marionette-stage':['down',[43,80,19,20]]},
  'marionette-stage':{'carnival-midway':['down',[39,85,22,15]],'carousel-rear':['right',[82,45,17,27]]},
  funhouse:{'carnival-midway':['down',[35,82,26,18]]},
};
export const chapterFiveItems = {
  'gloves-box':['Small Box','Something soft rustles inside.'],
  'empty-bottle':['Empty Bottle','A glass bottle with a stopper.'],
  'captured-slime':['Captured Slime','Two eyes peer out. Click to open the bottle.'],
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
  marionettist:['Marionettist','five-marionettist','Pulling Strings','Manipulates objects remotely using supernatural strings.','A puppeteer reunited with his favorite companion.','His marionette','Broken strings','Funhouse','I know every knot.'],
  'the-hollow-stag':['Wendigo','five-wendigo','Heightened Senses','Reveals concealed tracks, scents and environmental traces.','A shy creature who found comfort in a little bear.','Soft toys','Sudden noises','Factory Woods','May I hold him?'],
  'living-slime':['Living Slime','five-slime','Adhesion','Bonds broken objects together using a sticky substance.','A cheerful pink creature with a talent for sticking things together.','Company','Drains','Factory Parking Lot','I stick around.'],
};
const target = (name,bounds,art) => ({name,bounds,art});
export const workshopTargets = {
  'factory-woods':{wendigo:target('Dark shape',[17,25,31,63],'five-wendigo')},
  'factory-gate':{fence:target('Factory gate',[7,33,91,50])},
  'factory-front':{friend:target('Little Girl',[29,50,13,39],'five-sister'),boards:target('Boarded entrance',[49,47,11,19])},
  'factory-rear':{overgrowth:target('Overgrowth',[60,26,29,46],'five-overgrowth'),'empty-bottle':target('Empty Bottle',[30,75,7,12],'item-empty-bottle')},
  'factory-parking':{slime:target('Living Slime',[12,70,15,23],'five-slime')},
  'factory-interior':{cog:target('Wooden Cogwheel',[70,31,7,11],'item-wooden-cogwheel')},
  'factory-basement':{machine:target('Living Machine',[61,38,36,57],'five-machine'),
    cabinet:target('Jammed cabinet',[49,30,12,20],'five-cabinet'),glue:target('Glue',[54,40,6,10],'item-glue')},
  'ferris-wheel':{wheel:target('Top gondola',[43,2,14,18]),toolbox:target('Maintenance Toolbox',[66,70,12,14],'item-toolbox')},
  'marionette-stage':{'stage-teddy':target('Stuffed Teddy Bear',[89,58,7,13],'item-stage-teddy'),
    'prop-chain':target('Papier-Mâché Chain',[29,54,11,10],'item-prop-chain'),'winding-crank':target('Winding Crank',[45,51,8,10],'item-winding-crank')},
  'carousel-rear':{puppet:target('Damaged marionette',[50,66,17,22],'item-broken-marionette')},
  funhouse:{children:target('Talk to Balcony Boy',[33,34,16,54]),fishingChild:target('Talk to Fishing Boy',[50,38,16,54]),marionettist:target('Marionettist',[39,31,28,61],'five-marionettist')},
};
const lottie = (s,text,after) => speak(s,[['Lottie',text]],after);
function scene(s,effect) {s.dialogue.sceneEffect = effect;}

export function startChapterFive(s) {
  s.chapter = 5;
  s.room = 'factory-woods';
  s.inventory = ['light'];
  s.finished = false;
  workshop(s).factoryLayout = 2;
  lottie(s,'Look, the factory is just through those trees!');
}
export function restoreWorkshop(s) {
  if (s.chapter !== 5) return;
  const q = workshop(s);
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
const slimeEncounter = s => workshop(s).slime ??= {used:[],status:'waiting',elapsed:0,hold:0};
export function enterWorkshopRoom(s,room,previous) {
  const q = workshop(s);
  const slime = slimeEncounter(s);
  if (previous === 'factory-parking' && slime.status === 'moving') slime.status = 'waiting';
  if (room === 'factory-parking' && slime.status === 'waiting') {
    const available = ['initial',...(s.found.includes('living-machine') ? ['machine'] : []),...(q.memory ? ['memory'] : [])];
    const opportunity = available.find(id => !slime.used.includes(id));
    if (opportunity) {
      slime.used.push(opportunity);
      Object.assign(slime,{status:'moving',elapsed:0,hold:0});
    }
  }
  if (room === 'factory-interior' && !q.brotherLeft) {
    speak(s,[['Fishing Boy','Bet I can make that crow move.'],
      ['Little Girl','Put that stone down! I’m telling Mom.'],
      ['Fishing Boy','Fine. I’m going to find my brother.']], 'five-brother-left');
    scene(s,'five-crow-startle');
  }
  if (room === 'funhouse' && q.childrenGone && previous !== 'funhouse') q.funhouseReentered = true;
}
export function advanceSlime(s,ms,paused) {
  if (s.room !== 'factory-parking' || paused || s.dialogue || s.finished) return;
  const slime = slimeEncounter(s);
  if (slime.status !== 'moving') return;
  const resting = Math.min(slime.hold,ms);
  slime.hold -= resting;
  slime.elapsed += ms - resting;
  if (slime.elapsed >= slimeDuration) slime.status = 'waiting';
}
export function workshopBounds(s,id) {
  if (id === 'cog' && workshop(s).cogDropped) return [65,71,9,13];
  if (id === 'slime') {
    const progress = Math.min(1,slimeEncounter(s).elapsed / slimeDuration);
    return [12 + progress * 88,70 - progress * 10,15,23];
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
  if (id === 'puppet') return !s.acquired.includes('broken-marionette');
  if (id === 'children' || id === 'fishingChild') return !q.childrenGone;
  if (id === 'machine') return q.brotherLeft && !s.found.includes('living-machine');
  if (id === 'marionettist') return q.funhouseReentered && !s.found.includes('marionettist');
  if (id === 'overgrowth') return !q.opening;
  if (id === 'boards') return !q.boards;
  return true;
}
export function workshopInteraction(s,id,mode,selection) {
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
  lottie(s,ability === 'witch' ? 'There. Metal, right down to the teeth and links.' : 'It’s holding together!');
  return true;
}
function releaseSlime(s) {
  slimeEncounter(s).status = 'restoring';
  speak(s,[['Lottie','Hello again, little squish.'],['Living Slime','Oh! I can wiggle again!'],
    ['Living Slime','Did I get all over your hands? Sorry.'],
    ['Living Slime','If something breaks, I can stick it back together.']], 'living-slime');
  scene(s,'five-slime-restore');
}
export function openWorkshopContainer(s,id) {
  if (s.dialogue || s.finished || !s.inventory.includes(id)) return false;
  const contents = {'gloves-box':['work-gloves'],toolbox:['wire','screwdriver'],'captured-slime':[]}[id];
  if (!contents) return false;
  consume(s,id);
  for (const item of contents) give(s,item);
  if (id === 'captured-slime') releaseSlime(s);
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
function machineAction(s,use,hand) {
  const q = workshop(s);
  if (q.awake) return lottie(s,'He’s still ticking.');
  if (use('screwdriver')) { q.panel = true; return; }
  if (q.panel) {
    q.machineParts ??= [];
    if (use('winding-crank') && machineGearboxReady(s) && !q.machineParts.includes('winding-crank')) {
      consume(s,'winding-crank');
      q.machineParts.push('winding-crank');
      return lottie(s,'The crank is attached.');
    }
    if (gearboxParts.some(id => use(id))) return lottie(s,'Open the gearbox with the screwdriver to install that.');
    if (use('winding-crank')) return lottie(s,'The gearbox needs both parts before the crank goes on.');
    if (hand && machineParts.every(id => q.machineParts.includes(id))) {
      q.awake = true;
      speak(s,[['Living Machine','Well, hello there! Thanks for fixing me up.'],
        ['You','Um... is that your voice?'], ['Living Machine','Yeah. I was born with it. Why?'],
        ['You','No, nothing. Just curious.'], ['Lottie',"You're asking some awfully silly questions today."],
        ['Little Girl','Lottie, your toy can talk!'],
        ['Living Machine',"I haven't heard my own gears in years. It feels good to be moving again."],['Lottie','See? I told you he was friendly.'],
        ['Living Machine','If you find another machine asleep, I know how to wake it.']], 'living-machine');
      scene(s,'five-awakening');
      return;
    }
  }
  return lottie(s,q.panel ? 'The clockwork still needs its missing parts.' : 'There’s an access panel held on by screws.');
}
export function inspectWorkshop(s,id,mode,selection) {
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
    if (slime.status === 'stone' && hand) releaseSlime(s);
    else if (slime.status === 'moving' && use('empty-bottle')) {
      consume(s,'empty-bottle');
      give(s,'captured-slime');
      slime.status = 'bottled';
      lottie(s,'Got you!');
    } else if (slime.status === 'moving' && ability('medusa')) {
      slime.status = 'stone';
      lottie(s,'Hold still a second. We’ll get you moving again.');
    } else lottie(s,slime.status === 'stone' ? 'I can pick him up now.' : 'He’s too slippery to pick up!');
    return '';
  }
  if (id === 'friend' && !selection && (hand || mode === 'talk')) {
    speak(s,[['Lottie','Hey! What are you doing here?'],
      ['Little Girl',"My brothers came in here to play. We're not supposed to be here. I'm scared we're going to get in trouble."],
      ['Lottie',"You can come with me! We'll find them together."],
      ['Little Girl',"Okay. But don't leave me alone!"]], 'five-companion');
  } else if (id === 'fence' && (ability('troll') || ability('spider-creature')) && !q.crossing) {
    q.crossing = ability('troll') ? 'vines' : 'web';
    lottie(s,q.crossing === 'vines' ? 'Those vines should hold.' : 'A silk ladder!');
  } else if (id === 'overgrowth' && ability('werewolf')) {
    q.opening = true; lottie(s,'There’s a hole behind the vines.'); scene(s,'five-clear-growth');
  } else if (id === 'boards' && ability('zombie')) {
    q.boards = true; lottie(s,'The old wood is coming apart.'); scene(s,'five-rot');
  } else if (id === 'cog' && ability('living-scarecrow') && !q.cogDropped) {
    q.cogDropped = true; lottie(s,'Down here, please!'); scene(s,'five-cog-drop');
  } else if (id === 'cog' && hand && q.cogDropped) {
    give(s,'wooden-cogwheel'); lottie(s,'A wooden gear.');
  } else if (id === 'machine') machineAction(s,use,hand);
  else if (pickups.has(id) && hand) {
    give(s,id); lottie(s,`I’ll take the ${chapterFiveItems[id][0].toLowerCase()}.`);
  } else if (id === 'wheel' && ability('gargoyle') && !q.wendigoSeen) {
    q.wendigoSeen = true;
    lottie(s,'Something moved down there in the trees.');
    scene(s,'five-woodland-view');
  } else if (id === 'wendigo' && !q.wendigoRevealed && (use('light') || ability('siren'))) {
    q.wendigoRevealed = true;
    speak(s,[['Wendigo',"Don't hurt me! I'm just a baby!"],['Lottie','I won’t. Are you all right?']]);
  } else if (id === 'wendigo' && q.wendigoRevealed && use('stage-teddy')) {
    consume(s,'stage-teddy');
    speak(s,[['Wendigo','May I hold him?'],['Wendigo','He feels like an old friend.'],
      ['Wendigo','If you lose your way, I can find traces you can’t see.']], 'the-hollow-stag');
  } else if (id === 'puppet' && mode === 'eye') {
    q.puppetInspected = true; lottie(s,'The strings are snapped. The wood is broken, too.');
  } else if (id === 'puppet' && ability('undertaker') && !q.memory) {
    speak(s,[], 'five-memory'); scene(s,'five-puppet-memory');
  } else if (id === 'puppet' && hand && q.memory) {
    give(s,'broken-marionette'); lottie(s,'We can fix this.');
  } else if (id === 'cabinet' && !q.cabinet && (use('screwdriver') || ability('banshee'))) {
    q.cabinet = ability('banshee') ? 'shattered' : 'open';
    lottie(s,'There’s glue inside.'); scene(s,q.cabinet === 'shattered' ? 'five-glass' : 'five-cabinet-open');
  } else if ((id === 'cabinet' && !s.acquired.includes('glue') && ability('skeleton')) || (id === 'glue' && hand)) {
    give(s,'glue'); lottie(s,'Got the glue.');
  } else if ((id === 'children' || id === 'fishingChild') && mode === 'talk' && s.found.includes('living-machine') && q.witnessed) {
    speak(s,[['Little Girl','Come on. It’s late.'],['Upstairs Brother','We just got here!'],
      ['Little Girl','Then I’ll tell Mom where you got to.'],['Fishing Boy','All right, we’re coming.'],
      ['Little Girl','Bye, Lottie. See you soon.']], 'five-children-gone');
  } else if (id === 'marionettist' && mode === 'talk' && !q.dollCompany) {
    q.dollCompany = true;
    speak(s,[['Marionettist','They broke my marionette. I don’t know how to fix him.'],
      ['Lottie','My friend can sit with you while I try.'],['Living Doll','I don’t mind waiting.']]);
  } else if (id === 'marionettist' && q.dollCompany && use('repaired-marionette')) {
    consume(s,'repaired-marionette');
    speak(s,[['Marionettist','You fixed his hands! Look at them move.'],
      ['Marionettist','Thank you. I haven’t seen him dance in so long.'],
      ['Marionettist','If you ever need to move something out of reach, I can lend you my strings.']], 'marionettist');
  } else if (id === 'children' || id === 'fishingChild') lottie(s,'Let’s find my friend at the factory first.');
  else if (id === 'puppet') lottie(s,'I want to know what happened here.');
  else if (id === 'cabinet') lottie(s,'The door is jammed. There’s a gap at the edge of the glass.');
  else if (mode === 'eye') lottie(s,`I look at the ${workshopTargets[s.room][id].name.toLowerCase()}.`);
  else return 'That doesn’t seem to work here.';
  return '';
}
export function finishWorkshopDialogue(s,after) {
  const q = workshop(s);
  if (after === 'five-companion') q.companion = true;
  if (after === 'five-brother-left') q.brotherLeft = true;
  if (after === 'five-memory') q.memory = true;
  if (after === 'living-machine') q.witnessed = true;
  if (after === 'living-slime') slimeEncounter(s).status = 'recruited';
  if (after === 'five-children-gone') q.childrenGone = true;
  if (after === 'marionettist') {
    q.dollCompany = false;
    speak(s,[['Marionettist','Beyond the woods stands an enormous old castle. They say it’s filled with frightening monsters.'],
      ['Lottie','New monsters?! I can’t wait to meet new friends!'],
      ['You','Lottie, are you sure? It could be dangerous.'],
      ['Lottie','Oh, come on! Name one evil monster we’ve met.'],
      ['You','Well… you haven’t met these monsters yet.'],
      ['Lottie','Exactly! That’s why we have to go!']], 'five-complete');
  }
  if (after === 'five-complete') { q.complete = true; s.finished = true; }
}
export function hintWorkshop(s) {
  if (s.dialogue || s.finished) return;
  const q = workshop(s);
  if (!q.crossing) return lottie(s,'Could we grow something to climb over that fence?');
  if (s.room === 'factory-front' && !q.companion) return lottie(s,'There’s my friend. I should see what’s wrong.');
  if (!q.opening && !q.boards) return lottie(s,'Those vines at the side of the factory are hiding something.');
  if (s.room === 'factory-interior' && q.brotherLeft && !s.acquired.includes('wooden-cogwheel')) return lottie(s,q.cogDropped ? 'The cogwheel landed on the floor.' : 'I bet the crow could bring that cogwheel down.');
  if (!q.awake && s.room === 'factory-interior') return lottie(s,'Those stairs on the left go down into the basement.');
  if (!q.awake) return lottie(s,'The machine needs working clockwork. Look around the carnival and up in the factory rafters.');
  if (!q.childrenGone) return lottie(s,'My friend can talk her brothers into going home.');
  if (!q.funhouseReentered) return lottie(s,'Let’s leave the funhouse for a moment and see what changes.');
  if (!q.dollCompany) return lottie(s,'I think the Marionettist wants someone to talk to.');
  if (!q.memory) return lottie(s,'The broken marionette might remember what happened.');
  return lottie(s,'We need to fix both the wooden body and its strings before we take it back.');
}
