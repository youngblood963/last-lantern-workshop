import {sceneryAction, sceneryInspect} from "./environmental-interactions.mjs?v=final-playtest-1";
import { speak, give, consume } from './progress.mjs';

export const chapterTwoMonsters = ['undertaker','werewolf','skeleton','zombie'];
export const cemetery = s => s.story.cemetery ??= {};
// Migrate only credible legacy evidence, never fabricate a collected monster or item.
export function restoreCemetery(s) {
  if(s.chapter!==2)return;
  const q=cemetery(s);
  if(q.rework===2)return;
  const shovel=s.acquired.includes('shovel')||s.inventory.includes('shovel');
  if(shovel||q.excavated||s.found.includes('undertaker')){q.treeCleared=true;q.shedUnlocked=true;}
  if(s.found.includes('undertaker')){q.memory=true;q.ointmentApproved=true;q.borrowed=false;}
  if(s.acquired.includes('treatment')||s.inventory.includes('treatment')||q.cured||s.found.includes('werewolf')){
    q.legacyTinProof=true;q.memory=true;q.wolf=true;
  }
  // A player who dug the grave in the earlier version can continue without reacquiring the shovel.
  if(q.excavated){q.memory=true;q.treeCleared=true;q.shedUnlocked=true;}
  if(q.borrowed){q.memory=true;q.metUndertaker=true;}
  q.rework=2;
}
export const ointmentApproved=s=>Boolean(cemetery(s).ointmentApproved||s.found.includes('undertaker'));
export const undertakerIntro=[
 ['Undertaker','What are you doing in my house?'],
 ['Lottie',"Oh! I'm terribly sorry. I was looking for something to help an injured friend. He's got a rather unfortunate skin condition..."],
 ['Undertaker','Hmm... I might have something that could help. Now, where did I put it?'],
 ['Undertaker',"Oh dear... I really hope I didn't... No, surely I couldn't have..."]
];
export const undertakerReturn=[
 ['Lottie','Is this what you were looking for?'],
 ['Undertaker','Why, yes! Where on earth did you find it?'],
 ['Lottie','Ohhh... around...'],
 ['Undertaker',"Well, I'm grateful you found it. You're welcome to keep it. I hope it helps your friend."],
 ['Lottie','Would you like to come along? You certainly know a lot about dead things!'],
 ['Undertaker',"Well, I suppose the dead aren't going anywhere."]
];
export const undertakerShedClue="The shovel is in the gravedigger's shed, beyond the old burial grounds behind the cottage.";
export function finishChapterTwoDialogue(s,after){
 const q=cemetery(s);
 if(after==='undertaker-memory'){
  q.memory=true;
 }
 if(after==='undertaker'){
  q.ointmentApproved=true;q.borrowed=false;consume(s,'shovel');
  line(s,'Undertaker',"Alright, Teddy. Come along, old friend. It's time we were off.");s.dialogue.sceneEffect='undertaker-reveal';
 }
}
export const chapterTwoRooms = {
  'cemetery-entrance':['Cemetery Entrance',1672/941,['street','graveyard'],'Ivy clings to the iron gate. Someone has gone to a lot of trouble to keep the dead in.'],
  graveyard:['Ash Cemetery',1672/941,['cemetery-entrance','cottage-front','mausoleum','meadow'],'The headstones lean every which way, like a crowd trying to hear a secret.'],
  'cottage-front':['Cottage',1670/941,['graveyard','cottage-rear','cottage-interior'],'The porch boards creak all by themselves. How considerate.'],
  'cottage-rear':['Behind the Cottage',1670/942,['cottage-front','burial-grounds','cottage-interior'],'Someone has stacked the firewood rather neatly for a place this gloomy.'],
  'burial-grounds':['Old Burial Grounds',1672/941,['cottage-rear','gravedigger-shed'],'Moonlight finds the crooked stones along the old burial path.'],
  'gravedigger-shed':['Gravedigger’s Shed',1672/941,['burial-grounds','gravedigger-shed-interior'],'The little shed is weathered by years of cemetery winters.'],
  'gravedigger-shed-interior':['Inside the Gravedigger’s Shed',1672/941,['gravedigger-shed'],'Old tools and ropes line the walls; the air smells of damp wood.'],
  'cottage-interior':['Inside the Cottage',1670/941,['cottage-front','cottage-rear'],'The fire smells of old wood and the room smells of coffee. Somebody’s been up a while.'],
  mausoleum:['Mausoleum',1672/941,['graveyard'],'Stone angels watch the room. None of them seem in any hurry to look away.'],
  meadow:['Meadow',1672/941,['graveyard','cathedral-exterior'],'The hedges rustle even when the wind stops.'],
  casket:['Open Casket',1536/1024,['graveyard'],'There’s an awful lot of room in here for someone who’s already lying down.'],
};
export const chapterTwoExits = {
  'cemetery-entrance':{street:['down',[35,86,30,14]],graveyard:['up',[32,15,37,59]]},
  graveyard:{'cemetery-entrance':['left',[1,12,24,48]],'cottage-front':['right',[80,18,20,31]],mausoleum:['up',[47,12,17,31]],meadow:['down',[26,88,44,12]]},
  'cottage-front':{graveyard:['down',[34,90,34,10]],'cottage-rear':['right',[87,58,13,24]],'cottage-interior':['up',[43,42,18,25]]},
  'cottage-rear':{'cottage-front':['left',[0,59,16,25]],'burial-grounds':['down',[40,88,24,12]],'cottage-interior':['up',[69,43,12,31]]},
  'burial-grounds':{'cottage-rear':['down',[39,89,23,11]],'gravedigger-shed':['up',[53,23,12,14]]},
  'gravedigger-shed':{'burial-grounds':['down',[38,89,25,11]],'gravedigger-shed-interior':['up',[66,35,15,34]]},
  'gravedigger-shed-interior':{'gravedigger-shed':['left',[2,67,12,22]]},
  'cottage-interior':{'cottage-front':['down',[42,87,29,13]],'cottage-rear':['up',[46,25,10,40]]},
  mausoleum:{graveyard:['up',[60,17,15,31]]},
  meadow:{graveyard:['down',[35,88,30,12]],'cathedral-exterior':['right',[75,28,20,40]]},
  casket:{graveyard:['down',[35,86,30,14]]},
};

export const cottageSideExits = {
  'cottage-front':['cottage-rear',['left',[0,57,16,25]]],
  'cottage-rear':['cottage-front',['right',[85,59,15,25]]],
};

const items = {
  toy:['Squeaky Toy','A battered little toy that squeaks when pressed.'],
  'cottage-key':['Cottage Key','A small iron key with a worn bow.'],
  axe:['Axe','A sturdy woodcutting axe, sharp enough to clear fallen branches.'],
  shovel:['Undertaker’s Shovel','A heavy shovel with a well-worn handle.'],
  ointment:['Ointment Tin','The tin from the Undertaker’s memory.'],
  nightshade:['Nightshade','A sprig from the mausoleum window.'],
  tonic:['Empty Tonic Container','An empty glass bottle with a cork.'],
  treatment:['Flea Treatment','A bottle of the cottage book’s strange tonic.'],
  toe:['Toe Bone','A little bone from a very little toe.'],
  rib:['Rib','A curved, weathered bone.'],
  jaw:['Jawbone','It still has most of its teeth.'],
  bones:['Pile of Bones','Three bones that look as though they belong together.'],
  crowbar:['Crowbar','A sturdy iron bar with a hooked end.'],
};
export const chapterTwoItems = items;
export const chapterTwoRecipes = [
  {parts:['jaw','rib','toe'],result:'bones'},
  {parts:['nightshade','ointment','tonic'],result:'treatment',recipe:true},
];
export const chapterTwoBios = {
  undertaker:['Undertaker','undertaker-true','Last Memory','Reveals a memory held by an object.','He knows the dead better than most people know the living.','Quiet and a hot cup','Misplaced tools','Undertaker’s Cottage','Oh, alright.'],
  werewolf:['Werewolf','werewolf-well','Razor Claws','Slashes through thick brambles.','He sounds much scarier when he’s itchy.','Squeaky toys','Fleas','Werewolf’s Meadow','That feels better.'],
  skeleton:['Skeleton','skeleton','Helping Hand','Detaches an arm to reach distant or barred places.','He was missing a few bits. He still managed to make an entrance.','A good audience','Losing his jaw','Ash Cemetery','Need a hand?'],
  zombie:['Zombie','zombie','Rot','Decays organic obstacles such as wood and vines.','He waited a long time for someone to open the lid.','Fresh air','Tight lids','Mausoleum','Air. Finally.'],
};

export const livingDollDepartureLine = "Wait! We can't leave yet. I promised my little friend in the bedroom we'd take her with us.";
export function chapterOneDepartureReady(s) {
  return Boolean(s.story.chapterOneComplete || s.story.endingReady || (s.finished && s.inventory.includes('key')));
}
export function hasChapterOneRecruits(s) {
  return ['living-doll','monster-under-the-bed'].every(id => s.found.includes(id));
}
export function canEnterChapterTwo(s) {
  return chapterOneDepartureReady(s) && hasChapterOneRecruits(s);
}
// The key makes leaving an available objective, not permission to bypass either recruit.
export function requestChapterOneDeparture(s) {
  if (s.chapter !== 1 || s.tutorial || s.dialogue || !chapterOneDepartureReady(s)) return false;
  if (canEnterChapterTwo(s)) return true;
  if (!s.found.includes('living-doll')) speak(s,[['Lottie',livingDollDepartureLine]]);
  else speak(s,[['Lottie','The dust under the bed isn’t alone.']]);
  return false;
}
export function chapterTwoExitAllowed(s, room) {
  if (room === 'cemetery-entrance' && s.room === 'street') return canEnterChapterTwo(s);
  if (room === 'graveyard' && s.room === 'cemetery-entrance') return Boolean(cemetery(s).gate);
  if (room === 'cottage-interior' || (s.room==='cottage-interior'&&room==='cottage-rear')) return Boolean(cemetery(s).door);
  if (room === 'cathedral-exterior' && s.room === 'meadow') return Boolean(cemetery(s).hedge);
  if(room==='gravedigger-shed'&&s.room==='burial-grounds')return Boolean(cemetery(s).treeCleared);
  if(room==='gravedigger-shed-interior')return Boolean(cemetery(s).shedUnlocked);
  if (room === 'casket') return Boolean(cemetery(s).excavated);
  return true;
}

function line(s, speaker, ...lines) { speak(s, lines.map(text => [speaker,text])); }
function lottie(s,...lines) { line(s,'Lottie',...lines); }
function recruit(s,id) { if (!s.found.includes(id)) s.found.push(id); }

export function enterChapterTwoRoom(s, room) {
  const q = cemetery(s);restoreCemetery(s);
  if (room === 'graveyard' && !q.introduced) {
    q.introduced = true;
    if (!q.wolf && !q.cured) lottie(s,"I've got a friend out here. He's hairy and he sounds angry even when he's happy.",
      'Try the meadow. If you hear growling, that’s probably him.');
  }
  if (room !== 'mausoleum') { q.zombieActive = 0; return; }
  q.zombieActive = 0;
  if (q.coffin || s.found.includes('zombie')) return;
  const encounters = q.zombieEncounters ??= {
    seen: q.zombieStage ? [q.zombieStage] : [],
    spent: q.zombieStage && s.acquired.includes('crowbar') ? [q.zombieStage] : [],
  };
  const eligible = [1,...(s.acquired.includes('nightshade') ? [2] : []),...(q.cured ? [3] : [])];
  // Do not jump directly to a later milestone when several are eligible.
  // A discovery without the crowbar is a preview, not a spent chance.
  const armed = s.inventory.includes('crowbar');
  const stage = eligible.find(id => !encounters.seen.includes(id)) ??
    (armed ? eligible.find(id => !encounters.spent.includes(id)) : undefined);
  if (stage) {
    if (!encounters.seen.includes(stage)) encounters.seen.push(stage);
    if (armed && !encounters.spent.includes(stage)) encounters.spent.push(stage);
    q.zombieActive = q.zombieStage = stage;
    q.zombieExpired = false;
  } else if (encounters.spent.length === 3) q.zombieExpired = true;
}

export const teddyBounds = [79.5,71,10.5,12];
export const teddyAtCottage = s => !s.found.includes('undertaker');

const objects = {
  'cemetery-entrance':{gate:['Cemetery Gate',[31,15,39,61]],toy:['Squeaky Toy',[80,78,7,9]],toe:['Toe Bone',[12,84,6,7]]},
  graveyard:{grave:['Grave',[49,55,24,31]]},
  'cottage-front':{'cottage-door':['Cottage Door',[43,42,18,25]]},
  'cottage-rear':{rib:['Rib',[25,82,6,8]],axe:['Axe',[26,68,9,13]]},
  'burial-grounds':{'fallen-tree':['Fallen Tree',[20,37,67,39]],'old-monument':['Weathered Monument',[5,18,16,42]],'chopped-timber':['Chopped Timber',[69,47,24,27]]},
  'gravedigger-shed':{'shed-door':['Shed Door',[65,30,15,42]],'shed-opening':['Broken Opening',[34,64,13,15]],'shed-window':['Small Window',[44,34,12,20]]},
  'gravedigger-shed-interior':{shovel:['Shovel',[54,34,22,57]],'shed-latch':['Door Latch',[10,48,7,13]],'cottage-toolbox':['Toolbox',[27,43,20,15]],crowbar:['Crowbar',[48,44,42,25]],'shed-workbench':['Workbench',[23,59,25,23]],'shed-tools':['Garden Tools',[76,33,19,44]]},
  'cottage-interior':{undertaker:['Undertaker',[57,33,19,54]],recipe:['Cottage Book',[3,61,14,13]],tonic:['Tonic Container',[35,38,8,11]],teddy:['Teddy',teddyBounds]},
  mausoleum:{'dark-floor':['Under the Stone Bench',[16,61,15,12]],'cottage-key':['Cottage Key',[19,62,10,10]],nightshade:['Nightshade',[5,38,12,35]],coffin:['Sarcophagus',[37,50,37,26]]},
  meadow:{wolf:['Bushes',[48,37,17,46]],hedge:['Hedge',[65,25,23,48]],jaw:['Jawbone',[14,79,8,7]]},
  casket:{'casket-worm':['Worm',[9,54,9,9]],ointment:['Ointment Tin',[21,67,8,10]],remains:['Skeleton',[36,16,58,69]]},
};
export const chapterTwoTargets = room => objects[room] ?? {};
const pickup = new Set(['toy','toe','rib','crowbar','tonic','cottage-key','nightshade','jaw','ointment','axe','shovel']);
const available = (s,id) => {
  const q = cemetery(s);
  if (pickup.has(id) && s.acquired.includes(id)) return false;
  if(id==='axe'&&q.treeCleared)return false;
  if(id==='fallen-tree')return !q.treeCleared;
  if(id==='chopped-timber')return Boolean(q.treeCleared);
  if(id==='shed-opening')return !q.shedUnlocked;
  if(id==='shed-latch')return !q.shedUnlocked;
  if (id === 'casket-worm') return q.excavated && !q.casketWorm;
  if (id === 'cottage-key') return q.keyLit && !q.door;
  if (id === 'hedge') return !q.hedge;
  if (id === 'dark-floor' && (q.keyLit || q.door || s.acquired.includes('cottage-key'))) return false;
  if (id === 'ointment') return q.excavated;
  if (id === 'remains') return !s.found.includes('skeleton');
  if (id === 'teddy') return teddyAtCottage(s);
  if (id === 'undertaker') return !s.found.includes(id);
  if (id === 'wolf') return !q.cured;
  return true;
};
export function chapterTwoInteraction(s,target,mode,selection) {
  const ordinary = sceneryAction(s,target,mode,selection); if(ordinary) return ordinary;
  if (s.dialogue) return null;
  if (target === 'environment') return mode === 'eye' && !selection ? {kind:'examine',label:`Examine ${chapterTwoRooms[s.room][0]}`} : null;
  const object = chapterTwoTargets(s.room)[target];
  if (target === 'dark-floor' && selection?.id === 'light' && mode === 'hand' && object && available(s,target)) return {label:'Shine Flashlight Under the Bench'};
  if (!object || !available(s,target)) return null;
  const name = target === 'wolf' && cemetery(s).wolf ? 'Werewolf' : object[0];
  if (selection && mode === 'hand') return {label:`Use on ${name}`};
  if (mode === 'eye') return {label:`Examine ${name}`};
  if (mode === 'talk' && target === 'teddy') return {kind:'invalid',label:'Talk to Teddy'};
  if (mode === 'hand' && target === 'teddy') return {label:'Pet Teddy'};
  if (mode === 'talk' && ['wolf','undertaker','remains'].includes(target)) return {label:`Talk to ${name}`};
  if (mode === 'hand' && target === 'casket-worm' && !selection) return {label:'Pick up Worm'};
  if (mode === 'hand' && (pickup.has(target) || ['grave','coffin','fallen-tree','shed-opening','shed-door','shed-latch','cottage-toolbox','old-monument','chopped-timber','shed-window','shed-workbench','shed-tools'].includes(target))) return {label:pickup.has(target) ? `Pick up ${name}` : `Inspect ${name}`};
  return null;
}

export function inspectChapterTwo(s,target,mode,selection) {
  if(sceneryInspect(s,target,mode,selection)) { return ''; }
  if (!chapterTwoInteraction(s,target,mode,selection)) return '';
  if (target === 'environment') {
    line(s,'You',chapterTwoRooms[s.room][3]);
    return '';
  }
  const q = cemetery(s);
  const use = (id,type='item') => mode === 'hand' && selection?.id === id && selection.type === type &&
    (type === 'item' ? s.inventory : s.found).includes(id);
  const effect = name => { s.dialogue.sceneEffect = name; };
  const reveal = () => {
    const toy = use('toy');
    if (toy) consume(s,'toy');
    q.wolf = true;
    line(s,'Werewolf',toy ? 'Squeak that again. Wait, is that for me?' : 'Agh! Put that light down before I eat it!',
      'I can’t stop scratching. How am I supposed to scare anybody like this?');
    if (!toy) effect('wolf-startle');
    s.dialogue.lines.push(['Lottie',"Hehehe... He's got little friends living on him!"],['Lottie','Aww... maybe we can help him?']);
  };
  if (target === 'recipe' && mode === 'eye' && !selection) {
    q.recipe = true; line(s,'You','A page called Flea Treatment shows a nightshade sprig and an ointment tin beside an empty tonic bottle.');
  } else if (target === 'gate' && !q.gate && use('key')) {
    consume(s,'key'); q.gate = true; lottie(s,'It fits! Come on. They’ve had all night to get ready for us.');
  } else if (target === 'cottage-door' && !q.door && (use('cottage-key') || use('shadow-creature','ability'))) {
    q.door = true; consume(s,'cottage-key');
    lottie(s,use('shadow-creature','ability') ? 'Right through the keyhole. I wish I could do that.' : 'Click! That was easier than knocking.');
    if (use('shadow-creature','ability')) effect('shadow-keyhole');
  } else if (target === 'dark-floor' && use('light') && !q.door) {
    q.keyLit = true; line(s,'You','Something metal catches the beam beneath the bench.');
  } else if(target==='fallen-tree'&&use('axe')&&!q.treeCleared){
    q.treeCleared=true;consume(s,'axe');line(s,'You','The branches are cut back. The path is clear.');effect('cemetery-chop');
  } else if(target==='shed-opening'&&(use('living-doll','ability')||use('mumbles','ability')||use('monster-under-the-bed','ability'))){
    s.room='gravedigger-shed-interior';
    line(s,'You',selection.id==='monster-under-the-bed'?'We burrowed beneath the damaged boards. The latch is within reach.':'We made it inside. The latch is within reach.');effect(selection.id==='living-doll'?'doll-shed':selection.id==='mumbles'?'mumbles-shed':'shed-entry');
  } else if(target==='shed-latch'&&mode==='hand'&&!selection){
    q.shedUnlocked=true;line(s,'You','The latch slides aside. The door is unlocked.');
  } else if(target==='undertaker'&&use('ointment')&&q.memory){
    speak(s,undertakerReturn,'undertaker');
  } else if(target==='undertaker'&&use('shovel')){
    line(s,'You','The shovel belongs in the shed. The Undertaker was looking for the ointment.');
  } else if (target === 'grave' && use('undertaker','ability') && q.memory) {
    lottie(s,'There it is again! Watch what falls.'); effect('last-memory');
  } else if (target === 'grave' && q.memory && !q.excavated && (use('shovel') || (s.acquired.includes('shovel')&&use('monster-under-the-bed','ability')))) {
    q.excavated = true; lottie(s,'Ooh! There’s a casket. Let’s see who’s home.');
    if (selection.type === 'ability') effect('cemetery-dig');
    s.dialogue.after = 'open-casket';
  } else if (target === 'grave' && q.excavated && mode === 'hand' && !selection) {
    s.room = 'casket';
  } else if (target === 'remains' && use('bones') && !s.found.includes('skeleton')) {
    consume(s,'bones'); recruit(s,'skeleton'); s.room = 'graveyard'; line(s,'Skeleton','There you are! I was starting to fall to pieces.');
    effect('skeleton-reveal');
  } else if (target === 'coffin' && use('crowbar') && q.zombieActive && !q.coffin) {
    q.coffin = true; q.zombieActive = 0; recruit(s,'zombie'); line(s,'Zombie','Air. Finally.');
    effect('zombie-reveal');
  } else if (target === 'wolf' && !q.wolf && (use('light') || use('toy'))) reveal();
  else if (target === 'wolf' && q.wolf && use('toy')) {
    consume(s,'toy'); line(s,'Werewolf','I’m keeping that. Tell anyone and I’ll deny it.');
  } else if (target === 'wolf' && q.wolf && !q.cured && use('treatment')) {
    if(!s.found.includes('undertaker'))return 'We should return to the Undertaker before using the treatment.';
    consume(s,'treatment'); q.cured = true; recruit(s,'werewolf'); line(s,'Werewolf','They’re gone! I can stand still again. Need me to tear anything up?');
    effect('werewolf-recruit');
  } else if (target === 'hedge' && !q.hedge && use('werewolf','ability')) {
    if (!s.found.includes('undertaker')) return undertakerReminder(q);
    else {
      q.hedge = true; q.zombieActive = 0; // Opening the path does not spend unvisited encounters.
      lottie(s,'Look at that! A path. I wonder who’s waiting on the other side.');
      effect('razor-claws');
    }
  } else if (!selection && target === 'undertaker' && mode === 'talk' && q.legacyTinProof && !s.found.includes('undertaker')) {
    speak(s,[['Undertaker','You found it! I suppose I owe you a favor.'],undertakerReturn[4],undertakerReturn[5]],'undertaker');
  } else if (target === 'grave' && (use('shovel') || use('monster-under-the-bed','ability'))) {
    return !q.memory?'Which bit of dirt are we digging up? Maybe the Undertaker knows.':'We ought to retrieve the shovel from the shed first.';
  } else if(!selection&&mode==='hand'&&['fallen-tree','shed-door','shed-opening','old-monument','chopped-timber','shed-window','shed-workbench','shed-tools','cottage-toolbox'].includes(target)){
    const messages={'fallen-tree':'These branches are too thick to break by hand.','shed-door':q.shedUnlocked?'The door is unlocked.':'The door is locked from the inside.','shed-opening':'The opening is too narrow for my hand.','old-monument':'The carved stone is cold and weathered.','chopped-timber':'The cut branches are safely out of the path.','shed-window':'The small window is firmly shut.','shed-workbench':'The ordinary tools can stay here.','shed-tools':'Useful for gardening, but nothing we need just now.','cottage-toolbox':'The toolbox has a hinged lid.'};
    line(s,'You',messages[target]);
  } else if (!selection && target === 'teddy' && mode === 'hand') {
    if (!q.teddyPetted) {
      q.teddyPetted = true;
      speak(s,[['Teddy','Purrrrrr...'],['Lottie','Good kitty.']]);
      effect('teddy-purr');
    } else if (!q.teddyWarned) {
      q.teddyWarned = true;
      speak(s,[['Teddy','Purrrrrr...'],['Undertaker',"Oh, I'd be careful around Teddy. I think he might have fleas again."]]);
      effect('teddy-purr');
    } else {
      line(s,'Teddy','Purrrrrr...');
      effect('teddy-purr');
    }
  } else if (!selection && target === 'teddy' && mode === 'eye') {
    line(s,'You','What a fluffy little cat! He looks quite comfortable.');
  } else if (!selection && mode === 'hand' && target === 'casket-worm') {
    q.casketWorm = true; s.inventory.push('worm');
    lottie(s,'Aww, he’s adorable! A little slimy, but adorable.');
  } else if (!selection && mode === 'hand' && target==='shovel') {
    give(s,'shovel');if(s.found.includes('living-doll'))line(s,'Living Doll','Here’s the shovel. It’s bigger than it looked.');else line(s,'You','I’ll take the shovel.');
  } else if (!selection && mode === 'hand' && pickup.has(target)) {
    give(s,target); line(s,'You',`I’ll take the ${items[target][0].toLowerCase()}.`);
  } else if (!selection && target === 'wolf' && mode === 'talk') line(s,'Werewolf',q.cured ? 'It’s good to be able to think again.' : q.wolf ? 'I’m still itching!' : 'Grrrr...');
  else if (!selection && target === 'undertaker' && mode === 'talk') {
    if(!q.wolf&&!q.cured&&!q.legacyTinProof){line(s,'You','Perhaps we should find out what is bothering the friend in the meadow first.');}
    else if(!q.memory){q.metUndertaker=true;speak(s,undertakerIntro,'undertaker-memory');}
    else if(s.inventory.includes('ointment')){line(s,'Undertaker','Any luck at the grave?');}
    else if(!s.acquired.includes('shovel')){line(s,'Undertaker','Any luck at the grave?');s.dialogue.sceneEffect='last-memory';}
    else {line(s,'Undertaker','Any luck at the grave?');if(!q.excavated)s.dialogue.sceneEffect='last-memory';}
  }
  else if (!selection && target === 'remains' && mode === 'talk') line(s,'You','Well, you’re a good listener. I’ll give you that.');
  else if (!selection && target === 'coffin') line(s,'You',q.coffin ? 'The lid is open.' : 'An old stone lid seals the sarcophagus.');
  else if (!selection && mode === 'eye') {
    const descriptions = {'fallen-tree':'A fallen tree is blocking the path. I might be able to clear some of these branches.','shed-door':q.shedUnlocked?'The door is unlocked.':'The old wooden door is fastened on the inside.','shed-opening':'A low gap in the broken boards leads inside. Something very small could fit.','shed-latch':'The latch can be lifted from here.','old-monument':'Moss obscures the old inscription.','chopped-timber':'The cut branches no longer block the path.','shed-window':'Dust clouds the little window.','shed-workbench':'The old workbench supports a sturdy toolbox.','shed-tools':'Rakes and garden tools lean against the wall.','cottage-toolbox':'A battered toolbox rests on the workbench.','axe':'An old axe rests beside the woodpile.','shovel':'A sturdy shovel leans against the wall.','dark-floor':q.keyLit ? 'The light reaches beneath the stone bench.' : "It's too dark beneath the bench to see anything clearly.",gate:q.gate ? 'The gate stands open.' : 'The iron lock has a familiar symbol.',grave:q.excavated ? 'The casket is open below.' : 'The soil here is freshly turned.','cottage-door':q.door ? 'The door is unlocked.' : 'An old iron lock holds it shut.',wolf:q.wolf ? 'That fur looks like it could hide a hundred fleas.' : 'Two eyes stare back from the bushes.',hedge:q.hedge ? 'A passage leads onward.' : 'Thick brambles choke the arch.',remains:'Dust has settled over the bones. It looks like someone is taking their rest very seriously.'};
    line(s,'You',descriptions[target] ?? `I take a closer look at the ${objects[s.room][target][0].toLowerCase()}.`);
  } else return 'That doesn’t seem to work here.';
  return '';
}

function undertakerReminder(q) {return 'We should return the ointment to the Undertaker.';}
export function hintChapterTwo(s) {
 if(s.dialogue||s.finished)return;
 const q=cemetery(s),has=id=>s.inventory.includes(id),found=id=>s.found.includes(id);
 const stages=[
 [q.hedge,'The path’s open. I wonder if whatever’s next has teeth.'],
 [!q.gate,'Does that mark on the gate look like anything we’ve brought along?'],
 [!q.wolf&&!q.cured,'My hairy friend was growling in the meadow. I bet he’d notice a little noise or a light.'],
 [!q.door,has('cottage-key')?'That little key looks like it belongs to a little door.':q.keyLit?'Did you leave something shiny under that stone bench?':s.room==='cottage-front'?"The cottage door seems to be locked. I wonder if there's a key around here?":'It’s awfully dark beneath the stone bench in the mausoleum.'],
 [!q.memory,'Let’s ask the Undertaker about our itchy friend.'],
 [!q.legacyTinProof&&!q.excavated&&!q.treeCleared&&!has('axe'),'The axe by the woodpile might help clear the old burial path.'],
 [!q.legacyTinProof&&!q.excavated&&!q.treeCleared,'Try the axe on those fallen branches behind the cottage.'],
 [!q.legacyTinProof&&!q.excavated&&!s.acquired.includes('shovel')&&!q.shedUnlocked,'The shed has a little opening in the wall. One of our little friends might fit.'],
 [!q.legacyTinProof&&!q.excavated&&!s.acquired.includes('shovel'),'The shovel is inside the shed. The latch can be opened from within.'],
 [!q.legacyTinProof&&!q.excavated,'Remember where the tin fell? The dirt still looks soft there.'],
 [!s.acquired.includes('ointment')&&!q.legacyTinProof,'That casket’s awfully roomy. I wonder what else fell in.'],
 [!found('undertaker'),undertakerReminder(q)],
 [!q.cured&&!has('treatment')&&!q.recipe,'There’s a book in the cottage. Maybe it knows what to do about all that scratching.'],
 [!q.cured&&!has('treatment')&&!has('nightshade'),'Didn’t the book show a sprig? I thought I saw one by the mausoleum window.'],
 [!q.cured&&!has('treatment')&&!has('tonic'),'All that goo needs somewhere to go. Perhaps the Undertaker has an empty bottle.'],
 [!q.cured&&!has('treatment'),'The book put those things on the same page. I wonder how they’d get along in the same bottle.'],
 [!q.cured,'My hairy friend’s still scratching. I bet he’d like what you’ve made.'],
 [true,'Those brambles are awfully smug for something made of twigs. I wonder what our hairy friend thinks.']];
 const selected=stages.find(([ok])=>ok)[1];
 if(['Let’s ask the Undertaker about our itchy friend.','The axe by the woodpile might help clear the old burial path.','Try the axe on those fallen branches behind the cottage.','The shed has a little opening in the wall. One of our little friends might fit.','The shovel is inside the shed. The latch can be opened from within.',undertakerReminder(q)].includes(selected))line(s,'You',selected);else lottie(s,selected);s.dialogue.hint=true;
}
