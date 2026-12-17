import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createHideDialogue,hideMilestone,hideLines} from '../hide-seek-dialogue.mjs';
import {voiceAssets} from '../voice-assets.mjs';
const archive=new URL('../../../docs/audio-archive/lottie-hide-seek/',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('manifest.json',archive)));
test('seven exact authorized texts, unique original recordings, credits, alignment, hashes and level trims',()=>{
 assert.equal(manifest.voiceId,'GQNFiEnrzP0WCUrsW5tE');assert.equal(manifest.model,'eleven_v4');
 assert.equal(manifest.creditsConsumed,161);assert.equal(manifest.recordings.length,7);
 assert.deepEqual(new Set(manifest.recordings.map(x=>x.key)),new Set(Object.keys(hideLines)));
 assert.equal(new Set(manifest.recordings.map(x=>x.sha256)).size,7);
 for(const r of manifest.recordings){
  assert.equal(r.text,hideLines[r.key]);assert(r.alignmentVerified);assert.equal(r.voiceId,manifest.voiceId);assert.equal(r.model,manifest.model);
  assert.equal(createHash('sha256').update(readFileSync(new URL(r.filename,archive))).digest('hex'),r.sha256);
  assert.deepEqual(voiceAssets.filter(x=>x.speaker==='Lottie'&&x.text===r.text),[{speaker:'Lottie',text:r.text,file:r.r2Url,generationId:r.generationId,voiceId:r.voiceId,playbackTrimDb:r.playbackTrimDb}]);
  assert(Math.abs(r.sourceIntegratedLufs+r.playbackTrimDb+21)<.3);
 }
});
test('all milestones fire once, queued in order, with no first-completion best announcement',()=>{
 assert.deepEqual([...Array(26)].flatMap((_,i)=>hideMilestone(i)),['first','half','last','complete']);
 assert.deepEqual(hideMilestone(25,true),['complete','best']);
 const events=[];let current,callbacks,active=null;
 const queue=createHideDialogue({
  voice:{status:()=> 'playing',abort:()=>{},play:d=>{assert.equal(active,null);active=d;events.push('play:'+d.key)},clear:()=>{active=null;}},
  show:d=>events.push('show:'+d.key),fade:d=>events.push('fade:'+d.key),remove:d=>events.push('remove:'+d.key),
  lifetime:fn=>{callbacks=fn;return {observe:d=>{current=d},stop:()=>{current=null}}}
 });
 function finish(){const d=current;callbacks.onFade(d);callbacks.onExpire(d);}
 queue.enqueue('intro','begin');finish();finish();queue.enqueue('first');queue.enqueue('first','half','last','complete','best');
 assert.equal(queue.current().key,'first');for(let i=0;i<5;i++)finish();
 assert.deepEqual(events.filter(s=>s.startsWith('play:')),Object.keys(hideLines).map(k=>'play:'+k));
 assert.equal(active,null);queue.enqueue('first');assert.equal(queue.current(),null);
 queue.reset();queue.enqueue('intro','begin');const old=current;queue.reset();queue.enqueue('first');
 callbacks.onExpire(old);assert.equal(queue.current().key,'first');assert.equal(active.key,'first');queue.reset();assert.equal(active,null);
});
