import test from 'node:test';
import assert from 'node:assert/strict';
import {ambientLayers,leavesEnabled,roomSound,createRoomAmbience,createBirdScheduler,mountRoundFour} from '../round-four-ambient.mjs';
test('round four approved scene assignments and alternate meadow art use correct layers',()=>{
 assert.equal(ambientLayers('six-den')[0].file,'six-den-fire-corrected.webp');
 assert.equal(ambientLayers('six-den-occupied')[0].file,'six-den-occupied-fire-corrected.webp');
 assert.equal(ambientLayers('living')[0].file,'living-fire-corrected.webp');
 assert.equal(ambientLayers('wolf-meadow').length,3);
 assert.deepEqual(ambientLayers('wolf-meadow'),ambientLayers('meadow-cleared'));
 assert.equal(ambientLayers('cottage-rear').length,3);
 assert.equal(ambientLayers('six-castle-garden')[0].file,'fountain.webp');
 assert.equal(ambientLayers('backyard')[0].file,'swing.webp');
 assert.equal(leavesEnabled('street'),true);
 assert.equal(leavesEnabled('wolf-meadow'),false);
 assert.equal(leavesEnabled('living'),false);
 assert.equal(mountRoundFour(null,'six-den',{reduced:true}),null);
 assert.equal(mountRoundFour(null,'six-den',{tutorial:true}),null);
});
test('room ambience loops once, respects sound slider/mute, and stops on navigation',()=>{
 const created=[];
 const audio=createRoomAmbience(src=>{
  const clip={src,paused:true,playCount:0,pauseCount:0,play(){this.paused=false;this.playCount++;return Promise.resolve();},pause(){this.paused=true;this.pauseCount++;}};
  created.push(clip);return clip;
 });
 const sync=(room,enabled=true,volume=.6,visible=true)=>audio.sync({room,enabled,volume,visible});
 sync('six-den');assert.equal(created.length,1);assert.equal(created[0].loop,true);assert.equal(created[0].volume,.38*.6);
 sync('six-den');assert.equal(created[0].playCount,1);
 sync('six-den',true,.2);assert.equal(created[0].volume,.38*.2);
 sync('six-garden');assert.equal(created[0].paused,true);assert.equal(created.length,2);assert.equal(created[1].volume,.34*.6);
 sync('six-entrance');assert.equal(created[1].paused,true);
 sync('six-garden');sync('six-garden',false);assert.equal(created[2].paused,true);
 sync('six-den');sync('six-den',true,.6,false);assert.equal(created[3].paused,true);
 assert.equal(roomSound('living').file,'fire.ogg');assert.equal(roomSound('living').gain,.38);
});
test('ambient bird timer is guarded, cancels on exit and does not touch flight',()=>{
 let tasks=new Map(),i=0,caws=0;
 const scheduler=createBirdScheduler({setTimer:(f,ms)=>{tasks.set(++i,{f,ms});return i;},clearTimer:id=>tasks.delete(id),random:()=>0});
 const bird={src:'idle',isConnected:true};let can=true;
 scheduler.sync('street',[bird],()=>can,()=>caws++);
 let [id,{f}]=tasks.entries().next().value;tasks.delete(id);f();assert.equal(caws,1);assert.match(bird.src,/crow-caw.webp/);
 let restore=[...tasks].find(([,x])=>x.ms===660);tasks.delete(restore[0]);restore[1].f();assert.equal(bird.src,'idle');
 can=false;let next=[...tasks][0];tasks.delete(next[0]);next[1].f();assert.equal(caws,1);
 scheduler.sync('living',[],()=>true,()=>caws++);assert.equal(tasks.size,0);
});
