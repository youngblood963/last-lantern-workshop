// Chapter Six navigation and progression. Puzzle and finale mechanics follow separately.
import { speak } from "./progress.mjs";
const r=(name,art,exits)=>({name,art,exits});
const e=(direction,bounds)=>[direction,bounds];
export const castleLocations={
 'six-bridge':r('Stone Bridge','six-stone-bridge',{'six-entrance':e('up',[48,43,19,23])}),
 'six-entrance':r('Castle Entrance','six-castle-entrance',{'six-bridge':e('down',[42,80,16,19]),'six-garden':e('left',[11,35,19,34]),'six-side':e('right',[80,48,19,28]),'six-grand-hall':e('up',[49,43,17,34])}),
 'six-side':r('Castle Side Entrance','six-castle-side-entrance',{'six-entrance':e('left',[7,47,20,26]),'six-kitchen':e('up',[79,52,13,17])}),
 'six-kitchen':r('Kitchen','six-kitchen',{'six-side':e('down',[85,34,12,35]),'six-tapestry':e('left',[0,26,17,42]),'six-boiler':e('up',[40,30,10,33])}),
 'six-tapestry':r('Tapestry Hallway','six-tapestry-hallway',{'six-den':e('left',[1,29,15,40]),'six-kitchen':e('right',[74,28,12,40]),'six-upper':e('up',[38,37,22,29]),'six-grand-hall':e('up',[62,28,12,37])}),
 'six-den':r('Den','six-den',{'six-tapestry':e('right',[81,21,18,51])}),
 'six-grand-hall':r('Grand Entrance Hall','six-grand-entrance-hall',{'six-entrance':e('down',[42,30,17,43]),'six-tapestry':e('right',[71,24,22,49])}),
 'six-boiler':r('Basement and Boiler Room','six-basement-boiler-room',{'six-kitchen':e('up',[58,31,29,37])}),
 'six-upper':r('Upper Hallway','six-upper-hallway',{'six-housekeeper':e('left',[3,23,12,46]),'six-caretaker':e('up',[19,29,11,38]),'six-tapestry':e('down',[33,48,21,18]),'six-study':e('up',[57,29,11,38]),'six-bathroom':e('right',[70,23,12,44]),'six-observatory':e('right',[84,27,15,39])}),
 'six-caretaker':r("Caretaker’s Bedroom",'six-caretakers-bedroom',{'six-upper':e('right',[83,26,12,43]),'six-tower':e('up',[67,29,13,30])}),
 'six-housekeeper':r("Housekeeper’s Bedroom",'six-housekeepers-bedroom',{'six-upper':e('right',[83,26,12,43])}),
 'six-bathroom':r('Bathroom','six-bathroom',{'six-upper':e('right',[83,25,12,43])}),
 'six-study':r('Study','six-study',{'six-upper':e('left',[2,25,12,43]),'six-observatory':e('right',[86,24,12,42])}),
 'six-observatory':r('Hidden Observatory','six-hidden-observatory',{'six-study':e('left',[15,28,15,40]),'six-upper':e('right',[86,24,13,46])}),
 'six-garden':r('Castle Garden','six-castle-garden',{'six-entrance':e('left',[3,21,20,46])}),
 'six-tower':r('Tower Staircase','six-tower-staircase',{'six-caretaker':e('down',[41,80,17,19]),'six-rooftop':e('up',[69,14,13,30])}),
 'six-rooftop':r('Rooftop Battlements','six-rooftop-battlements',{'six-tower':e('down',[42,78,16,21])})
};
// Character presentation only. No recruitment, puzzle, or relocation triggers are active.
// Bounds use the same scene-relative percentages as the existing navigation sprites.
const placement=(room,art,bounds,visible=true,grayscale=true)=>({room,art,bounds,visible,grayscale});
export const castleCharacters={
 abomination:{name:'Abomination',mandatory:true,ability:'Strength',initial:placement('six-garden','six-abomination',[39,39,31,54],false,false)},
 housekeeper:{name:'Housekeeper',initial:placement('six-kitchen','six-housekeeper-standing',[51,21,20,55]),alternate:{sleeping:placement('six-housekeeper','six-housekeeper-sleeping',[9,45.5,17.5,11.5])}},
 caretaker:{name:'Caretaker',initial:placement('six-study','six-caretaker-reading',[15.5,34,22,45]),alternate:{sleeping:placement('six-caretaker','six-caretaker-sleeping',[14,48,20,13.5])}},
 'german-shepherd':{name:'German Shepherd',initial:placement('six-kitchen','six-german-shepherd',[63,69,21,19]),alternate:{bedroom:placement('six-housekeeper','six-german-shepherd',[36,69,20,18])}},
 hellhound:{name:'Hellhound',mandatory:false,missable:true,ability:'Fire Breath',initial:placement('six-tapestry','six-hellhound',[46,63,24,34],false,false)},
 vampire:{name:'Vampire',mandatory:false,missable:true,ability:'Rejuvenation',initial:placement('six-observatory','six-vampire',[56,26,19,53],false,false)},
 ghost:{name:'Ghost',mandatory:true,ability:'Invisibility / Phase',initial:placement('six-tower','six-ghost',[17,19,29,57])}
};
// Future owner-defined puzzles may explicitly select one alternate state per character.
// Missing or unknown state keys always fall back to the initial placement.
export function castleCharacterSprites(s) {
 if(s.chapter!==6 || s.tutorial) return [];
 const selected=s.story?.castle?.characters;
 return Object.entries(castleCharacters).flatMap(([id,character])=>{
  const key=selected?.[id];
  const pose=character.alternate && Object.hasOwn(character.alternate,key)
   ? character.alternate[key] : character.initial;
  return pose.visible && pose.room===s.room ? [{id,name:character.name,...pose}] : [];
 });
}

export const castleStart='six-bridge';
export const castleChapterName='Home Before Midnight';
export const castleTitle=`Chapter Six — ${castleChapterName}`;
export const chapterSixRooms=Object.fromEntries(Object.entries(castleLocations).map(([id,{name,exits}])=>[id,[name,1672/941,Object.keys(exits),'']]));
export function castleTravel(room,destination){
 return Object.hasOwn(castleLocations[room]?.exits ?? {},destination)?destination:room;
}


// Both completion representations are accepted for saves made before Chapter Six existed.
export function canStartChapterSix(s) {
 return !s.tutorial && s.chapter===5 && !s.dialogue &&
   Boolean(s.finished || s.story?.workshop?.complete);
}
export function startChapterSix(s) {
 if (!canStartChapterSix(s)) return false;
 (s.story.workshop ??= {}).complete=true;
 s.chapter=6;
 s.room=castleStart;
 s.finished=false;
 s.dialogue=null;
 s.pending=null;
 return true;
}

// Optional, repeatable retirement tribute. It grants nothing and changes no story flags.
export const forgePlaqueBounds = [20,40,13,14];
export const forgePlaqueDialogue = [
 ['You','Installed by Forge. Never serviced.'],
 ['Lottie',"Well, I hope he knows what he's doing!"]
];
export const forgeCreditsTribute = 'In recognition of Forge — who built the worlds we dreamed up.';
export function castleTargetVisible(s,target) {
 return s.chapter===6 && s.room==='six-boiler' && target==='forge-plaque';
}
export function castleInteraction(s,target,cursor,selection) {
 return castleTargetVisible(s,target) && !s.dialogue && !s.finished && cursor==='eye' && !selection
   ? {kind:'examine',label:"Inspect Manufacturer's Plaque"} : null;
}
export function castleInspect(s,target,cursor,selection) {
 if (castleInteraction(s,target,cursor,selection)) {
   speak(s,forgePlaqueDialogue.map(line=>[...line]));
   s.dialogue.sceneEffect='six-forge-plaque';
 }
 return '';
}
export function restoreCastleDialogue(s) {
 const d=s.dialogue;
 if (s.room==='six-boiler' && d?.sceneEffect==='six-forge-plaque' &&
     Number.isInteger(d.index) && d.index>=0 && d.index<forgePlaqueDialogue.length &&
     JSON.stringify(d.lines)===JSON.stringify(forgePlaqueDialogue)) {
   return {lines:forgePlaqueDialogue.map(line=>[...line]),index:d.index,after:null,sceneEffect:'six-forge-plaque'};
 }
 return null;
}
