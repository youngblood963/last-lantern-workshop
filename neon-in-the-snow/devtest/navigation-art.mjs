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

both('atrium','exterior',{
 west1:[15,60,25,28,'←'],
 east1:[93,68,13,22,'→'],
 fountain:[49,67,21,18,'↑'],
 eastescalator:[77,53,16,36,'↗']
});
both('balcony','exterior',{
 west2:[17,79,25,18,'←'],
 east2:[86,79,24,18,'→'],
 eastescalator:[77,51,17,36,'↓']
});
for(const [wing,lower,upper] of [['west',55,53],['east',33,61]]){
 const id=wing+'escalator';
 both(id,'exterior',{balcony:[lower,54,36,55,'↑'],atrium:[wing==='east'?79:17,80,26,22,'↩']});
 both(id,'upper',{atrium:[upper,66,37,45,'↓'],balcony:[wing==='east'?20:16,35,26,21,'↩']});
}
for(const [id,parent,aisle] of [['west1','atrium',50],['east1','atrium',50],['west2','balcony',48],['east2','balcony',65]]){
 const anchors={
  [parent]:[aisle,91,30,15,'↩']
 };
 if(id.endsWith('1')){
  anchors[id+'-0']=[18,55,28,38,'←'];
  anchors[id+'-1']=[83,55,27,38,'→'];
 }else{
  // On the second floor the railing follows one side of the concourse.
  const west=id==='west2';
  anchors[id+'-0']=[west?15:85,55,26,38,west?'←':'→'];
  anchors[id+'-1']=[west?38:66,49,18,25,'↑'];
 }
 both(id,'exterior',anchors);
}

// The upper-floor panoramas only show the first four named storefronts in each
// block. The fifth shop has its own exterior and is reachable through Other exits.
const storefrontCenters={
 'west1-0':[[11,31,51,70,89],[12,32,52,70,89]],
 'west1-1':[[12,34,57,74,91],[12,35,56,74,90]],
 'east1-0':[[11,34,57,75,90],[12,32,54,74,92]],
 'east1-1':[[11,35,54,71,89],[12,36,54,72,89]],
 'west2-0':[[16,36,58,83],[18,38,61,87]],
 'west2-1':[[13,40,63,87],[15,40,66,88]],
 'east2-0':[[15,39,63,88],[15,38,63,88]],
 'east2-1':[[13,41,66,88],[14,41,66,88]]
};
for(const [id,eras] of Object.entries(storefrontCenters)){
 const [parent,...shops]=mall[id].links;
 for(const [index,era] of ['future','past'].entries()){
  const anchors={[parent]:[40,87,22,15,'↩']};
  for(const [shop,x] of eras[index].entries()){
   anchors[shops[shop]]=[x,id==='east1-1'?52:49,Math.min(16,2*x,2*(100-x)),39,'↑'];
  }
  view(id,era,'exterior',anchors);
 }
}

const counters={
 burger:[12,27,14,25,'↑'],citrus:[29,29,15,25,'↑'],pizza:[46,30,14,25,'↑'],
 taco:[65,31,13,24,'↑'],kitchen:[80,32,13,24,'↑'],sandwich:[94,33,11,24,'↑'],
 atrium:[47,90,25,16,'↩']
};
both('food','exterior',counters);

both('service','exterior',{
 maintenance:[27,51,15,45,'←'],docks:[80,54,16,31,'↑'],atrium:[53,91,26,15,'↩']
});
both('maintenance','exterior',{service:[91,51,14,39,'→']});
both('docks','exterior',{service:[92,44,14,31,'→']});
both('service2','exterior',{corridor2:[90,58,17,58,'→'],balcony:[14,54,20,47,'←']});
both('corridor2','exterior',{storage:[49,50,24,39,'↑'],service2:[47,88,29,20,'↩']});
view('storage','future','exterior',{portal:[67,46,35,50,'↗']});
view('storage','past','exterior',{portal:[66,43,30,47,'↗']});
place(opening.find(scene=>scene.stage==='crossing').art,{portal:[67,46,35,50,'↗']});

both('entrance','exterior',{atrium:[50,85,48,24,'↩']});
both('fountain','exterior',{atrium:[49,86,40,20,'↩']});
for(const id of ['entrance','fountain']){
 place(completedArtwork[id],hotspots.get(artworkPath(mall[id].eras.future.art.exterior)));
}

both('restrooms1','exterior',{enter:[62,54,45,51,'↑'],back:[14,63,19,29,'←']});
both('restrooms2','exterior',{enter:[49,54,63,51,'↑'],back:[9,69,15,23,'←']});

// These storefront close-ups show the entrance in the center except where the
// storefront is shown from an angle. Return to the concourse along the foreground.
const entranceCenters={'105':44,'108':55,'111':48,'115':44,'116':45,'118':44,
 '201':54,'202':54,'203':55,'206':40,'211':49,'arcade':64};
for(const room of Object.values(mall).filter(room=>room.store)){
 both(room.id,'exterior',{enter:[entranceCenters[room.id]??50,51,42,44,'↑'],back:[50,89,30,18,'↩']});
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
  view(id,era,'interior',{exit:[x,82,Math.min(25,2*x,2*(100-x)),23,'↩']});
 }
}
