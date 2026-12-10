import {concourseFacilities} from './mall-routes.mjs';
import {mall,opening} from './data/mall.mjs?v=pixel-prototype-1';
import {completedArtwork} from './repurposed-art.mjs?v=repurpose-2';

export const hotspots=new Map();
export const artworkPath=source=>new URL(source).pathname.split('/assets/').at(-1);

// Each anchor is [center x, center y, width, height, arrow], in image percentages.
// Only register artwork that actually shows the approach. Other exits remain available
// in the scene's exit disclosure, including returns that are behind the camera.
function place(source,anchors){
 if(source)hotspots.set(artworkPath(source),anchors);
}
function view(id,era,perspective,anchors){
 const art=mall[id].eras[era].art;
 place(art[perspective],anchors);
 if(era==='future'){
  for(const version of Object.values(art.restoration??{})){
   place(version[perspective],anchors);
  }
 }
}
function both(id,perspective,anchors){
 for(const era of ['future','past'])view(id,era,perspective,anchors);
}

for(const era of ['future','past']){
 view('atrium',era,'exterior',{
  'west1-0':[11,66,18,21,'←'],'east1-0':[93,68,13,22,'→'],
  [era==='past'?'entrance':'fountain']:era==='past'?[49,55,19,14,'↑']:[50,70,27,14,'↑'],
  service:[25,57,10,14,'↖'],food:[50,90,20,16,'↓'],
  eastescalator:[77,53,16,36,'↗']
 });
}
both('balcony','exterior',{
 'west2-0':[17,79,25,18,'←'],
 'east2-0':[86,79,24,18,'→'],
 service2:[51,91,28,15,'↓'],
 eastescalator:[77,51,17,36,'↓']
});
for(const [wing,lower,upper] of [['west',55,53],['east',33,61]]){
 const id=wing+'escalator';
 both(id,'exterior',{balcony:[lower,54,36,55,'↑'],atrium:[wing==='east'?79:17,80,26,22,'↓']});
 both(id,'upper',{atrium:[upper,66,37,45,'↓'],balcony:[wing==='east'?20:16,35,26,21,'↓']});
}
const storefrontCenters={
 'west1-0':[[11,31,51,70,89],[12,32,52,70,89]],
 'west1-1':[[12,34,57,74,91],[12,35,56,74,90]],
 'east1-0':[[11,34,57,75,90],[12,32,54,74,92]],
 'east1-1':[[11,35,54,71,89],[12,36,54,72,89]],
 'west2-0':[[12,32,52,72,91],[12,32,52,72,91]],
 'west2-1':[[12,30,49,69,89],[12,30,49,69,89]],
 'east2-0':[[13,32,50,69,88],[13,32,50,69,88]],
 'east2-1':[[14,34,54,72,90],[14,34,54,72,90]]
};
for(const [id,eras] of Object.entries(storefrontCenters)){
 const [parent,...shops]=mall[id].links;
 for(const [index,era] of ['future','past'].entries()){
  const firstBank=id.endsWith('-0');
  const anchorOnLeft=id.startsWith('west')===firstBank;
  const opposite=parent+(firstBank?'-1':'-0');
  const anchors={
   [opposite]:[50,91,24,14,'↓'],
   [id[4]==='1'?'atrium':'balcony']:[anchorOnLeft?87:13,86,21,16,anchorOnLeft?'→':'←'],
   [concourseFacilities[parent][0]]:[anchorOnLeft?13:87,86,21,16,anchorOnLeft?'←':'→']
  };
  for(const [shop,x] of eras[index].entries()){
   const upstairs=mall[id].floor===2;
   anchors[shops[shop]]=[x,upstairs?55:id==='east1-1'?52:49,Math.min(upstairs?18:16,2*x,2*(100-x)),upstairs?38:39,'↑'];
  }
  view(id,era,'exterior',anchors);
 }
}

const counters={
 burger:[12,27,14,25,'↑'],citrus:[29,29,15,25,'↑'],pizza:[46,30,14,25,'↑'],
 taco:[65,31,13,24,'↑'],kitchen:[80,32,13,24,'↑'],sandwich:[94,33,11,24,'↑'],
 atrium:[47,90,25,16,'↓'],restrooms1:[92,70,15,23,'→']
};
both('food','exterior',counters);
place(completedArtwork.food,{
 burger:[7,45,13,22,'↑'],citrus:[16,46,10,21,'↑'],pizza:[24,47,9,16,'↑'],
 taco:[76,47,10,19,'↑'],kitchen:[84,46,9,21,'↑'],sandwich:[93,44,11,23,'↑'],
 atrium:[50,93,27,13,'↓'],restrooms1:[91,75,15,16,'→']
});

both('service','exterior',{
 maintenance:[27,51,15,45,'←'],docks:[80,54,16,31,'↑'],atrium:[53,91,26,15,'↓']
});
both('maintenance','exterior',{service:[50,88,26,18,'↓']});
both('docks','exterior',{service:[50,88,26,18,'↓']});
both('service2','exterior',{corridor2:[90,58,17,58,'→'],balcony:[14,54,20,47,'←']});
both('corridor2','exterior',{storage:[49,50,24,39,'↑'],service2:[47,88,29,20,'↓']});
view('storage','future','exterior',{portal:[67,46,35,50,'↗'],corridor2:[48,89,27,16,'↓']});
view('storage','past','exterior',{portal:[66,43,30,47,'↗'],corridor2:[48,89,27,16,'↓']});
place(opening.find(scene=>scene.stage==='crossing').art,{portal:[67,46,35,50,'↗']});

view('entrance','future','exterior',{fountain:[50,85,48,24,'↓']});
view('entrance','past','exterior',{atrium:[50,85,48,24,'↓']});
both('fountain','exterior',{atrium:[49,86,40,20,'↓'],entrance:[85,40,23,24,'↑']});
for(const id of ['entrance','fountain']){
 place(completedArtwork[id],hotspots.get(artworkPath(mall[id].eras.future.art.exterior)));
}

both('restrooms1','exterior',{enter:[62,54,45,51,'↑'],back:[19,87,23,15,'↓']});
both('restrooms2','exterior',{enter:[49,54,63,51,'↑'],back:[9,69,15,23,'←']});

// These storefront close-ups show the entrance in the center except where the
// storefront is shown from an angle. Return to the concourse along the foreground.
const entranceCenters={'105':44,'108':55,'111':48,'115':44,'116':45,'118':44,
 '201':54,'202':54,'203':55,'206':40,'211':49,'arcade':64};
for(const room of Object.values(mall).filter(room=>room.store)){
 const anchors={enter:[entranceCenters[room.id]??50,51,42,44,'↑'],back:[50,89,30,18,'↓']};
 if(room.id==='rink'||room.id==='arcade')anchors[room.id==='rink'?'arcade':'rink']=[room.id==='rink'?88:12,76,19,19,room.id==='rink'?'→':'←'];
 both(room.id,'exterior',anchors);
}

// Interior cameras that face an open mall entrance, or whose foreground frames
// the doorway, have a visible return route. Inward-facing views use Other exits.
const visibleStoreExits={
 '109':{future:50,past:50},'112':{future:49},'113':{future:52,past:53},
 '114':{future:69,past:69},'115':{future:73,past:74},'116':{future:78,past:86},
 '118':{future:39,past:39},'120':{future:48,past:50},'205':{future:55,past:56},
 '207':{future:29},'208':{future:12},department:{future:50,past:50},
 supermarket:{future:50,past:50},arcade:{future:50,past:50},
 burger:{future:88},citrus:{future:14},pizza:{future:90},taco:{future:88},
 kitchen:{future:90},sandwich:{future:14}
};
for(const [id,eras] of Object.entries(visibleStoreExits)){
 for(const [era,x] of Object.entries(eras)){
  // The camera-facing doorway spans the foreground in these restoration variants.
  view(id,era,'interior',{exit:[x,82,Math.min(25,2*x,2*(100-x)),23,'↓']});
 }
}

for(const room of Object.values(mall).filter(room=>room.store||room.id==='restrooms1')){
 for(const era of ['future','past']){
  const source=room.eras[era].art.interior;
  if(!source||hotspots.has(artworkPath(source)))continue;
  view(room.id,era,'interior',{exit:[50,90,29,16,'↓']});
 }
}
for(const id of ['cinema','rink','arcade','department','supermarket','restrooms1']){
 place(completedArtwork[id],{exit:[50,90,29,16,'↓']});
}
