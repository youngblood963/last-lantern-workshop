const retail = [
 ["Marigold Fashions","Walkaway Shoes","Hats & Things","Men's Fashion","Pink Willow Boutique","Sunnyside Hardware","The Copper Nickel Pawn Shop","Acre Gold & Silver","Camera Corner","Sunnyside Electrical Supply","The Velvet Jewel","Sunglasses & Accessories","Needle & Groove Records","Hobby Workshop","Paper & Prose Books","Health & Beauty","Sunnyside Pharmacy","The Greenhouse","Home Furnishings","Household Essentials"],
 ["Melody Junction","Electronic Horizons","Portrait Studio","Stereo Central","Miniature Workshop","Collector's Cabinet","Sporting Goods","The Toy Chest","Cosmic Comics","Paperback Place","Pixel Planet","Diamond Dugout","Model Makers","Arts & Crafts","Little Sprouts","Computer Connection","The Waterbed Gallery","Sugar & Swirl","Gifts & Novelties","Watches & Accessories"]
];
export const mall = {};
function room(id,name,floor,future,past,{store=false,privateRoom=false}={}){
 mall[id]={id,name,floor,store,privateRoom,links:[],eras:{future:{description:future,art:{},interactions:[],occupants:[],merchant:null,restoration:{},restricted:false},past:{description:past,art:{},interactions:[],occupants:[],merchant:null,restoration:{},restricted:false}}};
}
function connect(...ids){for(let i=1;i<ids.length;i++){mall[ids[0]].links.push(ids[i]);mall[ids[i]].links.push(ids[0]);}}
room('entrance','Main Entrance',1,'Snow presses against the glass doors.','Warm air escapes each time the glass doors swing open.');
room('atrium','Central Atrium',1,'Muted light falls through a frosted skylight.','Shop windows glow around the open atrium.');
room('fountain','Grand Fountain',1,'Ice holds the last coins in the fountain.','Water splashes over a scatter of pennies.');
room('balcony','Upper Atrium Balcony',2,'Frost coats the railing above the silent fountain.','You can hear the fountain from the balcony.');
room('food','Food Court',1,'Your campfire casts a small patch of warmth over the frozen tiles.','Families crowd the tables and paper trays rattle.');
room('service','Employee Service Corridor',1,'Dark doorways line the passage behind the kitchens.','Kitchen noise is muffled behind closed doors.',{privateRoom:true});
room('storage','Hidden Storage Room',1,'Pale blue light spills from the opening behind the wallpaper.','A pale blue opening lights the back of the secluded room.',{privateRoom:true});
connect('entrance','atrium');connect('atrium','fountain','food');connect('service','storage');
for(const [id,name,floor,parent] of [
 ['maintenance','Maintenance Center',1,'service'],['docks','Loading Docks',1,'service'],
 ['restrooms1','Public Restrooms',1,'food'],['restrooms2','Public Restrooms',2,'balcony'],
 ['service2','Employee Service Area',2,'balcony']
]){
 room(id,name,floor,'The fixtures are cold and still.','The fixtures are clean and in use.',{privateRoom:id.startsWith('service')});connect(parent,id);
}
for(const wing of ['west','east']){
 const name=wing==='west'?'West':'East';
 room(wing+'escalator',name+' Escalator',1,'The steel steps are still.','The steps carry shoppers between floors.');
 connect('atrium',wing+'escalator');connect(wing+'escalator','balcony');
 for(const floor of [1,2]){
  const id=wing+floor;
  room(id,name+' Concourse',floor,'Dark storefronts line the long shopping corridor.','Window displays light the broad shopping corridor.');
  connect(floor===1?'atrium':'balcony',id);
  for(let section=0;section<2;section++){
   const block=id+'-'+section;
   room(block,name+' Storefronts '+(section+1),floor,'Five storefronts face the corridor.','Five shop windows face the corridor.');
   connect(id,block);
   for(let i=0;i<5;i++){
    const index=(wing==='west'?0:10)+section*5+i;
    store(String(floor*100+index+1),retail[floor-1][index],floor,block);
   }
  }
 }
}
function store(id,name,floor,parent){
 room(id,name,floor,'The storefront stands dark.','The storefront is open for business.',{store:true});connect(parent,id);
 mall[id].parent=parent;
 mall[id].eras.future.interior='Cold air hangs over the empty shop floor.';
 mall[id].eras.past.interior='Warm light falls across the shop floor.';
}
for(const [id,name,floor,parent] of [
 ['department','Sunnyside Department Store',1,'west1'],['supermarket','Sunnyside Supermarket',1,'east1'],
 ['rink','Sunnyside Roller Rink',2,'west2'],['cinema','Sunnyside Cinema',2,'east2'],['arcade','Sunnyside Video Arcade',2,'east2'],
 ['burger','Burger Junction',1,'food'],['citrus','Citrus Sunshine',1,'food'],['pizza',"Tony's Pizza Palace",1,'food'],
 ['taco','The Taco Counter',1,'food'],['kitchen','Golden Lantern Kitchen',1,'food'],['sandwich','The Sandwich Counter',1,'food']
])store(id,name,floor,parent);
connect('pizza','service');
export const opening=[
 ['The Blizzard','Snow whips across the road. You can barely see your own hands.','Keep Walking'],
 ['A Distant Structure','A wide roofline breaks through the snow.','Approach the Building'],
 ['Sunnyside Acres Mall','Faded letters above the entrance spell Sunnyside Acres.','Enter the Mall','entrance'],
 ['Inside the Mall','The frozen atrium opens around an icebound fountain.','Find Shelter in the Food Court','atrium'],
 ['Food Court','A sheltered corner offers enough room to build a fire.','Start a Campfire','food'],
 ['The Fire','The first flames catch. An old pizza counter stands beyond the tables.',"Investigate Tony’s Pizza Palace",'food'],
 ["Tony's Pizza Palace",'You slip behind the counter and follow a narrow employee passage.','Search the Storage Room','pizza'],
 ['Hidden Storage Room','Pale blue light seeps through a tear beneath the wallpaper.','Pull Back the Wallpaper','storage'],
 ['The Portal','A pale blue opening hums quietly in the secluded room.','Enter Portal','storage'],
 ['1986','You emerge in the same storage room. Behind the door, a working kitchen hums.','Take the Employee Corridor','storage'],
 ['The Living Mall','From the employee corridor, you hear shoppers talking and the hum of working kitchens.','Step into the Food Court','service'],
 ['A New Purpose','The bright food court is full of shoppers. The supplies here could give the frozen mall a second life.','Explore the Mall','food']
];
