import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const E=require('../../adventure-lab/engine.js');require('../../adventure-lab/packages.js');require('../../adventure-lab/wintermere.js');
const [demo,alt]=AdventurePackages;
const fresh=()=>E.clone(demo);
function go(d,s,label){let p=E.map(d).get(s.passage);return E.advance(d,s,p.choices.findIndex(c=>c.label===label));}
test('original demo: 12 passages, three unique endings, no errors or warnings',()=>{assert.equal(demo.passages.length,12);assert.equal(demo.passages.filter(p=>p.ending).length,3);assert.deepEqual(E.validate(demo),[]);});
test('branch reconnection and persistent flag unlocks conditional narrative and rescue',()=>{let s=E.initial(demo);s=go(demo,s,'Visit the keeper’s cottage');s=go(demo,s,'Take the lantern and promise to help');assert.equal(s.passage,'cliff');assert(s.flags.lantern);assert.match(E.narrative(E.map(demo).get(s.passage),s),/lantern cuts/);s=go(demo,s,'Go directly to the tower');assert(E.available(E.map(demo).get(s.passage),s).some(c=>c.to==='cellar'));s=go(demo,s,'Climb to the lamp');s=go(demo,s,'Focus the seaward beam');assert.equal(s.passage,'rescue');});
test('skipping early decision locks rescue, alternative endings work',()=>{let s=go(demo,E.initial(demo),'Follow the cliff path');s=go(demo,s,'Go directly to the tower');assert(!E.available(E.map(demo).get(s.passage),s).some(c=>c.to==='cellar'));s=go(demo,s,'Climb to the lamp');assert.throws(()=>go(demo,s,'Focus the seaward beam'));assert.equal(go(demo,s,'Turn the beam toward the village').passage,'village');assert.equal(go(demo,s,'Leave the tower before the storm breaks').passage,'retreat');});
test('flag clear and negative conditions',()=>{const d=fresh();const c=d.passages[0].choices[0];c.set=[{flag:'lantern',value:false}];c.when=[{flag:'lantern',is:true}];let s=E.initial(d);s.flags.lantern=true;assert.equal(E.advance(d,s,0).flags.lantern,false);s.flags.lantern=false;assert.throws(()=>E.advance(d,s,0));});
test('separate package loads exact same runtime with another theme and audio',()=>{assert(!E.validate(alt).some(x=>x.level==='error'));assert.notEqual(alt.theme,demo.theme);assert.equal(go(alt,E.initial(alt),'Answer the signal').passage,'answer');});
test('JSON roundtrip with artwork and branching is exact',()=>{assert.deepEqual(E.readPackage(JSON.stringify(demo)),demo);assert.deepEqual(E.readPackage(JSON.stringify(alt)),alt);});
test('create, edit, duplicate and delete data without changing engine',()=>{const d=fresh();const p=E.clone(d.passages[0]);p.id='new-start';p.title='Changed';p.position={x:25,y:55};d.passages.push(p);d.start=p.id;d.passages=d.passages.filter(x=>x.id!=='arrival');assert(!E.validate(d).some(x=>x.level==='error'));assert.equal(E.initial(d).passage,'new-start');assert.equal(E.map(d).get('new-start').position.x,25);});
test('confirmed errors cannot import: broken references, duplicate id, invalid flag, no start, missing ending, missing media',()=>{for(const mutate of [d=>d.passages[0].choices[0].to='invalid',d=>d.passages.push(E.clone(d.passages[0])),d=>d.passages[0].choices[0].when=[{flag:'bad',is:true}],d=>d.start='none',d=>d.passages.forEach(p=>p.ending=null),d=>d.passages[0].art='missing',d=>d.music='missing',d=>d.passages[0].choices=[]]){const d=fresh();mutate(d);assert(E.validate(d).some(i=>i.level==='error'));assert.throws(()=>E.readPackage(JSON.stringify(d)));}});
test('unreachable passage and conditional traps are distinguished from structural errors',()=>{const d=fresh();let p=E.clone(d.passages.at(-1));p.id='lost';p.ending.id='lost';d.passages.push(p);d.passages.find(p=>p.id==='harbor').choices.forEach(c=>c.when=[{flag:'lantern',is:true}]);const issues=E.validate(d);assert(issues.some(i=>i.code==='unreachable'&&i.level==='warning'));assert(issues.some(i=>i.code==='conditional-trap'&&i.level==='warning'));assert(!issues.some(i=>i.level==='error'));});
test('intentional loops allowed, closed loops are flagged',()=>{const d=fresh(),p=d.passages.find(p=>p.id==='harbor');p.choices.push({label:'Look again',to:'harbor',when:[],set:[]});assert(!E.validate(d).some(i=>i.code==='loop-trap'));p.choices=[p.choices.at(-1)];assert(E.validate(d).some(i=>i.code==='loop-trap'));});
test('save, continue, ending records and audio preference independently persist',()=>{const mem=new Map(),store={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};const a=E.storage(demo,store);let s=go(demo,E.initial(demo),'Visit the keeper’s cottage');assert(a.save(s));a.discover('rescue');a.setAudio({enabled:false,volume:67});const b=E.storage(demo,store);assert.deepEqual(b.load(),s);assert.deepEqual(b.endings(),['rescue']);assert.deepEqual(b.audio(),{enabled:false,volume:67});assert.equal(E.storage(alt,store).load(),null);assert.deepEqual(E.storage(alt,store).endings(),[]);assert.equal(E.storage({...demo,version:2},store).load(),null);a.save(E.initial(demo));assert.deepEqual(a.endings(),['rescue']);});
test('malformed data and corrupt saved state fail safely',()=>{for(const bad of ['garbage','null','[]','{}',JSON.stringify({...demo,assets:null}),JSON.stringify({...demo,passages:[null]})])assert.throws(()=>E.readPackage(bad));let mem=new Map(),store={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};let a=E.storage(demo,store);a.save({passage:'bad',flags:{},history:0});assert.equal(a.load(),null);assert(!E.safeSrc('javascript:alert(1)','image'));});
test('automated routes reach every intended ending with legal flags, both packages',()=>{
 for(const d of [demo,alt]){const g=E.autoGraph(d);const endings=new Set();let seed=12345678;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let run=0;run<250;run++){let s=E.initial(d);while(!E.map(d).get(s.passage).ending){const i=E.autoSelect(d,s,g,random);assert.notEqual(i,null);assert(E.autoChoices(E.map(d).get(s.passage),s).includes(E.map(d).get(s.passage).choices[i]));s=E.advance(d,s,i);assert(s.history<=E.BED_LIMIT);}const ending=E.map(d).get(s.passage).ending.id;endings.add(ending);if(ending==='rescue')assert(s.flags.lantern);}
 assert.equal(endings.size,d.passages.filter(p=>p.ending).length);}
});
test('weighted choices, exclusions, zero weights and finite budget',()=>{const d=E.clone(alt),p=E.map(d).get(d.start);p.choices[0].weight=3;p.choices[1].weight=1;let g=E.autoGraph(d);assert.equal(E.autoSelect(d,E.initial(d),g,()=>.7),0);assert.equal(E.autoSelect(d,E.initial(d),g,()=>.8),1);p.choices[0].excludeFromBedtime=true;g=E.autoGraph(d);assert.equal(E.autoSelect(d,E.initial(d),g,()=>0),1);p.choices[1].weight=0;g=E.autoGraph(d);assert.equal(E.autoSelect(d,E.initial(d),g),null);assert(E.validate(d).some(i=>i.code==='bedtime-trap'));p.choices[1].weight=-1;assert(E.validate(d).some(i=>i.level==='error'&&i.code==='bedtime-weight'));});
test('repeat loops forced toward ending before budget exhausted; traps never chosen',()=>{const d=E.clone(alt),p=E.map(d).get(d.start);p.choices.unshift({label:'Loop',to:p.id,when:[],set:[],weight:100});const g=E.autoGraph(d);assert(g.cycle);assert(E.validate(d).some(i=>i.code==='bedtime-loop'));let s=E.initial(d);while(!E.map(d).get(s.passage).ending){const i=E.autoSelect(d,s,g,()=>0);assert.notEqual(i,null);s=E.advance(d,s,i);assert(s.history<=E.BED_LIMIT);}assert.equal(s.history,E.BED_LIMIT);});
test('recording variants, missing references and optional backward compatible fields',()=>{const d=fresh(),p=d.passages.find(x=>x.variants.length),s=E.initial(d);p.narration='base';p.variants[0].narration='variation';for(const c of p.variants[0].when)s.flags[c.flag]=c.is;assert.equal(E.narration(p,s),'variation');delete p.variants[0].narration;assert.equal(E.narration(p,s),'');assert(E.validate(d).some(i=>i.code==='asset'&&i.level==='error'));assert(E.validate(demo,20000,true).some(i=>i.code==='narration'));});
test('bedtime saves, endings, sessions and narration settings isolated',()=>{const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};const a=E.storage(demo,storage),b=E.storage(demo,storage,'bedtime');a.save(E.initial(demo));const s=E.initial(demo);b.save(s);b.finish(s,'rescue');b.finish(s,'rescue');assert.equal(b.completed(),1);assert.equal(b.load().finished,true);assert.deepEqual(b.endings(),['rescue']);assert.deepEqual(a.endings(),[]);assert.deepEqual(a.load(),E.initial(demo));b.setAudio({enabled:false,volume:45,narration:77});assert.equal(b.audio().narration,77);assert.equal(a.audio().volume,30);assert.equal(E.storage(alt,storage,'bedtime').load(),null);});

function seeded(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
test('guided destination routing: 1,500 sessions across two adventures, all endings compatible and varied routes',()=>{
 for(const d of [demo,alt]){
  const base=E.autoGraph(d),random=seeded(972351),pm=E.map(d);
  for(const pref of E.destinationPreferences(d)){
   const graph=E.targetGraph(d,base,pref.id),paths=new Set(),ends=new Set();
   for(let run=0;run<300;run++){
    let s={...E.initial(d),preference:pref.id},path=[s.passage];assert(E.canFinish(d,s,graph));
    while(!pm.get(s.passage).ending){const i=E.autoSelect(d,s,graph,random);assert.notEqual(i,null);assert(E.autoChoices(pm.get(s.passage),s).includes(pm.get(s.passage).choices[i]));
      s=E.advance(d,s,i);path.push(s.passage);assert.equal(s.preference,pref.id);assert(E.canFinish(d,s,graph));assert(s.history<=E.BED_LIMIT);}
    const id=pm.get(s.passage).ending.id;assert(pref.endings.includes(id));ends.add(id);paths.add(path.join('/'));if(id==='rescue'){assert(s.flags.lantern);assert(s.flags.promise);assert(path.includes('cottage'));}
   }
   assert.equal(ends.size,pref.endings.length);if(d===demo)assert(paths.size>1);
  }
 }
});
test('conditional prerequisite and author exclusion cannot be bypassed by guided routing',()=>{
 const d=fresh(),p=E.map(d).get('cottage'),target='keep-your-promise';let g=E.targetGraph(d,E.autoGraph(d),target);
 const start=E.initial(d);assert.equal(E.autoSelect(d,start,g,()=>.999),0); // must visit cottage
 p.choices[0].excludeFromBedtime=true;g=E.targetGraph(d,E.autoGraph(d),target);
 assert(!E.canFinish(d,start,g));assert.equal(E.autoSelect(d,start,g),null);
 assert(E.validate(d).some(i=>i.code==='preference-unreachable'&&i.level==='warning'));
 assert(E.validate(d).some(i=>i.code==='preference-exclusion'&&i.level==='warning'));
 const d2=fresh();const rescue=E.map(d2).get('lamp').choices.find(c=>c.to==='rescue');rescue.when.push({flag:'lantern',is:false}); // conflicting conditions are confirmed structural errors
 assert(E.validate(d2).some(i=>i.code==='condition'&&i.level==='error'));
});
test('flag state at resume is evaluated anew; stale or journey-only destinations refuse playback',()=>{
 const s=go(demo,E.initial(demo),'Follow the cliff path'),g=E.autoGraph(demo,s);
 assert(!E.canFinish(demo,s,E.targetGraph(demo,g,'keep-your-promise')));
 assert(!E.canFinish(demo,s,E.targetGraph(demo,g,'deleted')));
 assert(!E.canFinish(demo,s,E.targetGraph(demo,g,'atmospheric')));
 assert(E.canFinish(demo,s,E.targetGraph(demo,g,E.SURPRISE)));
});
test('guided filtering retains weights, exclusions and budget even with cycles',()=>{
 const d=E.clone(alt);const p=E.map(d).get(d.start);p.choices.unshift({label:'Wait',to:p.id,when:[],set:[],weight:5});p.choices[1].weight=1;
 let s=E.initial(d),g=E.targetGraph(d,E.autoGraph(d),'reach-out');assert.equal(E.autoSelect(d,s,g,()=>.7),0);assert.equal(E.autoSelect(d,s,g,()=>.9),1);
 while(!E.map(d).get(s.passage).ending){const i=E.autoSelect(d,s,g,()=>0);assert.notEqual(i,null);s=E.advance(d,s,i);}
 assert.equal(s.history,E.BED_LIMIT);assert.equal(s.passage,'answer');
});
test('preference validation rejects malformed references, reserved duplicates, missing categories and classifications',()=>{
 for(const mutate of [d=>d.listeningPreferences[0].endings=['missing'],d=>d.listeningPreferences[0].endings=[],d=>d.listeningPreferences[0].id=E.SURPRISE,d=>d.listeningPreferences.push(E.clone(d.listeningPreferences[0])),d=>d.listeningPreferences[0].category='bad',d=>d.passages[0].classifications=['missing'],d=>d.passages[0].classifications=['keep-your-promise'],d=>d.listeningPreferences[3].incompatibleWith=['missing'],d=>d.listeningPreferences=null]){
  const d=fresh();mutate(d);assert(E.validate(d).some(i=>i.level==='error'));assert.throws(()=>E.readPackage(JSON.stringify(d)));
 }
 const d=fresh();d.listeningPreferences.find(p=>p.id==='atmospheric').incompatibleWith=['suspenseful'];assert(E.validate(d).some(i=>i.code==='journey-conflict'&&i.level==='warning'));
});
test('valid but impossible conditional destination is detected independently of other endings',()=>{
 const d=fresh();for(const c of E.map(d).get('cottage').choices)c.set=[];
 const issues=E.validate(d);assert(issues.some(i=>i.code==='preference-conditional'));assert(issues.some(i=>i.code==='preference-unreachable'));assert(!issues.some(i=>i.level==='error'));
});
test('preference saved only in bedtime, survives advancement and reload; older packages default to Surprise Me',()=>{
 const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
 const a=E.storage(demo,storage),bed=E.storage(demo,storage,'bedtime');a.save(E.initial(demo));let s={...E.initial(demo),preference:'keep-your-promise'};s=E.advance(demo,s,0);bed.save(s);
 assert.equal(E.storage(demo,storage,'bedtime').load().preference,'keep-your-promise');assert.equal(a.load().preference,undefined);assert.equal(E.storage(alt,storage,'bedtime').load(),null);
 const legacy=fresh();delete legacy.listeningPreferences;for(const p of legacy.passages)delete p.classifications;
 assert.equal(E.destinationPreferences(legacy).length,0);assert(!E.validate(legacy).some(i=>i.level==='error'));assert(E.canFinish(legacy,E.initial(legacy),E.targetGraph(legacy,E.autoGraph(legacy),E.SURPRISE)));
});

const ten=AdventurePackages[2];
const nine=E.clone(ten);nine.incomplete=true;nine.chapters=nine.chapters.slice(0,9);nine.passages=nine.passages.filter(p=>p.chapter!=='C10');const c09End=nine.passages.find(p=>p.id==='C09-P17');c09End.choices=[];c09End.autoAdvance=false;c09End.futureDestination='C10-P01';for(const k of Object.keys(nine.assets))if(k.startsWith('wintermere-chapter-10')||k.startsWith('narration-c10-'))delete nine.assets[k];
const eight=E.clone(nine);eight.chapters=eight.chapters.slice(0,8);eight.flags=eight.chapters.flatMap(c=>c.flags);eight.passages=eight.passages.filter(p=>p.chapter!=='C09');const c08End=eight.passages.find(p=>p.id==='C08-P14');c08End.choices=[];c08End.autoAdvance=false;c08End.futureDestination='C09-P01';for(const k of Object.keys(eight.assets))if(k.startsWith('wintermere-chapter-09')||k.startsWith('narration-c09-'))delete eight.assets[k];
const seven=E.clone(eight);seven.chapters=seven.chapters.slice(0,7);seven.flags=seven.chapters.flatMap(c=>c.flags);seven.passages=seven.passages.filter(p=>p.chapter!=='C08');const c07End=seven.passages.find(p=>p.id==='C07-P14');c07End.choices=[];c07End.autoAdvance=false;c07End.futureDestination='C08-P01';for(const k of Object.keys(seven.assets))if(k.startsWith('wintermere-chapter-08')||k.startsWith('narration-c08-'))delete seven.assets[k];
const six=E.clone(seven);six.chapters=six.chapters.slice(0,6);six.flags=six.chapters.flatMap(c=>c.flags);six.passages=six.passages.filter(p=>p.chapter!=='C07');const c06End=six.passages.at(-1);c06End.choices=[];c06End.autoAdvance=false;c06End.futureDestination='C07-P01';for(const k of Object.keys(six.assets))if(k.startsWith('wintermere-chapter-07')||k.startsWith('narration-c07-'))delete six.assets[k];
const five=E.clone(six);five.chapters=five.chapters.slice(0,5);five.flags=five.chapters.flatMap(c=>c.flags);five.passages=five.passages.filter(p=>p.chapter!=='C06');const c05End=five.passages.at(-1);c05End.choices=[];c05End.autoAdvance=false;c05End.futureDestination='C06-P01';for(const k of Object.keys(five.assets))if(k==='wintermere-chapter-06'||k.startsWith('narration-c06-'))delete five.assets[k];
const production=E.clone(five);production.chapters=production.chapters.slice(0,4);production.flags=production.chapters.flatMap(c=>c.flags);production.passages=production.passages.filter(p=>p.chapter!=='C05');const c04End=production.passages.at(-1);c04End.choices=[];delete c04End.autoAdvance;c04End.futureDestination='C05-P01';for(const k of Object.keys(production.assets))if(k==='wintermere-chapter-05'||k.startsWith('narration-c05-'))delete production.assets[k];
const three=E.clone(production);three.chapters=three.chapters.slice(0,3);three.flags=three.chapters.flatMap(c=>c.flags);three.passages=three.passages.filter(p=>p.chapter!=='C04');const c03End=three.passages.at(-1);c03End.choices=[];delete c03End.autoAdvance;c03End.futureDestination='C04-P01';for(const k of Object.keys(three.assets))if(k==='wintermere-chapter-04'||k.startsWith('narration-c04-'))delete three.assets[k];
const two=E.clone(three);two.chapters=two.chapters.slice(0,2);two.flags=two.chapters.flatMap(c=>c.flags);two.passages=two.passages.filter(p=>p.chapter!=='C03');const c02End=two.passages.at(-1);c02End.choices=[];delete c02End.autoAdvance;c02End.futureDestination='C03-P01';for(const k of Object.keys(two.assets))if(k==='wintermere-chapter-03'||k.startsWith('narration-c03-'))delete two.assets[k];
// Preserve the exact prior chapter-only state for legacy insertion and save-migration tests.
const witch=E.clone(two);witch.chapters=witch.chapters.slice(0,1);witch.flags=witch.chapters[0].flags.slice();
witch.passages=witch.passages.filter(p=>p.chapter==='C01');const c01End=witch.passages.at(-1);c01End.choices=[];delete c01End.autoAdvance;c01End.futureDestination='C02-P01';
for(const key of Object.keys(witch.assets))if(key==='wintermere-chapter-02'||key.startsWith('narration-c02-'))delete witch.assets[key];
test('Wintermere supplied manuscript: 15 passages, 9 flags, 27 distinct routes, no permanent ending',()=>{
 assert.equal(witch.passages.length,15);assert.equal(witch.flags.length,9);assert.equal(witch.passages.filter(p=>p.choices.length===3).length,3);assert.deepEqual(E.validate(witch),[]);
 const results=[],g=E.autoGraph(witch),pm=E.map(witch);
 function visit(s,path){const p=pm.get(s.passage);if(E.chapterTerminal(witch,p)){results.push({s,path});return;}for(const c of E.available(p,s))visit(E.advance(witch,s,p.choices.indexOf(c)),[...path,c.to]);}
 visit(E.initial(witch),[witch.start]);assert.equal(results.length,27);assert.equal(new Set(results.map(x=>JSON.stringify(x.s.flags))).size,27);
 for(const {s,path} of results){assert.equal(path.length,9);assert.equal(s.passage,'C01-P15');assert.equal(Object.values(s.flags).filter(Boolean).length,3);assert(!pm.get(s.passage).ending);}
 for(let i=0;i<160;i++){let s=E.initial(witch);while(!E.chapterTerminal(witch,pm.get(s.passage))){assert(E.canFinish(witch,s,g));s=E.advance(witch,s,E.autoSelect(witch,s,g));}assert.equal(s.history,8);}
 assert.equal(E.destinationPreferences(witch).length,0);
});
function chapterFixture(d){return {schema:1,type:'chapter',adventureId:d.id,chapter:{id:'C02',title:'Test-only chapter',entry:'C02-P01',completion:['C02-P02']},flags:['test_later_flag'],assets:{},passages:[{id:'C02-P01',chapter:'C02',title:'Test entry',text:'Fixture.',art:d.cover,audio:'',ending:null,variants:[],autoAdvance:true,choices:[{label:'Continue',to:'C02-P02',when:[],set:[{flag:'test_later_flag',value:true}]}]},{id:'C02-P02',chapter:'C02',title:'Test boundary',text:'Fixture.',art:d.cover,audio:'',ending:null,variants:[],choices:[],futureDestination:'C03-P01'}]};}
test('chapter import adds flags, links explicit boundary, preserves original manuscript and rejects bad imports transactionally',()=>{
 const old=E.clone(witch),snap=JSON.stringify(old);const next=E.appendChapter(old,chapterFixture(old));
 assert.equal(JSON.stringify(old),snap);assert.equal(next.passages.length,17);assert.equal(next.chapters.length,2);assert.equal(next.passages[14].choices[0].to,'C02-P01');assert.equal(next.passages[14].text,old.passages[14].text);assert(!next.passages[14].ending);assert.deepEqual(E.validate(next),[]);
 assert.throws(()=>E.appendChapter(next,chapterFixture(old)));const bad=chapterFixture(old);bad.passages[0].choices[0].to='missing';assert.throws(()=>E.appendChapter(old,bad));assert.equal(JSON.stringify(old),snap);
});
test('chapter entry snapshots preserve prior decisions and migrate newly introduced flags, separate modes',()=>{
 const mem=new Map(),store={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};const r=E.storage(witch,store),next=E.appendChapter(witch,chapterFixture(witch));let s=E.initial(witch);
 while(s.passage!=='C01-P15')s=E.advance(witch,s,0);r.save(s);r.completeChapter('C01');const n=E.storage(next,store);assert.equal(n.load().flags.test_later_flag,false);assert.equal(n.load().flags.recognized_passage_mark,true);
 assert.equal(n.checkpoint('C02'),null);s=E.advance(next,n.load(),0);n.save(s);assert.equal(n.checkpoint('C02').flags.recognized_passage_mark,true);assert.equal(E.storage(next,store,'bedtime').checkpoint('C02'),null);n.resetChapters('C01');assert.equal(n.checkpoint('C02'),null);assert.deepEqual(n.chapterCompletions(),[]);
});
test('chapter range stops at selected boundary and guided routes retain compatible future endings',()=>{
 const d=E.appendChapter(witch,chapterFixture(witch)),base=E.autoGraph(d),g=E.routeGraph(d,base,E.SURPRISE,'C01');let s=E.initial(d);
 while(!E.boundary(d,E.map(d).get(s.passage)))s=E.advance(d,s,E.autoSelect(d,s,g));assert.equal(s.passage,'C01-P15');assert.equal(g.distance.get(g.key(s)),0);
 const g2=E.routeGraph(d,E.autoGraph(d,s),E.SURPRISE,'C02');while(s.passage!=='C02-P02'){assert(E.canFinish(d,s,g2));s=E.advance(d,s,E.autoSelect(d,s,g2));}assert(s.flags.test_later_flag);
 const p=d.passages.at(-1);p.ending={id:'test-end',title:'Test ending'};delete p.futureDestination;d.incomplete=false;d.listeningPreferences=[{id:'test-goal',name:'Test goal',description:'Test only',category:'destination',endings:['test-end']}];assert.deepEqual(E.validate(d),[]);const guided=E.routeGraph(d,E.autoGraph(d),'test-goal','C01');assert(E.canFinish(d,E.initial(d),guided));
});
test('chapter validation rejects unassigned passages, nonsequential connections and invalid terminal boundaries',()=>{
 for(const mutate of [d=>d.passages[0].chapter='missing',d=>d.chapters[0].entry='C01-P02',d=>d.chapters[0].completion=['missing'],d=>d.incomplete=false,d=>d.passages[1].autoAdvance=true,d=>d.passages[14].futureDestination='C01-P01']){const d=E.clone(witch);mutate(d);assert(E.validate(d).some(i=>i.level==='error'));}
});

test('all 15 Wintermere passages map to distinct permanent normalized narration assets',()=>{
 const seen=new Set();for(const p of witch.passages){const a=witch.assets[p.narration];assert(a&&a.type==='audio');assert(a.src.startsWith('https://assets.lastlanternworkshop.com/adventure-studio/the-witch-of-wintermere/audio/narration/chapter-01/playback/'));assert(a.src.endsWith('/'+p.id+'.mp3'));seen.add(a.src);assert.equal(E.narration(p,E.initial(witch)),p.narration)}assert.equal(seen.size,15);
 assert.deepEqual(E.validate(witch,20000,true),[]);
});

test('Chapter Two production: all 162 combined routes, exactly one legal automatic tool continuation, independent flags',()=>{
 const d=two,pm=E.map(d),results=[],routes=new Set(),c2=new Set(),incoming=new Set();
 assert.equal(d.passages.length,30);assert.equal(d.flags.length,17);assert.deepEqual(E.validate(d,20000,true),[]);
 const toolFlags=['packed_divination_deck','packed_sketchbook','packed_recipe_book'];
 const learned=['learned_memory_trade','learned_northern_time','learned_homeward_melody'],toolResults=['awakened_lantern_card','awakened_station_sketch','learned_railway_tea'],errands=['carrying_forgotten_bird','carrying_erased_station_record'];
 function visit(s,path){const p=pm.get(s.passage),choices=E.available(p,s);if(p.id==='C01-P15')incoming.add(E.stateKey(d,s));
 if(p.id==='C02-P06'){assert(p.autoAdvance);assert.equal(choices.length,1);assert.equal(choices[0].to,['C02-P07','C02-P08','C02-P09'][toolFlags.findIndex(f=>s.flags[f])]);}
 if(E.chapterTerminal(d,p)){assert.equal(p.id,'C02-P15');assert.equal(p.futureDestination,'C03-P01');assert(!p.ending);assert.equal(path.length,19);const second=path.filter(x=>x.startsWith('C02-'));assert.equal(second.length,10);routes.add(second.join('/'));second.forEach(x=>c2.add(x));for(const group of [learned,toolResults,errands])assert.equal(group.filter(f=>s.flags[f]).length,1);assert(s.flags[toolResults[toolFlags.findIndex(f=>s.flags[f])]]);results.push(s);return;}
 for(const c of choices)visit(E.advance(d,s,p.choices.indexOf(c)),[...path,c.to]);}
 visit(E.initial(d),[d.start]);assert.equal(results.length,162);assert.equal(routes.size,18);assert.equal(c2.size,15);assert.equal(incoming.size,27);
 const g=E.autoGraph(d);assert(!g.cycle&&!g.truncated);assert.equal(E.destinationPreferences(d).length,0);
 for(let i=0;i<162;i++){let s=E.initial(d);while(!E.chapterTerminal(d,pm.get(s.passage))){assert(E.canFinish(d,s,g));s=E.advance(d,s,E.autoSelect(d,s,g));}assert.equal(s.history,18);}
 const broken=E.clone(d);E.map(broken).get('C02-P06').choices[0].when=[];assert(E.validate(broken).some(x=>x.code==='auto-advance'&&x.level==='error'));
 const urls=new Set();for(const p of d.passages.filter(p=>p.chapter==='C02')){let a=d.assets[p.narration];assert.equal(p.art,'wintermere-chapter-02');assert(a.src.includes('/chapter-02/playback/'));urls.add(a.src);}assert.equal(urls.size,15);
});

test('Chapter Three: all 648 full routes, 24 distinct new paths, inherited gates and save compatibility',()=>{
 const d=three,pm=E.map(d),passenger=['learned_memory_trade','learned_northern_time','learned_homeward_melody'],errand=['carrying_forgotten_bird','carrying_erased_station_record'];
 const flags=['returned_forgotten_bird','decoded_erased_station_record','loaned_gate_color','learned_named_light','shared_dark_star_with_rowan','received_rowan_route_diagram'];
 assert.equal(d.passages.length,46);assert.equal(d.flags.length,23);assert.equal(d.version,1);assert.deepEqual(E.validate(d,20000,true),[]);
 const incoming=new Map(),paths=new Set(),reached=new Set();let count=0;
 function visit(s,route){const p=pm.get(s.passage),av=E.available(p,s),path=[...route,p.id];
 if(p.id==='C02-P15')incoming.set(E.stateKey(d,s),s);
 if(p.id==='C03-P02'||p.id==='C03-P06'){const f=p.id==='C03-P02'?passenger:errand,start=p.id==='C03-P02'?3:7;assert(p.autoAdvance);assert.equal(av.length,1);assert.equal(av[0].to,'C03-P'+String(start+f.findIndex(k=>s.flags[k])).padStart(2,'0'));}
 if(E.chapterTerminal(d,p)){count++;assert.equal(path.length,30);assert.equal(p.id,'C03-P16');assert.equal(p.futureDestination,'C04-P01');const c3=path.filter(x=>x.startsWith('C03-'));assert.equal(c3.length,11);paths.add(c3.join('/'));c3.forEach(x=>reached.add(x));assert.equal(Object.values(s.flags).filter(Boolean).length,9);assert.equal(s.flags[flags[0]],s.flags[errand[0]]);assert.equal(s.flags[flags[1]],s.flags[errand[1]]);for(let i=0;i<6;i++)assert.equal(s.flags[flags[i]],c3.includes('C03-P'+String([7,8,10,11,14,15][i]).padStart(2,'0')));return;}
 for(const c of av)visit(E.advance(d,s,p.choices.indexOf(c)),path);}
 visit(E.initial(d),[]);assert.equal(count,648);assert.equal(paths.size,24);assert.equal(incoming.size,162);assert.equal(reached.size,16);
 const graph=E.autoGraph(d);assert(!graph.truncated&&!graph.cycle);assert(graph.states.size<4373);assert(E.canFinish(d,E.initial(d),graph));
 for(const s of incoming.values()){const old={...s,flags:Object.fromEntries(two.flags.map(f=>[f,s.flags[f]]))},mem=new Map(),storage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};for(const scope of ['reader','bedtime']){E.storage(two,storage,scope).save(old);const loaded=E.storage(d,storage,scope).load();assert.equal(loaded.passage,'C02-P15');assert.equal(E.advance(d,loaded,0).passage,'C03-P01');for(const f of flags)assert.equal(loaded.flags[f],false);}}
 const urls=new Set();for(const p of d.passages.filter(p=>p.chapter==='C03')){const a=d.assets[p.narration];assert.equal(p.art,'wintermere-chapter-03');assert(a.src.includes('/chapter-03/playback/'));urls.add(a.src);}assert.equal(urls.size,16);
});

test('Chapter Four: all 2592 journeys, 16 chapter sequences, conditional gates and legacy saves within graph ceiling',()=>{
 const d=production,pm=E.map(d),err=['returned_forgotten_bird','decoded_erased_station_record'],memory=['loaned_gate_color','learned_named_light'],flags=['baked_shared_moonloaf','packed_moon_crescents','copied_painted_latch_pattern','learned_painted_door_invitation'];
 assert.equal(d.passages.length,61);assert.equal(d.flags.length,27);assert.equal(d.version,1);assert.deepEqual(E.validate(d,20000,true),[]);
 const incoming=new Map(),paths=new Set(),reached=new Set();let count=0;
 function visit(s,route){const p=pm.get(s.passage),av=E.available(p,s),path=[...route,p.id];if(p.id==='C03-P16')incoming.set(E.stateKey(d,s),s);
 if(p.id==='C04-P02'||p.id==='C04-P05'){const f=p.id==='C04-P02'?err:memory,start=p.id==='C04-P02'?3:6;assert(p.autoAdvance);assert.equal(av.length,1);assert.equal(av[0].to,'C04-P'+String(start+f.findIndex(k=>s.flags[k])).padStart(2,'0'));}
 if(E.chapterTerminal(d,p)){count++;assert.equal(path.length,41);assert.equal(p.id,'C04-P15');assert.equal(p.futureDestination,'C05-P01');const c4=path.filter(x=>x.startsWith('C04-'));assert.equal(c4.length,11);paths.add(c4.join('/'));c4.forEach(x=>reached.add(x));assert.equal(Object.values(s.flags).filter(Boolean).length,11);assert.equal(s.flags[err[0]],c4.includes('C04-P03'));assert.equal(s.flags[err[1]],c4.includes('C04-P04'));assert.equal(s.flags[memory[0]],c4.includes('C04-P06'));assert.equal(s.flags[memory[1]],c4.includes('C04-P07'));for(let i=0;i<4;i++)assert.equal(s.flags[flags[i]],c4.includes('C04-P'+String([9,10,12,13][i]).padStart(2,'0')));return;}
 for(const c of av)visit(E.advance(d,s,p.choices.indexOf(c)),path);}
 visit(E.initial(d),[]);assert.equal(count,2592);assert.equal(paths.size,16);assert.equal(incoming.size,648);assert.equal(reached.size,15);
 const graph=E.autoGraph(d);assert(!graph.truncated&&!graph.cycle);assert(graph.states.size<18629);assert(E.canFinish(d,E.initial(d),graph));
 for(const s of incoming.values()){const old={...s,flags:Object.fromEntries(three.flags.map(f=>[f,s.flags[f]]))},mem=new Map(),storage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};for(const scope of ['reader','bedtime']){E.storage(three,storage,scope).save(old);const loaded=E.storage(d,storage,scope).load();assert.equal(loaded.passage,'C03-P16');assert.equal(E.advance(d,loaded,0).passage,'C04-P01');for(const f of flags)assert.equal(loaded.flags[f],false);}}
 const urls=new Set();for(const p of d.passages.filter(p=>p.chapter==='C04')){const a=d.assets[p.narration];assert.equal(p.art,'wintermere-chapter-04');assert(a.src.includes('/chapter-04/playback/'));urls.add(a.src);}assert.equal(urls.size,15);
});


test('analysis keys preserve future reads, narrative variants, excluded edges, cycles, and full historical saves',()=>{
 const d=fresh(),start=E.initial(d);d.flags.push('historical','later');const a=E.clone(start),b=E.clone(start);a.flags.historical=false;b.flags.historical=true;a.flags.later=b.flags.later=false;
 let g=E.autoGraph(d);assert.equal(g.key(a),g.key(b));assert.notEqual(E.stateKey(d,a),E.stateKey(d,b));assert.deepEqual(E.autoCandidates(d,a,g),E.autoCandidates(d,b,g));
 const q=d.passages.find(p=>p.id==='cliff');q.variants.push({when:[{flag:'historical',is:true}],text:'History remembered.',narration:''});g=E.autoGraph(d);assert.notEqual(g.key(a),g.key(b));
 q.variants.pop();q.choices.push({label:'Manual loop',to:d.start,when:[{flag:'historical',is:true}],set:[],excludeFromBedtime:true});g=E.autoGraph(d);assert.notEqual(g.key(a),g.key(b));assert(!g.cycle);q.choices.at(-1).excludeFromBedtime=false;g=E.autoGraph(d);assert.notEqual(g.key(a),g.key(b));assert(E.autoGraph(d,start,1).truncated);
 const mem=new Map(),store={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};E.storage(d,store).save(b);assert(E.storage(d,store).load().flags.historical);
});

test('Chapter Five: 5184 unmerged historical journeys and 182 analysis states; old checkpoints retain all flags',()=>{
 const d=five,pm=E.map(d),g=E.autoGraph(d),flags=['painted_home_hearth','mapped_three_star_clearing'],path=new Set(),seen=new Set(),historical=new Set(),incoming=new Map();let routes=0;
 assert.equal(d.passages.length,75);assert.equal(d.flags.length,29);assert.deepEqual(E.validate(d,20000,true),[]);assert.equal(g.states.size,182);assert(!g.truncated&&!g.cycle);
 function walk(s,route=[]){const p=pm.get(s.passage),available=E.available(p,s),r=[...route,p.id];historical.add(E.stateKey(d,s));assert(E.canFinish(d,s,g));assert.deepEqual(E.autoCandidates(d,s,g).map(x=>x.index),available.map(c=>p.choices.indexOf(c)));
 if(p.id==='C04-P15')incoming.set(E.stateKey(d,s),s);
 if(p.id==='C05-P01'||p.id==='C05-P06'){const f=p.id==='C05-P01'?['copied_painted_latch_pattern','learned_painted_door_invitation']:['baked_shared_moonloaf','packed_moon_crescents'],n=p.id==='C05-P01'?2:7;assert(p.autoAdvance);assert.equal(available.length,1);assert.equal(available[0].to,'C05-P'+String(n+f.findIndex(x=>s.flags[x])).padStart(2,'0'));}
 if(E.chapterTerminal(d,p)){routes++;assert.equal(r.length,52);assert.equal(p.id,'C05-P14');assert.equal(p.futureDestination,'C06-P01');const c=r.filter(x=>x.startsWith('C05'));assert.equal(c.length,11);path.add(c.join('/'));c.forEach(x=>seen.add(x));assert.equal(Object.values(s.flags).filter(Boolean).length,12);assert.equal(flags.filter(f=>s.flags[f]).length,1);assert.equal(s.flags[flags[0]],c.includes('C05-P11'));assert.equal(s.flags[flags[1]],c.includes('C05-P12'));return;}
 for(const c of available)walk(E.advance(d,s,p.choices.indexOf(c)),r);}
 walk(E.initial(d));assert.equal(routes,5184);assert.equal(path.size,8);assert.equal(seen.size,14);assert.equal(incoming.size,2592);assert.equal(historical.size,54917);
 for(const s of incoming.values()){const old={...s,flags:Object.fromEntries(production.flags.map(f=>[f,s.flags[f]]))},mem=new Map(),store={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};for(const scope of ['reader','bedtime']){E.storage(production,store,scope).save(old);const loaded=E.storage(d,store,scope).load();assert.equal(loaded.passage,'C04-P15');assert(E.canFinish(d,loaded,g));assert.equal(E.advance(d,loaded,0).passage,'C05-P01');for(const f of production.flags)assert.equal(loaded.flags[f],old.flags[f]);for(const f of flags)assert.equal(loaded.flags[f],false);}}
 assert.equal(new Set(d.passages.filter(p=>p.chapter==='C05').map(p=>d.assets[p.narration].src)).size,14);
 // A future appended chapter can read historical flags; relevance must be recomputed.
 const prior=[...incoming.values()],a=E.advance(d,prior[0],0),b=E.clone(a);b.flags.packed_divination_deck=!a.flags.packed_divination_deck;
 assert.equal(g.key(a),g.key(b));const future=E.clone(d),end=future.passages.at(-1);end.variants.push({when:[{flag:'packed_divination_deck',is:true}],text:'Test-only historical recall',narration:end.narration});
 assert.notEqual(E.autoGraph(future).key(a),E.autoGraph(future).key(b));
});


test('Chapter Six: 10,368 exhaustive routes, inherited gates, historical flags and 249 optimized states',()=>{
 const d=six,pm=E.map(d),g=E.autoGraph(d),paths=new Set(),states=new Set(),incoming=new Map();let routes=0;
 assert.equal(d.passages.length,89);assert.equal(d.flags.length,31);assert.equal(d.version,1);assert.equal(d.schema,1);assert.deepEqual(E.validate(d,20000,true),[]);assert.equal(g.states.size,249);assert(!g.cycle&&!g.truncated);
 function walk(s,trace=[]){const p=pm.get(s.passage),available=E.available(p,s),nextTrace=[...trace,p.id];states.add(E.stateKey(d,s));assert(E.canFinish(d,s,g));assert.deepEqual(E.autoCandidates(d,s,g).map(c=>c.index),available.map(c=>p.choices.indexOf(c)));
 if(p.id==='C05-P14')incoming.set(E.stateKey(d,s),s);
 if(p.id==='C06-P01'||p.id==='C06-P04'){assert(p.autoAdvance);assert.equal(available.length,1);}
 if(p.id==='C06-P08'){assert(!p.autoAdvance);assert.equal(available.length,2);assert(available.every(c=>c.weight===1));}
 if(E.chapterTerminal(d,p)){routes++;assert.equal(p.id,'C06-P14');assert.equal(p.futureDestination,'C07-P01');const ch=nextTrace.filter(id=>id.startsWith('C06-'));assert.equal(ch.length,11);paths.add(ch.join('/'));assert.equal(Object.values(s.flags).filter(Boolean).length,13);assert.notEqual(s.flags.heard_first_light_witness,s.flags.copied_first_light_ledger);assert.equal(s.flags.heard_first_light_witness,ch.includes('C06-P09'));assert.equal(s.flags.copied_first_light_ledger,ch.includes('C06-P10'));return;}
 for(const c of available){const next=E.advance(d,s,p.choices.indexOf(c));if(p.chapter==='C06')for(const f of five.flags)assert.equal(next.flags[f],s.flags[f]);walk(next,nextTrace);}
 }
 walk(E.initial(d));assert.equal(routes,10368);assert.equal(incoming.size,5184);assert.equal(paths.size,8);assert.equal(states.size,137861);
 for(const s of incoming.values()){const legacy={...s,flags:Object.fromEntries(five.flags.map(f=>[f,s.flags[f]]))};for(const scope of ['reader','bedtime']){const mem=new Map(),store={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};E.storage(five,store,scope).save(legacy);const loaded=E.storage(d,store,scope).load();assert.equal(loaded.passage,'C05-P14');assert.deepEqual(loaded.flags,s.flags);assert.equal(E.advance(d,loaded,0).passage,'C06-P01');}}
 assert.equal(new Set(d.passages.filter(p=>p.chapter==='C06').map(p=>d.assets[p.narration].src)).size,14);
});

test('Chapter Seven: first permanent ending and continuation coexist; 31,104 histories',()=>{
 const d=seven,pm=E.map(d),g=E.autoGraph(d),paths=new Set();let incoming=0,cont=0,home=0;
 assert.deepEqual(E.validate(d,20000,true),[]);assert.equal(g.states.size,476);assert.equal(d.passages.length,110);assert.equal(d.flags.length,33);
 function walk(s){const p=pm.get(s.passage),av=E.available(p,s);assert.deepEqual(E.autoCandidates(d,s,g).map(x=>x.index),av.map(c=>p.choices.indexOf(c)));
 if(p.id==='C06-P14')incoming++;if(p.id==='C07-P12')assert.equal(av.length,s.flags.painted_home_hearth?2:1);
 if(!av.length){assert.equal(Object.values(s.flags).filter(Boolean).length,14);if(p.ending){assert.equal(p.id,'C07-P21');assert(!E.chapterTerminal(d,p));assert(s.flags.painted_home_hearth);home++;}else{assert.equal(p.id,'C07-P14');assert(E.chapterTerminal(d,p));assert.equal(p.futureDestination,'C08-P01');cont++;}return;}
 for(const c of av)walk(E.advance(d,s,p.choices.indexOf(c)));}
 walk(E.initial(d));assert.deepEqual([incoming,cont,home],[10368,20736,10368]);
});

test('Chapter Eight: 72,576 complete histories including prior homecoming',()=>{
 const d=eight,pm=E.map(d),g=E.autoGraph(d);let cont=0,garden=0,home=0;assert.deepEqual(E.validate(d,20000,true),[]);assert.equal(g.states.size,703);assert.equal(d.passages.length,129);assert.equal(d.flags.length,35);
 function walk(s){const p=pm.get(s.passage),av=E.available(p,s);assert.deepEqual(E.autoCandidates(d,s,g).map(x=>x.index),av.map(c=>p.choices.indexOf(c)));if(p.id==='C08-P12')assert.equal(av.length,s.flags.returned_forgotten_bird?2:1);if(!av.length){if(p.id==='C07-P21'){home++;assert.equal(Object.values(s.flags).filter(Boolean).length,14)}else{assert.equal(Object.values(s.flags).filter(Boolean).length,15);if(p.id==='C08-P19'){garden++;assert(p.ending&&s.flags.returned_forgotten_bird)}else{cont++;assert.equal(p.id,'C08-P14');assert(E.chapterTerminal(d,p))}}return}for(const c of av)walk(E.advance(d,s,p.choices.indexOf(c)))}
 walk(E.initial(d));assert.deepEqual([cont,garden,home],[41472,20736,10368]);
});

test('Chapter Nine: optional promise routes to third permanent ending; prior endings and C10 checkpoint preserved',()=>{
 const d=nine,pm=E.map(d),g=E.autoGraph(d);
 assert.equal(d.passages.length,151);assert.equal(d.flags.length,38);assert.equal(d.version,1);assert.equal(g.states.size,1405);assert(!g.truncated&&!g.cycle);assert.deepEqual(E.validate(d,20000,true),[]);
 for(const id of ['C07-P21','C08-P19','C09-P22'])assert(pm.get(id).ending&&!pm.get(id).choices.length&&!pm.get(id).futureDestination);
 assert(E.chapterTerminal(d,pm.get('C09-P17')));assert.equal(pm.get('C09-P17').futureDestination,'C10-P01');
 for(const promise of [false,true]){const s=E.initial(d);s.passage='C09-P15';s.flags.promised_journey_with_rowan=promise;const p=pm.get(s.passage);assert(p.autoAdvance);assert.deepEqual(E.available(p,s).map(c=>c.to),[promise?'C09-P18':'C09-P16']);}
 const art=d.passages.filter(p=>p.chapter==='C09');assert.equal(art.length,22);assert(art.slice(0,20).every(p=>p.art==='wintermere-chapter-09'));assert(art.slice(20).every(p=>p.art==='wintermere-chapter-09-railway'));
});

test('Chapter Ten completes the book: six permanent endings and valid 38-flag routing',()=>{
 const d=ten,pm=E.map(d),g=E.autoGraph(d);
 assert.equal(d.passages.length,176);assert.equal(d.chapters.length,10);assert.equal(d.flags.length,38);assert.equal(d.version,1);assert.equal(d.incomplete,false);assert.equal(g.states.size,4829);assert(!g.truncated&&!g.cycle);assert.deepEqual(E.validate(d,20000,true),[]);
 assert.equal(d.passages.filter(p=>p.ending).length,6);assert(!d.passages.some(p=>p.futureDestination));
 for(const id of ['C07-P21','C08-P19','C09-P22','C10-P20','C10-P22','C10-P25'])assert(pm.get(id).ending&&!pm.get(id).choices.length);
 assert.equal(pm.get('C09-P17').choices[0].to,'C10-P01');
 assert.equal(pm.get('C10-P14').choices.length,2);
});
