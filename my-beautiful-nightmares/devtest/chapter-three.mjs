import { speak, give, consume } from './progress.mjs';

export const chapterThreeMonsters = ['gargoyle','troll','banshee','siren'];
export const cathedral = state => state.story.cathedral ??= {};
export const chapterThreeRooms = {
  'cathedral-exterior':['Cathedral Exterior',16/9,['meadow','cathedral-interior','moonlit-dock'],'The cathedral leans over a lake silvered by moonlight.'],
  'cathedral-interior':['Cathedral Interior',16/9,['cathedral-exterior','sacristy','cathedral-rooftop'],'Moonlight pours through the rose window.'],
  sacristy:['Sacristy',16/9,['cathedral-interior'],'The old vestments smell faintly of incense.'],
  'cathedral-rooftop':['Cathedral Rooftop',16/9,['cathedral-interior'],'The roof tiles end a long way above the ground.'],
  'moonlit-dock':['Moonlit Dock',16/9,['cathedral-exterior'],'The water laps quietly at the dock.'],
  'aerial-lake':['Above the Lake',16/9,[],'From up here the lake looks like a mirror somebody forgot to dust.'],
  'under-bridge':['Under the Bridge',16/9,[],'Firelight barely reaches the far side of the arch.'],
};
export const chapterThreeExits = {
  'cathedral-exterior':{meadow:['left',[0,48,14,25]],'cathedral-interior':['up',[44,34,16,27]],'moonlit-dock':['right',[86,52,14,25]]},
  'cathedral-interior':{'cathedral-exterior':['down',[41,88,18,12]],sacristy:['left',[0,47,15,28]],'cathedral-rooftop':['up',[92,41,8,25]]},
  sacristy:{'cathedral-interior':['down',[41,87,18,13]]},
  'cathedral-rooftop':{'cathedral-interior':['down',[41,87,18,13]]},
  'moonlit-dock':{'cathedral-exterior':['left',[0,72,14,25]]},
  'aerial-lake':{}, 'under-bridge':{},
};

export const chapterThreeItems = {
  worm:['Worm','A small, determined earthworm.'],
  'sacristy-coin':['Coin','A worn coin with a little shine left in it.'],
  spider:['Spider','A very patient little spider.'],
  'fishing-line':['Fishing Line','A length of strong fishing line.'],
  'bus-ticket':['Unused Bus Ticket','Still good for one ride.'],
  'sacristy-key':['Chest Key','An iron key with a weathered bow.'],
  'crow-feather':['Crow Feather','Soft at the tip and very ticklish.'],
};
export const chapterThreeBios = {
  gargoyle:['Gargoyle','gargoyle','Flight','Take to the air from an open perch.','He likes his wings best when they’re folded.','Bus rides','Heights','Cathedral Rooftop','Is there a seat by the aisle?'],
  troll:['Troll','troll','Regeneration','Regrows damaged tissue.','Under the growl, he’s quite good company.','Quiet evenings','Toothaches','Under the Bridge','I can eat crunchy things again!'],
  banshee:['Banshee','banshee','Destructive Scream','Shatters brittle obstacles with a scream.','She likes to make an entrance, even from inside a chest.','Her headband','Being called a ghost','Sacristy','That’s beside the point!'],
  siren:['Siren','siren','Hypnotic Singing','Mesmerizes listeners with a song.','The lake is her stage.','Fresh fish','Worms','Moonlit Dock','Bring a fish next time.'],
};

export const chapterThreeTargets = {
  'cathedral-exterior':{sister:['Girl',[53,43,26,46]], 'cathedral-soil':['Soft Ground',[18,72,20,17]]},
  'cathedral-interior':{brother:['Upstairs Brother',[77,15,13,23]], bucket:['Worm Bucket',[70,25,7,11]], pole:['Fishing Pole',[88,15,10,25]]},
  sacristy:{furnishings:['Furnishings',[42,51,27,25]],robes:['Robes',[4,20,18,47]],web:['Spiderweb',[77,30,15,17]], 'sacristy-chest':['Locked Chest',[22,62,14,23]]},
  'cathedral-rooftop':{gargoyle:['Gargoyle',[59,34,28,48]], 'roof-flight':['Open Sky',[26,13,28,34]]},
  'moonlit-dock':{fisher:['Fishing Boy',[44,48,25,42]], 'dock-water':['Ripples',[34,42,18,18]], 'dock-steps':['Stone Steps',[13,58,21,29]]},
  'aerial-lake':{ 'crow-feather':['Crow Feather',[39,27,14,31]], bridge:['Stone Bridge',[60,53,27,23]], 'return-roof':['Cathedral Rooftop',[11,22,22,27]]},
  'under-bridge':{troll:['Something in the Shadows',[57,24,30,59]], 'bridge-flight':['Open Sky',[12,23,23,32]], road:['Road',[83,58,17,28]]},
};
export const bubblesActive = q => Boolean(q.bubblesUntil > Date.now() && !q.siren);

// Each dock visit can spend at most one eligible story opportunity. An existing
// save retains its original deadline, and leaving the dock closes the window.
export function enterChapterThreeRoom(state, room) {
  const q = cathedral(state);
  q.bubblesUntil = 0;
  if (q.sirenOpportunities === 3 && !q.siren) q.sirenMissed = true;
  if (room !== 'moonlit-dock' || q.siren || q.sirenMissed) return;
  const count = q.sirenOpportunities ?? 0;
  if (count === 0 || (count === 1 && q.fisherGone) || (count === 2 && q.bucketWorm && q.fisherGone)) {
    q.sirenOpportunities = count + 1;
    q.bubblesUntil = Date.now() + 45000;
    if (!q.fisherGone) speak(state,[['Fishing Boy','Oh, look! A fish!']]);
  }
}

function available(state, target) {
  const q = cathedral(state);
  switch (target) {
    case 'sister': return !q.sisterGone;
    case 'brother': return !q.brotherGone;
    case 'fisher': return !q.fisherGone;
    case 'gargoyle': return q.sisterGone && !state.found.includes('gargoyle');
    case 'troll': return !state.found.includes('troll');
    case 'sacristy-chest': return !state.found.includes('banshee');
    case 'dock-water': return bubblesActive(q);
    case 'crow-feather': return !state.acquired.includes(target);
    case 'roof-flight': return state.found.includes('gargoyle');
    case 'road': return state.found.includes('troll');
    default: return true;
  }
}

export function chapterThreeInteraction(state, target, mode, selection) {
  if (state.dialogue || state.finished) return null;
  if (target === 'environment') return mode === 'eye' && !selection ? {kind:'examine',label:`Examine ${chapterThreeRooms[state.room][0]}`} : null;
  const entry = chapterThreeTargets[state.room]?.[target];
  if (!entry || !available(state,target)) return null;
  if (mode === 'talk' && !['sister','brother','fisher','gargoyle','troll'].includes(target) && !selection) return null;
  return {label:entry[0]};
}

const descriptions = {
  'cathedral-soil':'The dark earth is loose here.', bucket:'Something wriggles in the bucket.',
  pole:'There’s still a length of line on the reel.', web:'A silvery web trembles in the draft.',
  'sacristy-chest':'An old chest. The lock is fastened tight.', 'dock-steps':'The worn stone steps lead down to the water.',
  'dock-water':'A few little bubbles break the surface.', troll:'Two yellow eyes peer out of the dark.',
};
const say = (s, speaker, text) => speak(s,[[speaker,text]]);
function take(s, id) {
  if (give(s,id)) say(s,'You',`I’ll take the ${chapterThreeItems[id][0].toLowerCase()}.`);
  else say(s,'You','Nothing else here.');
}
function worm(s, flag) {
  const q = cathedral(s);
  if (q[flag]) return false;
  q[flag] = true;
  s.inventory.push('worm');
  return true;
}
function spendWorm(s) { s.inventory.splice(s.inventory.indexOf('worm'),1); }
function changeRoom(s, room) { s.room = room; }

export function inspectChapterThree(s, target, mode, selection) {
  if (!chapterThreeInteraction(s,target,mode,selection)) return '';
  if (target === 'environment') {
    say(s,'You',chapterThreeRooms[s.room][3]);
    return '';
  }
  const q = cathedral(s);
  const use = (id, type = 'item') => mode === 'hand' && selection?.id === id && selection.type === type &&
    (type === 'item' ? s.inventory : s.found).includes(id);
  const ability = id => use(id,'ability');
  const hand = mode === 'hand' && !selection;
  const talk = mode === 'talk' && !selection;
  switch (target) {
    case 'cathedral-soil':
      if (ability('monster-under-the-bed')) {
        if (worm(s,'buriedWorm')) say(s,'Lottie','Look what wriggled out!');
        else say(s,'Lottie','I think that was the only one.');
        return '';
      }
      break;
    case 'fisher':
      if (use('worm')) {
        spendWorm(s);
        speak(s,[['Fishing Boy','GET IT OFF! I wanted a fish on my line, not a worm down my shirt!'],
          ['Lottie','At least something took the bait.']], 'fisher-gone');
        return '';
      }
      if (talk) { say(s,'Fishing Boy','Go away, Lottie. You’re scaring the fish.'); return ''; }
      break;
    case 'brother':
      if (use('sacristy-coin') && worm(s,'bucketWorm')) {
        q.coinBarter = true;
        consume(s,'sacristy-coin');
        say(s,'Upstairs Brother','A whole coin? Fine, you can have one worm.');
        return '';
      }
      if (use('spider') || ability('doppelganger')) {
        if (!q.bucketWorm) return 'I don’t think he’s ready to go anywhere yet.';
        if (use('spider')) {
          consume(s,'spider');
          speak(s,[['Upstairs Brother','A SPIDER! That’s it. I’m going HOME!']], 'brother-gone');
        } else {
          speak(s,[['Fishing Boy','Mom’s yelling! We better get home!'],['Upstairs Brother','Already? Wait for me!']], 'brother-gone');
        }
        return '';
      }
      if (talk) { say(s,'Upstairs Brother',q.bucketWorm ? 'What are you looking at?' : 'These are my worms. I don’t give them away.'); return ''; }
      break;
    case 'bucket':
      if (ability('living-doll') || ability('mumbles')) {
        say(s,'Lottie',worm(s,'bucketWorm') ? 'One worm, and he didn’t even look down.' : 'We already got what we needed.');
        return '';
      }
      break;
    case 'pole':
      if (hand) { take(s,'fishing-line'); return ''; }
      break;
    case 'sister':
      if (talk) {
        if (q.fisherGone && q.brotherGone) speak(s,[['Lottie','Your brothers went home.'],
          ['Girl','Oh no! They’ve left me here all alone! I’d better get home. Bye, Lottie!']], 'sister-gone');
        else {
          q.spiderClue ||= Boolean(q.bucketWorm);
          say(s,'Girl',q.spiderClue ? 'My brother acts so brave, but he’s absolutely terrified of spiders!'
            : 'Hi, Lottie! I believe you about your monster friends. I’d be scared to meet one, though. Can you tell them I said hello?');
        }
        return '';
      }
      break;
    case 'furnishings':
      if (hand) { take(s,'sacristy-coin'); return ''; }
      break;
    case 'robes':
      if (hand) { take(s,'bus-ticket'); return ''; }
      break;
    case 'web':
      if (hand && q.spiderClue) { take(s,'spider'); return ''; }
      break;
    case 'dock-steps':
      if (hand && q.chestMemory) { take(s,'sacristy-key'); return ''; }
      break;
    case 'sacristy-chest':
      if (ability('undertaker')) {
        q.chestMemory = true;
        say(s,'You','A quiet moment, a long time ago.');
        s.dialogue.sceneEffect = 'chest-memory';
        return '';
      }
      if (use('sacristy-key') || ability('shadow-creature')) {
        consume(s,'sacristy-key');
        speak(s,[['Banshee','Oh, thank goodness! I was looking for my headband and somehow locked myself inside!'],
          ['You','But aren’t you a ghost?'],['Banshee','I’m a BANSHEE!'],['You','Couldn’t you just float out?'],
          ['Banshee','That’s beside the point!'],['Banshee','Thank you. If you ever need a good scream, you know who to ask.']], 'banshee');
        return '';
      }
      break;
    case 'dock-water':
      if (use('worm') && q.fisherGone && bubblesActive(q)) {
        spendWorm(s);
        q.bubblesUntil = 0;
        q.siren = true;
        speak(s,[['Siren','Really? A worm? I eat fish, not worms! What were you thinking?'],
          ['You','I was hoping you’d come up for a chat.'],['Siren','Well, it worked. Call me if you ever need a song. Or if you bring a fish.']], 'siren');
        return '';
      }
      break;
    case 'gargoyle':
      if (talk) {
        q.metGargoyle = true;
        speak(s,[['Gargoyle','Man, I never thought those kids would ever leave!'],
          ['Lottie','What’s it matter? You never leave the church anyway. You’re scared of heights, you big fraidy-cat!'],
          ['Gargoyle','I looked down once. That was plenty.']]);
        return '';
      }
      if (use('bus-ticket')) {
        consume(s,'bus-ticket');
        speak(s,[['Gargoyle','A BUS TICKET?! You mean I never have to fly anywhere again?! You’re my new best friend!'],
          ['Lottie','A gargoyle taking the bus. Now I’ve seen everything.']], 'gargoyle');
        return '';
      }
      break;
    case 'roof-flight':
    case 'bridge-flight':
      if (ability('gargoyle')) { changeRoom(s,'aerial-lake'); return ''; }
      break;
    case 'return-roof':
      if (hand || ability('gargoyle')) { changeRoom(s,'cathedral-rooftop'); return ''; }
      break;
    case 'bridge':
      if (hand) { changeRoom(s,'under-bridge'); return ''; }
      break;
    case 'crow-feather':
      if (hand) { take(s,'crow-feather'); return ''; }
      break;
    case 'troll':
      if (!q.trollRevealed && use('crow-feather')) {
        q.trollRevealed = true;
        speak(s,[['Troll','WHO DARES DISTURB MY—HAHAHAHA! STOP THAT!'],['Lottie','Well, somebody’s ticklish!']]);
        s.dialogue.sceneEffect = 'troll-laugh';
        return '';
      }
      if (q.trollRevealed && (use('fishing-line') || ability('zombie'))) {
        if (use('fishing-line')) consume(s,'fishing-line');
        q.toothResolved = true;
        speak(s,[['You',ability('zombie') ? 'The rotten tooth crumbles away.' : 'One quick tug. The tooth sails into the dark.'],
          ['Troll','MY TOOTH! IT’S GONE!'],['Troll','Wait… it doesn’t hurt anymore! I owe you one.'],
          ['Troll','You heading up the road? Say hi to Gracy for me!'],['Lottie','GRACY?! Oh, we should totally go visit Gracy!']], 'troll');
        s.dialogue.sceneEffect = ability('zombie') ? 'tooth-rot' : 'tooth-tug';
        return '';
      }
      if (talk) { say(s,'Troll',q.trollRevealed ? 'It’s this dreadful tooth. I can’t even eat my supper.' : 'Grrrr. Go away.'); return ''; }
      break;
    case 'road':
      if (hand) { q.complete = true; s.finished = true; return ''; }
      break;
  }
  if (mode === 'eye' && !selection) {
    say(s,'You',descriptions[target] ?? chapterThreeTargets[s.room][target][0] + '.');
  } else if (selection) return 'That doesn’t seem to work here.';
  return '';
}

export function finishChapterThreeDialogue(s, after) {
  const flags = {'fisher-gone':'fisherGone','brother-gone':'brotherGone','sister-gone':'sisterGone'};
  if (flags[after]) cathedral(s)[flags[after]] = true;
}

export function hintChapterThree(s) {
  const q = cathedral(s);
  const steps = [
    [!q.bucketWorm,'The boy upstairs seems to think those worms are worth something.'],
    [!q.fisherGone,'He’s watching the water so closely he’s forgotten what’s behind him.'],
    [!q.brotherGone,'His sister might know what gets under his skin.'],
    [!q.sisterGone,'Let’s say goodbye to our friend outside.'],
    [!s.found.includes('gargoyle'),q.metGargoyle ? 'Perhaps there’s another way for him to travel.' : 'It’s gotten awfully quiet up on the roof.'],
    [!q.trollRevealed,'Look at those crows. Do you suppose they ever drop anything?'],
    [!q.toothResolved,'That tooth looks loose. Something thin and strong might help.'],
    [true,'We should see where that road goes!'],
  ];
  say(s,'Lottie',steps.find(([needed]) => needed)[1]);
  s.dialogue.hint = true;
}
