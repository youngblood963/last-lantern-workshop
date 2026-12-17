import {test} from 'node:test';
import assert from 'node:assert/strict';
import {beginSiblingDeparture,cancelSiblingDeparture,siblingDepartureActive,siblingActors,siblingPose,siblingDuration} from '../sibling-departure.mjs?v=final-1';
import {workshopTargetVisible} from '../chapter-five.mjs';
test('approved staggered southern walk has actual alternating gait, pause and foreground cutoff',()=>{
 const older=siblingActors.find(a=>a.id==='older'),younger=siblingActors.find(a=>a.id==='younger'),girl=siblingActors.find(a=>a.id==='girl');
 assert.ok(older.start<younger.start&&younger.start<girl.start);
 assert.equal(siblingPose(older,0).static,true);
 assert.notEqual(siblingPose(older,1).frame,siblingPose(older,1.2).frame);
 assert.equal(siblingPose(younger,3.6).frame,0);
 assert.equal(siblingPose(younger,3.7).x,siblingPose(younger,4.4).x);
 for(const actor of siblingActors){const p=siblingPose(actor,actor.end-.001);assert.ok(p.y-p.h>100);assert.ok(p.x>=43&&p.x<=57);assert.equal(siblingPose(actor,actor.end),null);}
});
test('reunion gate holds during approved animation and resumes without forced re-entry; save/load safe',()=>{
 const s={room:'funhouse',story:{workshop:{childrenGone:true}},found:[]};let cb;const real=setTimeout;const clear=clearTimeout;
 globalThis.setTimeout=(f,ms)=>{assert.equal(ms,siblingDuration);cb=f;return 1};globalThis.clearTimeout=()=>{};
 try{
  assert.equal(beginSiblingDeparture(s,()=>{}),true);
  assert.equal(s.story.workshop.funhouseReentered,true);
  assert.equal(siblingDepartureActive(s),true);
  assert.equal(workshopTargetVisible({...s,dialogue:null},'marionettist'),false);
  const restored=JSON.parse(JSON.stringify(s));assert.equal(workshopTargetVisible(restored,'marionettist'),true);
  cb();assert.equal(workshopTargetVisible(s,'marionettist'),true);
  beginSiblingDeparture(s,()=>{});cancelSiblingDeparture(s);assert.equal(siblingDepartureActive(s),false);
  assert.equal(beginSiblingDeparture(s,()=>{},{reduced:true}),false);assert.equal(workshopTargetVisible(s,'marionettist'),true);
 }finally{globalThis.setTimeout=real;globalThis.clearTimeout=clear;}
});
