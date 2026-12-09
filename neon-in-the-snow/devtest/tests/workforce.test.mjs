import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,key,load,serialize} from '../state.mjs';
import {advanceClock,setWorkforce,startWork,scheduleWorkforce} from '../work.mjs';
import {nextDay,rules,arrivals,recruit} from '../campaign.mjs';

const copy=state=>load({getItem:id=>id===key?serialize(state):null});
function staffed(){
 const state=fresh();
 for(const name of ['Mara','Ben','Nadia'])state.phase.workers[name]={name,shortages:{},profession:'General laborer'};
 return state;
}
test('allocations persist across days with one same-length mission per assigned worker per day',()=>{
 let state=staffed();
 assert.equal(setWorkforce(state,1,1),true);
 const {workers}=state.phase;
 assert.equal(workers.Mara.job.left,210);
 advanceClock(state,0);
 assert.equal(workers.Mara.job.left,210);
 advanceClock(state,210);
 assert.equal(state.phase.dockStorage.fuel,2);
 advanceClock(state,210);
 assert.equal(workers.Nadia.job,undefined);
 assert.equal(state.phase.dockStorage.fuel,2);
 state=copy(state);
 advanceClock(state,rules.end-state.phase.minute);
 assert.equal(nextDay(state),true);
 scheduleWorkforce(state);
 assert.equal(state.phase.workers.Mara.job.left,210);
 advanceClock(state,210);
 assert.equal(state.phase.dockStorage.fuel,4);
});

test('legacy jobs migrate without losing progress, even when an allocation is changed or stopped',()=>{
 const state=staffed();
 startWork(state,'food','scout-fuel',{name:'Mara'});
 advanceClock(state,90);
 const restored=copy(state);
 assert.equal(restored.phase.workforce['scout-fuel'],1);
 assert.equal(restored.phase.workers.Mara.job.left,120);
 assert.equal(setWorkforce(restored,4,0),false);
 assert.equal(setWorkforce(restored,0,0),true);
 advanceClock(restored,120);
 assert.equal(restored.phase.dockStorage.fuel,2);
 assert.equal(restored.phase.workers.Mara.job,undefined);
});

test('a replacement worker may fill a vacant allocation without interrupting another mission',()=>{
 const state=staffed();
 assert.equal(setWorkforce(state,2,1),true);
 delete state.phase.workers.Nadia;
 // A depleted roster resumes safely on the following day.
 state.day++;
 scheduleWorkforce(state);
 assert.equal(Object.values(state.phase.workers).filter(worker=>worker.job).length,2);
 state.points=50;arrivals(state);assert.equal(recruit(state,'Frank',true),true);
 scheduleWorkforce(state);
 assert.equal(state.phase.workers.Frank.job.key,'scout-fuel');
});
