/* Chapter Five: the Traveling Page owns one copy of each final-chapter token. */
const fobj=(name,accept,anchor,why)=>({name,accept,anchor,why});
export const FINALE=[
 {id:'WBW-17',name:'The Crossroads of Open Pages',goal:'Carry words between the two paths and release the gate.',objects:{
  hubbook:fobj('Traveling Page notice',[],[21,69,24,24],'This ordinary book explains the shared page; it is not an inventory.'),
  hubcrystal:fobj('Luminous crystal',['LUMINOUS'],[38,79,17,22],'The crystal can hold and give light.'),
  hubplaque:fobj('Guide plaque',['LEGIBLE'],[60,78,22,23],'Its existing writing can be made legible.'),
  hubmill:fobj('Canal path',[],[15,34,23,30],'The canal path is always open.'),
  hubtower:fobj('Tower path',[],[85,34,23,30],'The tower path is always open.'),
  hubrelay:fobj('Gate relay indicators',[],[50,46,31,18],'Waterwheel power and tower signal jointly release the catch.'),
  hubgate:fobj('Caught gate',[],[50,21,25,30],'The physical gate releases only when both remote mechanisms operate.')
 },initial:{LUMINOUS:'hubcrystal',LEGIBLE:'hubplaque'}},
 {id:'WBW-18',name:'The Waterwheel of Returning Things',goal:'Restore the feed, drainage and flow of the waterwheel.',objects:{
  millfeed:fobj('Feed channel',['WATERTIGHT','POROUS'],[32,29,37,24],'Water routing surfaces cannot be both sealed and porous.'),
  millwheel:fobj('Waterwheel',[],[75,36,29,41],'It turns only with an intact feed, drainage and directed flow.'),
  millbasin:fobj('Drainage basin',['WATERTIGHT','POROUS'],[72,77,35,24],'A sealed basin blocks the outflow; a porous basin drains it.'),
  millstone:fobj('Porous garden stone',['POROUS'],[19,76,22,22],'A garden stone can absorb water.'),
  millchime:fobj('Hanging chime',['RINGING'],[15,25,18,26],'A resonant chime can ring.'),
  milllever:fobj('Sluice lever',[],[43,72,19,22],'Direct the canal into or away from the feed.')
 },initial:{POROUS:'millstone',RINGING:'millchime'}},
 {id:'WBW-19',name:'The Tower of Two Signals',goal:'Send a visible beacon and one clear bell toward the crossroads.',objects:{
  towervessel:fobj('Sealed vessel',['WATERTIGHT'],[16,79,20,23],'A vessel can hold water without leaking.'),
  towerbeacon:fobj('Beacon lamp',['LUMINOUS'],[46,42,23,35],'A beacon emits light only when luminous.'),
  towershutter:fobj('Outward shutter',[],[73,32,27,37],'The opening must face the crossroads and be open.'),
  towerbell:fobj('Ceremonial bell',['RINGING','MUFFLED'],[18,34,25,37],'The bell may ring clearly or be muffled.'),
  towerpractice:fobj('Padded practice chime',['MUFFLED'],[67,78,22,22],'A padded resonant instrument can absorb sound.'),
  towernotice:fobj('Signal convention',[],[87,73,19,24],'The signal requires both visible light and a clear call.')
 },initial:{WATERTIGHT:'towervessel',MUFFLED:'towerbell'}},
 {id:'WBW-20',name:'The Last Lantern',goal:'Read in the lantern light, then share that light with the road.',objects:{
  lastlantern:fobj('Last lantern',['LUMINOUS'],[46,32,23,31],'One light can illuminate the reading stand or the onward road.'),
  lastmanuscript:fobj('Final manuscript',['LEGIBLE'],[24,75,33,24],'Existing writing needs legibility and inward task light.'),
  lastlever:fobj('Beam-direction lever',[],[48,77,16,21],'Aim the lantern toward the desk or the road.'),
  lastshutter:fobj('Outward shutter',[],[72,35,19,28],'Open the shutter to illuminate the road.'),
  lastarch:fobj('Onward road',[],[87,63,22,38],'The open arch awaits the outward light; it is not another locked door.')
 },initial:{}}
];
export const FINAL_TOKENS=Object.fromEntries(FINALE.flatMap((r,i)=>Object.entries(r.initial).map(([word,origin])=>[word,{id:'WBW5:'+word,origin,room:16+i}])));
export const TRAVEL_WORDS=Object.keys(FINAL_TOKENS);
export const FINALE_TEXT=`At first, I thought the words belonged to the things that held them. A stone was heavy, a gate was locked, a road was forbidden. They seemed to have been written that way forever.

Then I found that a single word could make a different thing possible. Two words could make a garden grow. A name could mean more when we understood who it was connected to. And even when meanings seemed to disagree, there was still something to discover.

I carried words from one place to another, and the world became a little larger.

I had thought my task was to give the world its meaning back. But meaning was never mine to give. It was waiting in the spaces between things, in every connection that we had forgotten how to make.

A word is a door.

And the world between words is ours to discover.`;
export const TRAVEL_NOTICE='The Traveling Page carries up to two words between these four connected places. Each word has exactly one owner. Earlier chapters keep their own pages.';
export const travelInitial=()=>({owners:Object.fromEntries(TRAVEL_WORDS.map(w=>[w,FINAL_TOKENS[w].origin]))});
export function finaleInitial(i){return i===16?{caught:false}:i===17?{wheelFlow:false}:i===18?{shutterOpen:false}:i===19?{direction:'desk',outwardOpen:false,finished:false}:{};}
const fo=(s,w)=>s.travel.owners[w];
export const travelBook=s=>TRAVEL_WORDS.filter(w=>fo(s,w)===null);
const hasFinal=(s,id,w)=>fo(s,w)===id;
export const millPower=s=>s.rooms[17].wheelFlow&&hasFinal(s,'millfeed','WATERTIGHT')&&hasFinal(s,'millbasin','POROUS');
export const towerLight=s=>s.rooms[18].shutterOpen&&hasFinal(s,'towerbeacon','LUMINOUS');
export const towerCall=s=>hasFinal(s,'towerbell','RINGING')&&!hasFinal(s,'towerbell','MUFFLED');
export const towerSignal=s=>towerLight(s)&&towerCall(s);
export const roadLight=s=>s.rooms[19].direction==='road'&&s.rooms[19].outwardOpen&&hasFinal(s,'lastlantern','LUMINOUS');
export const finalDesk=s=>s.rooms[19].direction==='desk'&&hasFinal(s,'lastlantern','LUMINOUS');
export function finalView(s,i=s.room){return {...s.rooms[i],owners:s.travel.owners,power:millPower(s),signal:towerSignal(s),beaconOut:towerLight(s),clearCall:towerCall(s),caught:s.rooms[16].caught,deskLight:finalDesk(s),roadLight:roadLight(s)};}
const allObjects=Object.assign({},...FINALE.map(r=>r.objects));
export function finaleValid(s){
 if(!s.travel||!s.travel.owners||Object.keys(s.travel.owners).length!==TRAVEL_WORDS.length||!TRAVEL_WORDS.every(w=>Object.hasOwn(s.travel.owners,w)&&(fo(s,w)===null||allObjects[fo(s,w)]?.accept.includes(w)))||travelBook(s).length>2)return false;
 if(['millfeed','millbasin'].some(id=>hasFinal(s,id,'WATERTIGHT')&&hasFinal(s,id,'POROUS')))return false;
 const [hub,mill,tower,last]=s.rooms.slice(16,20);
 return typeof hub.caught==='boolean'&&typeof mill.wheelFlow==='boolean'&&typeof tower.shutterOpen==='boolean'&&['desk','road'].includes(last.direction)&&typeof last.outwardOpen==='boolean'&&typeof last.finished==='boolean'&&(!last.finished||last.read)&&(!last.read||hub.caught)&&(s.room!==19||hub.caught);
}
export function finaleDescribe(i,r,id){
 const on=b=>b?'active':'inactive';
 const has=(id,w)=>r.owners[w]===id;
 if(i===16)return {hubbook:TRAVEL_NOTICE,hubcrystal:has(id,'LUMINOUS')?'The crystal shines.':'The crystal is dark; it has shared its light.',hubplaque:has(id,'LEGIBLE')?'Inscription: “What you lend to the world returns as a road.”':'The ordinary inscription is indistinct. The Traveling Page notice remains readable.',hubmill:'The freely accessible canal path leads to the waterwheel.',hubtower:'The freely accessible rise leads to the signal tower.',hubrelay:'Waterwheel power: '+on(r.power)+'. Tower signal: '+on(r.signal)+'.',hubgate:r.caught?'The gate stands open, held by its mechanical catch even when a relay becomes inactive.':'The gate is closed. Both relay indicators must be active when the release is operated.'}[id];
 if(i===17)return {millfeed:has(id,'WATERTIGHT')?'The sealed feed channel holds its water.':'The feed leaks before it reaches the wheel.',millwheel:r.power?'The wheel turns and the transmission powers the crossroads.':'The wheel is stopped: '+(!r.wheelFlow?'the sluice diverts flow.':!has('millfeed','WATERTIGHT')?'the feed leaks.':'the basin cannot drain.'),millbasin:has(id,'POROUS')?'The basin absorbs continuous outflow.':'The compacted basin cannot drain sufficient outflow.',millstone:has(id,'POROUS')?'The garden stone absorbs water.':'The stone no longer absorbs water.',millchime:has(id,'RINGING')?'The hanging chime rings.':'The chime is silent.',milllever:r.wheelFlow?'The sluice directs flow toward the wheel.':'The sluice bypasses the wheel.'}[id];
 if(i===18)return {towervessel:has(id,'WATERTIGHT')?'The vessel holds its water.':'A safe trickle escapes the vessel.',towerbeacon:has(id,'LUMINOUS')?'The lamp shines. '+(r.shutterOpen?'Its beam reaches the crossroads.':'The shutter blocks the outward light.'):'The beacon lamp is dark.',towershutter:r.shutterOpen?'The outward shutter is open.':'The outward shutter is closed.',towerbell:r.clearCall?'The ceremonial bell rings clearly.':has(id,'RINGING')?'The bell rings beneath a muffling cover.':'The ceremonial bell is silent.',towerpractice:has(id,'MUFFLED')?'The practice chime wears a soft cover.':'The practice chime is padded and can receive MUFFLED.',towernotice:'One outward light and one clear bell are required. Beacon: '+on(r.beaconOut)+'. Clear call: '+on(r.clearCall)+'. Tower signal: '+on(r.signal)+'.'}[id];
 return {lastlantern:has(id,'LUMINOUS')?'The lantern shines toward the '+(r.direction==='desk'?'reading stand.':'outward shutter.'):'The last lantern is dark.',lastmanuscript:(has(id,'LEGIBLE')?'The writing is legible. ':'The writing is obscure. ')+(r.deskLight?'The shaded desk has task light.':'The shaded desk needs inward lantern light.')+(r.read?' You have read the manuscript. '+FINALE_TEXT:''),lastlever:'The beam is directed toward the '+(r.direction==='desk'?'reading stand.':'road.'),lastshutter:r.outwardOpen?'The outward shutter stands open.':'The outward shutter is closed.',lastarch:r.finished?'The road opens into a warm new morning.':r.roadLight?'The lantern illuminates the arch and onward path.':'The arch awaits outward lantern light.'}[id];
}
const fail=message=>({ok:false,message}),pass=(state,message)=>({ok:true,state,message});
export function finalReduce(s,a){
 const i=s.room,r=s.rooms[i],t=a.type;
 const changeRoom=(dest,msg)=>pass({...s,room:dest},msg);
 const change=(patch,msg)=>{let rooms=s.rooms.slice();rooms[i]={...r,...patch};return pass({...s,rooms},msg);};
 if(t==='reset')return fail('Traveling words link the four rooms. Use confirmed Restart Chapter to restore all four together, or Undo.');
 if(t==='back')return changeRoom(i===16?15:16,i===16?'You return to the library. The Traveling Page remains in the final chapter.':'You return to the crossroads with the Traveling Page.');
 if(i===16&&t==='visit-mill')return changeRoom(17,'You follow the canal path to the waterwheel.');
 if(i===16&&t==='visit-tower')return changeRoom(18,'You follow the rise to the signal tower.');
 if(i===16&&t==='visit-lantern')return r.caught?changeRoom(19,'You pass the caught gate to the last lantern.'):fail('Release the gate with both remote inputs first.');
 if(t==='extract'||t==='apply'){
  const {id,word}=a,o=FINALE[i-16].objects[id];if(!o)return fail('That object is not within reach.');
  if(!Object.hasOwn(s.travel.owners,word))return fail('That word does not belong to the Traveling Page.');
  if(t==='extract'){if(fo(s,word)!==id)return fail('That word is not on this object.');if(travelBook(s).length>=2)return fail('The Traveling Page already holds two words. Apply one to make space.');}
  else {if(fo(s,word)!==null)return fail('Choose a word held in the Traveling Page first.');if(!o.accept.includes(word))return fail(word+' cannot take hold here. '+o.why+' It stays safely in your book.');if(['millfeed','millbasin'].includes(id)&&((word==='POROUS'&&hasFinal(s,id,'WATERTIGHT'))||(word==='WATERTIGHT'&&hasFinal(s,id,'POROUS'))))return fail('POROUS and WATERTIGHT conflict on the same surface. The word stays safely in your book.');}
  return pass({...s,travel:{owners:{...s.travel.owners,[word]:t==='extract'?null:id}}},t==='extract'?word+' transferred to the Traveling Page.':word+' now belongs to '+o.name+'.');
 }
 if(i===16&&t==='release-gate'){if(r.caught)return fail('The physical catch already holds the gate open.');if(!millPower(s)||!towerSignal(s))return fail('The gate needs both inputs: waterwheel power '+(millPower(s)?'active':'inactive')+'; tower signal '+(towerSignal(s)?'active':'inactive')+'.');return change({caught:true},'Both relays engage. The gate rises and the permanent mechanical catch holds it.');}
 if(i===17&&t==='direct-flow')return change({wheelFlow:!r.wheelFlow},r.wheelFlow?'The sluice diverts the flow away from the wheel.':'The sluice directs the feed toward the wheel.');
 if(i===18&&t==='tower-shutter')return change({shutterOpen:!r.shutterOpen},r.shutterOpen?'The tower shutter closes.':'The tower shutter opens.');
 if(i===19&&t==='beam-direction')return change({direction:r.direction==='desk'?'road':'desk'},r.direction==='desk'?'The beam now faces the road.':'The beam now faces the desk.');
 if(i===19&&t==='road-shutter')return change({outwardOpen:!r.outwardOpen},r.outwardOpen?'The outward shutter closes.':'The outward shutter opens.');
 if(i===19&&t==='read-final'){if(!hasFinal(s,'lastmanuscript','LEGIBLE'))return fail('The manuscript must become legible.');if(!finalDesk(s))return fail('The shaded desk needs inward lantern light.');if(r.read)return pass(s,'You reread the manuscript in the inward light.');return change({read:true},'You read the final manuscript. The lantern can also illuminate the onward road.');}
 if(i===19&&t==='step-world'){if(r.finished)return fail('The world is already open to you.');if(!r.read)return fail('Read the manuscript first.');if(!roadLight(s))return fail('Illuminate the onward road: a luminous lantern aimed outward with an open shutter.');return change({finished:true},'You step into the world. The World Between Words is complete.');}
 return fail('That action is not available here.');
}
export function finaleCommands(s){const i=s.room,r=s.rooms[i],entry=(cmd,label)=>({cmd,label});if(i===16)return [entry('visit-mill','Follow canal path'),entry('visit-tower','Follow tower path'),entry('release-gate','Operate gate release'),entry('visit-lantern','Enter the Last Lantern')];if(i===17)return [entry('direct-flow',r.wheelFlow?'Bypass the wheel':'Direct flow to wheel')];if(i===18)return [entry('tower-shutter',r.shutterOpen?'Close tower shutter':'Open tower shutter')];return [entry('beam-direction',r.direction==='desk'?'Aim beam toward road':'Aim beam toward desk'),entry('road-shutter',r.outwardOpen?'Close outward shutter':'Open outward shutter'),entry('read-final','Read final manuscript'),entry('step-world','Step into the world')];}
