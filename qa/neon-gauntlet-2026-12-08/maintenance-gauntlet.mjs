import fs from 'node:fs';
import assert from 'node:assert/strict';
import {load,key} from './state.mjs';
import {rules,phase,population,nextDay} from './campaign.mjs?v=pixel-prototype-1';
import {advanceClock} from './work.mjs';
import {quantity} from './restoration.mjs';
const path=process.argv[2];
const checkpoint=JSON.parse(fs.readFileSync(path,'utf8'));
const state=load({getItem:k=>k===key?JSON.stringify(checkpoint.save):null});
assert.equal(state.day,30);
assert.equal(phase(state).results.final,true);
assert.equal(nextDay(state),false);
rules.days=37;
phase(state).results.final=false;
const test=[];
for(let day=31;day<=37;day++){
 assert.ok(nextDay(state));
 assert.ok(advanceClock(state,rules.end-phase(state).minute));
 test.push({day,population:population(state),cash:state.cash,fuel:quantity(state,'fuel'),chest:phase(state).dockStorage||{},results:phase(state).results});
}
fs.writeFileSync(process.argv[3],JSON.stringify({method:'Isolated Day 30 copy. Extended only the assessment horizon to allow normal end-of-day processing for seven more days. No interventions.',test},null,2));
