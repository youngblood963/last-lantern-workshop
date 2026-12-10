import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mall,opening} from '../data/mall.mjs?v=pixel-prototype-1';
import {hotspots,artworkPath} from '../navigation-art.mjs';
import {navigationPreference,storeNavigationPreference} from '../navigation.mjs';

test('the navigation preference defaults independently of campaign saves and persists',()=>{
 const preferences=new Map();
 const storage={getItem:key=>preferences.get(key),setItem:(key,value)=>preferences.set(key,value)};
 assert.equal(navigationPreference(storage),'point');
 assert.equal(storeNavigationPreference(storage,'classic'),true);
 assert.equal(navigationPreference(storage),'classic');
 assert.equal(storeNavigationPreference(storage,'point'),true);
 assert.equal(navigationPreference(storage),'point');
});

test('every storefront has a hotspot on its close-up, and every panorama depicts all five assigned shops',()=>{
 for(const era of ['past','future']){
  for(const room of Object.values(mall)){
   const anchors=hotspots.get(artworkPath(room.eras[era].art.exterior));
   if(room.store)assert.ok(anchors?.enter,room.id+' '+era);
   if(!/^(west|east)[12]-[01]$/.test(room.id))continue;
   const shops=room.links.filter(id=>mall[id].store);
   const shown=5;
   for(const id of shops.slice(0,shown))assert.ok(anchors?.[id],id+' '+era);
   for(const id of shops.slice(shown))assert.equal(anchors?.[id],undefined,id+' '+era);
  }
 }
});

test('artwork hotspots remain within the image and include the scripted portal',()=>{
 for(const [path,anchors] of hotspots){
  for(const [id,[x,y,w,h]] of Object.entries(anchors)){
   assert.ok(w>0&&h>0&&x-w/2>=0&&y-h/2>=0&&x+w/2<=100&&y+h/2<=100,path+' '+id);
  }
 }
 assert.ok(hotspots.get(artworkPath(opening.find(scene=>scene.stage==='crossing').art)).portal);
});

function exteriorVariants(id){
 const {past,future}=mall[id].eras;
 return [past.art.exterior,future.art.exterior,...Object.values(future.art.restoration??{})
  .map(art=>art.exterior).filter(Boolean)];
}

test('the opposite storefront bank reverses left and right without changing destinations',()=>{
 const banks=[
  ['west1-0','department','atrium'],['west1-1','atrium','department'],
  ['east1-0','atrium','supermarket'],['east1-1','supermarket','atrium'],
  ['west2-0','rink','balcony'],['west2-1','balcony','rink'],
  ['east2-0','balcony','cinema'],['east2-1','cinema','balcony']
 ];
 for(const [id,left,right] of banks){
  const opposite=id.slice(0,-1)+(id.endsWith('0')?'1':'0');
  for(const source of exteriorVariants(id)){
   const anchors=hotspots.get(artworkPath(source));
   assert.ok(anchors[left][0]<50 && anchors[left][4]==='←',source);
   assert.ok(anchors[right][0]>50 && anchors[right][4]==='→',source);
   assert.deepEqual(anchors[opposite],[50,91,24,14,'↓']);
  }
 }
});

test('the Central Atrium points down to the Food Court in every artwork state',()=>{
 for(const source of exteriorVariants('atrium')){
  const [x,y,,,arrow]=hotspots.get(artworkPath(source)).food;
  assert.equal(x,50,source);
  assert.ok(y>=80,source);
  assert.equal(arrow,'↓',source);
 }
});

test('the upper employee-area return points south in both timelines and cleaned artwork',()=>{
 for(const source of exteriorVariants('service2')){
  assert.deepEqual(hotspots.get(artworkPath(source)).balcony,[50,89,28,16,'↓'],source);
 }
});

test('the shared opening portal artwork keeps both interactive exits after the opening',()=>{
 const future=mall.storage.eras.future.art.exterior;
 assert.equal(opening.find(scene=>scene.stage==='crossing').art,future);
 const anchors=hotspots.get(artworkPath(future));
 assert.deepEqual(anchors.portal,[67,46,35,50,'↗']);
 assert.deepEqual(anchors.corridor2,[48,89,27,16,'↓']);
});

test('the Roller Rink and Arcade link left and right in both timelines',()=>{
 for(const era of ['past','future']){
  const rinkSource=mall.rink.eras[era].art.exterior;
  assert.match(rinkSource,/rink-.*-exterior-arcade\.webp$/);
  const arcade=hotspots.get(artworkPath(rinkSource)).arcade;
  assert.ok(arcade[0]<20 && arcade[4]==='←');
  const rink=hotspots.get(artworkPath(mall.arcade.eras[era].art.exterior)).rink;
  assert.ok(rink[0]>80 && rink[4]==='→');
 }
});

test('entrance links stay attached to the atrium across the fountain artwork states',()=>{
 for(const source of exteriorVariants('atrium')){
  const anchors=hotspots.get(artworkPath(source));
  assert.ok(anchors.entrance,source);
  assert.equal(anchors.fountain,undefined,source);
 }
 for(const source of exteriorVariants('entrance')){
  const anchors=hotspots.get(artworkPath(source));
  assert.ok(anchors.atrium,source);
  assert.equal(anchors.fountain,undefined,source);
 }
});

test('fountain inspection uses the existing close-up for the current era and restoration state',async()=>{
 const {fresh}=await import('../state.mjs');
 const {receive}=await import('../economy.mjs');
 const {fountainInspectionArtwork}=await import('../fountain-inspection.mjs');
 const state=fresh();
 assert.match(fountainInspectionArtwork(state),/fountain_future_exterior\.webp$/);
 state.phase.rooms.atrium={done:{debris:true,garbage:true,graffiti:true,sanitize:true,electrical:true},installed:{}};
 assert.match(fountainInspectionArtwork(state),/cleaned-common\/fountain\.webp$/);
 state.phase.majorProjects={'grand-fountain':{completed:true},'central-generator':{completed:true}};
 state.phase.generators={loadingDocks:{enabled:true}};
 assert.match(fountainInspectionArtwork(state),/cleaned-common\/fountain\.webp$/);
 receive(state,'fuel',1);
 assert.match(fountainInspectionArtwork(state),/repurposed\/fountain\.webp$/);
 state.era='past';
 assert.match(fountainInspectionArtwork(state),/fountain_1986_exterior\.webp$/);
 for(const source of exteriorVariants('atrium')){
  assert.ok(hotspots.get(artworkPath(source))['inspect-fountain']);
 }
});
