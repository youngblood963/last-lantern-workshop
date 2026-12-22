// City semantic data and deliberate local mechanisms. Ordinary inscriptions are not magic.
const cityObj=(name,accept,anchor,why)=>({name,accept,anchor,why});
const cityWord=(label,effect)=>({label,effect});
export const CITY_WORDS={
 KEY:cityWord('KEY','Provides access through the compatible object: a physical unlocking tool or an interpretive legend.'),
 FROM:cityWord('FROM','Identifies the sender and return address of this letter.'),
 TO:cityWord('TO','Identifies the recipient and dispatch destination of this letter.'),
 REFERENCE:cityWord('REFERENCE','Designates the source of a clockwork synchronization.'),
 FOLLOWING:cityWord('FOLLOWING','Designates the adjustable target of a clockwork synchronization.'),
 RESIDENT:cityWord('RESIDENT','Designates a person record, not a person’s intrinsic identity.'),
 HOME:cityWord('HOME','Designates a place record for a documented association.')
};
export const SYMBOLS={envelope:'Envelope',scale:'Scales',fountain:'Fountain'};
export const MASTER_HOUR=6,INITIAL_SERVICE=3;
export const CITY=[
 {id:'WBW-09',name:'The Square of Missing Signs',goal:'Find the civic passage to the old post office.',objects:{
 fountain:cityObj('Stone fountain',[],[16,60,25,31],'Ordinary civic landmark.'),
 board:cityObj('Route board',[],[27,26,28,22],'The three civic symbols are permanent engravings.'),
 directory:cityObj('Town directory legend',['KEY'],[43,57,25,35],'The reference legend can interpret existing marks.'),
 key:cityObj('Brass key',['KEY'],[61,79,17,22],'The physical key matches the route-selector lock.'),
 selector:cityObj('Brass route selector',[],[65,41,18,25],'The dial has three engraved destinations.'),
 gate:cityObj('Municipal passage',[],[85,35,23,45],'The locked latch is controlled by the keyed selector.')},initial:{KEY:'key'}},
 {id:'WBW-10',name:'The Post Office of Lost Letters',goal:'Restore the direction of the unsent exchange.',objects:{
 register:cityObj('Postal work register',[],[18,32,25,26],'Ordinary work records; not magical words.'),
 letter:cityObj('Letter and sorting counter',[],[20,67,25,27],'The signed letter records a genuine exchange.'),
 mapmaker:cityObj('MAPMAKER address panel',['FROM','TO'],[42,73,19,23],'An address panel may designate sender or recipient, not both.'),
 clockkeeper:cityObj('CLOCKKEEPER address panel',['FROM','TO'],[62,73,20,23],'An address panel may designate sender or recipient, not both.'),
 dispatch:cityObj('Brass dispatch box',[],[66,35,24,30],'The dispatcher reads two distinct routing fields.'),
 receipt:cityObj('Dispatch receipt',[],[79,77,18,16],'An earned physical receipt; not a magical token.'),
 yard:cityObj('Postal-yard latch',[],[87,30,22,38],'An accepted dispatch receipt releases this latch.')},initial:{FROM:'clockkeeper',TO:'mapmaker'}},
 {id:'WBW-11',name:'The Bridge of Borrowed Time',goal:'Synchronize the bridge to the scheduled opening.',objects:{
 master:cityObj('Fixed master dial',['REFERENCE','FOLLOWING'],[15,30,23,30],'A protected instrument that cannot be moved from the scheduled hour.'),
 service:cityObj('Adjustable service dial',['REFERENCE','FOLLOWING'],[39,40,20,29],'This mechanism can follow a reference through synchronization.'),
 schedule:cityObj('Bridge schedule',[],[17,70,26,25],'Engraved public opening hour and mechanism diagram.'),
 sync:cityObj('Synchronization lever',[],[43,73,25,22],'A deliberate mechanical connection between reference and following dials.'),
 bridge:cityObj('Drawbridge',[],[69,63,32,39],'The interlock checks actual dial positions, not labels.'),
 winch:cityObj('Far-side return winch',[],[88,31,20,29],'A safety return mechanism reachable from the far side.')},initial:{REFERENCE:'service',FOLLOWING:'master'}},
 {id:'WBW-12',name:'The Hall of Names',goal:'Restore a documented connection between a resident and their home.',objects:{
 slips:cityObj('Ordinary record fragments',[],[15,75,22,20],'Signed maintenance and delivery slips contain ordinary evidence.'),
 plaque:cityObj('Brass index plaque',['LEGIBLE'],[15,33,20,23],'Ordinary writing can be made legible.'),
 register:cityObj('Municipal register',['LEGIBLE'],[40,36,27,30],'The registry contains existing written evidence.'),
 edda:cityObj('Edda name card',['RESIDENT'],[36,72,15,22],'A fixed name card is a person record, not an address.'),
 ivo:cityObj('Ivo name card',['RESIDENT'],[51,72,15,22],'A fixed name card is a person record, not an address.'),
 bellhouse:cityObj('Bell Tower House address card',['HOME'],[68,69,17,23],'An address card is a place record, not a person.'),
 moss:cityObj('Moss Court address card',['HOME'],[87,69,16,23],'An address card is a place record, not a person.'),
 residentlabel:cityObj('Blank resident demonstration label',['RESIDENT'],[65,38,16,20],'The frame demonstration label can hold the person-record role.'),
 homelabel:cityObj('Blank home demonstration label',['HOME'],[83,38,17,20],'The frame demonstration label can hold the place-record role.'),
 frame:cityObj('Brass registration frame',[],[75,17,29,17],'Verifies a person/place association against the existing register.'),
 restored:cityObj('Restored registry entry',[],[75,91,25,13],'An earned ordinary record; no magical token is created.')},initial:{LEGIBLE:'plaque',RESIDENT:'residentlabel',HOME:'homelabel'}}
];
const cityHas=(s,id,w)=>s.owners[w]===id;
export const CITY_REFLECTION='The city had not forgotten its people. It had forgotten the paths between them. A name tells us who someone is called. It takes something more to remember where they belong, who waits for them, and the lives their own have touched.';
export function cityInitial(i){return i===8?{selector:'fountain',released:false}:i===9?{receipt:false,yardOpen:false}:i===10?{serviceHour:INITIAL_SERVICE,lowered:false}:i===11?{registered:false}:{};}
export function cityValid(i,s){
 if(i===8)return Object.hasOwn(SYMBOLS,s.selector)&&typeof s.released==='boolean';
 if(i===9)return typeof s.receipt==='boolean'&&typeof s.yardOpen==='boolean'&&(!s.yardOpen||s.receipt)&&!(s.owners.FROM===s.owners.TO&&s.owners.FROM!==null);
 if(i===10)return [INITIAL_SERVICE,MASTER_HOUR].includes(s.serviceHour)&&typeof s.lowered==='boolean'&&(!s.lowered||s.serviceHour===MASTER_HOUR)&&!(s.owners.REFERENCE===s.owners.FOLLOWING&&s.owners.REFERENCE!==null);
 if(i===11)return typeof s.registered==='boolean'&&(!s.read||s.registered);
 return true;
}
export const cityReady=(i,s)=>i===8?s.released:i===9?s.yardOpen:i===10?s.side==='far':s.read;
export function cityAccessible(i,s,id){if(i===9&&id==='receipt')return s.receipt;if(i===10){if(id==='winch')return s.side==='far';return s.side==='near'||['bridge','schedule'].includes(id);}if(i===11&&id==='restored')return s.registered;return true;}
export function cityConflict(i,s,id,word){
 const pairs=i===9?['FROM','TO']:i===10?['REFERENCE','FOLLOWING']:null;
 return pairs?.includes(word)&&s.owners[pairs.find(w=>w!==word)]===id?pairs.join(' and ')+' cannot designate the same field or dial. The word stays safely in your book.':null;
}
export function cityDescribe(i,s,id){
 if(i===8)return {fountain:'Water murmurs over the worn stone. Its civic pictogram is a fountain.',board:'Three engraved symbols: Envelope, Scales, Fountain. Notice: only the old Post Office passage is available today; other municipal routes are closed.',directory:cityHas(s,'directory','KEY')?'The existing directory legend is interpretable: Envelope — Post Office; Scales — Civic Court; Fountain — Market Square.':'The directory shows Envelope, Scales and Fountain beside the unassociated labels Post Office, Civic Court and Market Square; their pairings are unreadable.',key:cityHas(s,'key','KEY')?'The ordinary brass key is functional and fits the route-selector lock.':'The same brass key rests on its hook, but its teeth cannot perform the unlocking operation.',selector:'Current engraved selection: '+SYMBOLS[s.selector]+'. The keyed lock responds to the selected route.',gate:s.released?'The passage latch is physically released. The Post Office lies beyond.':'The passage latch is secured by the keyed selector.'}[id];
 if(i===9)return {register:'Work register: the mapmaker wrote a route letter for the clockkeeper.'+(s.receipt?' A note from the clockkeeper reads: “Thank you; now the streets and hours can meet again.”':''),letter:'Ordinary letter: “Dear Clockkeeper, I have drawn the canal route you asked for. Yours, the Mapmaker.” '+(s.receipt?'Accepted dispatch record retained on the counter.':'Unsent letter awaits routing.'),mapmaker:'Fixed address name: MAPMAKER. '+postalRole(s,'mapmaker'),clockkeeper:'Fixed address name: CLOCKKEEPER. '+postalRole(s,'clockkeeper'),dispatch:'This box routes the intact letter according to its TO field, returning it safely if the intended exchange does not match.'+(s.receipt?' The accepted dispatch is already recorded.':''),receipt:'Accepted receipt: mapmaker to clockkeeper. The receipt remains even if the counter’s routing labels move.',yard:s.yardOpen?'The yard latch stands open.':s.receipt?'An accepted receipt is available to release the latch.':'Notice: deliver the letter before proceeding to the clock bridge.'}[id];
 if(i===10)return {master:'Tower master dial: '+MASTER_HOUR+':00. Its physical stop fixes this scheduled hour. '+clockRole(s,'master'),service:'Service dial: '+s.serviceHour+':00. It moves only through the synchronization lever. '+clockRole(s,'service'),schedule:'Engraved schedule: bridge opens at '+MASTER_HOUR+':00. The interlock compares the fixed tower and service dial positions; agreement with an incorrect hour cannot lower the bridge.',sync:'The synchronization lever copies the reference reading to the following dial if that instrument can move.',bridge:(s.lowered?'The bridge is lowered across the canal.':'The bridge is raised.')+' The service dial reads '+s.serviceHour+':00; scheduled opening is '+MASTER_HOUR+':00. You are on the '+s.side+' side.',winch:'The far-side return winch permits safe lowering and reciprocal return.'}[id];
 return {slips:'Lamp maintenance slip: Edda, lamplighter — attended the lamps at the bell tower entrance. Garden delivery note: Ivo, gardener — seedlings delivered to Moss Court.',plaque:cityHas(s,'plaque','LEGIBLE')?'Index: names, addresses and occupations are fixed civic records.':'The index plaque’s writing is obscured.',register:cityHas(s,'register','LEGIBLE')?'Existing entry: Edda, lamplighter — Bell Tower House. Ivo, gardener — Moss Court. The damaged association concerns the lamplighter.':'The register entries are obscured; the frame cannot validate a connection.',edda:'Fixed ordinary name: Edda, lamplighter.',ivo:'Fixed ordinary name: Ivo, gardener.',bellhouse:'Fixed ordinary address: Bell Tower House.',moss:'Fixed ordinary address: Moss Court.',residentlabel:'A blank demonstration label for a person record.',homelabel:'A blank demonstration label for a place record.',frame:s.registered?'The verified entry is restored; a registry lamp glows.':'The frame checks a designated person record and place record against the readable entry.',restored:'Restored: Edda is the lamplighter of Bell Tower House. The registry acknowledges a documented connection.'}[id];
}
function postalRole(s,id){return cityHas(s,id,'FROM')?'Sender / return field.':cityHas(s,id,'TO')?'Recipient / destination field.':'Unclassified address field.';}
function clockRole(s,id){return cityHas(s,id,'REFERENCE')?'Synchronization source.':cityHas(s,id,'FOLLOWING')?'Synchronization target.':'No synchronization role.';}
export function cityLocal(i,s,n,a,pass,fail){
 if(i===8){
  if(a.type.startsWith('select-')){const symbol=a.type.slice(7);if(!Object.hasOwn(SYMBOLS,symbol))return fail('Choose an engraved route symbol.');if(s.selector===symbol)return fail('The selector already points to '+SYMBOLS[symbol]+'.');n.selector=symbol;return pass(n,'The dial points to '+SYMBOLS[symbol]+'.');}
  if(a.type==='key-lock'){if(!cityHas(s,'key','KEY'))return fail('The physical key has no unlocking function without KEY.');if(s.released){n.released=false;return pass(n,'The physical latch is secured again.');}if(s.selector!=='envelope')return fail('That civic route is closed today. Only the Post Office passage may be released.');n.released=true;return pass(n,'The brass key releases the Post Office passage latch.');}
 }
 if(i===9){
  if(a.type==='send-letter'){if(s.receipt)return fail('The accepted receipt is already recorded.');if(!s.owners.FROM||!s.owners.TO)return fail('The box needs one sender and one recipient field; the unsent letter remains intact.');if(s.owners.FROM!=='mapmaker'||s.owners.TO!=='clockkeeper')return fail('The box dispatches toward the labeled recipient, but the intended exchange disagrees. The letter is safely returned unchanged.');n.receipt=true;return pass(n,'The clockkeeper accepts the letter. An ordinary dispatch receipt appears.');}
  if(a.type==='yard-latch'){if(!s.receipt)return fail('The yard requires an accepted dispatch receipt.');n.yardOpen=!s.yardOpen;return pass(n,n.yardOpen?'The receipt releases the postal-yard latch.':'The yard latch is secured again.');}
 }
 if(i===10){
  if(a.type==='synchronize'){if(s.side!=='near')return fail('Return across the bridge to reach the synchronization lever.');if(!s.owners.REFERENCE||!s.owners.FOLLOWING)return fail('One reference and one following dial are both needed.');if(s.owners.REFERENCE==='service'){return fail(s.serviceHour===MASTER_HOUR?'The protected master already agrees; it cannot be adjusted.':'The fixed master cannot follow an incorrect service dial; its physical stop protects the scheduled hour.');}if(s.serviceHour===MASTER_HOUR)return fail('The dials already agree at the scheduled hour.');n.serviceHour=MASTER_HOUR;return pass(n,'The service dial turns to '+MASTER_HOUR+':00, matching the fixed master.');}
  if(a.type==='bridge-toggle'){if(s.side!=='near')return fail('Use the far-side return winch to get back.');if(s.lowered){n.lowered=false;return pass(n,'The drawbridge rises.');}if(s.serviceHour!==MASTER_HOUR)return fail('The interlock checks both physical dial positions against '+MASTER_HOUR+':00. The service dial does not match.');n.lowered=true;return pass(n,'The aligned interlock releases and the bridge lowers.');}
  if(a.type==='cross-bridge'){if(s.side==='far'){n.lowered=true;n.side='near';return pass(n,'The safe return winch keeps the bridge lowered as you cross back.');}if(!s.lowered||s.serviceHour!==MASTER_HOUR)return fail('Lower the synchronized bridge before crossing.');n.side='far';return pass(n,'You cross the lowered bridge to the far side.');}
 }
 if(i===11){
  if(a.type==='register-pair'){if(s.registered)return fail('The original verified entry is already restored. Moving labels does not rewrite it.');if(!cityHas(s,'register','LEGIBLE'))return fail('The frame needs the actual register to be legible for verification.');if(!['edda','ivo'].includes(s.owners.RESIDENT)||!['bellhouse','moss'].includes(s.owners.HOME))return fail('Designate one person record and one place record.');if(s.owners.RESIDENT!=='edda'||s.owners.HOME!=='bellhouse')return fail('That pair does not restore the damaged lamplighter entry. Compare the fragments and the readable register.');n.registered=true;return pass(n,'The existing lamplighter entry is restored; the registry lamp illuminates.');}
  if(a.type==='read-entry'){if(!s.registered)return fail('No verified entry has been restored.');if(s.read)return fail('You have already reflected on the restored entry.');n.read=true;return pass(n,'The city remembers the paths between its people. The City Without Names is complete.');}
 }
 return null;
}
export function cityCommands(i,s){
 const entry=(cmd,label)=>({cmd,label});
 if(i===8)return [...Object.entries(SYMBOLS).map(([k,v])=>entry('select-'+k,'Select '+v)),entry('key-lock',s.released?'Resecure passage with brass key':'Operate keyed lock')];
 if(i===9)return [entry('send-letter','Send letter'),entry('yard-latch','Operate postal-yard latch')];
 if(i===10)return s.side==='far'?[entry('cross-bridge','Return via winch')]:[entry('synchronize','Synchronize dials'),entry('bridge-toggle',s.lowered?'Raise bridge':'Lower bridge'),entry('cross-bridge','Cross bridge')];
 return [entry('register-pair','Verify registration'),...(s.registered?[entry('read-entry','Read restored entry')]:[])];
}
