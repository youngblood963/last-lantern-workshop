import {castleIntroduction,gargoyleDiscovery,gargoyleRestored,gargoyleFarewell,denRetreat,denSafe,spiderRetreat,spiderSafe} from './final-narrative.mjs';
import {sceneryAction, sceneryInspect} from "./environmental-interactions.mjs?v=environmental-1";
// Chapter Six navigation and progression. Puzzle and finale mechanics follow separately.
import { startEpilogue, nextEpiloguePage, restoreEpilogue } from "./epilogue.mjs?v=look-closer-1";
import { speak, give, consume, progressiveClue } from "./progress.mjs?v=clue-corrections-1";
const r=(name,art,exits)=>({name,art,exits});
const e=(direction,bounds)=>[direction,bounds];
export const castleLocations={
 'six-bridge':r('Stone Bridge','six-stone-bridge',{'six-entrance':e('up',[48,43,19,23])}),
 'six-entrance':r('Castle Entrance','six-castle-entrance',{'six-bridge':e('down',[42,80,16,19]),'six-garden':e('left',[11,35,19,34]),'six-side':e('right',[80,48,19,28]),'six-grand-hall':e('up',[49,43,17,34])}),
 'six-side':r('Castle Side Entrance','six-castle-side-entrance',{'six-entrance':e('up',[15,48,20,26]),'six-kitchen':e('up',[79,52,13,17])}),
 'six-kitchen':r('Kitchen','six-kitchen',{'six-side':e('down',[85,34,12,35]),'six-tapestry':e('left',[0,26,17,42]),'six-boiler':e('up',[40,30,10,33])}),
 'six-tapestry':r('Tapestry Hallway','six-tapestry-hallway',{'six-den':e('left',[1,29,15,40]),'six-kitchen':e('right',[74,28,12,40]),'six-upper':e('up',[38,37,22,29]),'six-grand-hall':e('up',[62,28,12,37])}),
 'six-den':r('Den','six-den',{'six-tapestry':e('right',[81,21,18,51])}),
 'six-grand-hall':r('Grand Entrance Hall','six-grand-entrance-hall',{'six-entrance':e('down',[42,30,17,43]),'six-tapestry':e('right',[71,24,22,49])}),
 'six-boiler':r('Basement and Boiler Room','six-basement-boiler-room',{'six-kitchen':e('up',[58,31,29,37]),'six-storage':e('right',[88,23,11,48])}),
 'six-storage':r('Hidden Basement Storage','six-storage',{'six-boiler':e('up',[4,25,19,58])}),
 'six-upper':r('Upper Hallway','six-upper-hallway',{'six-housekeeper':e('left',[3,23,12,46]),'six-caretaker':e('up',[19,29,11,38]),'six-tapestry':e('down',[33,48,21,18]),'six-study':e('up',[57,29,11,38]),'six-bathroom':e('right',[70,23,12,44])}),
 'six-caretaker':r("Caretaker’s Bedroom",'six-caretakers-bedroom',{'six-upper':e('right',[83,26,12,43]),'six-tower':e('up',[67,29,13,30])}),
 'six-housekeeper':r("Housekeeper’s Bedroom",'six-housekeepers-bedroom',{'six-upper':e('right',[83,26,12,43])}),
 'six-bathroom':r('Bathroom','six-bathroom',{'six-upper':e('right',[83,25,12,43])}),
 'six-study':r('Study','six-study',{'six-upper':e('left',[2,25,12,43]),'six-observatory':e('right',[86,24,12,42])}),
 'six-observatory':r('Hidden Observatory','six-hidden-observatory',{'six-study':e('left',[15,28,15,40])}),
 'six-garden':r('Castle Garden','six-castle-garden',{'six-entrance':e('left',[3,21,20,46])}),
 'six-tower':r('Tower Staircase','six-tower-staircase',{'six-caretaker':e('down',[41,80,17,19]),'six-rooftop':e('up',[69,14,13,30])}),
 'six-rooftop':r('Rooftop Battlements','six-rooftop-battlements',{'six-tower':e('down',[90,80,10,20])})
};
// Character presentation only. No recruitment, puzzle, or relocation triggers are active.
// Bounds use the same scene-relative percentages as the existing navigation sprites.
const placement=(room,art,bounds,visible=true,grayscale=true)=>({room,art,bounds,visible,grayscale});
export const castleCharacters={
 abomination:{name:'Abomination',mandatory:true,ability:'Supernatural Strength',initial:placement('six-garden','six-abomination',[39,39,31,54],false,false)},
 housekeeper:{name:'Housekeeper',initial:placement('six-kitchen','six-housekeeper-standing',[51,21,20,55]),alternate:{sleeping:placement('six-housekeeper','six-housekeeper-sleeping',[9,45.5,17.5,11.5])}},
 caretaker:{name:'Caretaker',initial:placement('six-den','six-caretaker-reading',[42,43,24,39]),alternate:{sleeping:placement('six-caretaker','six-caretaker-sleeping',[14,48,20,13.5])}},
 'german-shepherd':{name:'German Shepherd',initial:placement('six-kitchen','six-german-shepherd',[63,69,21,19]),alternate:{bedroom:placement('six-housekeeper','six-german-shepherd',[36,69,20,18])}},
 hellhound:{name:'Hellhound',mandatory:false,missable:true,ability:'Furry Friends',initial:placement('six-tapestry','six-hellhound',[41,63,24,34],false,false)},
 vampire:{name:'Vampire',mandatory:false,missable:true,ability:'Rejuvenation',initial:placement('six-observatory','six-vampire',[56,26,19,53],false,false)},
 ghost:{name:'Ghost',mandatory:true,ability:'Phase Walk',initial:placement('six-tower','six-ghost',[17,19,29,57],true,false)}
};
export function castleCharacterSprites(s) {
 if(s.chapter!==6 || s.tutorial) return [];
 const q=castle(s), d=s.dialogue;
 const poses=[];
 function add(id,p){if(p.room===s.room && p.visible) poses.push({id,name:castleCharacters[id].name,...p});}
 for(const [id,c] of Object.entries(castleCharacters)){
 let p={...c.initial};
 if(id==='caretaker'&&q.retired) p={...c.alternate.sleeping,...(d?.sceneEffect==='six-stone'&&d.index===0?{art:'six-caretaker-startled'}:{})};
 if(id==='housekeeper') p=q.bathDone?c.alternate.sleeping:q.retired?{...p,visible:false}:q.window>=3?placement('six-den',p.art,[69,32,15,48]):p;
 if(id==='german-shepherd') p=q.dogIn?c.alternate.bedroom:q.retired?placement('six-upper','six-dog-awake',[69,58,15,29]):q.window>=3?placement('six-den',p.art,[27,72,19,17]):p;
 if(id==='hellhound') p={...p,visible:!!q.hellActive&&!s.found.includes(id),grayscale:true,...(d?.sceneEffect==='six-hellhound-play'?{art:'six-hellhound-play'}:{})};
 if(id==='vampire') p={...p,visible:d?.after===id,grayscale:false};
 if(id==='ghost') p={...p,visible:!s.found.includes(id)};
 if(id==='abomination') {
  p={...p,visible:!!q.dug&&!s.found.includes(id),grayscale:true};
  if(!q.bloom&&!q.offered) p={...p,art:'six-abomination-silhouette',bounds:[21.23,28.38,17.35,32.94],peeking:true,silhouette:true,grayscale:false};
  else if(!q.offered)p={...p,art:'six-abomination-silhouette',bounds:[40,31,27,61],silhouette:true,grayscale:false};
  if(castleFlowerCinematic(s)) p={...p,visible:false};
 }
 if(d?.sceneEffect==='six-recruited-'+id) p={...c.initial,visible:true,grayscale:false};
 add(id,p);
 }
 return poses;
}
// Flower close-up is a presentation mode, not an environmental sprite or collectible.
export function castleFlowerCinematic(s){
 const d=s.dialogue;
 return s.room==='six-garden'&&d?.after==='abomination'&&d.index>=4
  ?{art:'six-abomination-flower-holding',grayscale:d.index<6}:null;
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
 castle(s).gameplayVersion=2;
 if(s.story.farm)s.story.farm.flightAway=false;
 lines(s,castleIntroduction,null,'six-castle-intro');
 return true;
}

// Optional, repeatable retirement tribute. It grants nothing and changes no story flags.
export const forgePlaqueBounds = [20,40,13,14];
export const forgePlaqueDialogue = [
 ['You','Installed by Forge. Never serviced.'],
 ['Lottie',"Well, I hope he knows what he's doing!"]
];
export const forgeCreditsTribute = 'In recognition of Forge — who built the worlds we dreamed up.';
export const castle = s => (s.story.castle ??= {});
export const storageDarkLine = "It's pitch black in here! Do we have something that could help us see?";
export const storageDark = s => s.chapter===6&&s.room==='six-storage'&&!s.story.castle?.storageLit;
// The working flashlight is retained throughout the normal campaign. Repair a
// malformed older save/replay rather than create an unavailable-item softlock.
function ensureStorageFlashlight(s){
 if(!s.inventory.includes('light'))s.inventory.push('light');
 if(!s.acquired.includes('light'))s.acquired.push('light');
}
function arriveStorage(s){
 const q=castle(s);q.storageVisited=true;
 if(!q.storageLit){ensureStorageFlashlight(s);if(!q.storageClued){q.storageClued=true;say(s,storageDarkLine);}}
}
export const chapterSixItems={
 'six-deflated-ball':['Deflated Dog Ball','A punctured ball in need of repair.'],
 'six-rubber-patch':['Rubber Patch','A patch for a small hole.'],
 'six-dog-ball':['Dog Ball','A repaired, reusable ball.'],
 'six-dog-biscuit':['Dog Biscuit','A treat for a canine friend.'],
 'six-grapes':['Bunch of Grapes','Fresh grapes from the kitchen.'],
 'six-empty-glass':['Empty Glass','A clean drinking glass.'],
 'six-grape-juice':['Glass of Grape Juice','Freshly squeezed grape juice.'],
 'six-bedroom-key':["Caretaker’s Bedroom Key",'Fits the caretaker’s door.'],
 'six-rusted-key':['Old Rusted Key','Too rusty to turn.'],
 'six-garden-key':['Garden Key','Opens the garden gate.'],
 'six-flower-bulb':['Flower Bulb','A living bulb. Regeneration can encourage living plants to grow; select the ability, then the bulb in Inventory.'],
 'six-flower':['Flower','A delicate blooming flower.']
};
export const chapterSixBios={
 ghost:['Ghost','six-ghost','Phase Walk','Pass through solid walls.','A courteous, cheerful ghost.','Visitors','Screaming','Tower Staircase','Some of us have manners.'],
 abomination:['Abomination','six-abomination','Supernatural Strength','Move massive obstacles.','A gentle gardener with enormous hands.','Flowers','Breaking things','Castle Garden','It’s… still alive.'],
 vampire:['Vampire','six-vampire','Rejuvenation','Restore old objects to their former condition.','A vegetarian aristocrat.','Grape juice','Blood','Hidden Observatory','How delightful!'],
 hellhound:['Hellhound','six-hellhound','Furry Friends','Befriend and distract animals.','A playful canine with a fiery coat.','Fetch','Loneliness','Tapestry Hallway','Woof!']
};
export const castleRecipes=[{parts:['six-deflated-ball','six-rubber-patch'],result:'six-dog-ball'},{parts:['six-deflated-ball','glue'],result:'six-dog-ball'},{parts:['six-grapes','six-empty-glass'],result:'six-grape-juice'}];
export function applyCastleInventoryAbility(s,ability,item){
 if(s.chapter!==6||!s.found.includes(ability)||!s.inventory.includes(item)) return false;
 if(['troll','vampire'].includes(ability)&&item==='six-flower-bulb'){consume(s,item);give(s,'six-flower');castle(s).bloom=true;say(s,"It's beautiful!");return true;}
 if(ability==='living-slime'&&item==='six-deflated-ball'){consume(s,item,'glue','six-rubber-patch');give(s,'six-dog-ball');say(s,"There! Now I can blow it up again.");return true;}
 if(['witch','vampire'].includes(ability)&&item==='six-rusted-key'){consume(s,item);gardenKey(s);say(s,"Good as new!");return true;}
 return false;
}
const say=(s,line,after=null)=>speak(s,[['Lottie',line]],after);
const lines=(s,rows,after=null,effect=null)=>{speak(s,rows,after);if(effect)s.dialogue.sceneEffect=effect;};
const has=(s,id)=>s.found.includes(id);
function gardenKey(s){if(!castle(s).garden&&!s.acquired.includes('six-garden-key'))give(s,'six-garden-key');}
function queueHell(s,n){let q=castle(s);q.hellSeen??=[];q.hellQueue??=[];if(!has(s,'hellhound')&&!q.hellSeen.includes(n)&&!q.hellQueue.includes(n))q.hellQueue.push(n);}
export function castleExitAllowed(s,d){
 const q=castle(s), r=s.room;
 if(!castleLocations[r]?.exits[d]||q.homecoming)return false;
 if(d==='six-grand-hall'&&r==='six-entrance')return !!q.front;
 if(d==='six-entrance'&&r==='six-grand-hall')return !!q.front;
 if(d==='six-garden')return !!q.garden;
 if(d==='six-kitchen'&&r==='six-side')return !q.kitchenLocked||!!q.kitchenOpen;
 if(d==='six-den')return !!q.retired;
 if(d==='six-caretaker'&&r==='six-upper')return !!q.caretakerOpen;
 if(d==='six-housekeeper')return !!q.retired&&!q.dogSecured;
 if(d==='six-bathroom')return !!q.bathDone;
 if(d==='six-observatory')return !!q.observatory;
 if(d==='six-tower'&&r==='six-caretaker')return !!q.tower;
 if(d==='six-rooftop')return !!q.roof;
 if(d==='six-storage')return !!q.storageOpen;
 return true;
}
export function enterCastleRoom(s,d){
 if(!castleExitAllowed(s,d))return false;
 const q=castle(s),prev=s.room;
 if(prev==='six-tapestry'&&q.hellActive){
  if(!has(s,'hellhound')&&!s.inventory.some(i=>['six-dog-ball','six-dog-biscuit'].includes(i))){
   const id=q.hellActiveId??q.hellSeen?.at(-1);
   if(id){q.hellSeen=q.hellSeen.filter(n=>n!==id);q.hellQueue??=[];if(!q.hellQueue.includes(id))q.hellQueue.unshift(id);}
  }
  q.hellActive=false;delete q.hellActiveId;
 }
 s.room=d;
 if(d==='six-storage')arriveStorage(s);
 if(d==='six-den')q.denVisited=true;
 if(d==='six-kitchen'&&!q.kitchenVisited){q.kitchenVisited=true;lines(s,[['Housekeeper',"Hey! You're not allowed in here! Get out!"]],'six-kitchen-eject');}
 if(prev==='six-boiler')queueHell(s,1); // Keep an earlier basement return queued until the Den is clear.
 if(d==='six-tapestry'&&q.retired&&(q.denVisited||s.acquired.includes('six-deflated-ball'))&&!has(s,'hellhound')&&q.hellQueue?.length){
  q.hellActiveId=q.hellQueue.shift();q.hellSeen.push(q.hellActiveId);q.hellActive=true;
 }
 return true;
}
export function finishCastleDialogue(s,after){
 const q=castle(s);
 if(after==='six-kitchen-eject'){s.room='six-side';q.kitchenLocked=true;say(s,"I wonder if she's still in there. Maybe we should peek through the window.");}
 if(after==='six-retire'){q.retired=true;q.window=3;lines(s,denRetreat,'six-retreat','six-den-retreat');}
 if(after==='six-retreat'){s.room='six-kitchen';lines(s,denSafe,null,'six-den-safe');}
 if(after==='six-bath'){q.bathDone=true;}
 if(after==='six-spider-retreat'){q.bathDone=true;s.room='six-tapestry';lines(s,spiderSafe,null,'six-spider-safe');}
 if(after==='six-gargoyle-farewell'){lines(s,finalFarewell,'six-gargoyle-ready','six-gargoyle-farewell');}
 if(after==='six-gargoyle-ready')q.gargoyleFarewell=true;
 if(after==='six-tower'){q.tower=true;}
 if(after==='ghost')queueHell(s,3);
 if(after==='hellhound'){q.hellActive=false;q.hellQueue=[];delete q.hellActiveId;}
 if(Object.hasOwn(chapterSixBios,after)){
  if(!has(s,after))s.found.push(after);
  lines(s,[['Lottie',after==='abomination'?"Thank you, my friend.":'A new friend!']],null,'six-recruited-'+after);
 }
 if(after==='six-homecoming')startEpilogue(s);
 if(after==='six-epilogue-page')nextEpiloguePage(s);
}
export function restoreCastleProgress(s){
 const q=castle(s);
 if(s.room==='six-storage'||s.acquired.includes('six-rusted-key'))q.storageVisited=true;
 // Existing completed storage loot remains accessible in legacy saves.
 if(s.acquired.includes('six-rusted-key'))q.storageLit=true;
 if(s.room==='six-storage'&&!q.storageLit)ensureStorageFlashlight(s);
 if(s.story.farm)s.story.farm.flightAway=false;
 if(q.gameplayVersion===2)return;
 if(q.gameplayVersion===1){if(q.bloom&&(s.found.includes('abomination')||s.dialogue?.after==='abomination'||s.dialogue?.sceneEffect==='six-recruited-abomination'))q.offered=true;q.gameplayVersion=2;return;}
 // The earlier castle was an unrestricted exploration preview. Start the new puzzles from the bridge, preserving earlier chapters and inventory.
 if(!Object.keys(q).some(key=>!['characters','gameplayVersion'].includes(key))){s.story.castle={gameplayVersion:2};s.room=castleStart;s.dialogue=null;}
 else q.gameplayVersion=2;
}
export const ghostDialogue=[
 ['Ghost',"Oh my gosh! A visitor! Like, nobody ever comes up here!"],
 ['Lottie',"You're a ghost! I met someone a little like you at an old church."],
 ['Ghost',"Oh, let me guess. She totally locked herself in a chest again, didn't she?"],
 ['Lottie','Yes!'],
 ['Ghost',"That's my cousin! Love her to death, but, like, family gatherings are a nightmare."],
 ['Ghost',"So, there's this old balcony just up ahead, but it's been blocked off for, like, forever. I know someone who might be able to help. He hangs out in the garden."],
 ['Lottie',"I'll go look for him!"],
 ['Ghost',"Oh! And if you ever need to walk through a wall or something, I've totally got you covered!"]
];

// A first-time adventurer hears the cousin clue rather than claiming to have met the Banshee.
export const ghostDialogueWithoutBanshee=[
 ghostDialogue[0],
 ['Ghost',"Hey, have you seen my cousin anywhere?"],
 ['Lottie',"I don't think so."],
 ['Ghost',"She usually hangs out at the old church. She's always locking herself in chests. It's, like, a thing with her."],
 ['Ghost',"Love her to death, but, like, family gatherings are a nightmare."],
 ...ghostDialogue.slice(5)
];
export function ghostDialogueFor(s){
 // In a Chapter Six replay, imported Sanctuary companions are available for abilities,
 // but were not recruited during that replay. Never infer this from the profile.
 return has(s,'banshee')&&!s.story.castle?.replayBansheeSeeded?ghostDialogue:ghostDialogueWithoutBanshee;
}

// Previous approved dialogue has the same eight dialogue beats; keep the current beat on save/load.
const previousGhostDialogue=[
 ['Ghost',"Oh! A visitor! I don't get many of those up here."],
 ['Lottie',"You're a ghost! I met someone a little like you at an old church."],
 ['Ghost',"Let me guess. She locked herself in a chest again, didn't she?"],
 ['Lottie','Yes!'],
 ['Ghost',"That's my cousin. Lovely girl, but absolutely dreadful at family gatherings."],
 ['Ghost',"The old balcony is just up ahead, but it's been blocked off for years. I know someone who might be able to help. He likes to spend his time in the garden."],
 ['Lottie',"I'll go look for him!"],
 ['Ghost',"And should you ever need to pass through something solid, I'd be delighted to help."]
];

const finalDeparture=['Lottie',"It's getting really late, and I'm getting tired. I think we should head home. It's almost midnight!"];
const finalFarewell=[...gargoyleFarewell,finalDeparture];
export function restoreCastleDialogue(s){
 if(castle(s).homecoming){restoreEpilogue(s);return s.dialogue;}
 const d=s.dialogue;
 const q=castle(s);
 if(q.gargoyleRestored&&s.room==='six-rooftop'&&!q.gargoyleFarewell&&!d)return {lines:finalFarewell,index:0,after:'six-gargoyle-ready',sceneEffect:'six-gargoyle-farewell'};
 if(d?.sceneEffect==='six-gargoyle-farewell'&&d.after!=='six-gargoyle-ready')return {...d,lines:finalFarewell,after:'six-gargoyle-ready'};
 // Replace obsolete in-progress recruitment dialogue without changing puzzle or recruitment flags.
 if(d?.after==='ghost'&&Array.isArray(d.lines)){
  const target=ghostDialogueFor(s);
  const saved=JSON.stringify(d.lines);
  if(saved!==JSON.stringify(target)){
   const recognized=[ghostDialogue,ghostDialogueWithoutBanshee,previousGhostDialogue].some(lines=>saved===JSON.stringify(lines));
   if(recognized&&Number.isInteger(d.index)&&d.index>=0&&d.index<target.length)return {...d,lines:target};
   const current=d.lines[d.index];
   const index=target.findIndex(line=>JSON.stringify(line)===JSON.stringify(current));
   return {...d,lines:target,index:Math.max(0,index)};
  }
 }
 if(d&&Array.isArray(d.lines)&&d.lines.length&&d.lines.every(x=>Array.isArray(x)&&x.length===2&&x.every(y=>typeof y==='string'))&&Number.isInteger(d.index)&&d.index>=0&&d.index<d.lines.length){
  // Correct only the legacy impersonation label in saves already inside the Den dialogue.
  if(d.after==='six-retire'&&d.lines[0][0]==='Gardener'&&d.lines[0][1]===retireLines.doppelganger[0][1])return {...d,lines:d.lines.map((row,index)=>index===0?['You',row[1]]:row)};
  return d;
 }
 return null;
}
// Heightened Senses: perspective-matched floor-only tracks; never place prints on masonry.
export const castleFootprints = {
 'six-caretaker': [[51,91,3.5,5.8,30],[57,85,3.2,5.1,35],[59,79,2.9,4.5,35],[65,75,2.5,3.8,30],[68,70.5,2.2,3.4,30],[71,67.5,2,2.8,24]],
 'six-boiler': [[65,92,3.5,5.8,46],[72,87,3.2,5.1,48],[77,82,2.9,4.5,52],[83,79,2.5,3.8,53],[88,75.4,2.2,3.4,56],[93,72.8,2,2.8,58]],
};
export function castleSceneArt(s){
 const q=castle(s);
 switch(s.room){
 case 'six-storage':return q.storageLit?'six-storage-unlit':'six-storage';
 case 'six-caretaker':return q.tower?'six-caretaker-open':'six-caretaker-wall';
 case 'six-upper':return q.retired&&!q.dogSecured?'six-upper-hallway-open':'six-upper-hallway';
 case 'six-study':return q.observatory&&s.dialogue?.sceneEffect!=='six-mechanical'?'six-study-open-empty':q.dogSecured&&q.bathDone?'six-study-window-empty':'six-study';
 case 'six-boiler':return q.storageOpen?'six-basement-open':'six-basement-boiler-room';
 case 'six-tower':return q.roof?'six-tower-open':'six-tower-staircase';
 case 'six-rooftop':return ({troll:'six-roof-wood',vampire:'six-roof-wood',medusa:'six-roof-repaired','living-slime':'six-roof-adhesion','spider-creature':'six-roof-silk'})[q.crossing]??'six-roof-damaged';
 default:return castleLocations[s.room].art;
 }
}
const specs={
 'six-side':{'kitchen-window':[[41,29,19,29],'Kitchen Window'],'kitchen-door':[[76,25,17,34],'Kitchen Door'],'doggie-door':[[80,50,7,12],'Doggie Door']},
 'six-entrance':{'front-door':[[49,43,17,34],'Front Door'],'garden-gate':[[11,35,19,34],'Garden Gate']},
 'six-grand-hall':{'front-door':[[42,30,17,43],'Front Door']},
 'six-upper':{'caretaker-door':[[19,29,11,38],"Caretaker’s Door"],'housekeeper-door':[[3,23,12,46],"Housekeeper’s Door"],'bathroom-door':[[70,23,12,44],'Bathroom Door'],'dog':[[69,58,15,29],'German Shepherd'],'floorboard':[[72,84,16,10],'Loose Floorboard']},
 'six-kitchen':{'six-grapes':[[62,47,8,9],'Bunch of Grapes'],'six-dog-biscuit':[[24,49,7,9],'Dog Biscuit']},
 'six-den':{'six-deflated-ball':[[36,72,8,9],'Deflated Dog Ball'],'six-bedroom-key':[[64,54.2,5,7],"Caretaker’s Bedroom Key"]},
 'six-study':{'study-window':[[30,14,26,41],'Window'],'contraption':[[53,12,33,51],'Contraption']},
 'six-boiler':{'forge-plaque':[forgePlaqueBounds,"Manufacturer’s Plaque"],'six-rubber-patch':[[87,50,7,8],'Rubber Patch'],'boiler-control':[[12,34,16,21],'Boiler Control'],'basement-wall':[[77,4,23,74],'Stone Wall']},
 'six-bathroom':{'six-empty-glass':[[64,51,7,12],'Empty Glass']},
 'six-caretaker':{'caretaker':[[14,48,20,13.5],'Caretaker'],'secret-wall':[[64,18,15,46],'Stone Wall'],'stone-button':[[68,40,5,7],'Stone Button']},
 'six-observatory':{'telescope':[[31,20,42,48],'Telescope'],'table':[[67,50,13,18],'Table']},
 'six-tower':{'ghost':[[17,19,29,57],'Ghost'],'tapestry':[[67,12,17,33],'Tapestry'],'brick-wall':[[67,12,17,33],'Bricked-up Archway']},
 'six-storage':{'six-rusted-key':[[84,61,8,8],'Old Rusted Key']},
 'six-garden':{'soil':[[57,61,22,11],'Garden Soil'],'six-flower-bulb':[[73,62,8,12],'Flower Bulb'],'abomination':[[39,39,22,54],'Abomination']},
 'six-tapestry':{'den-door':[[1,29,15,40],'Den Door'],'hellhound':[[41,63,24,34],'Hellhound']},
 'six-rooftop':{'crossing':[[4,62,86,36],'Damaged Crossing'],'sky':[[0,0,100,43],'Open Night Sky'],'broken-gargoyle':[[75,30,17,34],'Damaged Gargoyle'],'original-gargoyle':[[29,35,16,38],'Gargoyle']}
};
export function castleTargetVisible(s,t){
 const q=castle(s);
 if(storageDark(s))return t==='storage-dark';
 if(s.chapter!==6||!specs[s.room]?.[t]||q.homecoming)return false;
 if(t==='six-flower-bulb')return !!q.dug&&!q.offered&&!s.acquired.includes(t)&&!s.found.includes('abomination');
 if(Object.hasOwn(chapterSixItems,t))return t==='six-dog-biscuit'?!s.inventory.includes(t):!s.acquired.includes(t)&&(t!=='six-rusted-key'||!s.acquired.includes('six-garden-key'));
 switch(t){
 case 'kitchen-window':case 'doggie-door':return !!q.kitchenLocked&&!q.kitchenOpen;
 case 'kitchen-door':return !!q.kitchenLocked&&!q.kitchenOpen;
 case 'front-door':return !q.front;
 case 'garden-gate':return !q.garden;
 case 'den-door':return !q.retired;
 case 'caretaker-door':return !q.caretakerOpen;
 case 'bathroom-door':return !q.bathDone;
 case 'housekeeper-door':return true;
 case 'dog':return !!q.retired&&!q.dogIn;
 case 'floorboard':return has(s,'ghost')&&!s.acquired.includes('six-garden-key')&&!q.garden;
 case 'boiler-control':return !!q.retired&&!q.bathDone;
 case 'basement-wall':return has(s,'ghost')&&!q.storageOpen;
 case 'secret-wall':return !q.tower&&!q.button;
 case 'stone-button':return !!q.button&&!q.tower;
 
 case 'contraption':return !q.observatory;
 case 'table':return !has(s,'vampire');
 case 'ghost':return !has(s,'ghost');
 case 'tapestry':return !q.torn&&!q.roof;
 case 'brick-wall':return !!q.torn&&!q.roof;
 case 'soil':return !q.dug;
 case 'abomination':return !!q.dug&&!s.found.includes('abomination');
 case 'hellhound':return !!q.hellActive&&!has(s,'hellhound');
 case 'crossing':return !q.crossing;
 case 'sky':return !!q.crossing;
 case 'broken-gargoyle':case 'original-gargoyle':return !!q.crossing;
 default:return true;
 }
}
export function castleTargetSpecs(s,selection){
 if(storageDark(s))return [{id:'storage-dark',bounds:[24,0,76,100],label:'Dark Room'}];
 const targets=Object.entries(specs[s.room]??{}).filter(([id])=>castleTargetVisible(s,id)).map(([id,[bounds,label]])=>({id,bounds:id==='abomination'&&!castle(s).bloom&&!castle(s).offered?[31,32,6,23]:id==='abomination'&&!castle(s).offered?[40,31,27,61]:bounds,label}));
 if(s.room==='six-boiler'){
  const wall=targets.findIndex(t=>t.id==='basement-wall');
  if(wall!==-1){const [entry]=targets.splice(wall,1);
   if(selection?.type==='ability'&&['ghost','banshee','undertaker','the-hollow-stag'].includes(selection.id))targets.push(entry);
   else targets.unshift(entry);
  }
 }
 return targets;
}
export function castleSceneProps(s){
 const q=castle(s),out=[];
 const put=(art,bounds,style='castle-grayscale')=>out.push({art,bounds,style});
 for(const {id,bounds} of castleTargetSpecs(s)){
  if(Object.hasOwn(chapterSixItems,id))put(id==='six-flower-bulb'?'six-prop-bulb':'six-item-'+id.slice(4),bounds,id==='six-bedroom-key'?'castle-grayscale castle-bedroom-key':id==='six-rusted-key'?'castle-grayscale castle-rusted-key':'castle-grayscale');
  if(id==='tapestry')put('six-prop-tapestry',bounds);
  
  if(id==='stone-button')put('six-prop-button',bounds);
  if(id==='floorboard'&&q.floorRot)put('six-prop-floorboard',bounds);
 }
 if(s.room==='six-study'&&q.dogSecured&&q.bathDone)put('farm-crow',[37,39,7,10]);
 if(s.room==='six-boiler')put('six-forge-plaque',[22.7,44.1,5.7,6.8]);
 return out;
}
const qOpen=s=>castle(s).retired&&!castle(s).dogSecured;
export function castleInteraction(s,t,cursor,selection){
 if(storageDark(s)){
  if(s.dialogue||s.finished)return null;
  if(t!=='storage-dark'&&t!=='environment'&&t!=='six-rusted-key')return null;
  if(selection?.type==='item'&&selection.id==='light'&&s.inventory.includes('light')&&cursor==='hand')return {kind:'use',label:'Shine Working Flashlight'};
  return {kind:'interact',label:'Look for something to light the room'};
 }
  const ordinary = sceneryAction(s,t,cursor,selection); if(ordinary) return ordinary;
 if(!castleTargetVisible(s,t)||s.dialogue||s.finished)return null;
 if(selection&&cursor!=='hand')return null;
 if(selection&&!(selection.type==='ability'?has(s,selection.id):s.inventory.includes(selection.id)))return null;
 if(t==='sky'&&!(cursor==='eye'&&!selection)&&!(cursor==='hand'&&selection?.type==='ability'&&selection.id==='gargoyle'&&has(s,'gargoyle')))return null;
 if(t==='forge-plaque'&&(cursor!=='eye'||selection))return null;
 if(t==='housekeeper-door'&&qOpen(s)&&!selection&&!(castle(s).dogIn&&cursor==='hand'))return null;
 return {kind:selection?'use':cursor==='eye'?'examine':'interact',label:specs[s.room][t][1]};
}
const retireLines={
 marionettist:[['Caretaker','I suddenly feel rather tired.'],['Housekeeper',"You know, so do I. I think I'll turn in for the night."],['Caretaker','Goodnight, then.']],
 doppelganger:[['You',"Evening! Just stopped by to gather a few things for tomorrow's work in the garden."],['Caretaker','Tomorrow? Good heavens, look at the time!'],['Housekeeper',"Oh, dear! I hadn't realized it was so late."],['Caretaker',"We'd best be getting to bed."]],
 siren:[['Caretaker','That is a lovely melody. I can scarcely keep my eyes open.'],['Housekeeper',"I think I'll turn in for the night."],['Caretaker','Goodnight.']]
};
export const abominationDialogue=[
 ['Abomination','You made it bloom.'],
 ['Lottie','Would you like to hold it?'],
 ['Abomination',"Everything I touch breaks. These hands weren't made for beautiful things."],
 ['Lottie','Maybe nobody ever showed you how to be gentle.'],
 ['',"Lottie carefully places the little flower in the Abomination's enormous hands."],
 ['Abomination',"It's… still alive."],
 ['Lottie','See? You can be gentle too!'],
 ['Abomination','Thank you, little one. If you ever need my strength, I would be happy to help.']
];
export function castleInspect(s,t,cursor,selection){
 if(storageDark(s)){
  if(!castleInteraction(s,t,cursor,selection))return '';
  if(cursor==='hand'&&selection?.type==='item'&&selection.id==='light'&&s.inventory.includes('light'))castle(s).storageLit=true;
  else say(s,storageDarkLine);
  return '';
 }
  if(sceneryInspect(s,t,cursor,selection)) { return ''; }
 if(!castleInteraction(s,t,cursor,selection))return '';
 const q=castle(s), a=selection?.type==='ability'?selection.id:null, i=selection?.type==='item'?selection.id:null, hand=cursor==='hand'&&!selection, eye=cursor==='eye'&&!selection,talk=cursor==='talk'&&!selection;
 const fail=()=>say(s,"I don't think that will help.");
 if(t==='sky'&&!(cursor==='eye'&&!selection)&&!(cursor==='hand'&&selection?.type==='ability'&&selection.id==='gargoyle'&&has(s,'gargoyle')))return null;
 if(t==='forge-plaque'){lines(s,forgePlaqueDialogue,null,'six-forge-plaque');return '';}
 if(Object.hasOwn(chapterSixItems,t)&&hand){
  if(t==='six-dog-biscuit'){if(!s.inventory.includes(t))s.inventory.push(t);if(!s.acquired.includes(t))s.acquired.push(t);}else give(s,t);
  say(s,t==='six-flower-bulb'?"It's still alive. It just needs a little help growing.":t==='six-deflated-ball'?"It's got a little hole in it. No wonder he's not playing with it.":'I might need this.');return '';
 }
 switch(t){
 case 'kitchen-window':if(eye){
  q.window=Math.min(3,(q.window??0)+1);
  const observation=["I can see the housekeeper. She's making bread.","She's washing the dishes now.","The housekeeper's gone! And so is the dog!"][q.window-1];
  say(s,observation);
  if(q.window===1)s.dialogue.lines.push(['Lottie',"Maybe we should check again in a little while."]);
 }else fail();break;
 case 'doggie-door':if(['living-doll','mumbles'].includes(a)){if(q.window>=3){q.kitchenOpen=true;lines(s,[['Lottie','The kitchen door is unlocked!']],null,a==='mumbles'?'six-shrink':'six-crawl');}else say(s,"We'd better wait until nobody's looking.");}else say(s,q.window>=3?"Maybe someone really small could fit under there...":"It's much too small for me.");break;
 case 'kitchen-door':say(s,q.window>=3?"Maybe someone really small could fit under there...":q.window?"Maybe we should check again in a little while.":"I wonder if she's still in there. Maybe we should peek through the window.");break;
 case 'front-door':if(s.room==='six-grand-hall'&&hand){q.front=true;say(s,'There! Unlocked.');}else say(s,"It's locked from the inside.");break;
 case 'garden-gate':if(i==='six-garden-key'){q.garden=true;consume(s,i);say(s,'It fits!');}else say(s,i==='six-rusted-key'?"It's so rusty! I don't think it'll turn.":"It's locked. I need a key.");break;
 case 'den-door':if(retireLines[a]&&q.window>=3)lines(s,retireLines[a],'six-retire',a==='siren'?'six-hypnosis':null);else if(eye)lines(s,[['You',"They're all in there. I need to convince them it's time for bed."]],null,'six-den-peek');else say(s,"They're all in there. I need to convince them it's time for bed.");break;
 case 'bathroom-door':if(!q.retired){lines(s,[['You',"It's locked."]]);break;}if(a==='spider-creature'&&q.retired&&q.dogSecured&&!q.bathDone)lines(s,[['Housekeeper',"Spiders! Oh, absolutely not! I'm going to bed!"],...spiderRetreat],'six-spider-retreat','six-spiders');else say(s,q.dogSecured?"I don't think she'll stay in there very long if the water gets cold.":"I'd better settle the dog first.");break;
 case 'boiler-control':if(hand&&q.dogSecured)lines(s,[['Housekeeper',"Oh, wonderful! The hot water's gone again. I suppose I'll just go to bed."]],'six-bath','six-boiler');else say(s,q.dogSecured?"That controls the hot water.":"I'd better settle the dog first.");break;
 case 'caretaker-door':if(q.retired&&(i==='six-bedroom-key'||a==='shadow-creature')){q.caretakerOpen=true;if(i)consume(s,i);lines(s,[['Lottie',"It's unlocked."]],null,a==='shadow-creature'?'six-shadow':null);}else say(s,"It's locked.");break;
 case 'housekeeper-door':if(q.dogSecured)say(s,"Better leave the dog alone. I don't want to wake him!");else if(q.retired&&q.dogIn&&hand){q.dogSecured=true;lines(s,[['Lottie',"There. He can settle down now."]],null,'six-door-close');}else if(q.retired&&q.dogIn)say(s,"I'd better close the door. Dogs can hear everything!");else if(q.retired&&!q.dogIn&&(i==='six-dog-ball'||i==='six-dog-biscuit'||a==='hellhound')){q.dogIn=true;if(i==='six-dog-biscuit')consume(s,i);lines(s,[['Lottie',"I'd better close the door. Dogs can hear everything!"]],null,a==='hellhound'?'six-furry-friends':'six-dog-entry');}else say(s,q.retired?"The bedroom is empty.":"It's locked.");break;
 case 'dog':if(q.retired&&!q.dogIn&&['six-dog-biscuit','six-dog-ball'].includes(i))say(s,"He's interested! Maybe we can get him to follow us into the bedroom.");else if(hand)lines(s,[['You',"I wouldn't do that if I were you. He might start barking."]]);else say(s,"He's waiting for the housekeeper.");break;
 case 'study-window':say(s,q.dogSecured&&q.bathDone?'The window is open.':"I'd better not do that. Someone might notice.");break;
 
 case 'contraption':if(q.dogSecured&&q.bathDone&&(['living-machine','living-scarecrow'].includes(a)||hand&&q.crow)){q.observatory=true;queueHell(s,2);lines(s,[['Lottie','Look! The bookcase is moving!']],null,'six-mechanical');}else say(s,eye?"It looks like some of these gears run behind the bookcase.":"I wonder how it works.");break;
 case 'telescope':if(hand||eye)lines(s,[['Lottie','I can see the balcony high above the castle.']],null,'six-telescope');else say(s,'An old telescope.');break;
 case 'table':if(i==='six-grape-juice'){consume(s,i);lines(s,[['Vampire','Is that grape juice?'],['Lottie','Yes. Why?'],['Vampire','Oh, I absolutely love grape juice!'],['Lottie','I thought vampires drank blood?'],['Vampire',"Well, I'm a vegetarian."],['Lottie','Would you like some?'],['Vampire',"How delightful! Thank you, my dear. Should you ever need something rejuvenated, I'd be happy to lend a hand."]],'vampire');}else say(s,'A little table beside the telescope.');break;
 case 'caretaker':say(s,talk?"He's fast asleep. I'd better leave him alone.":"I wouldn't do that. It might wake him up.");break;
 case 'secret-wall':if(!(q.dogSecured&&q.bathDone)&&['undertaker','the-hollow-stag'].includes(a)){say(s,!q.dogSecured?"I'd better settle the dog first. He might hear me.":"She might hear us from the bathroom. Let’s wait until she's gone to bed.");}else if(['undertaker','the-hollow-stag'].includes(a)){q.button=true;lines(s,[['Lottie',a==='undertaker'?"There's a secret passage! That stone must be some sort of button.":"That's strange. The footprints lead right into the wall!"]],null,a==='undertaker'?'six-memory':'six-footprints');}else say(s,q.dogSecured&&q.bathDone?"That stone looks a little more worn than the others. I wonder why.":'Just ordinary stonework.');break;
 case 'stone-button':if(hand)lines(s,[['Caretaker','Huh? What was that? ...Blasted old castle.'],['Lottie','Phew! That was close.']],'six-tower','six-stone');else say(s,'A concealed stone button.');break;
 case 'ghost':if(talk)lines(s,ghostDialogueFor(s),'ghost');else say(s,'A ghost!');break;
 case 'basement-wall':if(['undertaker','the-hollow-stag'].includes(a)){q.storageFound=true;lines(s,[q.storageVisited?['You','The hidden storage room is just beyond this wall.']:['Lottie',"There's something behind this wall! But how am I supposed to get in there?"]],null,a==='undertaker'?'six-memory':'six-footprints');}else if(q.storageFound&&a==='ghost'){s.room='six-storage';arriveStorage(s);}else if(q.storageFound&&a==='banshee'){q.storageOpen=true;lines(s,[['Lottie','The wall has broken open!']],null,'six-masonry');}else if(q.storageVisited)speak(s,[['You','The hidden storage room is just beyond this wall.']]);else say(s,q.storageFound?"There's something behind this wall! But how am I supposed to get in there?":"These stones don't quite match the others. I wonder if something used to be here.");break;
 case 'floorboard':if(eye){q.floorFound=true;say(s,"There's something underneath that loose floorboard!");}else if(hand){if(q.floorRot){gardenKey(s);say(s,'A garden key!');}else{q.floorFound=true;say(s,"I can't reach it. The opening is too narrow.");}}else if(q.floorFound&&a==='zombie'){q.floorRot=true;say(s,'Now I can reach it.');}else if(q.floorFound&&a==='skeleton'){gardenKey(s);say(s,'A garden key!');}else fail();break;
 case 'soil':if(a==='monster-under-the-bed'){q.dug=true;lines(s,[['Lottie','Oh! A little flower bulb!'],['Lottie',"Something's watching me... but it doesn't seem angry."]],null,'six-dig');}else say(s,"The soil looks different here. I wonder if something's buried underneath.");break;
 case 'six-flower-bulb':say(s,"It's still alive. It just needs a little help growing.");break;
 case 'abomination':if(i==='six-flower'){consume(s,i);q.offered=true;lines(s,abominationDialogue,'abomination','six-flower-cinematic');}else say(s,'He seems interested in what I found.');break;
 case 'hellhound':if(i==='six-dog-ball'||i==='six-dog-biscuit'){if(i==='six-dog-biscuit')consume(s,i);lines(s,[['Lottie',"You don't look nearly as scary as I thought."],['Hellhound','Woof!'],['Lottie',"You're just a big puppy, aren't you?"],['Hellhound','Woof! Woof!'],['Lottie','Maybe you could help me make friends with other animals!']],'hellhound','six-hellhound-play');}else say(s,'He looks like he wants to play.');break;
 case 'tapestry':if(a==='werewolf'){q.torn=true;lines(s,[['Lottie','There is a bricked-up arch behind it!']],null,'six-tear');}else say(s,"The edges are all frayed. I wonder what's hiding behind it.");break;
 case 'brick-wall':if(a==='abomination'){q.roof=true;lines(s,[['Lottie','You did it! The way is clear.']],null,'six-masonry');}else say(s,'These bricks are too heavy for me.');break;
 case 'crossing':if(['troll','medusa','vampire','living-slime','spider-creature'].includes(a)){q.crossing=a;say(s,'The crossing is safe now.');}else say(s,"The wood is all split and broken. I wonder if one of our friends could make it whole again.");break;
 case 'original-gargoyle':case 'broken-gargoyle':if(!q.gargoyleMet){q.gargoyleMet=true;lines(s,gargoyleDiscovery,null,'six-gargoyle-discovery');}
 else if(!q.gargoyleRestored&&['troll','vampire','living-slime','medusa'].includes(a)){q.gargoyleRestored=true;lines(s,[...gargoyleRestored,...finalFarewell],'six-gargoyle-ready','six-gargoyle-restore');}
 else if(q.gargoyleRestored&&!q.gargoyleFarewell)lines(s,finalFarewell,'six-gargoyle-ready','six-gargoyle-farewell');else if(q.gargoyleRestored)say(s,"He's as good as new!");else say(s,"I think one of our friends can help repair him.");break;
 case 'sky':if(a==='gargoyle'&&!q.gargoyleRestored){say(s,"We can't leave his friend like this!");}else if(a==='gargoyle'&&!q.gargoyleFarewell){lines(s,finalFarewell,'six-gargoyle-ready','six-gargoyle-farewell');}else if(a==='gargoyle'){startEpilogue(s);}else say(s,'The night sky stretches all the way home.');break;
 default:if(eye)say(s,specs[s.room][t][1]+'.');else fail();
 }
 return '';
}
export function hintCastle(s){
 if(s.dialogue||s.finished)return;
 const q=castle(s),bag=id=>s.inventory.includes(id);
 const clue=(id,first,next)=>progressiveClue(s,'six-'+id,first,next);
 let message;
 if(s.room==='six-rooftop'&&q.crossing)message=q.gargoyleRestored?'I know someone who can fly.':'We should help his friend on the rooftop first.';
 else if(!q.kitchenOpen){
  if(!q.kitchenLocked)message='Perhaps I can get into the kitchen without being noticed.';
  else if(!q.window)message="I wonder if she's still in there. Maybe we should peek through the window.";
  else if(q.window<3)message="Maybe we should check again in a little while.";
  else message="Maybe someone really small could fit under there...";
 }else if(!q.retired)message=clue('den','The people in the Den need to go to bed.',"One of our friends can make people move where he wants them to.");
 else if(!q.dogSecured){
  if(q.dogIn)message="I'd better close the door. Dogs can hear everything!";
  else if(bag('six-dog-biscuit')||bag('six-dog-ball'))message="He's interested! Maybe we can get him to follow us into the bedroom.";
  else message=clue('dog','I need the dog to settle down somewhere quiet.',"There might be a little treat for him in the kitchen.");
 }else if(!q.bathDone)message=clue('bath','Could I interrupt the bath?', "I don't think she'll stay in there very long if the water gets cold.");
 else if(!q.caretakerOpen)message=bag('six-bedroom-key')?"The caretaker's key should fit his bedroom door.":'There must be a way into the caretaker’s room.';
 else if(!q.tower)message=q.button?"There's a secret passage! That stone must be some sort of button.":clue('passage',"That stone looks a little more worn than the others. I wonder why.","Last Memory might show us what used to happen here.");
 else if(!has(s,'ghost'))message='I should talk to the ghost.';
 else if(!q.garden){
  if(bag('six-garden-key'))message='I need to open the garden gate.';
  else if(bag('six-rusted-key'))message=clue('rust',"It looks like the right key. If only we could do something about all that rust.","Maybe Transmutation could change that rusty key.");
  else if(s.room==='six-storage'||q.storageOpen||q.storageVisited)message='I need to find a garden key.';
  else if(q.storageFound)message=clue('storage-entry',"There's something behind this wall! But how am I supposed to get in there?","Our ghost friend can walk through solid walls.");
  else message=clue('storage',"These stones don't quite match the others. I wonder if something used to be here.","Last Memory might tell us what's behind the basement wall.");
 }else if(!has(s,'abomination')){
  if(bag('six-flower')||q.bloom)message="He seems interested in what I found.";
  else if(bag('six-flower-bulb'))message=clue('bulb',"It's still alive. It just needs a little help growing.","Regeneration can encourage living things to grow.");
  else if(q.dug)message="Oh! A little flower bulb!";
  else message="The soil looks different here. I wonder if something's buried underneath.";
 }else if(!q.torn)message=clue('tapestry',"The edges are all frayed. I wonder what's hiding behind it.","Razor Claws can cut more than just brambles.");
 else if(!q.roof)message='I know someone strong enough to move those bricks.';
 else if(!q.crossing)message=clue('roof',"The wood is all split and broken. I wonder if one of our friends could make it whole again.","Regeneration might make those wooden boards whole again.");
 else message='I know someone who can fly.';
 say(s,message);
 s.dialogue.hint=true;
}


