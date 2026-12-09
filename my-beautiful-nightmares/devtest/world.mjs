export const rooms = {
  street: ['Street', 2, ['yard','porch']],
  yard: ["Lottie's Front Yard", 1500/844, ['street','living','backyard']],
  living: ['Living Room', 1500/844, ['yard','bedroom','basement','kitchen']],
  bedroom: ['Bedroom', 1500/844, ['living']],
  basement: ['Basement', 1500/844, ['living']],
  kitchen: ['Kitchen', 1500/844, ['living','backyard']],
  backyard: ['Backyard', 1500/844, ['yard','kitchen']],
  porch: ["Neighbor's Porch", 1.5, ['street']],
};

export const items = {
  'music-left': 'Torn Music · Left', 'music-right': 'Torn Music · Right',
  music: 'Complete Sheet Music', flashlight: 'Unpowered Flashlight', battery: 'Battery',
  light: 'Working Flashlight', cookie: 'Chocolate Chip Cookie', key: 'Antique Cemetery Key',
};

export const roster = [
  ['Living Doll','Monster Under the Bed','Shadow Creature','Doppelgänger'],
  ['Werewolf','Undertaker','Skeleton','Zombie'],
  ['Siren','Gargoyle','Banshee','Troll'],
  ['Witch','Spider Creature','Living Scarecrow','Medusa'],
  ['Living Machine','The Hollow Stag','Marionettist','Living Slime'],
  ['Vampire','Abomination','Ghost','Hellhound'],
];
export const mainIds = { doll:'living-doll', bed:'monster-under-the-bed', shadow:'shadow-creature', double:'doppelganger' };
export const bios = {
  [mainIds.doll]: ['Living Doll','doll','Small Spaces','Crawls into narrow spaces to retrieve objects.','She waited on a shelf for someone to remember her lullaby.','Lullabies','Off-key singing','Bedroom shelf','You missed a note.'],
  [mainIds.bed]: ['Monster Under the Bed','bed-monster','Burrow','Digs through soil to uncover buried objects and hidden passages.','He keeps to the dark under the bed, but good manners can coax him out.','Chocolate-chip cookies','Lights in his eyes','Under the bedroom bed','Finally. Someone with manners.'],
  [mainIds.shadow]: ['Shadow Creature','shadow','Shadow Form','Turns to mist to slip through suitable barriers and undo locks from the other side.','A quiet wanderer who got tired of being followed by a flashlight.','Darkness','Flashlights','Backyard','How would YOU like someone shining a light in your face?!'],
  [mainIds.double]: ['Doppelgänger','double','Mimicry','Assumes another person’s appearance.','A practiced impersonator with a convincing old man’s voice.','Impersonations','Being pinched',"Neighbor’s porch",'Three hours practicing that old man’s voice. Three hours!'],
};

export const shadowRooms = ['street','yard','backyard'];
export const localKey = 'llw-mbn-chapter-one-v1';
export const newGame = () => ({
  version:1, room:'street', inventory:[], acquired:[], found:[], story:{}, hints:{},
  shadow:0, knocks:0, door:false, intro:false, finished:false, dialogue:null, pending:null,
  reduceMotion:false,
});
const talk = (speaker, ...lines) => lines.map(line => [speaker,line]);
const exchange = (name, ...lines) => lines.map((line,i) => [i%2 ? 'You' : name,line]);
export const opening = exchange('Lottie',
  'Oh! You can see me.', "Shouldn't you be home? It's awfully late.", "Shouldn't you?",
  'What are you doing out here?', "Looking for my friends. They're very good at hiding.",
  'What kind of friends?', 'The kind that make grown-ups scream.').concat(talk('Lottie',
  "Would you like to meet one? She's in my bedroom. She's pretending to be a doll again. She's not particularly good at it."));
const ending = [
  ['Lottie','You found my friends! I knew you’d like them.'],
  ['Lottie','Ooh! What’s that?'],
  ['Lottie','I recognize that symbol. It’s on the gates outside the cemetery up the street.'],
  ['You','You visit the cemetery?'], ['Lottie','Of course! I have friends there too!'],
  ['You','Should I be worried?'], ['Lottie','Only if you’re planning on staying buried.'],
];

export function readProgress(raw) {
  try {
    const state = JSON.parse(raw);
    if (state?.version === 1 && Object.hasOwn(rooms,state.room)
      && ['inventory','acquired','found'].every(key => Array.isArray(state[key]))
      && state.story && state.hints) return state;
  } catch {}
  return null;
}

export const restore = raw => readProgress(raw) ?? newGame();

function give(state, id) {
  if (state.acquired.includes(id)) return false;
  state.acquired.push(id);
  state.inventory.push(id);
  return true;
}

function consume(state, ...ids) {
  state.inventory = state.inventory.filter(id => !ids.includes(id));
}

export function combine(state, first, second) {
  if (first === second || ![first,second].every(id => state.inventory.includes(id))) return null;
  const recipe = { 'music-left+music-right':'music', 'battery+flashlight':'light' };
  const result = recipe[[first,second].sort().join('+')];
  if (!result) return null;
  consume(state,first,second);
  give(state,result);
  return result;
}

export function speak(state, lines, after = null) {
  state.dialogue = { lines, index:0, after };
}
export function advance(state) {
  const dialogue = state.dialogue;
  if (!dialogue || ++dialogue.index < dialogue.lines.length) return;
  state.dialogue = null;
  if (Object.hasOwn(bios,dialogue.after)) {
    if (!state.found.includes(dialogue.after)) state.found.push(dialogue.after);
    state.pending = null;
  } else if (dialogue.after === 'close') {
    state.door = false;
  } else if (dialogue.after === 'intro') {
    state.intro = true;
  } else if (dialogue.after === 'ending') {
    state.story.endingReady = true;
  }
}

export function travel(state, room) {
  if (state.dialogue || state.finished || !rooms[state.room][2].includes(room)) return false;
  if (state.room === 'porch') {
    if (state.knocks < 4) state.door = false;
    state.story.ask = null;
  }
  state.room = room;
  return true;
}

export const targets = {
  street: ['lottie','shadow'],
  yard: ['shadow'],
  living: ['book','couch'],
  bedroom: ['shelf','flashlight','bed'],
  basement: ['box'],
  kitchen: ['jar'],
  backyard: ['soil','shadow'],
  porch: ['knock','elbow'],
};
const pickups = { book:['music-right','You find a torn half of some sheet music in the old book.'],
  box:['music-left','A torn half of some sheet music lies inside the storage box.'],
  flashlight:['flashlight','The flashlight is missing its battery.'],
  jar:['cookie','There’s a chocolate-chip cookie in the jar.'] };
const discovered = (s,id) => s.found.includes(mainIds[id]);
export function visibleTarget(s,target) {
  if (!targets[s.room].includes(target)) return false;
  if (target === 'shadow') return s.inventory.includes('light') && shadowRooms[s.shadow] === s.room;
  if (target === 'lottie') return !s.intro;
  if (target === 'elbow') return s.door && s.knocks === 4 && !s.pending
    && (!s.dialogue || s.dialogue.lines[0]?.[0] === 'Neighbor') && !discovered(s,'double');
  if (target === 'knock') return !s.door && s.knocks < 4;
  return true;
}

export function inspect(s,target,selection) {
  if (s.finished || !visibleTarget(s,target) || (s.dialogue && target !== 'elbow')) return '';
  const tell = text => speak(s,talk('You',text));
  if (selection) {
    const { id, type } = selection;
    if (!(type === 'item' ? s.inventory : s.found).includes(id)) return '';
    if (target === 'shelf' && id === 'music' && !discovered(s,'doll')) {
      s.pending = mainIds.doll;
      speak(s,[['You','♪ …'], ...exchange('Living Doll','You missed a note.','You can talk?!',
        "And apparently you can't sing.",'Lottie sent me.','Oh, that dreadful child. I adore her.'),
        ['Living Doll','If you need something from a small space, you only have to ask.']],mainIds.doll);
    } else if (target === 'couch' && id === mainIds.doll && give(s,'battery')) {
      speak(s,talk('Living Doll',"A battery? That's what you needed? Do you have any idea what's living under that couch? Disgusting."));
    } else if (target === 'bed' && id === 'light' && !discovered(s,'bed')) {
      s.story.bedSeen = true;
      tell('Two amber eyes flare under the bed. Something retreats into the dark.');
    } else if (target === 'bed' && id === 'cookie' && s.story.bedSeen && !discovered(s,'bed')) {
      consume(s,'cookie');
      s.pending = mainIds.bed;
      speak(s,exchange('Monster Under the Bed','Is that chocolate chip?','Yes.',
        'Finally. Someone with manners.','Can we be friends?','Deal. Let me know if you need anything dug up.'),mainIds.bed);
    } else if (target === 'soil' && id === mainIds.bed && give(s,'key')) {
      speak(s,ending,'ending');
    } else if (target === 'shadow' && id === 'light') {
      s.shadow += 1;
      if (s.shadow === 3) {
        s.pending = mainIds.shadow;
        speak(s,exchange('Shadow Creature','HEY! STOP THAT! How would YOU like someone shining a light in your face?!',
          'Fair point. I thought you were lost.', 'I was hiding. There’s a difference. Friends?',
          'Friends.', 'Good. I know how to get through a locked door.'),mainIds.shadow);
      } else tell('The shadow vanishes.');
    } else return 'That doesn’t seem to work here.';
    return '';
  }
  if (target === 'lottie') speak(s,opening,'intro');
  else if (pickups[target]) {
    const [id,line] = pickups[target];
    tell(give(s,id) ? line : 'You already checked here.');
  } else if (target === 'shelf') {
    if (discovered(s,'doll')) tell('The other dolls sit very still.');
    else speak(s,[['You','One of the dolls seems to watch you.'],['Lottie','Nobody sings her little song anymore.']]);
  } else if (target === 'couch') tell(s.acquired.includes('battery') ? 'Nothing else within reach.' : 'A battery rolled under the couch. You can see it, but you can’t reach it.');
  else if (target === 'bed') tell(discovered(s,'bed') ? 'Your new friend is out of hiding.' : 'It’s too dark to see much under the bed.');
  else if (target === 'soil') tell(s.acquired.includes('key') ? 'The hole where you found the cemetery key.' : 'The soil between the roots has been disturbed.');
  else if (target === 'shadow') tell('Two eyes glimmer in the dark.');
  else if (target === 'knock') {
    s.knocks++;
    if (s.knocks === 3) tell('No answer.');
    else {
      s.door = true;
      if (s.knocks === 4) speak(s,talk('Neighbor','LISTEN HERE, YOU LITTLE NUISANCE—'));
      else s.story.ask = s.knocks;
    }
  } else if (target === 'elbow') {
    s.pending = mainIds.double;
    speak(s,exchange('Doppelgänger','OUCH!','What was that?',
      'OW! How did you know?!','Lucky guess.','Three hours practicing that old man’s voice. Three hours!'),mainIds.double);
  }
  return '';
}

export function askNeighbor(s) {
  if (!s.story.ask || !s.door || s.room !== 'porch' || s.dialogue) return;
  speak(s,talk('Neighbor',s.story.ask === 1
    ? "Are you insane?! It's the middle of the night! SCRAM!"
    : 'What the damn hell?! I told you to get out of here!'),'close');
  s.story.ask = null;
}

export function hint(s) {
  const has = id => s.acquired.includes(id);
  const stages = [
    [!s.intro,'street','I’m looking for my friends.','You can talk to me on the street.'],
    [!has('music-left'),'box','Forgotten things tend to end up downstairs.','Check the storage box in the basement.'],
    [!has('music-right'),'book','There’s another piece of that song somewhere in the living room.','Look inside the old book in the living room.'],
    [!has('music'),'music','A torn song is still a song.','Select either torn half, then select the other half.'],
    [!discovered(s,'doll'),'shelf','Someone misses her favorite tune.','Use the complete sheet music on the bedroom doll shelf.'],
    [!has('flashlight'),'flashlight','Even monsters have trouble seeing in the dark.','Take the flashlight in the bedroom.'],
    [!has('battery'),'couch','Something rolled under the couch. I’m not reaching under there.','Use the Living Doll’s Small Spaces ability on the living-room couch.'],
    [!has('light'),'light','Every flashlight needs a little spark.','Combine the battery with the unpowered flashlight.'],
    [!s.story.bedSeen,'bed','The dust under the bed isn’t alone.','Shine the working flashlight under the bedroom bed.'],
    [!discovered(s,'bed'),'cookie','He likes cookies. Just don’t let him eat the plate again.','Take a cookie from the kitchen jar and offer it under the bed.'],
    [!has('key'),'soil','Those claws look useful. Have you looked beneath the tree?','Use Burrow on the disturbed soil beneath the backyard swing tree.'],
    [true,'ending','That key looks familiar.','You can finish Chapter One whenever you’re ready.'],
  ];
  const [,id,cryptic,direct] = stages.find(([needed]) => needed);
  const message = s.hints[id] ? direct : cryptic;
  s.hints[id] = true;
  speak(s,talk('Lottie',message),null);
  s.dialogue.hint = true;
}
