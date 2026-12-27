import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,inspect,advance} from '../world.mjs';
import {farmTargetBounds,farm} from '../chapter-four.mjs';
import {renderFarm} from '../render-farm.mjs';
import {womanDeparturePose,womanDepartureDuration} from '../farm-woman-departure.mjs';
import {createTowerCue,towerClueText,towerClueVisible} from '../farm-tower-cue.mjs';
import {ordinaryDialogue,dialogueBlocks,retireOrdinaryDialogue} from '../dialogue-flow.mjs';

const scene=(room,flags={})=>({...newGame(),chapter:4,room,intro:true,found:['living-scarecrow'],story:{farm:{narrativeVersion:1,...flags}}});
const near=(a,b)=>assert(Math.abs(a-b)<1e-7);
test('farm sprite resize retains ground and horizontal anchor; render and target bounds agree',t=>{
 const previous=globalThis.matchMedia;t.after(()=>{globalThis.matchMedia=previous});
 globalThis.matchMedia=()=>({matches:false});
 const woman=scene('farm-woods'),dog=scene('farm-porch');
 for(const [s,id,art,old,factor] of [[woman,'woman','farm-woman-stones',[44,48,13,38],1.2],[dog,'gracie','farm-gracie',[45,56,18,27],.8]]){
  const b=farmTargetBounds(s,id),sprites=[];
  near(b[0]+b[2]/2,old[0]+old[2]/2);near(b[1]+b[3],old[1]+old[3]);near(b[2],old[2]*factor);near(b[3],old[3]*factor);
  renderFarm(s,(name,bounds)=>sprites.push([name,bounds]));
  assert.deepEqual(sprites.find(([name])=>name===art)?.[1],b);
 }
 const intro=scene('cornfield-road');intro.dialogue={lines:[['Gracie','Woof'],['Gracie','Woof']],index:0,sceneEffect:'farm-intro'};
 const sprites=[];renderFarm(intro,(name,bounds)=>sprites.push([name,bounds]));
 const b=sprites.find(([name])=>name==='farm-gracie-bone')[1];near(b[0]+b[2]/2,61.5);near(b[1]+b[3],83);near(b[2],21.6);near(b[3],23.2);
 const pose=womanDeparturePose(0);near(pose.x,50.5);near(pose.y,86);near(pose.h,45.6);assert.equal(womanDeparturePose(womanDepartureDuration).opacity,0);
});
test('the tower cue uses the existing crow clue only in the undiscovered Woodland Path scene',()=>{
 const s=scene('farm-woods',{womanGone:true});
 inspect(s,'crow','hand',{type:'ability',id:'living-scarecrow'});assert.equal(s.dialogue.lines[0][1],towerClueText);assert(towerClueVisible(s));assert(ordinaryDialogue(s));
 farm(s).sawTower=true;assert(!towerClueVisible(s));farm(s).sawTower=false;s.room='farm-tower';assert(!towerClueVisible(s));
 s.room='farm-woods';farm(s).womanGone=false;assert(!towerClueVisible(s));
});
function cueFixture(){
 let clock=0,serial=0,queue=new Map(),events=0,phase='loading',progress=null,visible=true;
 const cue=createTowerCue({voiceStatus:()=>phase,voiceProgress:()=>progress,isVisible:()=>visible,show:()=>events++,now:()=>clock,schedule:(fn,ms)=>{const id=++serial;queue.set(id,{at:clock+ms,fn});return id;},cancel:id=>queue.delete(id)});
 function elapse(ms){const end=clock+ms;while(true){const next=[...queue].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>end)break;queue.delete(next[0]);clock=next[1].at;next[1].fn();}clock=end;}
 return {cue,elapse,set:(p,v=null)=>{phase=p;progress=v;},hide:()=>visible=false,count:()=>events};
}
test('one cue near the actual voice beat; stale callbacks and rerenders do not replay it',()=>{
 const f=cueFixture(),d={};f.cue.observe(d);f.elapse(2000);assert.equal(f.count(),0);
 f.set('playing',.55);f.elapse(1000);assert.equal(f.count(),0);
 f.cue.observe(d);f.set('playing',.75);f.elapse(100);assert.equal(f.count(),1);
 f.cue.observe(d);f.elapse(5000);assert.equal(f.count(),1);
 const d2={};f.set('loading');f.cue.observe(d2);f.hide();f.elapse(8000);assert.equal(f.count(),1);
});
test('text-only clue pulses once; replacing dialogue cancels pending cue',()=>{
 const f=cueFixture(),d={},next={};f.set('silent');f.cue.observe(d);f.elapse(500);assert.equal(f.count(),0);
 f.cue.observe(next);f.elapse(500);assert.equal(f.count(),0);f.elapse(300);assert.equal(f.count(),1);
 f.cue.observe(next);f.elapse(1000);assert.equal(f.count(),1);
});
test('ordinary dismissal preserves committed state; protected beats cannot be retired',()=>{
 const s=scene('farm-woods',{womanGone:true});inspect(s,'crow','hand',{type:'ability',id:'living-scarecrow'});const snapshot=structuredClone(s);assert(retireOrdinaryDialogue(s));assert.deepEqual(s,{...snapshot,dialogue:null});
 s.dialogue={lines:[['Lottie','First'],['Lottie','Second']],index:0};assert(dialogueBlocks(s));assert(!retireOrdinaryDialogue(s));advance(s);assert.equal(s.dialogue.index,1);assert(dialogueBlocks(s));advance(s);assert.equal(s.dialogue,null);
});
