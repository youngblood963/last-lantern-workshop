import {sceneryAction, sceneryInspect} from "./environmental-interactions.mjs?v=chapter-two-rework-1";
import { chapterSixRooms, castleChapterName, castleTravel, chapterSixItems, chapterSixBios, castleRecipes, finishCastleDialogue, enterCastleRoom, hintCastle, castleTargetVisible, castleInteraction, castleInspect, restoreCastleProgress, restoreCastleDialogue, storageDark, storageDarkLine } from './chapter-six.mjs?v=final-polish-review-1';
import { chapterFiveRooms, chapterFiveItems, chapterFiveBios, workshopRecipes, restoreWorkshop, workshopExitAllowed, enterWorkshopRoom, finishWorkshopDialogue, workshopInteraction, inspectWorkshop, hintWorkshop } from './chapter-five.mjs?v=younger-rear-1';
import { give, consume, speak } from './progress.mjs?v=clue-corrections-1';
export { give, speak };
import { chapterTwoRooms, chapterTwoItems, chapterTwoBios, chapterTwoRecipes, cemetery, chapterTwoExitAllowed,
  enterChapterTwoRoom, canEnterChapterTwo, chapterOneDepartureReady, hasChapterOneRecruits, requestChapterOneDeparture, chapterTwoInteraction, inspectChapterTwo, hintChapterTwo, restoreCemetery, finishChapterTwoDialogue, ointmentApproved } from './chapter-two.mjs?v=chapter-two-rework-1';

// Room records include name, artwork aspect ratio, exits, and Eye scenery text.
import { chapterThreeRooms, chapterThreeItems, chapterThreeBios, enterChapterThreeRoom,
  chapterThreeInteraction, inspectChapterThree, finishChapterThreeDialogue, hintChapterThree, restoreCathedral } from './chapter-three.mjs?v=final-polish-review-1';

import { chapterFourRooms, chapterFourItems, chapterFourBios, farmExitAllowed, enterFarmRoom,
  farmInteraction, inspectFarm, finishFarmDialogue, hintFarm, restoreFarm } from './chapter-four.mjs?v=final-polish-review-1';

export const rooms = {
  ...chapterSixRooms,
  ...chapterFiveRooms,
  ...chapterFourRooms,
  ...chapterThreeRooms,
  ...chapterTwoRooms,
  street: ['Street', 2, ['yard','porch'],
    'The night is unusually still. Moonlight glistens upon the empty street, and the houses stand silent. Something about the darkness feels strangely inviting.'],
  yard: ["Lottie's Front Yard", 1500/844, ['street','living','backyard'],
    'Moonlight picks out the porch steps and the tire swing beneath the old tree. The house looks as though it has been expecting company.'],
  living: ['Living Room', 1500/844, ['yard','bedroom','basement','kitchen'],
    'Firelight flickers across the rug and the crowded mantel. The armchairs look as if they might insist you stay a little longer.'],
  bedroom: ['Bedroom', 1500/844, ['living'],
    'Paper stars crowd the walls, almost outnumbering the real ones beyond the window. The patchwork quilt looks warm enough to sleep through a thunderstorm.'],
  basement: ['Basement', 1500/844, ['living'],
    'A bare bulb casts a little island of light over the worn rug. On the shelves, jars and boxes sit in the sort of order only their owner could explain.'],
  kitchen: ['Kitchen', 1500/844, ['living','backyard'],
    'The refrigerator hums beside the curtained window. A chair sits crooked at the table, as though supper ended in a hurry.'],
  backyard: ['Backyard', 1500/844, ['yard','kitchen'],
    'The swing hangs still above the grass. Beyond it, the shed leans into the moonlight like an old man listening over a fence.'],
  porch: ["Neighbor's Porch", 1.5, ['street'],
    'A porch lamp pools its light over the wooden steps. Between the hanging ferns and the rocking chair, somebody has gone to a great deal of trouble to look welcoming.'],
};

export const itemClass = {
  consumableQuest: 'consumable-quest',
  reusableTool: 'reusable-tool',
};

export const itemDefinitions = {
  ...Object.fromEntries(Object.entries(chapterSixItems).map(([id,[name]])=>[id,{name,classification:id==='six-dog-ball'?itemClass.reusableTool:itemClass.consumableQuest}])),
  ...Object.fromEntries(Object.entries({...chapterThreeItems,...chapterFourItems,...chapterFiveItems}).map(([id,[name]]) => [id,{
    name, classification:itemClass.consumableQuest,
  }])),
  ...Object.fromEntries(Object.entries(chapterTwoItems).map(([id,[name]]) => [id,{
    name, classification:id === 'crowbar' ? itemClass.reusableTool : itemClass.consumableQuest,
  }])),
  'chest-key': { name:'Antique Chest Key', classification:itemClass.consumableQuest },
  'broken-bell': { name:'Broken Brass Bell', classification:itemClass.consumableQuest },
  clapper: { name:'Bell Clapper', classification:itemClass.consumableQuest },
  'repaired-bell': { name:'Repaired Bell', classification:itemClass.consumableQuest },
  'study-key': { name:'Door Key', classification:itemClass.consumableQuest },
  'music-left': { name:'Torn Music · Left', classification:itemClass.consumableQuest },
  'music-right': { name:'Torn Music · Right', classification:itemClass.consumableQuest },
  music: { name:'Complete Sheet Music', classification:itemClass.consumableQuest },
  flashlight: { name:'Unpowered Flashlight', classification:itemClass.reusableTool },
  battery: { name:'Battery', classification:itemClass.consumableQuest },
  light: { name:'Working Flashlight', classification:itemClass.reusableTool },
  cookie: { name:'Chocolate Chip Cookie', classification:itemClass.consumableQuest },
  key: { name:'Antique Cemetery Key', classification:itemClass.consumableQuest },
};
export const items = Object.fromEntries(Object.entries(itemDefinitions).map(([id,{name}]) => [id,name]));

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
  ...chapterSixBios,
  ...chapterTwoBios,
  ...chapterThreeBios,
  ...chapterFiveBios,
  ...chapterFourBios,
  mumbles: ['Mumbles','mumbles','Shrink','Becomes small enough to retrieve objects through tiny openings.','A shy little monster who always feels braver when his favorite bell rings.','Soft bells','Sudden noises','The Study','I can be even littler than this.'],
  [mainIds.doll]: ['Living Doll','doll','Small Spaces','Crawls into narrow spaces to retrieve objects.','She waited on a shelf for someone to remember her lullaby.','Lullabies','Off-key singing','Bedroom shelf','You missed a note.'],
  [mainIds.bed]: ['Monster Under the Bed','bed-monster','Burrow','Digs through soil to uncover buried objects and hidden passages.','He keeps to the dark under the bed, but good manners can coax him out.','Chocolate-chip cookies','Lights in his eyes','Under the bedroom bed','Finally. Someone with manners.'],
  [mainIds.shadow]: ['Shadow Creature','shadow','Shadow Form','Turns to mist to slip through suitable barriers and undo locks from the other side.','A quiet wanderer who got tired of being followed by a flashlight.','Darkness','Flashlights','Backyard','How would YOU like someone shining a light in your face?!'],
  [mainIds.double]: ['Doppelgänger','double','Mimicry','Assumes another person’s appearance.','A practiced impersonator with a convincing old man’s voice.','Impersonations','Being pinched',"Neighbor’s porch",'Three hours practicing that old man’s voice. Three hours!'],
};

// Only known roster identities are restored; aliases never create additional monsters.
const monsterAliases = new Map(Object.entries(bios).flatMap(([id,bio])=>[[id,id],[bio[0].normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ +/g,'-'),id]]));
export function normalizeMonsterIds(ids) {
  return [...new Set((Array.isArray(ids)?ids:[]).flatMap(value=>{
    if(typeof value!=='string')return [];
    const id=monsterAliases.get(value.trim().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ +/g,'-'));
    return id?[id]:[];
  }))];
}
export function normalizeChapter(value) {
  if(value==null)return 1;
  if(typeof value==='string'&&/^[1-6]$/.test(value))value=Number(value);
  return Number.isInteger(value)&&value>=1&&value<=6?value:null;
}
export function chapterForRoom(room) {
  if(typeof room!=='string'||!Object.hasOwn(rooms,room))return null;
  const i=[chapterTwoRooms,chapterThreeRooms,chapterFourRooms,chapterFiveRooms,chapterSixRooms].findIndex(map=>Object.hasOwn(map,room));
  return i<0?1:i+2;
}
const dialogueActions = [
  [], ['intro','close','ending',...Object.values(mainIds)], ['open-casket','undertaker-memory',...Object.keys(chapterTwoBios)],
  ['fisher-gone','brother-gone','sister-gone',...Object.keys(chapterThreeBios)],
  ['farm-permission','farm-second-request','farm-gargoyle-away','farm-woman-gone','farm-crow-sight','farm-complete',...Object.keys(chapterFourBios)],
  ['five-gargoyle-return','five-memory','five-companion','five-brother-left','five-younger-left','five-doll-return','five-children-gone','five-complete',...Object.keys(chapterFiveBios)],
  ['six-kitchen-eject','six-retire','six-retreat','six-bath','six-spider-retreat','six-gargoyle-farewell','six-gargoyle-ready','six-tower','six-homecoming','six-epilogue-page',...Object.keys(chapterSixBios)]
];
// Rewind a damaged cursor, never execute a reward callback during loading.
// If the transaction itself cannot be verified, reject rather than drop its reward.
export function validateSavedDialogue(state,{tutorial=false}={}) {
  const d=state.dialogue;
  if(d==null)return state.pending==null;
  if(typeof d!=='object'||Array.isArray(d))return false;
  if(d.temporary===true&&d.after==null&&state.pending==null){state.dialogue=null;return true;}
  if(d.after!=null&&(tutorial||!dialogueActions[state.chapter]?.includes(d.after)))return false;
  if(state.pending!=null&&(state.chapter!==1||!Object.values(mainIds).includes(state.pending)||state.pending!==d.after))return false;
  if(!Array.isArray(d.lines)||!d.lines.every(row=>Array.isArray(row)&&row.length===2&&row.every(x=>typeof x==='string')))return false;
  const panelOnly=state.chapter===5&&d.after==='five-memory'&&d.sceneEffect==='five-puppet-memory'&&d.lines.length===0;
  if(!d.lines.length&&!panelOnly)return false;
  if(!Number.isInteger(d.index)||d.index<0||d.index>=Math.max(1,d.lines.length))d.index=0;
  return true;
}

export const shadowRooms = ['street','yard','backyard'];
export const localKey = 'llw-mbn-chapter-one-v1';
export const chapters = {
  1: { number: 'One', title: 'Things That Go Bump' },
  2: { number: 'Two', title: 'Playing With Dead Things' },
  3: { number: 'Three', title: 'Little Sinners' },
  4: { number: 'Four', title: 'Something Wicked This Way Grows' },
  5: { number: 'Five', title: 'Some Assembly Required' },
  6: { number: 'Six', title: castleChapterName },
};
export const chapterLabel = ({ chapter }) => {
  const { number, title } = chapters[chapter];
  return `Chapter ${number} — ${title}`;
};
export const newGame = () => ({
  version:1, chapter:1, room:'street', inventory:[], acquired:[], found:[], story:{}, hints:{},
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
    if (!state || typeof state!=='object') return null;
    state.chapter = normalizeChapter(state.chapter);
    if (state.chapter === 5 && state.room === 'carousel') state.room = 'marionette-stage';
    if (state.version === 1 && !state.tutorial && state.chapter!==null && chapterForRoom(state.room)===state.chapter
      && ['inventory','acquired','found'].every(key => Array.isArray(state[key]))
      && state.story && state.hints) {
      state.found=normalizeMonsterIds(state.found);
      if (!validateSavedDialogue(state)) return null;
      // Castle progress is a normal save. Do not run earlier-chapter inventory migrations here.
      const castleRoom = Object.hasOwn(chapterSixRooms,state.room);
      if (state.chapter === 6 || castleRoom) {
        if (state.chapter !== 6 || !castleRoom) return null;
        state.finished = false;
        restoreCastleProgress(state);
        state.dialogue = restoreCastleDialogue(state);
        state.pending = null;
        return state;
      }
      if (state.chapter === 5 && !state.dialogue && state.story.workshop?.complete) state.finished = true;
      if (state.chapter === 1 && chapterOneDepartureReady(state) && !hasChapterOneRecruits(state)) {
        // A campaign save from the short-lived bypass release stays in Chapter One.
        // Reopen exploration without removing items, discoveries or the cemetery key.
        state.finished = false;
        state.story.endingReady = true;
        delete state.story.chapterOneComplete;
      } else if (state.finished && state.chapter === 1 && canEnterChapterTwo(state)) state.story.chapterOneComplete = true;
      if (state.room !== 'porch' && state.found.includes(mainIds.double)) {
        state.story.doubleDeparted = true;
        state.door = false;
      }
      if (state.dialogue?.temporary) state.dialogue = null;
      // Restore legacy saves parked on either retired, unvoiced Mumbles line.
      if (Array.isArray(state.dialogue?.lines)) state.dialogue.lines=state.dialogue.lines.map(row=>
        Array.isArray(row)&&row[0]==='Mumbles'&&['I found your battery! It was hiding with the dust bunnies.','Here’s the shovel. It’s bigger than it looked.'].includes(row[1])
          ? ['Mumbles','........'] : row);

      if (state.chapter === 3 && Array.isArray(state.dialogue?.lines)) state.dialogue.lines=state.dialogue.lines.map(row=>
        Array.isArray(row)&&['Lottie','Troll'].includes(row[0])&&typeof row[1]==='string'
          ? [row[0],row[1].replace(/\bGracy\b/g,'Gracie').replace(/\bGRACY\b/g,'GRACIE')] : row);

      restoreCemetery(state);
      restoreCathedral(state);
      restoreFarm(state);
      restoreWorkshop(state);
      const effect = state.dialogue?.sceneEffect;
      if (state.room === 'mausoleum' && effect === 'sarcophagus-rattle') state.dialogue = null;
      if (state.room === 'casket' && effect === 'skeleton-reveal') state.room = 'graveyard';
      if (state.room === 'mausoleum' && state.story.cemetery?.coffin && state.dialogue?.lines?.[0]?.[0] === 'Zombie') {
        state.dialogue.sceneEffect = 'zombie-reveal';
      }
      // Older saves kept the music even after the doll accepted it.
      if (state.found.includes(mainIds.doll) || state.dialogue?.after === mainIds.doll) {
        consumeQuestItem(state,'music');
      }
      return state;
    }
  } catch {}
  return null;
}

export const restore = raw => readProgress(raw) ?? newGame();

export function consumeQuestItem(state, id) {
  if (itemDefinitions[id]?.classification === itemClass.consumableQuest) consume(state,id);
}

export function combinationPlan(state, parts) {
  if (state.tutorial || parts.length < 2 || new Set(parts).size !== parts.length) return null;
  return (state.chapter === 6 ? castleRecipes : state.chapter === 5 ? workshopRecipes : chapterTwoRecipes).find(recipe => parts.every(id => recipe.parts.includes(id)) && (recipe.result!=='treatment'||ointmentApproved(state))) ?? null;
}

export function combine(state, ...parts) {
  if (new Set(parts).size !== parts.length || !parts.every(id => state.inventory.includes(id))) return null;
  const recipe = state.tutorial
    ? { 'broken-bell+clapper':'repaired-bell' }
    : { 'music-left+music-right':'music', 'battery+flashlight':'light' };
  const plan = combinationPlan(state,parts);
  const result = plan && parts.length === plan.parts.length && (!plan.recipe || cemetery(state).recipe)
    ? plan.result : recipe[parts.slice().sort().join('+')];
  if (!result || state.acquired.includes(result)) return null;
  consume(state,...parts);
  give(state,result);
  if(result==='six-dog-ball')consume(state,'glue','six-rubber-patch');
  if(state.chapter===6) speak(state,[['Lottie',result==='six-grape-juice' ? 'A little squeezing and... homemade grape juice!' : 'There! Now I can blow it up again.']]);
  return result;
}

export function advance(state) {
  const dialogue = state.dialogue;
  if (!dialogue || ++dialogue.index < dialogue.lines.length) return;
  state.dialogue = null;
  if (state.chapter === 6) finishCastleDialogue(state,dialogue.after);
  if (state.chapter === 2) finishChapterTwoDialogue(state,dialogue.after);
  if (state.chapter === 3) finishChapterThreeDialogue(state,dialogue.after);
  if (state.chapter === 5 || dialogue.after === 'living-slime') finishWorkshopDialogue(state,dialogue.after);
  if (state.chapter === 4) finishFarmDialogue(state,dialogue.after);
  if (Object.hasOwn(bios,dialogue.after)) {
    if (!state.found.includes(dialogue.after)) state.found.push(dialogue.after);
    state.pending = null;
  } else if (dialogue.after === 'close') {
    state.door = false;
  } else if (dialogue.after === 'intro') {
    state.intro = true;
  } else if (dialogue.after === 'open-casket') {
    state.room = 'casket';
  } else if (dialogue.after === 'ending') {
    state.story.endingReady = true;
  }
}

export function travel(state, room) {
  if (state.chapter === 6) {
    if(storageDark(state)&&room==='six-boiler'&&state.dialogue?.lines?.length===1&&state.dialogue.lines[0][1]===storageDarkLine)state.dialogue=null;
    if (state.dialogue || state.finished || state.room === room) return false;
    return enterCastleRoom(state,room);
  }
  if (state.chapter === 1 && state.room === 'street' && room === 'cemetery-entrance' && !requestChapterOneDeparture(state)) return false;
  const link = rooms[state.room][2].includes(room) || (state.room === 'street' && room === 'cemetery-entrance');
  if (state.dialogue || state.finished || !link || !chapterTwoExitAllowed(state,room) || !farmExitAllowed(state,room) || !workshopExitAllowed(state,room)) return false;
  if (state.room === 'porch') {
    if (state.found.includes(mainIds.double)) state.story.doubleDeparted = true;
    if (state.knocks < 4 || state.story.doubleDeparted) state.door = false;
    state.story.ask = null;
  }
  if (state.room === 'street' && room === 'cemetery-entrance') state.story.chapterOneComplete = true;
  if (state.chapter === 3 || Object.hasOwn(chapterThreeRooms,room)) enterChapterThreeRoom(state,room);
  const previous = state.room;
  state.room = room;
  state.chapter = Object.hasOwn(chapterFiveRooms,room) ? 5 : Object.hasOwn(chapterFourRooms,room) ? 4 : Object.hasOwn(chapterThreeRooms,room) ? 3 : Object.hasOwn(chapterTwoRooms,room) ? 2 : 1;
  if (state.chapter === 2) enterChapterTwoRoom(state,room);
  if (state.chapter === 5) enterWorkshopRoom(state,room,previous);
  if (state.chapter === 4) enterFarmRoom(state,room,previous);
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
  porch: ['knock','neighbor','elbow'],
};
const pickups = { book:['music-right','You find a torn half of some sheet music in the old book.'],
  box:['music-left','A torn half of some sheet music lies inside the storage box.'],
  flashlight:['flashlight','The flashlight is missing its battery.'],
  jar:['cookie','There’s a chocolate-chip cookie in the jar.'] };
const discovered = (s,id) => s.found.includes(mainIds[id]);
export const porchOpen = state => state.door && !state.story.doubleDeparted;
export function visibleTarget(s,target) {
  if (s.chapter === 6) return castleTargetVisible(s,target);
  if (target === 'environment') return Boolean(rooms[s.room][3]);
  if (!targets[s.room].includes(target)) return false;
  if (target === 'shadow') return s.inventory.includes('light') && shadowRooms[s.shadow] === s.room;
  if (target === 'lottie') return !s.intro;
  if (target === 'flashlight') return !s.acquired.includes('flashlight');
  if (target === 'neighbor') return porchOpen(s) && !discovered(s,'double') && !s.pending;
  if (target === 'elbow') return visibleTarget(s,'neighbor') && s.knocks === 4
    && (!s.dialogue || s.dialogue.lines[0]?.[0] === 'Neighbor');
  if (target === 'knock') return !porchOpen(s) && s.knocks < 4 && !s.story.doubleDeparted;
  return true;
}

const examinations = {
  neighbor:['Neighbor','The neighbor looks like he was just woken up.'],
  book:['Old Book','An old book rests on the coffee table.'],
  couch:['Couch',s => s.acquired.includes('battery') ? 'Nothing else within reach.' : 'A battery rolled under the couch. You can see it, but you can’t reach it.'],
  box:['Storage Box','An old storage box sits beside the shelves.'],
  shelf:['Doll Shelf',s => discovered(s,'doll') ? 'The other dolls sit very still.' : 'One of the dolls seems to watch you.'],
  flashlight:['Flashlight','A flashlight lies on the chest.'],
  bed:['Under the Bed',s => discovered(s,'bed') ? 'Your new friend is out of hiding.' : 'It’s too dark to see much under the bed.'],
  jar:['Cookie Jar','A cookie jar sits on the kitchen table.'],
  soil:['Disturbed Soil',s => s.acquired.includes('key') ? 'The hole where you found the cemetery key.' : 'The soil between the roots has been disturbed.'],
  shadow:['Shadow','A patch of darkness seems deeper than the shadows around it.'],
  knock:['Door','The neighbor’s front door is closed.'],
};

const handLabels = {
  book:'Open Old Book', box:'Open Storage Box', flashlight:'Pick Up Flashlight',
  jar:'Open Cookie Jar', knock:'Knock on Door', elbow:'Interact with Neighbor',
};

export function interaction(s,target,cursor,selection) {
  if(selection?.type==='ability'&&selection.id==='gargoyle'&&s.story.farm?.flightAway&&s.chapter<6)return null;
  if(storageDark(s))return castleInteraction(s,target,cursor,selection);
  const ordinary = sceneryAction(s,target,cursor,selection); if(ordinary) return ordinary;
  if (s.chapter === 6) return castleInteraction(s,target,cursor,selection);
  if (Object.hasOwn(chapterFiveRooms,s.room)) return workshopInteraction(s,target,cursor,selection);
  if (Object.hasOwn(chapterFourRooms,s.room)) return farmInteraction(s,target,cursor,selection);
  if (Object.hasOwn(chapterThreeRooms,s.room)) return chapterThreeInteraction(s,target,cursor,selection);
  if (Object.hasOwn(chapterTwoRooms,s.room)) return chapterTwoInteraction(s,target,cursor,selection);
  if (s.finished || !visibleTarget(s,target) || (s.dialogue && target !== 'elbow')) return null;
  if (target === 'lottie') return selection ? null : {kind:'talk',label:'Talk to Lottie'};
  if (target === 'environment') {
    return cursor === 'eye' && !selection ? {kind:'examine',label:`Examine ${rooms[s.room][0]}`} : null;
  }
  if (selection) {
    const {id,type} = selection;
    const ownsSelection = type === 'item' ? s.inventory.includes(id)
      : type === 'ability' && Object.hasOwn(bios,id) && s.found.includes(id);
    const object = examinations[target]?.[0];
    if (cursor === 'hand' && ownsSelection && object && target !== 'neighbor')
      return {kind:'target',label:`Use on ${object}`};
    return null;
  }
  if (cursor === 'hand' && target === 'bed' && !discovered(s,'bed')) return {kind:'bed-warning',label:'Touch the Bed'};
  const touchesUnrecruitedShelf = cursor === 'hand' && target === 'shelf' && !discovered(s,'doll');
  if ((cursor === 'eye' || touchesUnrecruitedShelf) && examinations[target])
    return {kind:'examine',label:`Examine ${examinations[target][0]}`};
  if (cursor === 'talk' && target === 'neighbor' && [1,2].includes(s.story.ask))
    return {kind:'talk',label:`Talk to ${examinations[target][0]}`};
  if (cursor === 'hand' && handLabels[target]) return {kind:'hand',label:handLabels[target]};
  return null;
}

// Each puzzle owns one reward; individual abilities supply their own dialogue and scene effect.
const abilityPuzzles = {
  couch: {
    reward:'battery',
    solutions:{
      [mainIds.doll]: { speaker:'Living Doll', sceneEffect:'doll-crawl', line:"A battery? That's what you needed? Do you have any idea what's living under that couch? Disgusting." },
      mumbles: { speaker:'Mumbles', line:'........', sceneEffect:'mumbles-couch' },
    },
  },
};

export function inspect(s,target,cursor,selection) {
  if(selection?.type==='ability'&&selection.id==='gargoyle'&&s.story.farm?.flightAway&&s.chapter<6)return 'Flight is temporarily unavailable.';
  if(storageDark(s))return castleInspect(s,target,cursor,selection);
  if(sceneryInspect(s,target,cursor,selection)) { return ''; }
  if (s.chapter === 6) return castleInspect(s,target,cursor,selection);
  if (Object.hasOwn(chapterFiveRooms,s.room)) return inspectWorkshop(s,target,cursor,selection);
  if (Object.hasOwn(chapterFourRooms,s.room)) return inspectFarm(s,target,cursor,selection);
  if (Object.hasOwn(chapterThreeRooms,s.room)) return inspectChapterThree(s,target,cursor,selection);
  if (Object.hasOwn(chapterTwoRooms,s.room)) return inspectChapterTwo(s,target,cursor,selection);
  const action = interaction(s,target,cursor,selection);
  if (!action) return '';
  const tell = text => speak(s,talk('You',text));
  if (action.kind === 'bed-warning') { tell("I wouldn't do that. Who knows what's under there?"); return ''; }
  if (action.kind === 'examine') {
    const description = target === 'environment' ? rooms[s.room][3] : examinations[target][1];
    const line = typeof description === 'function' ? description(s) : description;
    if (target === 'shelf' && !discovered(s,'doll')) {
      speak(s,[['You',line],['Lottie','Nobody sings her little song anymore.']]);
    } else {
      tell(line);
    }
    return '';
  }
  if (action.kind === 'talk') {
    if (target === 'lottie') speak(s,opening,'intro');
    else askNeighbor(s);
    return '';
  }
  if (selection) {
    const { id, type } = selection;
    const puzzle = type === 'ability' && Object.hasOwn(abilityPuzzles,target) ? abilityPuzzles[target] : null;
    const solution = puzzle && Object.hasOwn(puzzle.solutions,id) ? puzzle.solutions[id] : null;
    if (solution) {
      if (!give(s,puzzle.reward)) return 'That doesn’t seem to work here.';
      speak(s,talk(solution.speaker,solution.line));
      if (solution.sceneEffect) s.dialogue.sceneEffect = solution.sceneEffect;
      return '';
    }

    if (target === 'shelf' && type === 'item' && id === 'music' && !discovered(s,'doll')) {
      consumeQuestItem(s,'music');
      s.pending = mainIds.doll;
      speak(s,[['You','♪ …'], ...exchange('Living Doll','You missed a note.','You can talk?!',
        "And apparently you can't sing.",'Lottie sent me.','Oh, that dreadful child. I adore her.'),
        ['Living Doll','If you need something from a small space, you only have to ask.']],mainIds.doll);
      s.dialogue.sceneEffect = 'player-humming';
    } else if (target === 'bed' && type === 'item' && id === 'light' && !discovered(s,'bed')) {
      s.story.bedSeen = true;
      tell('Two amber eyes flare under the bed. Something retreats into the dark.');
    } else if (target === 'bed' && type === 'item' && id === 'cookie' && !discovered(s,'bed')) {
      if (!s.story.bedSeen) {
        speak(s,talk('Lottie','It’s too dark to see who’s under there.'));
        return '';
      }
      consumeQuestItem(s,'cookie');
      s.pending = mainIds.bed;
      speak(s,exchange('Monster Under the Bed','Is that chocolate chip?','Yes.',
        'Finally. Someone with manners.','Can we be friends?','Deal. Let me know if you need anything dug up.'),mainIds.bed);
    } else if (target === 'soil' && type === 'ability' && id === mainIds.bed && give(s,'key')) {
      speak(s,ending,'ending');
      s.dialogue.sceneEffect = 'bed-dig';
    } else if (target === 'shadow' && type === 'item' && id === 'light') {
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
  if (pickups[target]) {
    const [id,line] = pickups[target];
    tell(give(s,id) ? line : 'You already checked here.');
  }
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

function askNeighbor(s) {
  const first = s.story.ask === 1;
  speak(s,[
    ['You',first ? 'Do you have any cookies?' : 'Do you have a flashlight I could borrow?'],
    ['Neighbor',first ? "Are you insane?! It's the middle of the night! SCRAM!"
      : 'What the damn hell?! I told you to get out of here!'],
  ],'close');
  s.story.ask = null;
}

export function hint(s,cursor = 'talk') {
  if (s.chapter === 6) return hintCastle(s);
  if (cursor !== 'talk' || s.dialogue || s.finished) return;
  if (Object.hasOwn(chapterFiveRooms,s.room)) return hintWorkshop(s);
  if (Object.hasOwn(chapterFourRooms,s.room)) return hintFarm(s);
  if (Object.hasOwn(chapterThreeRooms,s.room)) return hintChapterThree(s);
  if (Object.hasOwn(chapterTwoRooms,s.room) || s.story.cemetery?.introduced) return hintChapterTwo(s);
  if (s.story.chapterOneComplete && hasChapterOneRecruits(s)) {
    speak(s,talk('Lottie','That mark on your key looks like the cemetery gate. It’s up the street.'));
    s.dialogue.hint = true;
    return;
  }
  const has = id => s.acquired.includes(id);
  const mumbles = s.found.includes('mumbles');
  const needsDoll = !discovered(s,'doll');
  const batteryHint = mumbles
    ? discovered(s,'doll')
      ? 'Shrink or the Living Doll’s Small Spaces might come in handy by the living-room couch.'
      : 'Mumbles’ Shrink might come in handy by the living-room couch.'
    : 'The Living Doll fits into awfully little spaces. How much room is under that couch?';
  const stages = [
    [!s.intro && !has('key'),'street','I’m looking for my friends.','You can talk to me on the street.'],
    [needsDoll && !has('music') && !has('music-left'),'box','Forgotten things tend to end up downstairs.','Check the storage box in the basement.'],
    [needsDoll && !has('music') && !has('music-right'),'book','There’s another piece of that song somewhere in the living room.','Look inside the old book in the living room.'],
    [needsDoll && !has('music'),'music','A torn song is still a song.','Those torn edges look awfully friendly.'],
    [needsDoll && !discovered(s,'doll'),'shelf','Someone misses her favorite tune.','I wonder if the doll on the bedroom shelf remembers that song.'],
    [!has('flashlight') && !has('light'),'flashlight','Even monsters have trouble seeing in the dark.','Take the flashlight in the bedroom.'],
    [!has('battery') && !has('light'),'couch','Something rolled under the couch. I’m not reaching under there.',batteryHint],
    [!has('light'),'light','Every flashlight needs a little spark.','I bet that battery would feel right at home inside the flashlight.'],
    [!s.story.bedSeen,'bed','The dust under the bed isn’t alone.','I wonder what you’d see if the dust under the bedroom bed had a little light.'],
    [!discovered(s,'bed') && !s.inventory.includes('cookie'),'cookie-jar','He likes cookies. Just don’t let him eat the plate again.','I think there’s a cookie left in the kitchen jar.'],
    [!discovered(s,'bed'),'cookie','I wonder whose chocolate chips those are going to be.','I bet he can smell that cookie from under the bed.'],
    [!has('key'),'soil','Those claws look useful. Have you looked beneath the tree?','The dirt under the swing tree looks soft. I wonder who likes to dig.'],
    [true,'ending','That key looks familiar.','You can finish Chapter One whenever you’re ready.'],
  ];
  const [,id,cryptic,direct] = stages.find(([needed]) => needed);
  const message = s.hints[id] ? direct : cryptic;
  s.hints[id] = true;
  speak(s,talk('Lottie',message),null);
  s.dialogue.hint = true;
}


