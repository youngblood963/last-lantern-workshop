import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,serialize,move} from '../state.mjs';
import {cleaningKeys,rules} from '../campaign.mjs';
import {receive} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {restorable,repairKeys,bulbTarget} from '../infrastructure.mjs';
import {minutesFor,startWork,task,manageGenerator,advanceClock} from '../work.mjs';
import {freeMovementUnlocked} from '../major-projects.mjs';
import {circuits,operatingGenerators} from '../utilities.mjs';
import {relatedRestoration} from '../mall-routes.mjs';

const east='eastescalator',west='westescalator',key='escalator-repair';
const room=location=>({...fresh(),location,inside:true});
function clean(s,id){s.phase.rooms[id]={done:Object.fromEntries(cleaningKeys(id).map(k=>[k,true])),installed:{}};s.phase.accomplished[id+':cleaned']=true;}
function worker(s,name){s.phase.workers[name]={name,profession:'Mechanic',shortages:{}};}
const replay=s=>load({getItem:()=>serialize(s)});

test('one escalator has one lighting recipe and one 720-minute mandatory crew job',()=>{
 const s=room(east);
 assert.equal(restorable(west),false);
 assert.deepEqual(relatedRestoration(east),[]);
 assert.deepEqual(repairKeys(east),['electrical','bulb',key]);
 assert.equal(bulbTarget(east),4);
 assert.equal(bulbTarget(west),0);
 clean(s,east);
 for(const [item,count] of Object.entries(task(s,east,key).materials))receive(s,item,count);
 receive(s,'tools');
 worker(s,'Frank');
 assert.match(startWork(s,east,key),/requires two eligible/i);
 assert.equal(quantity(s,'hardware'),4);
 worker(s,'Rosa');
 assert.equal(minutesFor(s,east,task(s,east,key)),720);
 s.phase.minute=rules.end-719;
 assert.match(startWork(s,east,key),/not enough time/i);
 assert.equal(quantity(s,'electrical-kit'),2);
 assert.equal(s.phase.workers.Frank.laborMinutes,undefined);
 s.phase.minute=rules.start;
 assert.match(startWork(s,east,key),/complete/i);
 assert.equal(s.phase.minute,rules.start+720);
 assert.equal(s.phase.workers.Rosa.laborMinutes,720);
 assert.equal(quantity(s,'hardware'),0);
 assert.equal(quantity(s,'tools'),1);
 assert.equal(s.phase.rooms[east].done[key],true);
 assert.equal(s.points,110);
});

test('Workshop halves rehabilitation and Mall Accessibility still grants +100 RP once',()=>{
 const s=room(east);clean(s,east);clean(s,'atrium');
 Object.assign(s.phase.rooms.atrium.done,{bulb:true,electrical:true,plumbing:true});
 s.phase.generators={atrium:{enabled:true}};receive(s,'fuel');
 s.phase.majorProjects={'repurpose:department':{completed:true}};
 worker(s,'Frank');worker(s,'Rosa');
 for(const [item,count] of Object.entries(task(s,east,key).materials))receive(s,item,count);
 receive(s,'tools');
 assert.equal(freeMovementUnlocked(s),false);
 assert.equal(minutesFor(s,east,task(s,east,key)),360);
 assert.match(startWork(s,east,key),/complete/i);
 assert.equal(s.phase.minute,rules.start+360);
 assert.equal(s.points,110);
 assert.equal(s.phase.majorProjects['mall-accessibility'].completed,true);
 assert.equal(freeMovementUnlocked(s),true);
 assert.equal(move(s,'balcony'),true);
 assert.equal(replay(s).points,110);
});

test('old west work migrates and an unfinished combined work order keeps its timer with surplus refunded',()=>{
 let s=room(east);
 clean(s,west);clean(s,east);
 s.phase.rooms[west].done.electrical=true;
 s.phase.rooms[west].bulbsInstalled=2;
 s.phase.rooms[east].bulbsInstalled=1;
 s.phase.accomplished[west+':electrical']=true;
 worker(s,'Frank');worker(s,'Rosa');
 s.phase.workers.Frank.job={room:east,key,spec:{...task(s,east,key),sections:[east,west]},left:47,materials:[['hardware',4],['electrical-kit',2]]};
 s.phase.workers.Rosa.job={room:west,key:'electrical',spec:task(s,east,'electrical'),left:10,materials:[['wire',1],['electrical-kit',1]]};
 s=replay(replay(s));
 assert.equal(s.phase.rooms[west],undefined);
 assert.equal(s.phase.rooms[east].done.electrical,true);
 assert.equal(s.phase.rooms[east].bulbsInstalled,2);
 assert.equal(s.phase.accomplished[east+':electrical'],true);
 assert.equal(s.phase.workers.Frank.job.left,47);
 assert.equal(s.phase.workers.Rosa.job,undefined);
 assert.equal(quantity(s,'hardware'),2);
 assert.equal(quantity(s,'electrical-kit'),2);
 assert.equal(quantity(s,'wire'),1);
 advanceClock(s,47);
 assert.equal(s.phase.rooms[east].done[key],true);
 assert.equal(s.phase.rooms[west],undefined);
 assert.equal(s.points,110);
});

test('portable generator installation takes 30 minutes solo even with the Workshop',()=>{
 const s=room('atrium');
 assert.equal(Object.keys(circuits).length,7);
 s.phase.majorProjects={'repurpose:department':{completed:true}};
 worker(s,'Frank');
 receive(s,'generator');receive(s,'fuel');
 s.phase.minute=rules.end-29;
 assert.match(manageGenerator(s,'atrium'),/not enough time/i);
 assert.equal(quantity(s,'generator'),1);
 s.phase.minute=rules.start;
 assert.match(manageGenerator(s,'atrium'),/installed/i);
 assert.equal(s.phase.minute,rules.start+30);
 assert.equal(s.phase.workers.Frank.laborMinutes,undefined);
 assert.deepEqual(operatingGenerators(s),['atrium']);
 assert.match(manageGenerator(s,'atrium'),/switched off/i);
 assert.equal(s.phase.minute,rules.start+30);
});
