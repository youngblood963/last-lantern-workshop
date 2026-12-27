import {farmPermission,farmSecondRequest,farmThanks,gargoyleDeparture,towerIntroduction} from './final-narrative.mjs';
import {sceneryAction, sceneryInspect} from "./environmental-interactions.mjs?v=environmental-1";
import { consume, give, speak, progressiveClue } from './progress.mjs?v=clue-corrections-1';

export const farm = state => state.story.farm ??= {};
export const chapterFourMonsters = ['living-scarecrow','spider-creature','medusa','witch'];

export const chapterFourItems = {
  'dog-bone':['Dog Bone','Gracie dropped it on the road.'],
  stick:['Stick','Just the right size for a game of fetch.'],
  shawl:['Shawl','A knitted shawl from the farmhouse rocking chair.'],
  wheelbarrow:['Wheelbarrow','Old, sturdy and light enough to push.'],
  bonnet:['Bonnet','A little cloth hat from the locked cabinet.'],
  'work-gloves':['Work Gloves','A weathered pair with patches worn smooth at the fingertips.'],
  'worn-shoes':['Worn Shoes','A pair of scuffed lace-ups with a little mud still on the soles.'],
  mirror:['Mirror','A little mirror with an old frame.'],
};

export const chapterFourBios = {
  'living-scarecrow':['Scarecrow','farm-scarecrow','Talk to Crows','Ask crows for help or see through their eyes.','He’s grown quite fond of his bonnet.','Bonnet ribbons','Being left out in the rain','Farm Road','It’s kind of growing on me.'],
  'spider-creature':['Spider','farm-spider','Spidercraft','Create strong silken webs and command an army of tiny spiders.','His cousin Larry lives in the mausoleum.','Fresh silk','Unpaid debts','Barn','That guy owes me money!'],
  medusa:['Medusa','farm-medusa','Petrify','Turn a suitable target to stone.','She had her own reasons for avoiding mirrors.','Quiet company','Being mistaken for decoration','Farmhouse Basement','Apparently!'],
  witch:['Witch','farm-witch','Transmutation','Change the form of a suitable object.','She always makes enough stew for company.','Visitors','An empty pantry','Tower Study','You’re probably better off not knowing.'],
};

const locations = {
  'cornfield-road':['Road to the Farmhouse','The corn rustles as if something just dashed through it.'],
  'farm-road':['Farm Road','The road forks between the farmhouse and a weathered old barn.'],
  'farm-porch':['Farmhouse Porch','A light is still burning on the porch.'],
  'farm-barn':['Barn','The boards creak overhead whenever the wind picks up.'],
  'farm-backyard':['Farmhouse Backyard','Someone left the cellar doors set into the hill.'],
  'farm-interior':['Farmhouse Interior','The old rocking chair faces the room.'],
  'farm-basement':['Farmhouse Basement','Cold air leaks through the old stone walls.'],
  'farm-woods':['Woodland Path','The trees almost hide the tower at the end of the path.'],
  'farm-tower':['Tower Exterior','The stones are rough, and the only window is way up high.'],
  'farm-study':['Tower Study','Shelves of bottles and books surround the little writing desk.'],
};
export const farmExits = {
  'cornfield-road':{'farm-road':['up',[52,38,28,33]]},
  'farm-road':{'cornfield-road':['down',[34,88,32,12]],'farm-porch':['up',[42,22,15,20]],'farm-barn':['up',[65,28,14,20]]},
  'farm-porch':{'farm-road':['down',[31,89,33,11]],'farm-interior':['up',[46,36,17,30]],'farm-backyard':['left',[0,61,16,24]]},
  'farm-barn':{'farm-road':['up',[59,32,20,32]]},
  'farm-backyard':{'farm-porch':['right',[85,53,15,31]],'farm-interior':['up',[62,25,12,38]],'farm-basement':['down',[16,50,39,36]],'farm-woods':['down',[51,86,26,14]]},
  'farm-interior':{'farm-porch':['down',[40,87,26,13]],'farm-basement':['down',[72,57,27,34]]},
  'farm-basement':{'farm-interior':['up',[76,40,24,46]],'farm-backyard':['up',[8,40,24,37]]},
  'farm-woods':{'farm-backyard':['down',[39,87,29,13]],'farm-tower':['up',[62,10,22,48]]},
  'farm-tower':{'farm-woods':['down',[38,88,27,12]],'farm-study':['up',[42,4,18,31]]},
  'farm-study':{'farm-tower':['down',[72,51,26,43]]},
};
export const chapterFourRooms = Object.fromEntries(Object.entries(locations).map(([id,[name,description]]) =>
  [id,[name,16/9,Object.keys(farmExits[id]),description]]));

export const farmTargets = {
  'cornfield-road':{'dog-bone':['Dog Bone',[57,71,12,10]]},
  'farm-road':{scarecrow:['Scarecrow',[7,26,27,53]]},
  'farm-porch':{'farmhouse-door':['Farmhouse Door',[46,36,17,20]],gracie:['Gracie',[46.8,61.4,14.4,21.6]]},
  'farm-barn':{wheelbarrow:['Wheelbarrow',[54,66,23,25]],silk:['Spider Silk',[29,25,7,15]],'gloves-box':['Small Box',[31,77,8,9]]},
  'farm-backyard':{'farmhouse-door':['Farmhouse Door',[62,25,12,38]],stick:['Stick',[55,71,17,12]],cellar:['Cellar Door',[16,50,39,36]]},
  'farm-interior':{shawl:['Shawl',[2,42,17,38]]},
  'farm-basement':{
    cabinet:['Storage Cabinet',[47,57,29,31]],bust:['Stone Bust',[55,63,10,19]],
    'worn-shoes':['Worn Shoes',[35,70,9,10]],
    bonnet:['Bonnet',[54,62,14,10]],'farm-window':['Window',[52,42,16,13]],
  },
  'farm-woods':{
    woman:['Elderly Woman',[42.7,40.4,15.6,45.6]],crow:['Crow',[12,10,10,13]],
    'nest-mirror':['Mirror',[23,10,6,8]],'distant-tower':['Distant Tower',[62,10,22,48]],
  },
  'farm-tower':{tower:['Tower',[30,5,45,79]]},
  'farm-study':{witch:['Witch',[55,34,19,57]]},
};

const lottie = (s,...lines) => speak(s,lines.map(line => ['Lottie',line]));
const say = (s,who,...lines) => speak(s,lines.map(line => [who,line]));
const effect = (s,name) => { s.dialogue.sceneEffect = name; };
const recruit = (s,id,lines) => speak(s,lines,id);
const clearedWoods = q => q.womanGone;

const outfit = {
  bonnet: {thanks:'The wind won’t get through that so easily.', clue:'The wind must get awfully cold up round his ears.'},
  'work-gloves': {thanks:'There. His straw won’t catch on the briars.', clue:'Briars keep catching at the ends of his sleeves.'},
  'worn-shoes': {thanks:'A little mud never hurt anybody.', clue:'Poor thing. Standing in all that mud can’t be much fun.'},
};
const outfitPickups = {
  'work-gloves': {
    eye:'The fingertips are worn smooth. Somebody did a lot of work in these.',
    hand:'I’ll take them. They’re still good for keeping the briars off.',
    talk:'Hello, gloves. Have you ever shaken hands with a scarecrow?',
  },
  'worn-shoes': {
    eye:'They’re scuffed, and there’s still mud in the seams.',
    hand:'I’ll take them. A little mud won’t hurt.',
    talk:'Were you waiting for somebody to walk you home?',
  },
};

export function scarecrowPickupVisible(s,id) {
  return !s.acquired.includes(id) && !s.found.includes('living-scarecrow');
}

function scarecrowClue(s) {
  const given = farm(s).scarecrowOutfit ?? [];
  const missing = Object.keys(outfit).filter(id => !given.includes(id));
  return missing.some(id => s.inventory.includes(id))
    ? 'I think I’ve got something he could put to good use.'
    : outfit[missing[0]]?.clue ?? 'He looks quite at home out here now.';
}
function spiderEncounters(s) {
  const q = farm(s);
  // Older saves only counted barn entries. Carry forward the initial visit,
  // its active encounter if any, and milestones evidenced by the save.
  return q.spiderEncounters ??= {
    used: q.barnVisits ? ['initial'] : [],
    active: s.room === 'farm-barn' && q.barnVisits && !q.spiderMissed ? 'initial' : null,
    towerReached: s.room === 'farm-tower' || s.room === 'farm-study' || Boolean(q.towerAccess),
  };
}

export function restoreFarm(s) {
  if (s.chapter !== 4) return;
  spiderEncounters(s);
  const q = farm(s);
  // A legacy save inside the study has already completed the climb.
  if (s.room === 'farm-study') q.towerAccess = true;
  // Older saves with tangible progress have already passed the equivalent gate.
  if(!q.narrativeVersion){if(q.gracieGone||q.womanGone||q.shawl||q.wheelbarrow||q.cellarUnlocked||s.found.includes('living-scarecrow')||['farm-interior','farm-basement','farm-tower','farm-study'].includes(s.room))q.permission=true;
    if(q.womanGone||q.shawl||q.wheelbarrow)q.secondRequest=true;
    if(q.towerAccess||s.room==='farm-tower')q.towerIntro=true;
    q.narrativeVersion=1;
  }
  if (q.complete || s.finished) s.inventory = ['light'];
  // Older versions consumed the bonnet before the old recruitment dialogue.
  // Keep that handoff if the save was made mid-conversation.
  if (!q.scarecrowOutfit && s.dialogue?.after === 'living-scarecrow' && !s.found.includes('living-scarecrow')) {
    q.scarecrowOutfit = ['bonnet'];
    s.dialogue = null;
  }
}

export function silkVisible(s) {
  return s.room === 'farm-barn' && !s.found.includes('spider-creature') && Boolean(spiderEncounters(s).active);
}
export const meshBonnet = [65,72,8,10];

export function startChapterFour(s) {
  s.chapter = 4;
  farm(s).narrativeVersion=1;
  s.inventory=s.inventory.filter(id=>!['crow-feather','worm'].includes(id));
  s.finished = false;
  s.room = 'cornfield-road';
  lottie(s,"Oh, look! It's Gracie!","I missed you, girl!","Aww, Gracie dropped her bone! Maybe we should take it to her.","While we're here, we should go visit some of my other friends!");
  effect(s,'farm-intro');
}

export function farmExitAllowed(s,destination) {
  if (s.chapter !== 4) return true;
  const q = farm(s);
  if (destination === 'farm-interior' && ['farm-porch','farm-backyard'].includes(s.room)) return q.permission && q.gracieGone;
  if (destination === 'farm-basement' && s.room === 'farm-backyard') return q.cellarUnlocked;
  if (destination === 'farm-tower' && s.room === 'farm-woods') return clearedWoods(q);
  if (destination === 'farm-study') return q.towerAccess;
  return true;
}

export function enterFarmRoom(s,room,previous) {
  const q = farm(s);
  const encounters = spiderEncounters(s);
  if (previous === 'farm-barn') encounters.active = null;
  if (room === 'farm-tower') {encounters.towerReached = true;if(!q.towerIntro){q.towerIntro=true;speak(s,towerIntroduction);effect(s,'farm-tower-intro');}}
  if(room==='farm-backyard'&&!q.gargoyleDeparted&&s.found.includes('gargoyle')){q.gargoyleDeparted=true;speak(s,gargoyleDeparture,'farm-gargoyle-away');effect(s,'farm-gargoyle-departure');}
  if (room === 'farm-barn' && !s.found.includes('spider-creature')) {
    const eligible = ['initial'];
    if (q.womanGone) eligible.push('wheelbarrow'); // Both delivery and Singing resolve this milestone.
    if (encounters.towerReached) eligible.push('tower');
    encounters.active = eligible.find(id => !encounters.used.includes(id)) ?? null;
    if (encounters.active) encounters.used.push(encounters.active);
  }
  if (previous === 'farm-basement' && room === 'farm-backyard') q.cellarUnlocked = true;
  if (room === 'farm-study' && !q.metWitch) {
    q.metWitch = true;
    say(s,'Witch',"Oh! I have company! What a lovely surprise!","I was just making a stew. You wouldn't happen to have a bone, would you, dear?");
  }
}

export function finishFarmDialogue(s,after) {
  const q = farm(s);
  if(after==='living-scarecrow'){lottie(s,"Crows can fly to all sorts of places we can't reach! Maybe they can have a look around for us, or even fetch things for us!");effect(s,'farm-crow-explanation');return;}
  if(after==='farm-permission'){q.permission=true;return;}
  if(after==='farm-second-request'){q.secondRequest=true;return;}
  if(after==='farm-gargoyle-away'){q.flightAway=true;return;}
  if (after === 'farm-woman-gone') {
    q.womanGone = true;
    return;
  }
  if (after === 'witch') {
    q.stew = true;
    lottie(s,"That was pretty good! I probably shouldn't ask what else was in it, though.","Oh, look! It's the old factory! I've got some friends over there, too!","Wanna go check it out?");
    effect(s,'farm-stew');
    s.dialogue.after = 'farm-complete';
  } else if (after === 'farm-complete') {
    s.inventory = ['light'];
    q.complete = true;
    s.finished = true;
  }
}

export function farmTargetBounds(s,target) {
  const q = farm(s);
  return target === 'bonnet' && q.windowOpen && !q.bonnetTaken ? meshBonnet : farmTargets[s.room][target][1];
}

function present(s,id) {
  const q = farm(s);
  if (['dog-bone','stick','shawl','wheelbarrow'].includes(id)) return !s.acquired.includes(id);
  if (id === 'gloves-box') return scarecrowPickupVisible(s,'work-gloves') && !s.acquired.includes(id);
  if (Object.hasOwn(outfitPickups,id)) return scarecrowPickupVisible(s,id);
  if (id === 'silk') return silkVisible(s);
  if (id === 'scarecrow') return !s.found.includes('living-scarecrow');
  if(id==='farmhouse-door')return !q.permission;
  if (id === 'gracie') return !q.gracieGone;
  if (id === 'cellar') return !q.cellarUnlocked;
  if (id === 'bonnet') return !q.bonnetTaken;
  if (id === 'bust') return q.bonnetTaken && !s.found.includes('medusa');
  if (id === 'woman') return !q.womanGone;
  if (id === 'nest-mirror') return clearedWoods(q) && !s.acquired.includes('mirror');
  if (id === 'crow' || id === 'distant-tower') return clearedWoods(q);
  if (id === 'witch') return !s.found.includes('witch');
  return true;
}

export function farmInteraction(s,target,mode,selection) {
  const ordinary = sceneryAction(s,target,mode,selection); if(ordinary) return ordinary;
  if (s.dialogue || s.finished) return null;
  if (target === 'environment') return mode === 'eye' && !selection ? {kind:'examine',label:`Examine ${locations[s.room][0]}`} : null;
  const object = farmTargets[s.room][target];
  if (!object || !present(s,target)) return null;
  const concealed = target === 'silk' || target === 'nest-mirror';
  const [name] = concealed ? ['this spot'] : object;
  const tooltip = !concealed;
  if (selection) {
    const opensCabinet = selection.type === 'item' && selection.id === 'crowbar' ||
      selection.type === 'ability' && selection.id === 'banshee';
    if (opensCabinet && ['bust','bonnet'].includes(target)) return null;
    return mode === 'hand' ? {label:`Use on ${name}`,tooltip} : null;
  }
  if (mode === 'eye') return {label:`Examine ${name}`,tooltip};
  if (mode === 'hand') return {label:`Interact with ${name}`,tooltip};
  if (mode === 'talk' && (['gracie','woman','witch','crow','scarecrow'].includes(target) || Object.hasOwn(outfitPickups,target))) return {label:`Talk to ${name}`,tooltip};
  return {kind:'invalid',label:`Talk to ${name}`,tooltip};
}

function request(s) {
  const q = farm(s);
  if (q.shawl) say(s,'Elderly Woman','Thank you, dear. Could you bring me my wheelbarrow as well?');
  else if (q.wheelbarrow) say(s,'Elderly Woman','Thank you, dear. I still need my shawl from the rocking chair.');
  else say(s,'Elderly Woman','Would you fetch my shawl and my wheelbarrow, dear? The shawl’s on the rocking chair. I left the wheelbarrow in the barn.');
}
function takeBonnet(s) {
  farm(s).bonnetTaken = true;
  give(s,'bonnet');
}

export function inspectFarm(s,target,mode,selection) {
  if(sceneryInspect(s,target,mode,selection)) { return ''; }
  if (!farmInteraction(s,target,mode,selection)) return '';
  if (target === 'environment') { say(s,'You',locations[s.room][1]); return ''; }
  const q = farm(s);
  const item = id => selection?.type === 'item' && selection.id === id && s.inventory.includes(id);
  const ability = id => selection?.type === 'ability' && selection.id === id && s.found.includes(id);
  const openCabinet = action => {
    q.cabinet = action;
    lottie(s,action === 'pried' ? "I won't tell if you don't tell!" : 'That lock won’t be bothering anybody again.');
    effect(s,'farm-cabinet-open');
  };
  if(target==='farmhouse-door'){say(s,'You',"We probably shouldn't go inside without permission.");return '';}
  if (selection) {
    if(target==='woman'&&(!q.permission||!s.found.includes('living-scarecrow')||!q.secondRequest)){
      if(!q.permission){speak(s,farmPermission,'farm-permission');}
      else if(s.found.includes('living-scarecrow'))speak(s,farmSecondRequest,'farm-second-request');
      else lottie(s,"Let's find the scarecrow something to wear first.");
      return '';
    }
    if (target === 'gracie' && item('dog-bone')) {
      q.offeredBone = true;
      lottie(s,"Aw, Gracie! What's the matter? You don't want to play with the bone?");
    } else if (target === 'gracie' && (item('stick') || item('toy'))) {
      consume(s,selection.id);
      q.gracieGone = true;
      lottie(s,'There she goes! Have fun, Gracie!');
      effect(s,'farm-gracie-fetch');
    } else if (target === 'bonnet' && ability('skeleton')) {
      takeBonnet(s);
      speak(s,[['Skeleton',"Hey! That's mine!"],['Lottie',"Oh, I'm just borrowing it! Why are you complaining? You've got another one!"]]);
      effect(s,'farm-helping-hand');
    } else if (target === 'cabinet' && !q.cabinet && (ability('banshee') || item('crowbar'))) {
      openCabinet(item('crowbar') ? 'pried' : 'broken');
    } else if (target === 'scarecrow' && Object.hasOwn(outfit,selection.id) && item(selection.id)) {
      const given = q.scarecrowOutfit ??= [];
      if (given.includes(selection.id)) return 'I already gave him those.';
      consume(s,selection.id);
      given.push(selection.id);
      if (Object.keys(outfit).every(id => given.includes(id))) {
        recruit(s,'living-scarecrow',[
          ['Scarecrow',"Hey! What the heck? I can wiggle my toes!"],
          ['Scarecrow',"And this hat… I must admit, it's kind of growing on me."],
          ['Lottie','I think you look lovely!'],
        ]);
      } else lottie(s,outfit[selection.id].thanks);
    } else if (target === 'woman' && (item('shawl') || item('wheelbarrow'))) {
      consume(s,selection.id);
      q[selection.id] = true;
      const arrival = selection.id === 'wheelbarrow' ? 'I pushed it all the way here!' : 'Here’s your shawl.';
      request(s);
      s.dialogue.lines.unshift(['Lottie',arrival]);
      if (q.shawl && q.wheelbarrow) {
        speak(s,[['Lottie',arrival],...farmThanks],'farm-woman-gone');
      }
    } else if (target === 'woman' && ability('siren')) {
      speak(s,[['Lottie','She’s following the song. There goes her little shortcut through the woods.']],'farm-woman-gone');
      effect(s,'farm-hypnosis');
    } else if (target === 'nest-mirror' && ability('living-scarecrow')) {
      give(s,'mirror');
      lottie(s,'Thank you! I’ll look after it.');
      effect(s,'farm-crow-retrieve');
    } else if (target === 'crow' && ability('living-scarecrow') && !q.sawTower) {
      lottie(s,"That crow must have a much better view of the tower than I do.");
    } else if (target === 'distant-tower' && ability('living-scarecrow')) {
      speak(s,[['Lottie','Let’s see what the crow can see.']],'farm-crow-sight');
      effect(s,'farm-crow-sight');
    } else if (target === 'bust' && item('mirror')) {
      const breaksOut = !q.cabinet;
      if (breaksOut) q.cabinet = 'broken';
      consume(s,'mirror');
      recruit(s,'medusa',[
        ['Medusa','Oh my goodness! Thank you! I accidentally looked at myself in the mirror and turned myself to stone!'],
        ['Lottie','You can do that to yourself?'],
        ['Medusa','Apparently! Thankfully, looking into the mirror a second time turns me back.'],
        ['Medusa','That old woman thought I was a decoration! She put a ridiculous bonnet on my head and locked me in here!'],
        ['Lottie','Oh... I think I know where your bonnet went.'],
      ]);
      if (breaksOut) effect(s,'farm-medusa-breakout');
    } else if (target === 'tower' && (ability('troll') || ability('spider-creature'))) {
      if (q.towerAccess) return 'That doesn’t seem to work here.';
      if (!q.sawTower) { lottie(s,"That crow must have a much better view of the tower than I do."); return ''; }
      q.web = ability('spider-creature');
      q.towerAccess = true;
      lottie(s,q.web ? 'A ladder made of silk! I think it’ll hold.' : 'Look at those vines grow! They reach right up to the window. I can climb them!');
      effect(s,'farm-climb');
    } else if (target === 'tower' && ability('gargoyle')) {
      lottie(s,"That window's awfully small! I don't think I could fly through it.");
    } else if (target === 'witch' && item('dog-bone')) {
      if (!s.found.includes('living-scarecrow')) {
        lottie(s,'I should go back for my friend the scarecrow before we have supper.');
        return '';
      }
      consume(s,'dog-bone');
      recruit(s,'witch',[
        ['Witch',"Wonderful! That's exactly what my stew was missing!"],
        ['Lottie',"What's in the stew?"],
        ['Witch',"Oh, sweetheart. You're probably better off not knowing."],
      ]);
    } else return 'That doesn’t seem to work here.';
    return '';
  }
  if (target === 'gloves-box') {
    if (mode === 'hand') give(s,target);
    lottie(s,'A little box. Something soft rustles inside.');
    return '';
  }
  if (Object.hasOwn(outfitPickups,target)) {
    if (mode === 'hand') give(s,target);
    lottie(s,outfitPickups[target][mode]);
    return '';
  }
  if (target === 'scarecrow') {
    lottie(s,scarecrowClue(s));
    return '';
  }
  if (mode === 'eye') {
    const descriptions = {
      gracie:'I think Gracie wants to play!',
      cabinet:q.cabinet ? 'The cabinet stands open.' : "It's locked, but there's enough room between the wires to reach inside.",
      bonnet:"That's a pretty little hat. If only we could reach it!",
      'farm-window':"That little window opens right beside the cabinet. I bet it gets awfully drafty down here!",
      bust:'Eek! Now I know why that old lady put a bonnet on it!',
      silk:'A thread quivers in the draft.',
      crow:q.sawTower ? 'I wonder if that crow knows anything interesting.' : "That crow must have a much better view of the tower than I do.",
      'distant-tower':"That crow must have a much better view of the tower than I do.",
      tower:q.towerAccess ? 'Let’s see who’s living in the tower.' : "Those vines don't reach the window yet.",
    };
    lottie(s,descriptions[target] ?? `I take a closer look at the ${farmTargets[s.room][target][0].toLowerCase()}.`);
  } else if (target === 'woman') {
    if(!q.permission)speak(s,farmPermission,'farm-permission');
    else if(!s.found.includes('living-scarecrow'))lottie(s,"Let's find the scarecrow something to wear first.");
    else if(!q.secondRequest)speak(s,farmSecondRequest,'farm-second-request');
    else request(s);
  }
  else if (target === 'gracie') {
    if (mode === 'talk') lottie(s,'Oh, Gracie! I heard you!');
    else speak(s,[['Gracie','Bark!'],['Lottie','Careful, Gracie! You’ll knock me over!']]);
    effect(s,'farm-gracie-play');
  } else if (target === 'crow' && mode === 'hand' && !selection) {
    say(s,'Crow','Caw!');
    effect(s,'crow-caw');
  } else if (target === 'cellar') lottie(s,"It's locked! Maybe we can open it from the inside.");
  else if (target === 'witch') say(s,'Witch','Do you have a bone for the stew, dear?');
  else if (target === 'silk' && mode === 'hand') recruit(s,'spider-creature',[
    ['Spider',"Hey, Lottie! How've you been?"],
    ['Lottie',"Pretty good! I've been visiting my friends. I just came from the church!"],
    ['Spider','Did you go through the cemetery? My cousin Larry lives in the mausoleum.'],
    ['Lottie','Oh! I saw him!'],
    ['Spider','That guy owes me money!'],
  ]);
  else if (target === 'farm-window' && mode === 'hand' && !q.windowOpen) {
    q.windowOpen = true;
    lottie(s,q.bonnetTaken ? 'Brr! It really is drafty.' : 'Look at that gust! It blew the bonnet right over to the wire.');
    if (!q.bonnetTaken) effect(s,'farm-window-gust');
  } else if (target === 'bonnet' && mode === 'hand' && (q.windowOpen || q.cabinet)) {
    takeBonnet(s);
    lottie(s,'Got it!');
  } else if (target === 'bonnet' && mode === 'hand') lottie(s,'I can’t quite reach it.');
  else if (['dog-bone','stick','shawl','wheelbarrow'].includes(target) && mode === 'hand') {
    give(s,target);
    lottie(s,`I’ll take the ${chapterFourItems[target][0].toLowerCase()}.`);
  } else return 'That doesn’t seem to work here.';
  return '';
}

export function closeCrowSight(s) {
  if (s.dialogue?.sceneEffect !== 'farm-crow-sight') return;
  const q = farm(s);
  s.dialogue = null;
  if (q.sawTower) return;
  q.sawTower = true;
  lottie(s,"Wait a minute! Somebody actually lives in that old tower? Who would want to live way up there? Come on, let's go see!");
}

export function hintFarm(s) {
  const q = farm(s);
  const has = id => s.inventory.includes(id);
  const found = id => s.found.includes(id);
  let text;
  const crowClue=()=>progressiveClue(s,'four-crow','I wonder if that crow knows anything interesting.',"That crow must have a much better view of the tower than I do.");
  if (s.room === 'farm-study' && !q.complete) text = !has('dog-bone') ? 'Didn’t Gracie drop a bone earlier?'
    : !found('living-scarecrow') ? 'Let’s go back for the scarecrow before we have supper.'
    : 'The Witch needs a bone for her stew. We have just the thing!';
  else if (s.room === 'farm-tower' && !q.towerAccess && !q.sawTower) text = found('living-scarecrow')
    ? crowClue() : scarecrowClue(s);
  else if (s.room === 'farm-tower' && !q.towerAccess) text = progressiveClue(s,'four-climb',"Those vines don't reach the window yet.","Regeneration might help those vines grow a little taller.");
  else if (s.room === 'farm-woods' && q.womanGone && !found('living-scarecrow')) text = scarecrowClue(s);
  else if (s.room === 'farm-woods' && q.womanGone) text = q.sawTower ? 'We should go see who’s living in that old tower!' : crowClue();
  else if(!q.permission)text='Let’s speak with the old woman on the woodland path before going inside.';
  else if(s.room==='farm-woods'&&!found('living-scarecrow'))text=scarecrowClue(s);
  else if(s.room==='farm-woods'&&!q.secondRequest)text='Let’s tell her we helped the scarecrow!';
  else if (s.room === 'farm-woods') text = !q.shawl ? has('shawl') ? 'We have her shawl. Let’s give it to her!' : 'Maybe we should find her shawl in the farmhouse.' : has('wheelbarrow') ? 'Let’s bring her the wheelbarrow.' : 'We still need to find her wheelbarrow in the barn!';
  else if (s.room === 'farm-basement' && !q.bonnetTaken) text = q.windowOpen ? 'Try the bonnet against the cabinet wire.' : 'That little window is awfully close to the cabinet…';
  else if (has('gloves-box') && !found('living-scarecrow')) text = 'A little box. Something soft rustles inside.';
  else if (s.room === 'farm-road' && !found('living-scarecrow')) text = has('bonnet') ? 'Should we see how that bonnet fits on the scarecrow?' : 'I still think that scarecrow is missing something.';
  else if (!q.gracieGone && ['farm-porch','farm-backyard'].includes(s.room)) text = has('stick') || has('toy') ? 'Let’s give Gracie something to play with!' : q.offeredBone ? 'Gracie doesn’t want her bone. Maybe we could find something else for her to play with!' : 'Maybe there’s something Gracie would like to fetch out back.';
  else if (!found('living-scarecrow')) text = scarecrowClue(s);
  else if (!q.womanGone) text = 'Let’s follow the path from the backyard.';
  else if (!q.complete) text = q.sawTower || q.towerAccess
    ? 'Let’s see who’s living in the tower.' : crowClue();
  else text = 'I wonder who’ll be waiting for us at the factory.';
  lottie(s,text);
  s.dialogue.hint = true;
  return text;
}
