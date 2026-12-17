import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,inspect,advance,travel,readProgress,interaction} from '../world.mjs';
import {workshopTargetVisible,workshopTargets} from '../chapter-five.mjs';
import {castleCharacterSprites} from '../chapter-six.mjs';
const state=(chapter,room,story,found=[])=>({...newGame(),chapter,room,story,found,intro:true,inventory:[],acquired:[]});
const drain=s=>{while(s.dialogue)advance(s)};
test('siblings relocate separately and reunion survives reload without duplicated rewards',()=>{
 let s=state(5,'carnival-midway',{workshop:{factoryLayout:2,companion:true,witnessed:true}},['living-machine']);
 assert(travel(s,'funhouse'));assert(!workshopTargetVisible(s,'children'));assert(!workshopTargetVisible(s,'fishingChild'));
 assert(travel(s,'carnival-midway'));assert(travel(s,'marionette-stage'));assert.equal(s.dialogue,null);assert(!workshopTargets['marionette-stage'].youngerBrother);assert(!workshopTargets['marionette-stage'].puppet);
 assert(travel(s,'carousel-rear'));assert(workshopTargetVisible(s,'youngerBrother'));assert.deepEqual(workshopTargets['carousel-rear'].puppet.bounds,[50,66,21.25,27.5]);assert.equal(s.dialogue.lines[0][1],'What are you looking at?');
 s=readProgress(JSON.stringify(s));assert(s);drain(s);assert(s.story.workshop.youngerLeft);assert(!workshopTargetVisible(s,'youngerBrother'));assert(workshopTargetVisible(s,'puppet'));
 assert(travel(s,'marionette-stage'));assert(travel(s,'carnival-midway'));assert(travel(s,'funhouse'));assert(workshopTargetVisible(s,'children'));assert(!workshopTargetVisible(s,'sister'));assert(!workshopTargetVisible(s,'fishingChild'));
 s.story.workshop.brotherLeft=true;assert(workshopTargetVisible(s,'sister'));inspect(s,'sister','talk');drain(s);assert(s.story.workshop.childrenGone);
 assert(travel(s,'carnival-midway'));assert(travel(s,'funhouse'));assert(s.story.workshop.funhouseReentered);assert(!workshopTargetVisible(s,'sister'));assert(!workshopTargetVisible(s,'children'));
});
for(const id of ['troll','vampire','living-slime','medusa'])test('rooftop continuous farewell and departure via '+id,()=>{
 let s=state(6,'six-rooftop',{castle:{gameplayVersion:2,roof:true}},['gargoyle',id]);
 assert(!interaction(s,'broken-gargoyle','talk'));s.story.castle.crossing='troll';inspect(s,'original-gargoyle','talk');drain(s);assert(s.story.castle.gargoyleMet);
 inspect(s,'broken-gargoyle','hand',{type:'ability',id});assert.equal(s.dialogue.lines.length,10);s=readProgress(JSON.stringify(s));assert(s);drain(s);
 assert(s.story.castle.gargoyleRestored&&s.story.castle.gargoyleFarewell);inspect(s,'sky','hand',{type:'ability',id:'gargoyle'});assert(s.story.castle.homecoming);assert.equal(s.dialogue,null);
});
test('legacy restored save resumes farewell, garden silhouette responds to bloom',()=>{
 const s=readProgress(JSON.stringify(state(6,'six-rooftop',{castle:{gameplayVersion:2,roof:true,crossing:'troll',gargoyleRestored:true}},['gargoyle'])));assert.equal(s.dialogue.after,'six-gargoyle-ready');drain(s);assert(s.story.castle.gargoyleFarewell);
 const g=state(6,'six-garden',{castle:{dug:true}});assert.equal(castleCharacterSprites(g)[0].art,'six-abomination-silhouette');assert(castleCharacterSprites(g)[0].peeking);g.story.castle.bloom=true;assert.equal(castleCharacterSprites(g)[0].art,'six-abomination-silhouette');assert(!castleCharacterSprites(g)[0].peeking);
});

// Final owner-approved intermittent Street gust, independent of cloud and other ambient clocks.
import {nextGustDelay,planGust,gustPhase,createStreetGust} from '../street-gust.mjs';
test('street gust bounds and causal stagger are deterministic at both random extremes',()=>{
 for(const r of [0,.25,.5,.75,.999999]){
  const rng=()=>r,g=planGust(rng);
  assert.ok(nextGustDelay(rng)>=15000&&nextGustDelay(rng)<=40000);
  assert.ok(g.duration>=4000&&g.duration<=8000);
  assert.ok(g.foliageStart>0&&g.windEnd<g.foliageEnd&&g.end>g.foliageEnd);
  assert.equal(gustPhase(g,0).wind,0);
  assert.ok(gustPhase(g,g.foliageStart/2).wind>0);
  assert.equal(gustPhase(g,g.foliageStart/2).foliageActive,false);
  assert.equal(gustPhase(g,g.foliageStart+1).foliageActive,true);
  assert.equal(gustPhase(g,g.windEnd).wind,0);
  assert.equal(gustPhase(g,g.foliageEnd).foliageActive,false);
 }
});
test('street gust survives scene re-render, staggers leaves, applies SFX gain, and cleans up',()=>{
 let time=0,id=0,timers=new Map(),frames=new Map(),clips=[],views=[];
 const ctrl=createStreetGust({now:()=>time,random:()=>.5,setTimer:(f,ms)=>{timers.set(++id,{f,ms});return id;},clearTimer:i=>timers.delete(i),requestFrame:f=>{frames.set(++id,f);return id;},cancelFrame:i=>frames.delete(i),
  makeAudio:src=>{const c={src,paused:true,play(){this.paused=false;return Promise.resolve();},pause(){this.paused=true;}};clips.push(c);return c;},
  viewFactory:()=>{const v={draw(p,l,i){this.phase=p;this.leaves=l;this.intensity=i;},close(){this.closed=true;}};views.push(v);return v;}});
 const a={},b={},sync=(plane=a,opts={})=>ctrl.sync({plane,visible:true,enabled:true,volume:.6,...opts});
 const advance=ms=>{time+=ms;const [key,f]=frames.entries().next().value;frames.delete(key);f();};
 sync();const [key,{f,ms}]=timers.entries().next().value;assert.equal(ms,27500);const initial=views[0].leaves;
 sync(b);assert.equal(timers.size,1);assert.ok(views[0].closed);
 time=ms;timers.delete(key);f();assert.equal(clips.length,1);assert.equal(clips[0].loop,false);assert.equal(clips[0].volume,0);
 advance(300);assert.ok(clips[0].volume>0);assert.equal(views[1].phase.foliageActive,false);assert.deepEqual(views[1].leaves,initial);
 advance(500);assert.equal(views[1].phase.foliageActive,true);assert.deepEqual(views[1].leaves,initial);
 advance(1800);assert.notDeepEqual(views[1].leaves,initial);const gain=clips[0].volume;
 sync(b,{volume:.3});assert.ok(Math.abs(clips[0].volume-gain/2)<1e-8);
 sync(b,{enabled:false});assert.equal(clips[0].paused,true);sync(b);assert.equal(clips[0].paused,false);
 advance(5500);assert.equal(frames.size,0);assert.equal(timers.size,1);assert.equal(clips[0].paused,true);
 assert.notDeepEqual(views[1].leaves,initial);assert.equal(views[1].phase.foliageActive,false);
 sync(b,{reduced:true});assert.equal(timers.size,0);assert.ok(views[1].closed);
 sync(a);assert.equal(timers.size,1);sync(a,{visible:false});assert.equal(timers.size,0);
});
