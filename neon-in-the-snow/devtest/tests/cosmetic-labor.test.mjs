import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,serialize} from '../state.mjs';
import {cleaningKeys,nextDay,rules,capacity,waterRate} from '../campaign.mjs';
import {repairKeys,retailRestored} from '../infrastructure.mjs';
import {receive} from '../economy.mjs';
import {quantity} from '../restoration.mjs';
import {startWork,task,cosmeticWorkPlan,minutesFor,autoPlaceCommunityGoods} from '../work.mjs';
import {cosmeticKeys} from '../cosmetic-labor.mjs';
import {furnishingLabor} from '../furnishing-labor.mjs';

function setup(id){const s={...fresh(),location:id,inside:true};s.phase.rooms[id]={done:Object.fromEntries(cleaningKeys(id).map(k=>[k,true])),installed:{}};return s;}
const saved=s=>load({getItem:()=>serialize(s)});
function crew(s,n){for(let i=0;i<n;i++)s.phase.workers['Crew '+i]={name:'Crew '+i,profession:'Painter',shortages:{}};}

test('cosmetics follow existing architecture and functional gates ignore finishes',()=>{
 assert.deepEqual(cosmeticKeys('101'),['paint','ceiling','flooring']);
 assert.deepEqual(cosmeticKeys('atrium'),[]);
 assert.deepEqual(cosmeticKeys('rink'),[]);
 assert.deepEqual(cosmeticKeys('cinema'),[]);
 assert.deepEqual(cosmeticKeys('east1'),[]);
 assert.deepEqual(cosmeticKeys('east1-0'),[]);
 const s=setup('211');
 for(const key of repairKeys('211'))s.phase.rooms['211'].done[key]=true;
 assert.equal(retailRestored(s,'211'),true);
 receive(s,'lamp');
 assert.match(startWork(s,'211','install:lamp'),/complete/i);
 assert.equal(capacity(s,'211').happiness,0);
 const vendor=setup('pizza');
 for(const key of repairKeys('pizza'))vendor.phase.rooms.pizza.done[key]=true;
 assert.equal(waterRate(vendor),4);
});

test('ineligible large and medium cosmetic jobs refund committed materials exactly once',()=>{
 let s=setup('department');
 s.phase.cosmeticWork={department:{flooring:{spec:{materials:{flooring:20}},remaining:40}}};
 s.phase.labor={jobs:{'service:flooring':{location:'service',spec:{duration:'flooring',materials:{flooring:10}}}}};
 s.phase.rooms.department.done.paint='paint-white';
 s=saved(saved(s));
 assert.equal(quantity(s,'flooring'),30);
 assert.equal(s.phase.cosmeticWork.department.flooring,undefined);
 assert.equal(s.phase.labor.jobs['service:flooring'],undefined);
 assert.equal(s.phase.rooms.department.done.paint,'paint-white');
 assert.match(startWork(s,'department','flooring',{color:'tile'}),/not available/i);
});
test('Workshop applies when starting optional work and legacy auto placement remains available',()=>{
 const s=setup('101');
 s.phase.majorProjects={'repurpose:department':{completed:true}};
 assert.equal(minutesFor(s,'101',task(s,'101','paint')),480);
 crew(s,1);
 assert.equal(minutesFor(s,'101',task(s,'101','paint')),240);
 assert.deepEqual(furnishingLabor['retail-bunk'],[60,1]);
 assert.deepEqual(furnishingLabor.sofa,[10,2]);
 receive(s,'small-tent');
 autoPlaceCommunityGoods(s);
 assert.equal(s.phase.rooms['101'].installed['small-tent'],1);
 assert.equal(s.phase.minute,rules.start);
 receive(s,'lamp');
 assert.match(startWork(s,'101','install:lamp'),/complete/i);
 assert.equal(s.phase.minute,rules.start+5);
});

test('Food Court painting is retired while medium painting remains available',()=>{
 const s=setup('food');crew(s,3);
 receive(s,'paint',10);receive(s,'brush');
 assert.match(startWork(s,'food','food-paint',{color:'paint-white'}),/not available/i);
 assert.equal(quantity(s,'paint'),10);
 assert.deepEqual(cosmeticKeys('restrooms1'),['paint','ceiling']);
});
test('cosmetic shifts exclude busy and dependent survivors and survive early closure',()=>{
 const s=setup('101');crew(s,3);
 const [busy,dependent,free]=Object.values(s.phase.workers);
 busy.guard='entrance';dependent.dependent=true;
 receive(s,'paint',2);receive(s,'brush');
 s.phase.minute=rules.end-60;
 assert.deepEqual(cosmeticWorkPlan(s,'101',task(s,'101','paint','paint-white')).helpers,[free]);
 assert.match(startWork(s,'101','paint',{color:'paint-white'}),/paused/i);
 assert.equal(s.phase.cosmeticWork['101'].paint.remaining,840);
 assert.equal(free.laborMinutes,60);
 assert.equal(busy.laborMinutes,undefined);
 assert.equal(dependent.laborMinutes,undefined);
 assert.equal(nextDay(s),true);
 assert.equal(s.phase.cosmeticWork['101'].paint.remaining,840);
 assert.equal(quantity(s,'paint'),0);
});

test('roller and Workshop bonuses stack, and repaint preserves initial RP and captures labor at the start',()=>{
 let s=setup('101');crew(s,1);
 receive(s,'paint',4);receive(s,'brush');receive(s,'paint-roller-kit');
 assert.equal(minutesFor(s,'101',task(s,'101','paint')),360);
 s.phase.majorProjects={'repurpose:department':{completed:true}};
 assert.equal(minutesFor(s,'101',task(s,'101','paint')),180);
 assert.match(startWork(s,'101','paint',{color:'paint-white'}),/complete/i);
 const points=s.points;
 assert.equal(minutesFor(s,'101',task(s,'101','paint')),90);
 s.phase.minute=rules.end-5;
 assert.match(startWork(s,'101','paint',{color:'paint-yellow'}),/paused/i);
 assert.equal(s.phase.cosmeticWork['101'].paint.remaining,170);
 s=saved(s);
 assert.equal(nextDay(s),true);
 delete s.phase.majorProjects['repurpose:department'];
 assert.equal(minutesFor(s,'101',task(s,'101','paint')),85);
 assert.match(startWork(s,'101','paint',{color:'paint-pink'}),/complete/i);
 assert.equal(s.phase.rooms['101'].done.paint,'paint-yellow');
 assert.equal(s.points,points);
 assert.equal(quantity(s,'paint'),0);
 assert.equal(quantity(s,'brush'),1);
});
