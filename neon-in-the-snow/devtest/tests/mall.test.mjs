import test from 'node:test';
import assert from 'node:assert/strict';
import {mall,opening} from '../data/mall.mjs';
import {key,fresh,load,move,back,cross,advance,artwork} from '../state.mjs';

test('every location has symmetric exits and both eras are reachable',()=>{
 const stores=Object.values(mall).filter(room=>room.store);
 assert.equal(stores.length,51);
 assert.equal(stores.filter(room=>/^\d+$/.test(room.id)).length,40);
 assert.equal(Object.keys(mall).length,77);
 for(const era of ['future','past']){
  const visited=new Set(),queue=['entrance'];
  while(queue.length){
   const id=queue.shift();
   if(visited.has(id))continue;
   visited.add(id);
   const room=mall[id];
   assert.ok(room.eras[era].description);
   for(const target of room.links){
    assert.ok(mall[target].links.includes(id));
    const s={...fresh(),era,location:id,inside:room.store,portal:true};
    assert.ok(move(s,target));assert.equal(s.day,1);
    queue.push(target);
   }
  }
  assert.equal(visited.size,Object.keys(mall).length);
 }
 for(const wing of ['west','east'])assert.deepEqual(mall[wing+'escalator'].links,['atrium','balcony']);
});
test('every storefront can be approached and returns to its parent',()=>{
 for(const room of Object.values(mall).filter(room=>room.store)){
  const s={...fresh(),location:room.parent};
  assert.ok(move(s,room.id));
  assert.equal(s.inside,false);
  s.inside=true;
  assert.ok(room.eras.future.interior);
  assert.ok(room.eras.past.interior);
  s.inside=false;
  assert.ok(back(s));
  assert.equal(s.location,room.parent);
 }
});
test('opening takes the player through the one hidden portal and saves location across eras',()=>{
 const s=fresh();
 assert.equal(cross(s),false);
 s.inventory=['test item'];s.restoration={food:'heated'};
 for(let i=0;i<opening.length;i++)advance(s);
 assert.equal(s.location,'food');assert.equal(s.day,1);assert.equal(s.era,'past');assert.ok(s.portal);
 assert.ok(!mall.food.links.includes('storage'));
 assert.ok(move(s,'pizza'));s.inside=true;
 assert.ok(move(s,'service'));assert.ok(move(s,'storage'));assert.ok(cross(s));
 assert.equal(s.location,'storage');assert.equal(s.era,'future');
 assert.deepEqual(s.inventory,['test item']);assert.deepEqual(s.restoration,{food:'heated'});
 const storage={getItem(id){assert.equal(id,key);return JSON.stringify(s);}};
 assert.deepEqual(load(storage),s);
 assert.equal(artwork(mall.storage,'future',false),opening[9].art);
});

test('Back follows the route in reverse and the portal unlocks at discovery',()=>{
 const s=fresh();
 for(let i=0;i<9;i++)advance(s);
 assert.equal(s.location,'storage');assert.equal(s.era,'future');assert.ok(s.portal);
 advance(s);assert.equal(s.era,'past');
 const route=fresh();
 for(const id of ['atrium','west1','west1-0','101'])assert.ok(move(route,id));
 for(const id of ['west1-0','west1','atrium','entrance']){assert.ok(back(route));assert.equal(route.location,id);}
});

test('old in-progress and completed saves migrate once',()=>{
 for(const [old,current] of [[3,4],[5,6],[7,8],[8,9],[9,10],[10,11],[11,11],[12,12]]){
  const state=fresh();delete state.introRevision;state.intro=old;state.day=7;state.inventory=['supplies'];state.era=old>=9?'past':'future';
  const get=value=>load({getItem:()=>JSON.stringify(value)});
  const migrated=get(state);
  assert.equal(migrated.intro,current);assert.equal(migrated.day,7);assert.deepEqual(migrated.inventory,state.inventory);
  assert.equal(get(migrated).intro,current);
 }
});
