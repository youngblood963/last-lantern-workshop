import fs from 'node:fs';
import assert from 'node:assert/strict';
import {mall} from './data/mall.mjs';
import {key,load,move,back,cross} from './state.mjs';
import {phase,population,nextDay,rules} from './campaign.mjs';
import {needsEntry} from './infrastructure.mjs';
import {movementDuration} from './major-projects.mjs';
import {advanceClock,autoPlaceCommunityGoods,collectDockStorage,startWork,timed} from './work.mjs';
import {eligible,sell,purchase} from './economy.mjs';
import {quantity} from './restoration.mjs';

const checkpoint=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const s=load({getItem:id=>id===key?JSON.stringify(checkpoint.save):null});
assert.equal(s.day,10);

function travel(goal){
 if(s.location!==goal&&needsEntry(s.location)){
  if(s.inside)timed(s,movementDuration(s,'entry',rules),()=>{s.inside=false;});
  timed(s,movementDuration(s,'travel',rules),()=>back(s));
 }
 const queue=[[s.location,[]]],seen=new Set([s.location]);
 for(const [id,path] of queue){
  if(id===goal){
   for(const step of path)timed(s,movementDuration(s,'travel',rules),()=>move(s,step));
   if(needsEntry(goal)&&!s.inside)timed(s,movementDuration(s,'entry',rules),()=>{s.inside=true;});
   assert.equal(s.location,goal);
   return;
  }
  if(needsEntry(id))continue;
  for(const next of mall[id].links){
   if(seen.has(next)||mall[next].eras[s.era].restricted)continue;
   queue.push([next,[...path,next]]);seen.add(next);
  }
 }
 throw Error('Destination not accessible: '+goal);
}

function era(value){if(s.era!==value){travel('storage');assert.ok(cross(s));}}
const days=[];
for(let day=11;day<=17;day++){
 assert.ok(nextDay(s));
 const residents=Object.keys(phase(s).workers);
 era('future');travel('docks');
 const chest={...phase(s).dockStorage};
 if(Object.keys(chest).length)collectDockStorage(s);
 era('past');travel('107');
 for(const item of [...s.inventory])if(eligible(s,item))timed(s,0,()=>sell(s,item.uid));
 travel('supermarket');
 const desired=Math.max(0,population(s)*2-quantity(s,'food'));
 const food=Math.min(desired,Math.floor(s.cash/200));
 if(food)timed(s,0,()=>purchase(s,'food',food));
 const water=Math.min(Math.max(0,population(s)*2-quantity(s,'water')),Math.floor(s.cash/50));
 if(water)timed(s,0,()=>purchase(s,'water',water));
 autoPlaceCommunityGoods(s);
 era('future');
 for(const [index,name] of residents.entries()){
  const assignment=index===0&&quantity(s,'fuel')<2?'scout-fuel':'scout';
  assert.match(startWork(s,'food',assignment,{name}),/assigned\./);
 }
 assert.ok(advanceClock(s,rules.end-phase(s).minute));
 days.push({day,population:population(s),cash:s.cash,foodPurchased:food,waterPurchased:water,collected:chest,fuel:quantity(s,'fuel'),remaining:phase(s).results.remaining,results:phase(s).results});
}
fs.writeFileSync(process.argv[3],JSON.stringify({method:'Unmodified Day 10 save copy. Assign ordinary survivor jobs, collect from Loading Docks, sell at pawn shop, buy essential supplies, and end the day. No resets and no injected funds, goods or outcomes.',days},null,2));
console.log(days.map(r=>[r.day,r.population,r.cash,r.fuel,r.foodPurchased]));
