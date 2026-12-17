import {sceneryAction, sceneryInspect} from "./environmental-interactions.mjs?v=environmental-1";
import { speak, give, consume, progressiveClue } from './progress.mjs?v=clue-corrections-1';

const hypnoticDepartureText = "He seems to have decided it's time to go home.";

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
  'cathedral-exterior':{meadow:['left',[0,48,14,25]],'cathedral-interior':['up',[36,46,12,24]],'moonlit-dock':['right',[62,69,16,13]]},
  'cathedral-interior':{'cathedral-exterior':['down',[41,88,18,12]],sacristy:['up',[34,43,12,20]],'cathedral-rooftop':['up',[85,10,10,25]]},
  sacristy:{'cathedral-interior':['right',[90,31,10,39]]},
  'cathedral-rooftop':{'cathedral-interior':['down',[42,86,16,14]]},
  'moonlit-dock':{'cathedral-exterior':['down',[41,80,18,18]]},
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
  troll:['Troll','troll','Regeneration','Encourages plant growth and restores suitable damaged organic material, including wood.','Under the growl, he’s quite good company.','Quiet evenings','Toothaches','Under the Bridge','I can eat crunchy things again!'],
  banshee:['Banshee','banshee','Destructive Scream','Shatters brittle obstacles with a scream.','She likes to make an entrance, even from inside a chest.','Her headband','Being called a ghost','Sacristy','That’s beside the point!'],
  siren:['Siren','siren','Hypnotic Singing','Mesmerizes listeners with a song.','The lake is her stage.','Fresh fish','Worms','Moonlit Dock','Bring a fish next time.'],
};

// Sprite and interaction bounds share the same artwork-relative coordinates.
export const cathedralPlacement = {
  sister:[49,54,19,40], brother:[62,48,12,34], bucket:[73,76,5,8], pole:[83,55,7,19],
  gargoyle:[35,44,21,37], fisher:[43,45,22,35], water:[65,50,18,12],
  siren:[65,28,33,36], tail:[71,37,22,27], troll:[23,35,30,59],
};
export const chapterThreeTargets = {
  'cathedral-exterior':{'cathedral-soil':['Flowers',[2,83,16,16]]},
  'cathedral-interior':{sister:['Little Girl',cathedralPlacement.sister]},
  sacristy:{furnishings:['Table',[42,51,27,25]],robes:['Robes',[4,20,18,47]],web:['Spiderweb',[77,30,15,17]], 'sacristy-chest':['Chest',[22,62,14,23]]},
  'cathedral-rooftop':{
    brother:['Upstairs Brother',cathedralPlacement.brother], bucket:['Worm Bucket',cathedralPlacement.bucket],
    pole:['Fishing Pole',cathedralPlacement.pole], gargoyle:['Gargoyle',cathedralPlacement.gargoyle],
    'roof-flight':['Open Sky and Distant Bridge',[65,0,35,70]],
    'roof-flight-west':['Sky Between the Towers',[26,0,23,42]],
  },
  'moonlit-dock':{fisher:['Fishing Boy',cathedralPlacement.fisher], 'dock-water':['Ripples',cathedralPlacement.water], 'dock-steps':['Stone Steps',[13,58,21,29]]},
  'aerial-lake':{ crow:['Crow',[31,7,29,19]], 'crow-feather':['Crow Feather',[39,27,14,31]], bridge:['Stone Bridge',[48,58,17,16]], 'return-roof':['Cathedral Rooftop',[7,7,12,23]]},
  'under-bridge':{troll:['Troll',cathedralPlacement.troll], 'bridge-flight':['Open Sky',[61,31,17,17]]},
};
export const bubblesActive = q => Boolean(q.sirenActive && !q.siren);

// The fishing-boy appearance is a preview. Only a visit with the boy gone
// and a worm available spends a recruitment opportunity.
function armSiren(s,q) {
  if (q.siren || s.found.includes('siren') || q.sirenMissed || !q.fisherGone || !s.inventory.includes('worm')) return false;
  if ((q.sirenOpportunities ?? 0) >= 3) return false;
  q.sirenOpportunities = (q.sirenOpportunities ?? 0)+1;
  q.sirenActive = true;
  q.sirenArmed = true;
  return true;
}
export function enterChapterThreeRoom(state, room) {
  const q = cathedral(state);
  q.sirenReliability ??= 1;
  if (room === 'cathedral-exterior' && !q.introduced) {
    q.introduced = true;
    speak(state,[
      ['Lottie','Oh, shucks! Those rotten bullies are here!'],
      ['Lottie','Wait a minute... if the boys are here, my friend must be here too!'],
      ['Lottie','Come on! Let’s go find her!'],
    ]);
    state.dialogue.sceneEffect = 'cathedral-intro';
  }
  if (state.room === 'moonlit-dock' && room !== 'moonlit-dock' && q.sirenArmed && q.sirenOpportunities === 3 && !q.siren) q.sirenMissed = true;
  q.sirenActive = false;
  q.sirenArmed = false;
  if (room !== 'moonlit-dock' || q.siren || state.found.includes('siren') || q.sirenMissed) return;
  if (!q.fisherGone && !q.sirenPreview) {
    q.sirenPreview = true;
    q.sirenActive = true;
    speak(state,[['Fishing Boy','Oh, look! A fish!']]);
  } else armSiren(state,q);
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
    case 'roof-flight': case 'roof-flight-west': return true;
    default: return true;
  }
}

export function chapterThreeInteraction(state, target, mode, selection) {
  const ordinary = sceneryAction(state,target,mode,selection); if(ordinary) return ordinary;
  if (state.dialogue || state.finished) return null;
  if (target === 'environment') return mode === 'eye' && !selection ? {kind:'examine',label:`Examine ${chapterThreeRooms[state.room][0]}`} : null;
  const entry = chapterThreeTargets[state.room]?.[target];
  if (!entry || !available(state,target)) return null;
  if (mode === 'talk' && !['sister','brother','fisher','gargoyle','troll'].includes(target) && !selection) return null;
  if(target.startsWith('roof-flight') && !(mode==='eye'&&!selection) && !(mode==='hand'&&selection?.type==='ability'&&selection.id==='gargoyle'&&state.found.includes('gargoyle')))return null;
  const shadowed = target === 'troll' && !cathedral(state).trollRevealed;
  return {
    label:shadowed ? 'Figure' : entry[0],
    tooltip:target !== 'cathedral-soil' && !shadowed,
  };
}

const descriptions = {
  'cathedral-soil':'Little flowers have managed to grow right against the stone.', bucket:'Something wriggles in the bucket.',
  pole:'There’s still a length of line on the reel.', web:'A silvery web trembles in the draft.',
  'sacristy-chest':'An old chest. The lock is fastened tight.', 'dock-steps':'The worn stone steps lead down to the water.',
  'dock-water':'A few little bubbles break the surface.', troll:'Two yellow eyes peer out of the dark.',
};
const say = (s, speaker, text) => speak(s,[[speaker,text]]);
const pickupLines = {
  worm:'Aww, he’s adorable! A little slimy, but adorable.',
  'sacristy-coin':'Finders keepers! Surely nobody here needs pocket money anymore.',
  spider:'Oh, you’re a handsome little thing. Into the pocket you go!',
  'fishing-line':'A bit of fishing line. I’m sure we can get tangled up in something.',
  'bus-ticket':'One ticket, never used. I wonder who missed their bus.',
  'sacristy-key':'That’s a very fancy key for a bit of rock.',
  'crow-feather':'Thank you, crow! I’ll take good care of it. Probably.',
};
function take(s, id) {
  if (give(s,id)) say(s,'Lottie',pickupLines[id]);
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
  if(sceneryInspect(s,target,mode,selection)) { return ''; }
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
        if (worm(s,'buriedWorm')) { say(s,'Lottie',pickupLines.worm); s.dialogue.sceneEffect = 'cathedral-dig'; }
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
        speak(s,[['Upstairs Brother','A whole coin? Fine, you can have one worm.'],['Lottie',pickupLines.worm]]);
        return '';
      }
      if (ability('siren')) {
        q.singingAlternate = true;
        speak(s,[['You',hypnoticDepartureText]], 'brother-gone');
        s.dialogue.sceneEffect = 'three-hypnosis';
        return '';
      }
      if (use('spider') || ability('doppelganger')) {
        if (!q.bucketWorm) { say(s,'Lottie',"He's still fussing over that bucket."); return ''; }
        if (use('spider')) {
          consume(s,'spider');
          speak(s,[['Upstairs Brother','A SPIDER! That’s it. I’m going HOME!']], 'brother-gone');
        } else {
          speak(s,[['Fishing Boy','Mom’s yelling! We better get home!'],['Upstairs Brother','Already? Wait for me!']], 'brother-gone');
        }
        return '';
      }
      if (talk) { if(q.bucketWorm) say(s,'Upstairs Brother','What are you looking at?'); else speak(s,[['Lottie','Could we borrow some of your worms, please?'],['Upstairs Brother','These are my worms. I don’t give them away.']]); return ''; }
      break;
    case 'bucket':
      if (hand) {
        if (!q.brotherGone) { if(q.bucketWorm) say(s,'Upstairs Brother','What are you looking at?'); else speak(s,[['Lottie','Could we borrow some of your worms, please?'],['Upstairs Brother','These are my worms. I don’t give them away.']]); }
        else say(s,'Lottie',worm(s,'bucketWorm') ? pickupLines.worm : 'We already got what we needed.');
        return '';
      }
      if (ability('living-doll') || ability('mumbles')) {
        say(s,'Lottie',worm(s,'bucketWorm') ? 'A worm, and he didn’t even look down. Quick, before our new friend gives us away!' : 'We already got what we needed.');
        return '';
      }
      break;
    case 'pole':
      if (hand) { if (!q.brotherGone) say(s,'You',"I wouldn't take that while he's still here."); else take(s,'fishing-line'); return ''; }
      break;
    case 'sister':
      if (talk) {
        const lines = [];
        if (!q.reunited) {
          q.reunited = true;
          lines.push(
            ['Little Girl','Lottie! You came!'],
            ['Lottie','Of course I did! I saw your brother fishing by the dock. I’m guessing your other brother is around here too.'],
            ['Little Girl','Have they been causing trouble again?'],
            ['Lottie','When aren’t they?'],
            ['Little Girl','Hehehe! I’m glad you’re here.'],
          );
        }
        const leaving = q.fisherGone && q.brotherGone;
        if (leaving) lines.push(['Lottie','Your brothers went home.'],
          ['Little Girl','Oh no! They’ve left me here all alone! I’d better get home. Bye, Lottie!']);
        else {
          q.spiderClue ||= Boolean(q.bucketWorm);
          lines.push(['Little Girl',q.spiderClue ? 'My brother acts so brave, but he’s absolutely terrified of spiders!'
            : 'I believe you about your monster friends. I’d be scared to meet one, though. Can you tell them I said hello?']);
        }
        speak(s,lines,leaving ? 'sister-gone' : null);
        s.dialogue.sceneEffect = 'sister-conversation';
        return '';
      }
      break;
    case 'furnishings':
      if (hand) { take(s,'sacristy-coin'); return ''; }
      break;
    case 'robes':
      if (mode==='eye' && !selection && !s.acquired.includes('bus-ticket')) { say(s,'Lottie',"Something paper is peeking out of a pocket."); return ''; }
      if (hand) { take(s,'bus-ticket'); return ''; }
      break;
    case 'web':
      if (hand && q.spiderClue) { take(s,'spider'); return ''; }
      if (hand) { say(s,'Lottie',"I'd rather leave that little fellow alone for now."); return ''; }
      break;
    case 'dock-steps':
      if (hand && q.chestMemory) { take(s,'sacristy-key'); return ''; }
      break;
    case 'sacristy-chest':
      if (hand) { say(s,'You','The chest won’t open. It’s locked.'); return ''; }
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
        if (ability('shadow-creature')) s.dialogue.sceneEffect = 'chest-shadow';
        return '';
      }
      break;
    case 'dock-water':
      if (use('worm') && q.fisherGone && q.sirenArmed && bubblesActive(q)) {
        spendWorm(s);
        q.sirenActive = false;
        q.sirenArmed = false;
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
    case 'roof-flight-west':
    case 'bridge-flight':
      if (mode==='eye' && !selection && (target.startsWith('roof-flight')||s.found.includes('gargoyle'))) { say(s,'Lottie',"Look at the lake and that old bridge down there!"); return ''; }
      if (ability('gargoyle')) { changeRoom(s,'aerial-lake'); return ''; }
      break;
    case 'return-roof':
      if (hand || ability('gargoyle')) { changeRoom(s,'cathedral-rooftop'); return ''; }
      break;
    case 'bridge':
      if (hand) { changeRoom(s,'under-bridge'); return ''; }
      break;
    case 'crow':
      if (hand) { say(s,'Crow','Caw!'); s.dialogue.sceneEffect = 'crow-caw'; return ''; }
      break;
    case 'crow-feather':
      if (hand) { take(s,'crow-feather'); return ''; }
      break;
    case 'troll':
      if (mode==='eye' && !selection && !q.trollRevealed) { say(s,'Lottie',"Something furry is moving in the dark. I wonder if it's ticklish."); return ''; }
      if (!q.trollRevealed && use('crow-feather')) {
        consume(s,'crow-feather');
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
          ['Troll','You heading up the road? Say hi to Gracie for me!'],['Lottie','GRACIE?! Oh, we should totally go visit Gracie!']], 'troll');
        s.dialogue.sceneEffect = ability('zombie') ? 'tooth-rot' : 'tooth-tug';
        return '';
      }
      if (talk) { say(s,'Troll',q.trollRevealed ? 'It’s this dreadful tooth. I can’t even eat my supper.' : 'Grrrr. Go away.'); return ''; }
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
  if (after==='fisher-gone' && s.room==='moonlit-dock' && cathedral(s).sirenActive) armSiren(s,cathedral(s));
  if (after === 'troll') {
    cathedral(s).complete = true;
    s.inventory = s.inventory.filter(id=>id!=='worm');
    s.finished = true;
  }
}

export function restoreCathedral(s) {
  const q = s.story.cathedral;
  if (!q) return;
  // A save already parked on this exact alternate line resumes with the
  // approved text-only narration, without changing its departure transaction.
  if (s.chapter===3 && s.room==='cathedral-rooftop' && q.singingAlternate &&
      s.dialogue?.after==='brother-gone' && s.dialogue.sceneEffect==='three-hypnosis' &&
      s.dialogue.lines.length===1 && s.dialogue.lines[0][0]==='Upstairs Brother' &&
      s.dialogue.lines[0][1]==='I think I’ll go home.') {
    s.dialogue.lines=[['You',hypnoticDepartureText]];
  }
  q.introduced ??= true;
  if (q.spiderClue || q.sisterGone) q.reunited ??= true;
  if (!q.sirenReliability) {
    // An old absolute deadline may have expired while the game was closed.
    // Preserve known chances but restore one reasonable chance for an old missed save.
    const old = q.sirenOpportunities ?? 0;
    q.sirenPreview = Boolean(old);
    q.sirenOpportunities = Math.max(0,Math.min(2,old-1));
    q.sirenMissed = false;
    q.sirenActive = s.room==='moonlit-dock' && !q.siren && Boolean(q.bubblesUntil);
    q.sirenArmed = false;
    if (q.sirenActive && q.fisherGone) armSiren(s,q);
    q.sirenReliability = 1;
    delete q.bubblesUntil;
  }
  // Old saves could recruit the Troll and exit before clicking the road.
  if (q.complete || s.chapter>3) s.inventory=s.inventory.filter(id=>id!=='worm');
  if (s.found.includes('troll') && !q.complete) {
    s.inventory=s.inventory.filter(id=>id!=='worm');
    q.complete = true;
    if (s.chapter === 3 && !s.dialogue) s.finished = true;
  }
}

export function hintChapterThree(s) {
  if (s.dialogue || s.finished) return;
  const q = cathedral(s), bag=id=>s.inventory.includes(id), found=id=>s.found.includes(id);
  let text;
  const clue=(id,first,next)=>progressiveClue(s,'three-'+id,first,next);
  if(s.room==='cathedral-rooftop'&&found('gargoyle')&&!q.toothResolved){
    text=clue('roof-flight',"Look at the lake and that old bridge down there!","Our friend can fly from an open perch.");
  } else if ((!q.brotherGone || !q.fisherGone) && !s.hints?.['clue:three-children']) {
    text=clue('children','Oh man, with all three kids hanging around, my friends will never come out! We need to get them all to leave first.');
  } else if (!q.fisherGone && bag('worm') && s.room==='moonlit-dock') {
    text='He’s watching the water so closely he’s forgotten what’s behind him.';
  } else if (!q.bucketWorm) {
    text=clue('bucket','The boy upstairs seems to think those worms are worth something.',"Maybe one of our little friends could reach the bucket.");
  } else if (!q.fisherGone && bag('worm')) {
    text='He’s watching the water so closely he’s forgotten what’s behind him.';
  } else if (!q.brotherGone && !q.spiderClue) {
    text='His sister might know what gets under his skin.';
  } else if (!q.brotherGone) {
    text=bag('spider') ? "He doesn't look quite so brave now, does he?" : "There was a little web in the sacristy.";
  } else if (!q.fisherGone) {
    text=clue('fisher','He’s watching the water so closely he’s forgotten what’s behind him.',"I wonder if there's another worm in the soil outside.");
  } else if (!q.sisterGone) text='Let’s say goodbye to our friend inside the cathedral.';
  else if (!found('gargoyle')) text=q.metGargoyle ? 'Perhaps there’s another way for him to travel.' : 'It’s gotten awfully quiet up on the roof.';
  else if (!q.trollRevealed && !bag('crow-feather') && !['aerial-lake','under-bridge'].includes(s.room)) {
    text=clue('flight',"Look at the lake and that old bridge down there!","Our friend can fly from an open perch.");
  } else if (!q.trollRevealed && !bag('crow-feather')) text='Look at those crows. Do you suppose they ever drop anything?';
  else if (!q.trollRevealed) text=clue('tickle',"Something furry is moving in the dark. I wonder if it's ticklish.","That feather looks awfully ticklish.");
  else if (!q.toothResolved) text='That tooth looks loose. Something thin and strong might help.';
  else text='I hope we get to see Gracie soon!';
  say(s,'Lottie',text);
  s.dialogue.hint = true;
}

