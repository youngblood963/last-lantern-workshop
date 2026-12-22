import {activeLocation,adjacentLocations,returnLocation} from '../mall-routes.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {restorable} from '../infrastructure.mjs';
import {mall,opening} from '../data/mall.mjs';
import {key,fresh,load,move,back,cross,advance,artwork,serialize} from '../state.mjs';

test('all active mall locations and both eras are reachable',()=>{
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
   for(const target of adjacentLocations(id,era)){
    assert.equal(activeLocation(target,era),target);
    const s={...fresh(),era,location:id,inside:room.store,portal:true};
    assert.ok(move(s,target));assert.equal(s.day,1);
    queue.push(target);
   }
  }
  assert.deepEqual([...visited].sort(),Object.keys(mall).filter(id=>activeLocation(id,era)===id).sort());
 }
 assert.deepEqual(adjacentLocations('eastescalator','future'),['atrium','balcony']);
});
test('every storefront can be approached and returns to its parent',()=>{
 for(const room of Object.values(mall).filter(room=>room.store)){
  const origin=activeLocation(room.parent,'future');
  const s={...fresh(),location:room.id==='arcade'?'rink':origin,inside:room.id==='arcade'};
  assert.ok(move(s,room.id));
  assert.equal(s.inside,false);
  s.inside=true;
  assert.ok(room.eras.future.interior);
  assert.ok(room.eras.past.interior);
  s.inside=false;
  assert.ok(back(s));
  assert.equal(s.location,origin);
 }
});
test('opening takes the player through the one hidden portal and saves location across eras',()=>{
 const s=fresh();
 assert.equal(cross(s),false);
 s.inventory=['test item'];s.restoration={food:'heated'};
 for(let i=0;i<opening.length;i++)advance(s);
 assert.equal(s.location,'food');assert.equal(s.day,1);assert.equal(s.era,'past');assert.ok(s.portal);
 assert.ok(!mall.food.links.includes('storage'));
 assert.equal(move(s,'service'),false);
 assert.ok(!mall.pizza.links.includes('service'));
 assert.ok(move(s,'atrium'));
 assert.ok(move(s,'service'));assert.equal(move(s,'storage'),false);
 assert.ok(move(s,'docks'));
 assert.ok(move(s,'service'));
 assert.ok(move(s,'maintenance'));
 assert.ok(move(s,'service'));assert.ok(move(s,'atrium'));
 for(const id of ['eastescalator','balcony','service2','corridor2','storage'])assert.ok(move(s,id));
 assert.ok(cross(s));
 assert.equal(s.location,'storage');assert.equal(s.era,'future');
 assert.deepEqual(s.inventory,['test item',{id:'food',quantity:1}]);assert.deepEqual(s.restoration,{food:'heated'});
 const storage={getItem(id){assert.equal(id,key);return serialize(s);}};
 assert.deepEqual(load(storage),{...s,history:['balcony','service2','corridor2']});
 assert.equal(artwork(mall.storage,'future',false),opening.find(scene=>scene.stage==='crossing').art);
});

test('saved routes through the old employee corridor entrance remain traversable',()=>{
 for(const era of ['future','past']){
  for(const [origin,destination] of [['food','service'],['service','food']]){
   const saved={...fresh(),era,intro:opening.length,location:destination,history:[origin]};
   const state=load({getItem:()=>serialize(saved)});
   if(era==='future'){assert.equal(state.location,'balcony');assert.deepEqual(state.history,[]);continue;}
   assert.equal(state.location,destination);
   assert.deepEqual(state.history,[origin,'atrium']);
   assert.deepEqual(load({getItem:()=>serialize(state)}),state);
   assert.ok(back(state));assert.equal(state.location,'atrium');
   assert.ok(back(state));assert.equal(state.location,origin);
  }
 }
});

test('Back follows the route in reverse and the portal unlocks at discovery',()=>{
 const s=fresh();
 for(let i=0;opening[i].stage!=='crossing';i++)advance(s);
 assert.equal(s.location,'storage');assert.equal(s.era,'future');assert.ok(s.portal);
 advance(s);assert.equal(s.era,'past');
 const route=fresh();
 for(const id of ['atrium','west1-0','101'])assert.ok(move(route,id));
 for(const id of ['west1-0','atrium','entrance']){assert.ok(back(route));assert.equal(route.location,id);}
});

test('old in-progress and completed saves migrate once',()=>{
 for(const [old,current] of [[3,4],[5,6],[7,10],[8,11],[9,12],[10,16],[11,16],[12,17]]){
  const state=fresh();delete state.introRevision;delete state.portalLayout;state.intro=old;state.day=7;state.inventory=['supplies'];state.era=old>=9?'past':'future';
  const get=value=>load({getItem:()=>JSON.stringify(value)});
  const migrated=get(state);
  assert.equal(migrated.intro,current);assert.equal(migrated.day,7);assert.deepEqual(migrated.inventory,state.inventory);
  assert.equal(get(migrated).intro,current);
 }
});

test('first-floor artwork maps to distinct, intact image files',()=>{
 const mapped=new Set();
 const firstFloor=Object.values(mall).filter(room=>room.floor===1);
 for(const room of firstFloor){
  for(const era of ['past','future']){
   for(const inside of room.store||room.id==='restrooms1'?[false,true]:[false]){
    const label=room.name+' · '+era+' · '+(inside?'interior':'approach');
    const source=artwork(room,era,inside);
    assert.ok(source,label);
    const url=new URL(source);
    assert.ok(!mapped.has(url.pathname),label+' duplicates another view');
    mapped.add(url.pathname);
    const bytes=readFileSync(url);
    if(url.pathname.endsWith('.webp')){
     assert.ok(bytes.length>=20,label+' is truncated');
     assert.equal(bytes.toString('ascii',0,4),'RIFF',label);
     assert.equal(bytes.toString('ascii',8,12),'WEBP',label);
     assert.equal(bytes.readUInt32LE(4)+8,bytes.length,label+' has an invalid WebP length');
    }else{
     assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a',label);
     assert.equal(bytes.subarray(-12).toString('hex'),'0000000049454e44ae426082',label+' is missing its PNG end marker');
    }
   }
  }
 }
});

test('every Phase 12 restorable location has a distinct cleaned view that preserves the 1986 art',()=>{
 const cleanedImages=new Set();
 for(const room of Object.values(mall).filter(room=>room.floor===1&&(room.store||['food','docks','restrooms1'].includes(room.id)))){
  const inside=room.store||room.id==='restrooms1';
  const clean=artwork(room,'future',inside,'cleaned');
  assert.notEqual(clean,artwork(room,'future',inside),room.name);
  assert.equal(artwork(room,'past',inside,'cleaned'),artwork(room,'past',inside),room.name);
  assert.ok(!cleanedImages.has(clean),room.name);
  cleanedImages.add(clean);
  assert.equal(readFileSync(new URL(clean)).toString('ascii',8,12),'WEBP',room.name);
 }
 assert.equal(cleanedImages.size,31);
});

test('the food court has unique restroom entrances and the upstairs scenes stay intact',()=>{
 for(const [era,name] of [['past','1986'],['future','future']]){
  assert.match(artwork(mall.restrooms1,era,false),new RegExp('/food-court-restrooms_'+name+'_exterior\\.webp$'));
  assert.match(artwork(mall.restrooms2,era,false),new RegExp('/restrooms_'+name+'_exterior\\.webp$'));
  for(const id of ['restrooms1','restrooms2']){
   assert.ok(artwork(mall[id],era,true).endsWith('/'+id+'_'+era+'.webp'));
  }
 }
});

test('second-floor artwork covers all navigable scenes and preserves the first-floor escalator approaches',()=>{
 const rooms=Object.values(mall).filter(room=>room.floor===2);
 assert.equal(rooms.length,34);
 const sources=new Set();
 const verify=url=>{
  assert.ok(url);
  assert.ok(!sources.has(url),url);
  sources.add(url);
  const image=readFileSync(new URL(url));
  assert.ok(image.subarray(0,4).toString()==='RIFF'||image.subarray(1,4).toString()==='PNG',url);
 };
 for(const room of rooms){
  for(const era of ['past','future']){
   verify(artwork(room,era,false));
   if(room.store||room.id==='restrooms2')verify(artwork(room,era,true));
  }
 }
 for(const id of ['westescalator','eastescalator']){
  for(const era of ['past','future']){
   const art=mall[id].eras[era].art;
   verify(art.upper);
   assert.notEqual(art.upper,art.exterior);
  }
 }
 assert.equal(sources.size,120);
});

test('upper cleaned scenes preserve the underlying restoration availability',()=>{
 const rooms=Object.values(mall).filter(room=>room.floor===2&&room.store);
 assert.equal(rooms.length,23);
 assert.equal(rooms.filter(room=>restorable(room.id)).length,23);
 for(const room of rooms){
  const art=artwork(room,'future',true,'cleaned');
  assert.notEqual(art,artwork(room,'future',true),room.name);
  assert.equal(readFileSync(new URL(art)).toString('ascii',8,12),'WEBP',room.name);
  assert.equal(artwork(room,'past',true,'cleaned'),artwork(room,'past',true),room.name);
 }
});


test('cleaned escalators keep their approach perspective and 1986 artwork',()=>{
 for(const id of ['westescalator','eastescalator']){
  const room=mall[id];
  const past=room.eras.past.art,future=room.eras.future.art;
  assert.equal(artwork(room,'future',false,null,true),future.upper);
  assert.equal(artwork(room,'future',false,'cleaned',true),future.restoration.cleaned.upper);
  assert.equal(artwork(room,'future',false,'cleaned',false),future.restoration.cleaned.exterior);
  assert.equal(artwork(room,'past',false,'cleaned',true),past.upper);
  assert.equal(artwork(room,'past',false,'cleaned',false),past.exterior);
 }
});

test('retired travel scenes migrate to the active site without changing the storefront return bank',()=>{
 const old={...fresh(),intro:opening.length,location:'restrooms2',inside:true,history:['atrium','westescalator','balcony']};
 old.phase.rooms.restrooms2={done:{plumbing:true},installed:{},bulbsInstalled:3};
 const migrated=load({getItem:()=>serialize(old)});
 assert.equal(migrated.location,'balcony');
 assert.equal(migrated.phase.rooms.restrooms2,undefined);
 assert.equal(migrated.phase.rooms.service.bulbsInstalled,3);
 assert.equal(migrated.phase.rooms.service.done.plumbing,true);
 assert.equal(activeLocation('west1','future'),'west1-0');
 const route={...fresh(),location:'west2-1'};
 assert.ok(move(route,'rink'));
 assert.ok(move(route,'arcade',{fromExterior:true}));
 assert.equal(returnLocation(route),'west2-1');
 assert.ok(back(route));
 assert.equal(route.location,'west2-1');
});

test('retired fountain locations and return history migrate to the atrium without changing either era’s travel links',()=>{
 for(const era of ['past','future']){
  const save={...fresh(),era,intro:opening.length,location:'fountain',history:['entrance','atrium'],points:100};
  save.phase.majorProjects={'grand-fountain':{completed:true,completedDay:1}};
  const migrated=load({getItem:()=>serialize(save)});
  assert.equal(migrated.location,era==='future'?'balcony':'atrium');
  assert.deepEqual(migrated.history,era==='future'?[]:['entrance']);
  assert.deepEqual(migrated.phase.majorProjects,save.phase.majorProjects);
  assert.equal(migrated.points,100);
  if(era==='future'){assert.equal(move(migrated,'atrium'),false);continue;}
  assert.ok(back(migrated));
  assert.equal(migrated.location,'entrance');
  assert.ok(move(migrated,'atrium'));
  assert.equal(move(migrated,'fountain'),false);
 }
});
