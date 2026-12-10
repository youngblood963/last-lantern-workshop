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

test('every storefront has a hotspot on its close-up, with no phantom fifth shop in upper panoramas',()=>{
 for(const era of ['past','future']){
  for(const room of Object.values(mall)){
   const anchors=hotspots.get(artworkPath(room.eras[era].art.exterior));
   if(room.store)assert.ok(anchors?.enter,room.id+' '+era);
   if(!/^(west|east)[12]-[01]$/.test(room.id))continue;
   const shops=room.links.filter(id=>mall[id].store);
   const shown=room.floor===1?5:4;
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
