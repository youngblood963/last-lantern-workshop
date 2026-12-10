import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh,load,key,cross} from '../state.mjs';
import {assessment,cleanKeys,resolveDay,roomState,rules} from '../campaign.mjs';
import {items} from '../data/items.mjs';
import {purchase,receive,stock} from '../economy.mjs';
import {changeRecreation,forecast} from '../work.mjs';
import {recreationCapacity,roomRecreation} from '../recreation.mjs';
import {validateCloudState} from '../cloud-state.mjs';

const expected={
 '208':[['playing-cards',1.5,1],['jigsaw-puzzle',4,0],['board-game',10,3],['tabletop-games',25,4]],
 '115':[['comic-collection',3.5,0],['paperbacks',9,0],['community-books',25,0]],
 '201':[['harmonica',9,2],['acoustic-guitar',70,5],['electronic-keyboard',120,8]],
 '113':[['cassettes',13,1],['vinyl-records',18,1]],
 '202':[['cassette-player',30,3],['record-player',70,5],['color-tv',200,8],['game-console',150,8],['battery-pack',3,0],['game-cartridge',30,0],['vcr',270,0],['vhs-movies',25,0]]
};
function clean(state,id){
 Object.assign(roomState(state,id).done,Object.fromEntries(cleanKeys.map(k=>[k,true])));
}
test('all 1986 recreation stock, prices, backup compatibility, and communal placement through the portal',()=>{
 const s=fresh();
 s.cash=200000;s.era='past';s.inside=true;s.portal=true;
 for(const [store,goods] of Object.entries(expected)){
  s.location=store;
  assert.deepEqual(stock(s).map(({id})=>id).filter(id=>goods.some(([key])=>key===id)),goods.map(([id])=>id));
  for(const [id,price,points] of goods){
   const before=s.cash;
   assert.equal(items[id].happiness,points);
   assert.match(purchase(s,id,1),/^Purchased/);
   assert.equal(s.cash,before-price*100);
  }
 }
 s.location='106';
 assert.ok(stock(s).some(item=>item.id==='tools'));
 assert.equal(recreationCapacity(s),49,'purchased reusable recreation applies immediately while temporary purchases remain daily');
 s.location='storage';assert.equal(cross(s),true);
 s.location='101';assert.match(changeRecreation(s,'101','playing-cards',true),/cleaned/);
 clean(s,'101');assert.match(changeRecreation(s,'101','playing-cards',true),/Placement complete/);
 receive(s,'playing-cards');
 assert.match(changeRecreation(s,'101','playing-cards',true),/already has/);
 assert.equal(recreationCapacity(s),50,'placing an owned item does not add a duplicate benefit');
 receive(s,'playing-cards');
 assert.equal(recreationCapacity(s),51,'separate owned quantities stack');
 receive(s,'hygiene');
 s.phase.workers.Frank={name:'Frank',room:'food',shortages:{}};
 assert.equal(assessment(s).provided.happiness,1,'shared happiness serves the survivor community');
 assert.match(changeRecreation(s,'101','playing-cards',false),/Removed/);
 assert.equal(recreationCapacity(s),51,'removing a placed item returns it to owned inventory without losing its benefit');
 s.location='102';clean(s,'102');changeRecreation(s,'102','playing-cards',true);
 const restored=load({getItem:id=>id===key?validateCloudState(s):null});
 assert.deepEqual(restored.phase.rooms['102'].recreation,{'playing-cards':1});
 assert.equal(recreationCapacity(restored),51,'save recovery does not duplicate or drop owned benefits');
});
test('reusable recreation applies immediately while equipment compatibility remains visible',()=>{
 const s=fresh();s.location='101';s.inside=true;clean(s,'101');clean(s,'102');
 const place=id=>{receive(s,id);assert.match(changeRecreation(s,s.location,id,true),/Placement complete/);};
 for(const id of ['cassettes','vinyl-records','electronic-keyboard','color-tv','game-console'])place(id);
 assert.equal(recreationCapacity(s),26);
 place('cassette-player');assert.equal(recreationCapacity(s),29);
 s.location='102';place('battery-pack');assert.equal(recreationCapacity(s),29);
 s.location='101';place('battery-pack');assert.equal(recreationCapacity(s),29);
 roomState(s,'101').done.electrical=true;
 receive(s,'fuel');s.phase.generators={west1:{enabled:true}};
 assert.equal(recreationCapacity(s),29,'operational checks remain available for compatible equipment');
 place('record-player');assert.equal(recreationCapacity(s),34);
 place('game-cartridge');assert.equal(recreationCapacity(s),34);
 changeRecreation(s,'101','game-console',false);
 assert.equal(recreationCapacity(s),34);
 place('vcr');assert.equal(recreationCapacity(s),34);
 assert.ok(roomRecreation(s,'101').find(entry=>entry.item.id==='color-tv').missing.length);
 place('vhs-movies');assert.equal(recreationCapacity(s),34);
});
test('daily happiness remains an existing need and cannot by itself cause departure',()=>{
 const s=fresh(),p=s.phase;
 p.workers.Frank={name:'Frank',room:'food',shortages:{Frank:{happiness:2}}};
 p.rooms.food={done:{bulb:true,lock:true},installed:{'sleeping-bag':1,heater:1}};
 const {needed,provided}=forecast(s);
 assert.equal(needed,1);assert.equal(provided.happiness,0);
 receive(s,'food',2);receive(s,'water',2);
 p.minute=rules.end;resolveDay(s);
 assert.deepEqual(p.results.departures,[]);
 assert.ok(p.workers.Frank);
 assert.equal(p.results.recreation,0);
 assert.ok(p.notices.some(n=>Object.values(n).some(value=>String(value).includes('Community happiness'))));
});

test('legacy portable radios remain installed but count once per room',()=>{
 const state=fresh();
 roomState(state,'food').installed.entertainment=7;
 receive(state,'hygiene',2);
 assert.equal(assessment(state).provided.happiness,0,'the player does not create a Happiness requirement');
 state.phase.workers.Frank={name:'Frank',room:'food',shortages:{}};
 assert.equal(assessment(state).provided.happiness,1);
 assert.equal(state.phase.rooms.food.installed.entertainment,7);
});
