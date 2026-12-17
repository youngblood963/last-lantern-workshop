import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedAmbientScenes,mountApprovedAmbient} from '../approved-ambient.mjs';
import {beginDeparture,cancelDeparture,departureActive} from '../workshop-departure.mjs?v=1';
import {workshopTargetVisible} from '../chapter-five.mjs';
test('exact approved scope; rejected and experimental environments absent',()=>{
 assert.deepEqual(Object.keys(approvedAmbientScenes).sort(),['cathedral-exterior','farm-study','five-midway','graveyard','six-castle-garden','street']);
 assert.equal(approvedAmbientScenes.graveyard.length,3);assert.equal(approvedAmbientScenes['farm-study'].length,4);
 assert.equal(approvedAmbientScenes['five-midway'].length,5);
 assert.equal(mountApprovedAmbient(null,'street',{reduced:true}),null);
 assert.equal(mountApprovedAmbient(null,'street',{tutorial:true}),null);
});
test('departure holds only the marionette target, until cancel or return',()=>{
 const s={room:'carousel-rear',story:{workshop:{youngerLeft:true}},acquired:[]};
 let callback;const real=globalThis.setTimeout;globalThis.setTimeout=fn=>(callback=fn,1);
 try{
  assert.equal(workshopTargetVisible(s,'puppet'),true);
  beginDeparture(s,()=>{});assert.equal(departureActive(s),true);assert.equal(workshopTargetVisible(s,'puppet'),false);
  s.room='marionette-stage';assert.equal(departureActive(s),false);cancelDeparture(s);
  s.room='carousel-rear';assert.equal(workshopTargetVisible(s,'puppet'),true);
  callback();assert.equal(departureActive(s),false);
 }finally{globalThis.setTimeout=real;}
});
test('protected dialogue hides the marionette until the younger brother line finishes',()=>{
 const s={room:'carousel-rear',story:{workshop:{}},acquired:[],dialogue:{after:'five-younger-left'}};
 assert.equal(workshopTargetVisible(s,'puppet'),false);s.dialogue=null;assert.equal(workshopTargetVisible(s,'puppet'),true);
});
