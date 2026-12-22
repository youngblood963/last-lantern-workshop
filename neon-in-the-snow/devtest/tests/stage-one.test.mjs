import test from 'node:test';
import assert from 'node:assert/strict';
import {mall,opening} from '../data/mall.mjs?v=pixel-prototype-1';
import {newCampaign,advance,move,back,cross,serialize,load,key,beginDay} from '../state.mjs?v=pixel-prototype-1';
import {adjacentLocations,activeLocation} from '../mall-routes.mjs';
import {stageOneStores,stageOneAccess,stageOneTask,stageOneJob} from '../stage-one.mjs';
import {startWork,restorationAvailable,task,problem,workforceOverview} from '../work.mjs?v=pixel-prototype-1';
import {phase} from '../campaign.mjs?v=pixel-prototype-1';
import {panels} from '../community-ui.mjs?v=pixel-prototype-1';
import {receive} from '../economy.mjs?v=pixel-prototype-1';
const reload=s=>load({getItem:k=>k===key?serialize(s):null});
const afterIntro=()=>{let s=newCampaign();while(s.intro<opening.length){advance(s);s=reload(s);}return s;};
function visit(s,id){if(mall[s.location].store)s.inside=true;return move(s,id);}
function traverse(s){
 const seen=new Set([s.location]),q=[reload(s)];
 while(q.length){const from=q.shift();for(const id of adjacentLocations(from.location,from.era)){
  const next=reload(from);if(visit(next,id)&&!seen.has(id)){seen.add(id);q.push(next);}
 }}
 return seen;
}
test('entire introduction, ATM and pizza sample survive save/load at every step',()=>{
 const s=afterIntro();assert.equal(s.era,'past');assert.equal(s.location,'food');assert.equal(s.cash,100000);assert.equal(s.portal,true);assert.equal(s.intro,opening.length);
});
test('1986 has all existing active reachable locations and retains all merchants',()=>{
 const s=afterIntro(),seen=traverse(s);
 for(const id of Object.keys(mall).filter(id=>activeLocation(id)===id&&!mall[id].eras.past.restricted)){
  assert.ok(seen.has(id),id);
  assert.equal(stageOneAccess(s,id),true,id);
 }
});
test('portal return reaches exactly the initial 11 present-day locations',()=>{
 const s=afterIntro();for(const id of ['atrium','eastescalator','balcony','service2','corridor2','storage'])assert.equal(visit(s,id),true,id);
 assert.equal(cross(s),true);assert.equal(s.era,'future');assert.equal(reload(s).location,'storage');
 assert.deepEqual([...traverse(s)].sort(),['storage','corridor2','service2','balcony','west2-0','rink','arcade',...stageOneStores].sort());
});
test('every blocked edge, alternate bank, map travel primitive and jump fail in the present',()=>{
 const s=afterIntro();s.era='future';s.location='balcony';
 for(const id of Object.keys(mall).filter(id=>!stageOneAccess(s,id))){
  assert.equal(move(s,id,{jump:true}),false,id);
  assert.equal(move(s,id),false,id);
 }
 for(const origin of traverse(s))for(const id of adjacentLocations(origin,'future').filter(id=>!stageOneAccess(s,id))){
  s.location=origin;s.inside=true;assert.equal(move(s,id),false,origin+' -> '+id);
 }
});
test('old present-day inaccessible saves relocate safely without dropping progress; past stays unchanged',()=>{
 const s=afterIntro();s.location='210';s.era='future';s.inside=true;s.history=['east2-1','west2-1'];s.cash=12345;receive(s,'tools',1);
 const r=reload(s);assert.equal(r.location,'balcony');assert.equal(r.inside,false);assert.deepEqual(r.history,[]);assert.equal(r.cash,12345);assert.deepEqual(r.inventory,s.inventory);
 s.era='past';assert.equal(reload(s).location,'210');
 s.era='future';s.location='rink';s.history=['west2-1'];s.inside=true;const safe=reload(s);assert.equal(back(safe),true);assert.equal(safe.location,'west2-0');
});
test('only five shops expose restoration and manual and survivor storefront repair jobs are disabled',()=>{
 const s=afterIntro();s.era='future';s.location='201';s.inside=true;assert.ok(beginDay(s));
 for(const id of Object.keys(mall))assert.equal(restorationAvailable(s,id),stageOneStores.includes(id),id);
 for(const id of stageOneStores){for(const k of ['debris','garbage','graffiti','sanitize','bulb','electrical','lock','walls'])assert.equal(stageOneTask(s,id,task(s,id,k)),false,id+'/'+k);}
 for(const id of ['rink','arcade','balcony','206','food'])assert.match(startWork(s,id,'debris'),/later restoration stage/);
 for(const k of ['paint','bed','bunk','install:heater'])assert.match(problem(s,'201',task(s,'201',k,'paint-white')),/later restoration stage/);
 assert.equal(stageOneJob(s,{location:'rink',spec:task(s,'rink','debris')}),false);
 assert.equal(stageOneJob(s,{location:'201',project:'major-project',spec:task(s,'201','debris')}),false);
 assert.equal(stageOneJob(s,{location:'201',spec:task(s,'201','debris')}),false);
});
test('restoration panel delegates to the timed project, hides other rooms and major projects',()=>{
 const s=afterIntro();s.era='future';s.location='201';s.inside=true;beginDay(s);
 let entries;const push=(parent,label)=>{parent.push(label);return {};};
 const ui=panels({getState:()=>s,text:push,button:(label,action,parent)=>push(parent,label),openPanel:title=>entries=[title],timedRoom:id=>entries.push('Timed restoration '+id)});
 ui.room('201');assert.match(entries[0],/Restore Location/);assert.ok(entries.includes('Timed restoration 201'));assert.ok(entries.every(x=>!/furnish|optional improvements|room equipment/i.test(x)));
 ui.room('rink');assert.match(entries.join(' '),/reserved for a later stage/i);
 ui.majorProjects();assert.match(entries.join(' '),/reserved for a later stage/i);
});

test('manual tasks cannot bypass the timer, and finishing all five cannot unlock later stages yet',()=>{
 const s=afterIntro();s.era='future';s.location='201';s.inside=true;beginDay(s);receive(s,'work-gloves',1);
 const result=startWork(s,'201','debris');assert.match(result,/later restoration stage/);assert.ok(!phase(s).rooms['201']?.done.debris);
 for(const id of stageOneStores)phase(s).rooms[id]={done:Object.fromEntries(['debris','garbage','graffiti','sanitize','bulb','electrical','lock','walls'].map(key=>[key,true])),installed:{}};
 assert.ok(stageOneStores.every(id=>!restorationAvailable(s,id)));
 s.location='west2-0';assert.equal(move(s,'west2-1'),false);
 s.location='balcony';assert.equal(move(s,'east2-0'),false);assert.equal(move(s,'eastescalator'),false);
});
