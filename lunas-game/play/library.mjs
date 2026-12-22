/* Private chapter IV design. Words modify claims or their scope, never the evidence. */
const libObj=(name,accept,anchor,why)=>({name,accept,anchor,why});
const libWord=(label,effect)=>({label,effect});
export const LIBRARY_WORDS={
 ALL:libWord('ALL','Every member of the specified collection must satisfy the claim.'),
 SOME:libWord('SOME','At least one member of the collection must satisfy the claim; this does not imply every member.'),
 THEN:libWord('THEN','Evaluate the claim against the archived earlier observation.'),
 NOW:libWord('NOW','Evaluate the claim against the present observation.'),
 TRUE:libWord('TRUE','The available evidence establishes the claim. It does not manufacture evidence.'),
 FALSE:libWord('FALSE','The available evidence establishes the opposite of the claim.'),
 UNKNOWN:libWord('UNKNOWN','The available evidence establishes neither the claim nor its opposite.'),
 QUOTED:libWord('QUOTED','Preserve a sentence as an object of study without asserting it.'),
 ASSERTED:libWord('ASSERTED','Offer a sentence as a claim which requires a justified truth value.')
};
export const LIBRARY=[
 {id:'WBW-13',name:'The Gallery of the Single Exception',goal:'Make the two catalog claims agree with the exhibits.',objects:{
  exhibits:libObj('Three window exhibits',[],[35,27,56,38],'The exhibits are fixed evidence, not writable claims.'),
  lightclaim:libObj('Illumination claim',['ALL','SOME'],[23,72,34,25],'A quantified statement about all three exhibits.'),
  latchclaim:libObj('Latch claim',['ALL','SOME'],[60,72,34,25],'A quantified statement about all three exhibits.'),
  register:libObj('Catalog reader',[],[81,38,20,20],'Compares each catalog claim with the actual exhibits.'),
  door:libObj('Gallery passage',[],[88,77,20,35],'A physical latch linked to the catalog reader.')
 },initial:{ALL:'lightclaim',SOME:'latchclaim'}},
 {id:'WBW-14',name:'The Room of Two Honest Witnesses',goal:'Reconcile the two witness statements without changing what they saw.',objects:{
  viewer:libObj('Chronograph viewer',[],[42,34,47,48],'An ordinary archive instrument can display either observation.'),
  openclaim:libObj('Open-door testimony',['THEN','NOW'],[19,76,30,23],'A statement about the same archive door at one time.'),
  closedclaim:libObj('Closed-door testimony',['THEN','NOW'],[54,76,31,23],'A statement about the same archive door at one time.'),
  seal:libObj('Witness comparator',[],[82,46,22,23],'Checks claims against distinct time-indexed observations, not the viewer setting.'),
  door:libObj('Witness passage',[],[87,79,22,30],'A latch linked to accepted testimony.')
 },initial:{THEN:'closedclaim',NOW:'openclaim'}},
 {id:'WBW-15',name:'The Cabinet of the Unanswered Question',goal:'Distinguish knowledge, refutation and what the evidence cannot tell you.',objects:{
  casea:libObj('Case A — glass',[],[19,30,27,30],'Clear glass reveals its contents.'),
  caseb:libObj('Case B — shutter',[],[50,30,27,30],'An ordinary inspection shutter can be opened and closed.'),
  casec:libObj('Case C — sealed',[],[81,30,27,30],'A sealed archival case cannot be opened; no record reveals its contents.'),
  claima:libObj('Claim A: a stone is inside',['TRUE','FALSE','UNKNOWN'],[19,65,27,24],'An evidence annotation, not a physical change to the case.'),
  claimb:libObj('Claim B: a stone is inside',['TRUE','FALSE','UNKNOWN'],[50,65,27,24],'An evidence annotation, not a physical change to the case.'),
  claimc:libObj('Claim C: a stone is inside',['TRUE','FALSE','UNKNOWN'],[81,65,27,24],'An evidence annotation, not a physical change to the case.'),
  ledger:libObj('Evidence ledger',[],[50,89,33,15],'Balances the annotations against the evidence actually available.')
 },initial:{TRUE:'claimc',FALSE:'claima',UNKNOWN:'claimb'}},
 {id:'WBW-16',name:'The Scriptorium of the Impossible Sentence',goal:'Print an honest edition without destroying the troublesome sentence.',objects:{
  paradox:libObj('Self-referential inscription',['QUOTED','ASSERTED'],[28,40,42,26],'The exact inscription remains intact under either editorial role.'),
  count:libObj('Librarian’s marginal note',['QUOTED','ASSERTED'],[72,40,42,26],'A statement about the exact inscription, not its truth.'),
  press:libObj('Edition press',[],[50,72,36,25],'Prints the inscription as text and a verified claim about it.'),
  edition:libObj('Bound edition',[],[81,82,27,22],'A printed record of the accepted edition; ordinary writing.'),
  rubric:libObj('Editorial rubric',[],[50,12,60,15],'An inscription may be preserved without claiming that it is true.')
 },initial:{ASSERTED:'paradox',QUOTED:'count'}}
];
const lh=(s,id,w)=>s.owners[w]===id;
const libRole=(s,id)=>Object.keys(s.owners).find(w=>lh(s,id,w))||null;
export const LIB_WINDOWS=[{lit:true,latch:true},{lit:true,latch:true},{lit:false,latch:true}];
export const LIB_WITNESSES={then:true,now:false};
export const LIB_SENTENCE='This sentence is false.';
export const LIB_NOTE_WORDS=4;
export const LIBRARY_REFLECTION='A word can make a claim. A claim can be tested. Yet a question need not become an answer, and an unanswered question need not be an error. I thought the library wanted certainty. It wanted something rarer: the courage to leave room for what I did not know.';
export function libraryInitial(i){return i===13?{accepted:false,view:'now'}:i===14?{accepted:false,shutter:false,observed:false}:i>=12?{accepted:false}:{};}
export function libraryValid(i,s){
 if(i<12)return true;
 if(typeof s.accepted!=='boolean'||(i===15&&s.read&&!s.accepted))return false;
 if(i===13&&!['then','now'].includes(s.view))return false;
 if(i===14&&(typeof s.shutter!=='boolean'||typeof s.observed!=='boolean'||(s.shutter&&!s.observed)))return false;
 const hosts=Object.values(s.owners).filter(x=>x!==null);
 return new Set(hosts).size===hosts.length;
}
export const libraryReady=(i,s)=>i===15?s.accepted&&s.read:s.accepted;
export const libraryAccessible=(i,s,id)=>id!=='edition'||s.accepted;
export function libraryConflict(i,s,id,w){if(i>=12&&Object.entries(s.owners).some(([word,host])=>word!==w&&host===id))return 'Only one annotation can occupy this claim. The word stays safely in your book.';return null;}
const claim=(s,id,body)=> (libRole(s,id)||'___')+' '+body;
function qualified(role,field){return role==='ALL'?LIB_WINDOWS.every(x=>x[field]):role==='SOME'?LIB_WINDOWS.some(x=>x[field]):false;}
function timeMatches(role,expected){return role&&Object.hasOwn(LIB_WITNESSES,role.toLowerCase())&&LIB_WITNESSES[role.toLowerCase()]===expected;}
function epistemic(s,id){return id==='claima'?'TRUE':id==='claimb'?(s.observed?'FALSE':'UNKNOWN'):'UNKNOWN';}
export function libraryDescribe(i,s,id){
 const status=s.accepted?'The accepted record has released the passage.':'The record has not been accepted.';
 if(i===12)return {exhibits:'Numbered exhibits: window 1 lit, latch present; window 2 lit, latch present; window 3 dark, latch present. All three are the same collection.',lightclaim:'“'+claim(s,id,'windows in this collection are lit.')+'” The words describe the collection; they do not illuminate it.',latchclaim:'“'+claim(s,id,'windows in this collection have latches.')+'” The words describe the collection; they do not create hardware.',register:'The reader requires one quantifier on each claim and both claims must be supported by the exhibits. '+status,door:status}[id];
 if(i===13)return {viewer:'Viewer displays '+(s.view==='then'?'THEN — archived earlier observation: the door stood open.':'NOW — present observation: the same door is closed.')+' Use the viewer controls to inspect either record. Both are observations of the same door.',openclaim:'“'+claim(s,id,'the archive door is open.')+'” The annotation sets the time of the statement.',closedclaim:'“'+claim(s,id,'the archive door is closed.')+'” The annotation sets the time of the statement.',seal:'The comparator checks the two time-indexed claims against the original observations; changing the viewer does not alter those records. '+status,door:status}[id];
 if(i===14)return {casea:'Case A: the transparent glass reveals one stone.',caseb:s.shutter?'Case B: the raised shutter reveals an empty case.':'Case B: the shutter hides the contents. It can be raised for inspection.'+(s.observed?' The inspection record establishes that it was empty.':''),casec:'Case C: the original wax seal is intact. Nothing visible or recorded establishes whether a stone is inside.',claima:'“A stone is inside case A.” Current annotation: '+(libRole(s,id)||'unassigned')+'.',claimb:'“A stone is inside case B.” Current annotation: '+(libRole(s,id)||'unassigned')+'.',claimc:'“A stone is inside case C.” Current annotation: '+(libRole(s,id)||'unassigned')+'.',ledger:'The ledger requires one justified annotation per claim based on available evidence. Missing evidence is not refutation. '+status}[id];
 return {paradox:'Exact inscription: “'+LIB_SENTENCE+'” Current editorial role: '+(libRole(s,id)||'unassigned')+'. If asserted as either true or false, it immediately contradicts that truth value.',count:'Marginal note: “The inscription contains four words.” Current editorial role: '+(libRole(s,id)||'unassigned')+'. Count the actual words of the inscription; a punctuation mark is not a word.',rubric:'The edition must preserve the original sentence for study and assert one verifiable observation about it. Quoting is not asserting; it neither deletes nor declares the quoted words true.',press:s.accepted?'The honest edition is bound.':'The press requires one quoted inscription and one justified asserted observation. It never edits the inscription.',edition:'Bound edition: “'+LIB_SENTENCE+'” — quoted for study. Verified observation: the inscription contains four words. The contradiction is preserved without assigning it a truth value.'}[id];
}
export function libraryLocal(i,s,n,a,pass,fail){
 if(i===13&&['view-then','view-now'].includes(a.type)){const v=a.type.slice(5);if(s.view===v)return fail('The viewer already displays that observation.');n.view=v;return pass(n,'The viewer displays the '+(v==='then'?'earlier':'present')+' observation.');}
 if(i===14&&a.type==='inspect-shutter'){n.shutter=!s.shutter;if(n.shutter)n.observed=true;return pass(n,n.shutter?'The shutter rises. Case B is empty; the observation is recorded.':'The shutter lowers. The inspection record remains.');}
 if(i===12&&a.type==='verify-catalog'){
  if(s.accepted)return fail('The catalog has already been accepted.');
  if(!libRole(s,'lightclaim')||!libRole(s,'latchclaim'))return fail('Both claims need an annotation.');
  if(!qualified(libRole(s,'lightclaim'),'lit')||!qualified(libRole(s,'latchclaim'),'latch'))return fail('At least one catalog claim contradicts the exhibits. Count the actual examples.');
  n.accepted=true;return pass(n,'Both catalog claims agree with the exhibits. The passage latch releases.');
 }
 if(i===13&&a.type==='compare-witnesses'){
  if(s.accepted)return fail('The witness record has already been accepted.');
  if(!timeMatches(libRole(s,'openclaim'),true)||!timeMatches(libRole(s,'closedclaim'),false))return fail('The claims do not agree with their time-indexed observations. The testimony is preserved.');
  n.accepted=true;return pass(n,'Both witnesses spoke honestly at different times. The passage latch releases.');
 }
 if(i===14&&a.type==='verify-evidence'){
  if(s.accepted)return fail('The ledger has already been accepted.');
  if(!['claima','claimb','claimc'].every(id=>libRole(s,id)===epistemic(s,id)))return fail('At least one annotation exceeds or contradicts the available evidence. Inspect what the cases actually reveal.');
  n.accepted=true;return pass(n,'The ledger distinguishes established, refuted and unanswered claims. The passage opens.');
 }
 if(i===15&&a.type==='print-edition'){
  if(s.accepted)return fail('The edition is already bound.');
  if(lh(s,'paradox','ASSERTED'))return fail('Asserting the self-referential inscription has no consistent truth value. The press refuses to decide it.');
  if(!lh(s,'paradox','QUOTED')||!lh(s,'count','ASSERTED'))return fail('Preserve the original sentence and assert a verifiable observation about it.');
  if(LIB_SENTENCE.trim().split(/\s+/).length!==LIB_NOTE_WORDS)return fail('The asserted count disagrees with the text.');
  n.accepted=true;return pass(n,'The press binds the original sentence, unaltered, beside a justified observation.');
 }
 if(i===15&&a.type==='read-edition'){if(!s.accepted)return fail('The edition has not yet been printed.');if(s.read)return fail('You have already read the bound edition.');n.read=true;return pass(n,'You read the honest edition. The Library of Contradictions is complete.');}
 return null;
}
export function libraryCommands(i,s){
 const set=(cmd,label)=>({cmd,label});
 if(i===12)return [set('verify-catalog','Verify catalog')];
 if(i===13)return [set('view-then','View earlier observation'),set('view-now','View present observation'),set('compare-witnesses','Compare witnesses')];
 if(i===14)return [set('inspect-shutter',s.shutter?'Lower inspection shutter':'Raise inspection shutter'),set('verify-evidence','Verify evidence')];
 return [set('print-edition','Print edition'),...(s.accepted?[set('read-edition','Read bound edition')]:[])];
}
