// Test the frozen private bundle, not the protected Adventure Lab.
const assert=require('node:assert/strict');
const path=require('node:path');
const root=process.env.AUDIOBOOK_FIXTURE || path.resolve(__dirname,'../../reading/8f3ca47d9b6e');
const E=require(path.join(root,'runtime/engine.js'));
globalThis.AdventurePackages=[];
require(path.join(root,'book.js'));
require(path.join(root,'journeys.js'));
const book=AdventurePackages[0];
assert.equal(book.title,'The Thirteenth Card');
assert.equal(E.chapters(book).length,10);
assert.deepEqual(E.validate(book).filter(issue=>issue.level==='error'),[]);
const state=E.initial(book), contents=new Map();
const storage={getItem:key=>contents.get(key)??null,setItem:(key,value)=>contents.set(key,value)};
const bedtime=E.storage(book,storage,'bedtime'), reader=E.storage(book,storage,'reader');
assert.equal(bedtime.load(),null);
assert.ok(bedtime.save(state));
assert.deepEqual(bedtime.load(),state);
assert.equal(reader.load(),null);
const chapter=E.chapters(book)[0];
assert.deepEqual(bedtime.checkpoint(chapter.id),state);
bedtime.setAudio({enabled:true,volume:15,narration:80});
assert.deepEqual(bedtime.audio(),{enabled:true,narration:80,volume:15});
console.log('Private bundle: ten chapters, package validation, checkpoint, independent progress and audio preferences passed.');

/* Exercise asynchronous recorded-audio events without fetching audio or changing a real save. */
const vm=require('node:vm');
const fs=require('node:fs');
async function narrationPauseRegression(){
  const calls=[], media=[];
  class MockAudio {
    constructor(){media.push(this);}
    play(){return new Promise((resolve,reject)=>calls.push({resolve,reject,media:this}));}
    pause(){}
    removeAttribute(){}
    load(){}
  }
  const engine={narration:p=>p.narration,chapterOf:(_d,p)=>p.id==='opening'?{entry:'opening',title:'Chapter One',announcement:{asset:'title',text:'Chapter One'}}:null};
  const sandbox={AdventureEngine:engine,Audio:MockAudio,setTimeout,clearTimeout,Date};
  vm.runInNewContext(fs.readFileSync(path.join(root,'runtime/narration.js'),'utf8'),sandbox);
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  const abort=()=>Object.assign(new Error('play interrupted by pause'),{name:'AbortError'});
  const pkg={assets:{title:{src:'mock:title'},story:{src:'mock:story'}},pacing:{afterTitle:3000}};
  const p={id:'opening',narration:'story'};
  const phase=[],errors=[];
  const voice=sandbox.AdventureNarration.create({persistent:true,onPhase:(name,wait)=>phase.push([name,wait]),onError:message=>errors.push(message)});
  // Interrupted first play cannot advance the title or write to the save.
  voice.play(pkg,p,{});
  const first=calls.at(-1);
  voice.pause();
  first.reject(abort());await flush();
  assert.deepEqual(phase,[['title',0]]);
  assert.equal(voice.paused,true);
  assert.equal(voice.resume(),true);
  const second=calls.at(-1);
  assert.notEqual(first,second);
  // An obsolete rejection after a quick pause/resume cannot advance the title.
  voice.pause();voice.resume();const third=calls.at(-1);
  second.reject(abort());await flush();
  assert.deepEqual(phase,[['title',0]]);
  third.resolve();await flush();
  // A genuine end delivered while paused is deferred until resume.
  voice.pause();media[0].onended();
  assert.deepEqual(phase,[['title',0]]);
  assert.equal(voice.resume(),true);
  assert.deepEqual(phase,[['title',0],['afterTitle',0]]);
  voice.destroy();
  // Genuine errors are neither swallowed nor committed while paused.
  phase.length=0;
  voice.play(pkg,p,{});voice.pause();media.at(-1).onerror();
  assert.deepEqual(phase,[['title',0]]);
  voice.resume();assert.deepEqual(phase,[['title',0],['afterTitle',0]]);
  voice.destroy();
  // A failed previous recording cannot change the state of its replacement.
  phase.length=0;
  voice.play(pkg,p,{});const stale=calls.at(-1);
  voice.play(pkg,{id:'story',narration:'story'},{});const current=calls.at(-1);
  stale.reject(abort());await flush();
  assert.deepEqual(phase,[['title',0],['story',0]]);
  assert.deepEqual(errors,[]);
  // An actual failure during an active recording remains visible/retryable.
  current.reject(new Error('recording unavailable'));await flush();
  assert.equal(errors.length,1);
  assert.match(errors[0],/Recording unavailable/);
  voice.destroy();
  console.log('Private narration: interrupted play, stale rejection, deferred end/error, replacement and genuine media failure passed.');
}
narrationPauseRegression().catch(error=>{console.error(error);process.exitCode=1;});
