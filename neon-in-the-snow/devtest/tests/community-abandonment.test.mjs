import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,key,load,serialize} from '../state.mjs';
import {arrivals,assessment,memberNames,nextDay,phase,population,recruit,resolveDay,rules} from '../campaign.mjs';

const reload=s=>load({getItem:id=>id===key?serialize(s):null});
function closeDay(state){
 phase(state).minute=rules.end;
 assert.equal(resolveDay(state),true);
}

test('new roster adds 28 residents in 13 atomic offers after the original roster',()=>{
 let s=fresh();
 s.points=rules.arrivalStep*43;
 arrivals(s);
 const offers=phase(s).offers;
 assert.equal(offers.length,43);
 assert.equal(new Set(offers.flatMap(memberNames)).size,60);
 assert.deepEqual(offers.slice(30).map(offer=>memberNames(offer).length).sort(),[1,1,1,1,2,2,2,2,3,3,3,3,4]);
 const group=offers[30];
 assert.equal(assessment(s,group).needed,4);
 s=reload(s);
 assert.equal(recruit(s,group.name,true),true);
 assert.equal(recruit(s,group.name,true),false);
 assert.equal(population(s),4);
 assert.deepEqual(Object.keys(phase(s).workers),memberNames(group));
 const declined=offers[31];
 assert.equal(recruit(s,declined.name,false),true);
 assert.equal(population(s),4);
});

test('final departures end an established campaign and persist recorded causes',()=>{
 let s=fresh();
 closeDay(s);
 assert.equal(phase(s).results.final,false);
 assert.equal(nextDay(s),true);
 s.points=50;arrivals(s);recruit(s,'Frank',true);
 closeDay(s);
 assert.equal(phase(s).results.final,false);
 assert.equal(nextDay(s),true);
 closeDay(s);
 assert.equal(population(s),1);
 assert.equal(nextDay(s),true);
 closeDay(s);
 assert.equal(population(s),0);
 s=reload(s);
 const r=phase(s).results;
 assert.equal(r.final,true);
 assert.equal(r.abandonment.days,4);
 assert.equal(r.abandonment.points,50);
 assert.equal(r.abandonment.peakPopulation,1);
 assert.ok(r.abandonment.causes.includes('food'));
 assert.ok(r.abandonment.causes.includes('hygiene'));
 assert.ok(r.abandonment.causes.includes('happiness'));
 assert.equal(nextDay(s),false);
 assert.equal(resolveDay(s),false);
});

test('a departure with remaining residents leaves the campaign active',()=>{
 const state=fresh();
 state.points=100;
 arrivals(state);
 recruit(state,'Frank',true);
 recruit(state,'Steve',true);
 phase(state).workers.Frank.shortages.Frank={food:2};
 closeDay(state);
 assert.deepEqual(phase(state).results.departures,['Frank']);
 assert.equal(population(state),1);
 assert.equal(phase(state).results.final,false);
 assert.equal(nextDay(state),true);
});
