import {FINALE,FINALE_TEXT,TRAVEL_NOTICE,travelInitial,finaleInitial,finalView,finaleValid,finaleDescribe,finalReduce,finaleCommands} from './finale.mjs';
export {FINALE_TEXT,TRAVEL_NOTICE};
import {LIBRARY,LIBRARY_WORDS,libraryInitial,libraryValid,libraryReady,libraryAccessible,libraryConflict,libraryDescribe,libraryLocal,libraryCommands,LIBRARY_REFLECTION} from './library.mjs';
export {LIBRARY_REFLECTION};
import {CITY,CITY_WORDS,cityInitial,cityValid,cityReady,cityAccessible,cityConflict,cityDescribe,cityLocal,cityCommands,CITY_REFLECTION} from './city.mjs';
export {CITY_REFLECTION};
import {GARDENS,GARDEN_WORDS,warmBed,dryPath,beam,orchardReady,gardenDescribe,REFLECTION} from './gardens.mjs';
export {warmBed,dryPath,beam,orchardReady,REFLECTION};
const clone=x=>JSON.parse(JSON.stringify(x));
const word=(label,effect)=>({label,effect});
export const SEMANTICS={...GARDEN_WORDS,...CITY_WORDS,...LIBRARY_WORDS,
 LOCKED:word('LOCKED','An invisible seal holds a closable mechanism shut.'),
 SLEEPING:word('SLEEPING','At rest, unaware of the world.'),
 HEAVY:word('HEAVY','Weighted as though anchored to earth; a counterweight sinks. FLOATING permits movement despite weight.'),
 BURNING:word('BURNING','Alive with magical flame.'),FRAGILE:word('FRAGILE','Delicate; fine cracks shimmer, but experiments never break it.'),
 FLOATING:word('FLOATING','Suspended by magic; can support motion even when HEAVY.'),
 RINGING:word('RINGING','Causes a resonant object to sound unless MUFFLED.'),MUFFLED:word('MUFFLED','Suppresses sound without removing RINGING.'),
 WATERTIGHT:word('WATERTIGHT','Keeps water from passing through a vessel.'),
 LUMINOUS:word('LUMINOUS','Emits magical light.'),LEGIBLE:word('LEGIBLE','Makes existing ordinary writing understandable.')
};
const obj=(name,accept,anchor,why)=>({name,accept,anchor,why});
export const ROOMS=[
 {id:'WBW-01',name:'The Forgotten Courtyard',goal:'Find a way beyond the courtyard.',objects:{
 gate:obj('Iron Gate',['LOCKED','FRAGILE'],[50,24,22,36],'A closable iron mechanism can be sealed or delicate.'),guard:obj('Guard',['SLEEPING','HEAVY','FLOATING'],[80,41,17,27],'A living body can rest, become weighted or float.'),
 statue:obj('Stone Statue',['HEAVY','FLOATING','BURNING','FRAGILE'],[49,58,19,30],'A solid sculpture can carry weight, flame, fragility or levitation.'),brazier:obj('Brazier',['BURNING','HEAVY','FLOATING','FRAGILE'],[17,51,17,27],'A bronze bowl can carry weight, flame, fragility or levitation.'),
 vase:obj('Ceramic Vase',['FRAGILE','HEAVY','FLOATING','BURNING'],[23,83,18,24],'Pottery can carry weight, flame, fragility or levitation.'),crystal:obj('Crystal',['FLOATING','LOCKED','HEAVY','FRAGILE','BURNING'],[82,78,18,27],'This enchanted stone can hold a seal, weight, flame, fragility or levitation.'),
 counterweight:obj('Gate counterweight',['HEAVY'],[66,29,13,29],'The hanging weight is designed to move the gate when weighted.')},initial:{LOCKED:'gate',SLEEPING:'guard',HEAVY:'statue',BURNING:'brazier',FRAGILE:'vase',FLOATING:'crystal'}},
 {id:'WBW-02',name:'The Hall of Echoes',goal:'Let the listening door hear one clear voice.',objects:{
 chime:obj('Suspended chime',['RINGING','MUFFLED'],[23,37,22,48],'Resonant metal can sound or be silenced.'),
 bell:obj('Ceremonial bell',['RINGING','MUFFLED'],[51,59,27,47],'A resonant bell can sound or be covered.'),
 door:obj('Listening door',[],[80,37,26,54],'The door listens but is not itself a resonant instrument.'),
 bench:obj('Stone bench',[],[21,83,25,20],'A solid stone seat is not a resonant instrument.')},initial:{RINGING:'chime',MUFFLED:'bell'}},
 {id:'WBW-03',name:'The River of Unwritten Things',goal:'Prepare the boat to carry you safely across.',objects:{
 boat:obj('Wooden boat',['FLOATING','WATERTIGHT'],[25,70,24,30],'A boat needs buoyancy and a hull that holds out water.'),
 buoy:obj('Floating buoy',['FLOATING'],[43,47,16,23],'The solid buoy can be suspended but is not a vessel.'),
 vessel:obj('Earthen vessel',['WATERTIGHT'],[13,83,18,25],'This vessel can hold water without leaking.'),rope:obj('Tether rope',[],[22,37,17,20],'An ordinary rope can retrieve an unoccupied boat.'),
 bank:obj('Archive path',[],[90,64,18,29],'The path starts on the far bank.')},initial:{FLOATING:'buoy',WATERTIGHT:'vessel'}},
 {id:'WBW-04',name:'The Archive of Quiet Things',goal:'Bring light and meaning to the manuscript.',objects:{
 crystal:obj('Luminous crystal',['LUMINOUS'],[18,45,18,31],'The magical crystal can emit light.'),
 lamp:obj('Desk lamp',['LUMINOUS'],[48,48,18,31],'The lamp directs light onto the reading desk.'),
 plaque:obj('Brass plaque',['LEGIBLE'],[82,36,21,28],'The plaque contains ordinary writing.'),
 manuscript:obj('Obscure manuscript',['LEGIBLE'],[63,75,27,29],'The manuscript contains ordinary writing, not extractable magical tokens.')},initial:{LUMINOUS:'crystal',LEGIBLE:'plaque'}},
 ...GARDENS,...CITY,...LIBRARY,...FINALE
];
export const FINAL='They thought the world was finished because everything had a name. But a name is not a prison. A word is a door. And every door leads somewhere.';
export const SAVE='llw.wbw.chapter1.v1';
export function initialRoom(i){return {owners:i>=16?{}:{...ROOMS[i].initial},moved:false,side:'near',boatSide:'near',read:false,...(i===4?{grown:false}:i===5?{sluice:'path'}:i===6?{aligned:false}:i===7?{pollinated:false}:i<12?cityInitial(i):i<16?libraryInitial(i):finaleInitial(i))};}
export function initial(){return {version:5,room:0,rooms:ROOMS.map((_,i)=>initialRoom(i)),travel:travelInitial()};}
export function has(s,id,w){return s.owners[w]===id;}
export function wordsAt(s,id){return Object.keys(s.owners).filter(w=>s.owners[w]===id);}
export function book(s){return wordsAt(s,null);}
export const gateOpen=s=>!has(s,'gate','LOCKED')&&has(s,'counterweight','HEAVY');
export const sound=(s,id)=>has(s,id,'RINGING')&&!has(s,id,'MUFFLED');
export const doorOpen=s=>sound(s,'bell')&&!sound(s,'chime');
export const seaworthy=s=>has(s,'boat','FLOATING')&&has(s,'boat','WATERTIGHT');
export const canRead=s=>has(s,'lamp','LUMINOUS')&&has(s,'manuscript','LEGIBLE');
export const ready=(i,s)=>i===0?gateOpen(s)&&s.moved:i===1?doorOpen(s):i===2?s.side==='far'&&s.boatSide==='far'&&seaworthy(s):i===3?canRead(s)&&s.read:i===4?s.grown:i===5?s.side==='far':i===6?beam(s):i===7?s.read:i<12?cityReady(i,s):libraryReady(i,s);
export const complete=s=>ready(0,s.rooms[0])&&ready(1,s.rooms[1])&&seaworthy(s.rooms[2])&&canRead(s.rooms[3])&&s.rooms[3].read;
export const chapterTwoComplete=s=>s.rooms[7].read&&s.rooms[7].pollinated;
export const chapterThreeComplete=s=>s.rooms[11].registered&&s.rooms[11].read;
export const chapterFourComplete=s=>s.rooms[15].accepted&&s.rooms[15].read;
export const campaignComplete=s=>s.rooms[19].finished;
export const roomView=(s,i=s.room)=>i>=16?finalView(s,i):s.rooms[i];
export function accessible(i,s,id){if(!Object.hasOwn(ROOMS[i].objects,id))return false;if(i>=16)return true;if(i>=12)return libraryAccessible(i,s,id);if(i>=8)return cityAccessible(i,s,id);if(i===5){if(id==='ledge')return s.side==='far';return s.side==='near'||id==='path';}if(i===7&&id==='seed')return s.pollinated;if(i!==2)return true;if(id==='boat')return s.side===s.boatSide;if(id==='buoy'||id==='vessel')return s.side==='near';if(id==='bank')return s.side==='far';return true;}
export function describe(i,s,id){
 let d;
 if(i===0)d={gate:gateOpen(s)?'The counterweight has lifted the unlocked gate.':has(s,'gate','LOCKED')?'The lowered iron gate is sealed shut.':'The seal is gone, but the unweighted mechanism leaves the gate lowered.',counterweight:has(s,'counterweight','HEAVY')?'The weighted block hangs low; it pulls on the gate rope.':'The light block hangs high, unable to lift the gate.',guard:has(s,'guard','SLEEPING')?'The guard is peacefully asleep.':'The guard blinks awake, bewildered.',statue:s.moved?'The statue rests off the path.':has(s,'statue','FLOATING')?'The statue hovers above the passage, still in the way.':'A stone figure obstructs the passage.',brazier:has(s,'brazier','BURNING')?'A warm flame dances in the bowl.':'The bronze bowl is dark and cold.',vase:has(s,'vase','FRAGILE')?'Delicate pottery, fine cracks shimmer.':'The pottery has a firm smooth surface.',crystal:has(s,'crystal','FLOATING')?'The crystal hangs in the air.':'The crystal rests on its pedestal.'}[id];
 else if(i===1)d=id==='door'?(doorOpen(s)?'The listening door stands open.':'The listening door is closed. It listens for the clear bell, without the chime.'):id==='bench'?'A quiet seat beneath the arches.':sound(s,id)?'The instrument sounds clearly; waves ripple outward.':has(s,id,'RINGING')?'The instrument vibrates beneath a thick cover, but its sound is muffled.':has(s,id,'MUFFLED')?'A thick covering absorbs vibration; the instrument is quiet.':'The instrument is silent.';
 else if(i===2)d={boat:(s.boatSide==='near'?'The boat is on the near bank. ':'The boat is on the far bank. ')+(has(s,'boat','FLOATING')?'It floats at the waterline. ':'It rests ashore. ')+(has(s,'boat','WATERTIGHT')?'The hull holds out water.':'The hull is not watertight.'),buoy:has(s,'buoy','FLOATING')?'The buoy hovers above the water.':'The buoy has settled in the shallows, safely within reach.',vessel:has(s,'vessel','WATERTIGHT')?'The sealed vessel holds water beneath its clear lid.':'A harmless trickle leaks from the vessel.',rope:'A rope runs between both banks, tethered to the boat. Pull it to recall the empty boat.',bank:'The winding path leads to the archive.'}[id];
 else if(i===3)d={crystal:has(s,'crystal','LUMINOUS')?'Pale light shines from the crystal.':'The crystal is dark.',lamp:has(s,'lamp','LUMINOUS')?'Warm light illuminates the reading desk.':'The lamp is dim; the manuscript lies in shadow.',plaque:has(s,'plaque','LEGIBLE')?'Inscription: “All things hold meaning.”':'The inscription blurs into unreadable writing.',manuscript:has(s,'manuscript','LEGIBLE')?(has(s,'lamp','LUMINOUS')?'The writing is legible, and the lamp illuminates it.':'The writing is legible but too dim to read.'):'Its ordinary writing is obscure and unintelligible.'}[id];
 else d=i<8?gardenDescribe(i,s,id):i<12?cityDescribe(i,s,id):i<16?libraryDescribe(i,s,id):finaleDescribe(i,s,id);
 return d+' '+wordsAt(s,id).map(w=>SEMANTICS[w].effect).join(' ');
}
const fail=message=>({ok:false,message});const pass=(state,message)=>({ok:true,state,message});
export function local(i,s,a){if(i>=16)return fail('Use the Traveling Page campaign action.');const n=clone(s),{type,id,word}=a;const o=ROOMS[i].objects[id];
 if(type==='extract'||type==='apply'){
  if(!accessible(i,s,id))return fail('That object is not within reach.');
  if(!Object.hasOwn(s.owners,word))return fail('That word does not belong to this page.');
  if(type==='extract'){if(s.owners[word]!==id)return fail('That word is not on this object.');if(book(s).length>=2)return fail('This page already holds two words. Apply one to make space.');n.owners[word]=null;return pass(n,word+' transferred to your book.');}
  if(s.owners[word]!==null)return fail('Choose a word held in this page first.');
  if(!o.accept.includes(word))return fail(word+' cannot take hold here. '+o.why+' It stays safely in your book.');
  if(i===5&&['trough','basin'].includes(id)&&((word==='POROUS'&&has(s,id,'WATERTIGHT'))||(word==='WATERTIGHT'&&has(s,id,'POROUS'))))return fail('WATERTIGHT and POROUS conflict on the same surface. The word stays safely in your book.');
  const conflict=i>=12?libraryConflict(i,s,id,word):cityConflict(i,s,id,word);if(conflict)return fail(conflict);
  n.owners[word]=id;return pass(n,word+' now belongs to '+o.name+'.');
 }
 if(i===0&&type==='move'){if(s.moved)return fail('The statue is already beside the path.');if(has(s,'statue','HEAVY')&&!has(s,'statue','FLOATING'))return fail('The statue will not budge while held down by weight.');n.moved=true;return pass(n,'The statue rests beside the passage.');}
 if(i===2&&type==='cross'){if(s.boatSide!==s.side)return fail('Recall the boat using the tether rope first.');if(!has(s,'boat','FLOATING'))return fail('The boat needs FLOATING before it can launch.');if(!has(s,'boat','WATERTIGHT'))return fail('The boat floats but its hull is not WATERTIGHT; crossing would be unsafe.');n.side=n.boatSide=s.side==='near'?'far':'near';return pass(n,'The boat carries you safely to the '+n.side+' bank.');}
 if(i===2&&type==='recall'){if(s.boatSide===s.side)return fail('The boat is already beside you.');n.boatSide=s.side;return pass(n,'The tether draws the empty boat to your bank.');}
 if(i===3&&type==='read'){if(!has(s,'manuscript','LEGIBLE'))return fail('The manuscript must become legible.');if(!has(s,'lamp','LUMINOUS'))return fail('The desk is too dark to read the manuscript.');if(s.read)return fail('You have already read the manuscript.');n.read=true;return pass(n,'You read the manuscript. The Unwritten Road is complete.');}
 if(i===4&&type==='tend'){if(s.grown)return fail('The vine is already grown.');if(!warmBed(s))return fail('Tending requires soil that is both warm and moist.');n.grown=true;return pass(n,'The vine climbs the trellis, making a sturdy route to the upper door.');}
 if(i===5&&type==='sluice'){if(s.side!=='near')return fail('Return by the maintenance ledge to reach the lever.');n.sluice=s.sluice==='basin'?'path':'basin';return pass(n,dryPath(n)?'The rain flows into the soil and the stepping stones dry.':'The walkway remains wet.');}
 if(i===5&&type==='cross-path'){if(s.side==='far'){n.side='near';return pass(n,'You return safely along the maintenance ledge.');}if(!dryPath(s))return fail('The flooded walkway is unsafe. Guide rain into the soil first.');n.side='far';return pass(n,'You cross the dry stepping stones.');}
 if(i===6&&type==='rotate'){n.aligned=!s.aligned;return pass(n,n.aligned?'The mirror points toward the receiver.':'The mirror points toward the empty wall.');}
 if(i===7&&type==='observe'){if(s.pollinated)return fail('The moths have already pollinated the orchard.');if(!orchardReady(s))return fail('The moths need an illuminated, open, fragrant blossom.');n.pollinated=true;return pass(n,'The moths gather and pollinate the blossom. A seed forms.');}
 if(i===7&&type==='inspect-seed'){if(!s.pollinated)return fail('No seed has formed yet.');if(s.read)return fail('You have already reflected on the seed.');n.read=true;return pass(n,'Meaning grows between things. The Gardens of Meaning is complete.');}
 if(i>=12&&typeof type==='string'){const result=libraryLocal(i,s,n,a,pass,fail);if(result)return result;}
 if(i>=8&&i<12&&typeof type==='string'){const result=cityLocal(i,s,n,a,pass,fail);if(result)return result;}
 return fail('That action is not available here.');
}
export function reduce(s,a){if(!a||typeof a!=='object')return fail('Choose a valid action.');let i=s.room;if(i>=16)return finalReduce(s,a);let r=s.rooms[i],n=clone(s);
 if(a.type==='reset'){n.rooms[i]=initialRoom(i);return pass(n,'This location is restored. Other pages remain as left.');}
 if(a.type==='forward'){
  if(!ready(i,r))return fail(i===0?(!gateOpen(r)?'The gate must be unlocked and lifted.':'The statue still obstructs the passage.'):i===1?'The door needs the clear ceremonial bell and a quiet chime.':i===2?'Cross safely to the far bank first.':i===3?'Read the manuscript in the archive first.':i===4?'Tend the seedling to grow a climbable vine.':i===5?'Cross the dry stepping stones first.':i===6?'The beam must reach the receiver.':i===7?'Reflect on the orchard seed first.':i===8?'Release the physical Post Office passage latch first.':i===9?'Deliver the letter and release the yard latch first.':i===10?'Cross the lowered bridge first.':i===11?'Read the restored entry first.':i===12?'Verify the catalog first.':i===13?'Compare the witness statements first.':i===14?'Verify the evidence ledger first.':'Read the bound edition first.');
  n.room=i+1;return pass(n,'You enter '+ROOMS[n.room].name+'.');
 }
 if(a.type==='back'){
  if(i===0)return fail('This is the beginning of the road.');
  if((i===2||i===5||i===10)&&r.side!=='near')return fail('Cross back to the near bank first.');
  n.room=i-1;return pass(n,'You return to '+ROOMS[n.room].name+'.');
 }
 let result=local(i,r,a);if(!result.ok)return result;n.rooms[i]=result.state;return pass(n,result.message);
}
function roomValid(r,i){if(i>=16)return !!r&&r.owners&&Object.keys(r.owners).length===0&&typeof r.read==='boolean';return r&&r.owners&&Object.keys(r.owners).length===Object.keys(ROOMS[i].initial).length&&Object.keys(ROOMS[i].initial).every(w=>Object.hasOwn(r.owners,w)&&(r.owners[w]===null||ROOMS[i].objects[r.owners[w]]?.accept.includes(w)))&&book(r).length<=2&&typeof r.moved==='boolean'&&typeof r.read==='boolean'&&['near','far'].includes(r.side)&&['near','far'].includes(r.boatSide)&&(i!==4||typeof r.grown==='boolean')&&(i!==5||(['path','basin'].includes(r.sluice)&&!(r.owners.WATERTIGHT===r.owners.POROUS&&r.owners.WATERTIGHT!==null)))&&(i!==6||typeof r.aligned==='boolean')&&(i!==7||(typeof r.pollinated==='boolean'&&(!r.read||r.pollinated)))&&(i<12?cityValid(i,r):libraryValid(i,r));}
export const valid=s=>!!s&&s.version===5&&Number.isInteger(s.room)&&s.room>=0&&s.room<20&&Array.isArray(s.rooms)&&s.rooms.length===20&&s.rooms.every(roomValid)&&finaleValid(s);
export function migrate(s){if(valid(s))return s;const count=s?.version===1?4:s?.version===2?8:s?.version===3?12:s?.version===4?16:0;if(count&&Number.isInteger(s.room)&&s.room>=0&&s.room<count&&Array.isArray(s.rooms)&&s.rooms.length===count&&s.rooms.every(roomValid))return {...s,version:5,rooms:[...s.rooms,...Array.from({length:20-count},(_,i)=>initialRoom(i+count))],travel:travelInitial()};return null;}
export class Game{
 constructor(storage=null){this.storage=storage;this.state=initial();this.history=[];this.loaded=false;this.storageError=false;try{let p=JSON.parse(storage?.getItem(SAVE)||'null');if(p&&migrate(p.state)&&Array.isArray(p.history)&&p.history.every(x=>migrate(x))){this.state=migrate(p.state);this.history=p.history.slice(-120).map(migrate);this.loaded=true;}}catch{this.storageError=true;}}
 save(){try{this.storage?.setItem(SAVE,JSON.stringify({state:this.state,history:this.history}));}catch{this.storageError=true;}}
 act(a){let result=reduce(this.state,a);if(result.ok&&result.state!==this.state){this.history.push(this.state);this.history=this.history.slice(-120);this.state=result.state;this.save();}return result;}
 undo(){if(!this.history.length)return fail('Nothing to undo.');this.state=this.history.pop();this.save();return {ok:true,message:'The last change has been reversed.'};}
 resetChapter(){const start=Math.floor(this.state.room/4)*4;this.history.push(this.state);this.history=this.history.slice(-120);this.state=clone(this.state);this.state.room=start;for(let i=start;i<start+4;i++)this.state.rooms[i]=initialRoom(i);if(start===16)this.state.travel=travelInitial();this.save();return {ok:true,message:'This chapter is restored; other chapters are preserved.'};}
 restart(){this.state=initial();this.history=[];this.save();return {ok:true,message:'A new campaign begins.'};}
}
export function commands(s){let i=s.room,r=roomView(s);let list=[];for(const [id,o] of Object.entries(ROOMS[i].objects)){if(!accessible(i,r,id))continue;list.push({cmd:'inspect '+id,label:'Inspect '+o.name});for(const w of wordsAt(r,id))list.push({cmd:'extract '+id+' '+w,label:'Extract '+w+' from '+o.name});for(const w of book(r))list.push({cmd:'apply '+id+' '+w,label:'Apply '+w+' to '+o.name});}
 if(i===0)list.push({cmd:'move',label:'Move statue'});if(i===2){list.push({cmd:'cross',label:'Launch / cross'},{cmd:'recall',label:'Recall boat'});}if(i===3)list.push({cmd:'read',label:'Read manuscript'});if(i===4)list.push({cmd:'tend',label:'Tend seedling'});if(i===5){if(r.side==='near')list.push({cmd:'sluice',label:'Turn sluice lever'});list.push({cmd:'cross-path',label:r.side==='near'?'Cross stepping stones':'Return via maintenance ledge'});}if(i===6)list.push({cmd:'rotate',label:'Rotate mirror'});if(i===7){list.push({cmd:'observe',label:'Observe / Tend orchard'});if(r.pollinated)list.push({cmd:'inspect-seed',label:'Reflect on seed'});}if(i>=16)list.push(...finaleCommands(s));else if(i>=12)list.push(...libraryCommands(i,r));else if(i>=8)list.push(...cityCommands(i,r));if(i<16)list.push({cmd:'forward',label:'Travel onward'});if(i>0)list.push({cmd:'back',label:'Return'});list.push({cmd:'undo',label:'Undo'});if(i<16)list.push({cmd:'reset',label:'Reset location'});return list;}
