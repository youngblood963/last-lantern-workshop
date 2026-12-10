const retail = [
 ["Marigold Fashions","Walkaway Shoes","Hats & Things","Men's Fashion","Pink Willow Boutique","Sunnyside Hardware","The Copper Nickel Pawn Shop","Acre Gold & Silver","Camera Corner","Sunnyside Electrical Supply","The Velvet Jewel","Sunglasses & Accessories","Needle & Groove Records","Hobby Workshop","Paper & Prose Books","Health & Beauty","Sunnyside Pharmacy","The Greenhouse","Home Furnishings","Household Essentials"],
 ["Melody Junction","Electronic Horizons","Portrait Studio","Stereo Central","Trailhead Outfitters","Collector's Cabinet","Sporting Goods","The Toy Chest","Cosmic Comics","Paperback Place","Pixel Planet","Diamond Dugout","Model Makers","Arts & Crafts","Little Sprouts","Computer Connection","The Waterbed Gallery","Sugar & Swirl","Gifts & Novelties","Watches & Accessories"]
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
room('service','Employee Service Corridor',1,'A staff-only passage leads from the Central Atrium to the Loading Docks and Maintenance Center.','A marked staff corridor branches off the Central Atrium, with doors to the Loading Docks and Maintenance Center.',{privateRoom:true});
room('storage','Hidden Room',2,'Pale blue light spills from the opening behind the wallpaper.','A pale blue opening lights the back of the secluded room.',{privateRoom:true});
connect('entrance','atrium');connect('atrium','fountain','food','service');
for(const [id,name,floor,parent] of [
 ['maintenance','Maintenance Center',1,'service'],['docks','Loading Docks',1,'service'],
 ['restrooms1','Public Restrooms',1,'food'],['restrooms2','Public Restrooms',2,'balcony'],
 ['service2','Employee Service Area',2,'balcony']
]){
 room(id,name,floor,'The fixtures are cold and still.','The fixtures are clean and in use.',{privateRoom:id.startsWith('service')});connect(parent,id);
}
room('corridor2','Employee Corridor',2,'At the far end of the service corridor, a narrow seam traces a door in the wall.','Fluorescent tubes hum over the utility pipes. The unmarked door is still here.',{privateRoom:true});
connect('service2','corridor2');connect('corridor2','storage');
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
mall['205'].category='Camping, Outdoor Equipment & Survival Supplies';
Object.assign(mall['205'].eras.past,{
 description:'Display tents and outdoor gear fill the second-floor windows of Trailhead Outfitters.',
 interior:'Warm lights fall on rolled sleeping bags, camp stoves, coolers and shelves of outdoor equipment.'
});
Object.assign(mall['205'].eras.future,{
 description:'The Trailhead Outfitters sign still hangs over frost-clouded display windows.',
 interior:'A sagging display tent and scattered outdoor gear remain among the stripped shelves.'
});
for(const [id,name,floor,parent] of [
 ['department','Sunnyside Department Store',1,'west1'],['supermarket','Sunnyside Supermarket',1,'east1'],
 ['rink','Sunnyside Roller Rink',2,'west2'],['cinema','Sunnyside Cinema',2,'east2'],['arcade','Sunnyside Video Arcade',2,'west2'],
 ['burger','Burger Junction',1,'food'],['citrus','Citrus Sunshine',1,'food'],['pizza',"Tony's Pizza Palace",1,'food'],
 ['taco','The Taco Counter',1,'food'],['kitchen','Golden Lantern Kitchen',1,'food'],['sandwich','The Sandwich Counter',1,'food']
])store(id,name,floor,parent);

const openingRows=[
 ['Lost in the Blizzard','The wind cuts through your coat. You can barely feel your hands.','Keep Walking',null,'blizzard','01_blizzard.webp'],
 ['A Distant Structure','Something breaks the horizon. A building. Perhaps shelter.','Head Toward the Building',null,'distant','02_distant_structure.webp'],
 ['Approaching the Mall','Abandoned cars rise out of the snow. Beyond them stands Sunnyside Acres Mall.','Approach the Entrance',null,'blizzard','03_mall_approach.png'],
 ['Mall Entrance','The sign hangs over shattered glass. At least the building is still standing.','Enter the Mall','entrance','blizzard','04_mall_entrance.webp'],
 ['The Abandoned Atrium','The wind falls quiet. Snow drifts through the broken skylights above the fountain.','Search for Shelter','atrium','indoor','05_abandoned_atrium.webp'],
 ['The Frozen Food Court','There’s enough broken furniture here to start a fire. For tonight, this will have to do.','Start a Fire','food','indoor','06_food_court.png'],
 ['A Little Warmth','The fire crackles. As feeling returns to your hands, you decide to see what else is inside the mall.','Wander the Mall','food','fire','07_campfire.webp?v=phase4-2','Warm Your Hands','You hold your hands over the barrel until your fingers stop aching.'],
 ['Upper Atrium Balcony','You climb the central escalator. Beyond the balcony railing, a door marked Employees Only stands ajar.','Enter the Employee Service Area','balcony','indoor'],
 ['Employee Service Area','Utility pipes lead away from the public mall into a narrow corridor.','Follow the Employee Corridor','service2','indoor'],
 ['Employee Corridor','A thin seam in the wall outlines an old access door. A faint blue light seeps from beneath it.','Open the Concealed Door','corridor2','indoor'],
 ['The Mysterious Blue Light','Inside the hidden room, a pale blue glow seeps beneath the wallpaper. There shouldn’t be electricity here.','Peel Away the Wallpaper','storage','anomaly','09_hidden_blue_light.png','Examine the Light','The glow brightens and fades beneath the torn edge of the paper.','hidden'],
 ['The Portal','The paper falls away. Warm air brushes your face as blue light folds into itself.','Step Through','storage','portal','10_portal_revealed.webp','Examine the Portal','You can feel the warmth from here. The opening seems to lead somewhere.','crossing'],
 ['Something Has Changed','The room is still empty. Beyond the door, you hear the hum of lights and music from the mall.','Leave the Hidden Room','storage','warm',null,null,null,'arrival'],
 ['Employee Corridor','Fluorescent lights flicker overhead. The utility pipes are warm to the touch.','Return to the Upper Atrium Balcony','corridor2','warm',null,null,null,'pastCorridor'],
 ['Welcome to 1986','Shoppers lean over the balcony rail. The date printed on a nearby flyer is 1986.','Head to the Food Court','balcony','warm',null,null,null,'pastBalcony'],
 ['The Food Court','The escalator carries you downstairs. Behind the food court counter, Tony pulls a pizza from the oven.','Visit Tony’s Pizza Palace','food','warm',null,null,null,'pastFood'],
 ['Tony’s Pizza Palace','Tony slides a fresh pizza onto a tray. “You look frozen. Here, have a slice.”','Take Tony’s Free Sample','pizza','warm',null,null,null,'sample']
];
const introArt=file=>new URL('../assets/intro/intro_'+file,import.meta.url).href;
export const opening=openingRows.map(([title,description,action,location,effects,file,extra,response,stage])=>({
 title,description,action,location,effects,art:file?introArt(file):null,extra,response,stage
}));
mall.storage.eras.future.art.exterior=opening.find(scene=>scene.stage==='crossing').art;

mall.entrance.eras.past.art.exterior=new URL('../assets/mall/entrance/entrance_1986_exterior.webp',import.meta.url).href;
mall.entrance.eras.future.art.exterior=new URL('../assets/mall/entrance/entrance_future_exterior.webp',import.meta.url).href;

mall.atrium.eras.past.art.exterior=new URL('../assets/mall/atrium/atrium_1986_exterior.webp',import.meta.url).href;
mall.atrium.eras.future.art.exterior=opening[4].art;

mall.fountain.eras.past.art.exterior=new URL('../assets/mall/fountain/fountain_1986_exterior.webp',import.meta.url).href;
mall.fountain.eras.future.art.exterior=new URL('../assets/mall/fountain/fountain_future_exterior.webp',import.meta.url).href;

mall.food.eras.past.art.exterior=new URL('../assets/mall/food-court/food-court_1986_exterior.webp',import.meta.url).href;
mall.food.eras.future.art.exterior=new URL('../assets/mall/food-court/food-court_future_exterior.webp',import.meta.url).href;

mall.service.eras.past.art.exterior=new URL('../assets/mall/service-corridor/service-corridor_1986_workshop.webp',import.meta.url).href;
mall.service.eras.future.art.exterior=new URL('../assets/mall/service-corridor/service-corridor_future_workshop.webp',import.meta.url).href;

mall.storage.eras.past.art.exterior=new URL('../assets/mall/storage/storage_1986_exterior.webp?v=3',import.meta.url).href;


mall.maintenance.eras.past.art.exterior=new URL('../assets/mall/maintenance-center/maintenance-center_1986_exterior.webp',import.meta.url).href;
mall.maintenance.eras.future.art.exterior=new URL('../assets/mall/maintenance-center/maintenance-center_future_exterior.webp',import.meta.url).href;

mall.docks.eras.past.art.exterior=new URL('../assets/mall/loading-docks/loading-docks_1986_exterior.webp',import.meta.url).href;
mall.docks.eras.future.art.exterior=new URL('../assets/mall/loading-docks/loading-docks_future_exterior.webp',import.meta.url).href;

mall.restrooms1.eras.past.art.exterior=new URL('../assets/mall/restrooms/food-court-restrooms_1986_exterior.webp',import.meta.url).href;
mall.restrooms1.eras.future.art.exterior=new URL('../assets/mall/restrooms/food-court-restrooms_future_exterior.webp',import.meta.url).href;

mall.westescalator.eras.past.art.exterior=new URL('../assets/mall/escalators/west-escalator_1986_exterior.webp',import.meta.url).href;
mall.westescalator.eras.future.art.exterior=new URL('../assets/mall/escalators/west-escalator_future_exterior.webp',import.meta.url).href;

mall.eastescalator.eras.past.art.exterior=new URL('../assets/mall/escalators/east-escalator_1986_exterior.webp',import.meta.url).href;
mall.eastescalator.eras.future.art.exterior=new URL('../assets/mall/escalators/east-escalator_future_exterior.webp',import.meta.url).href;

mall.west1.eras.past.art.exterior=new URL('../assets/mall/concourse/west-concourse_1986_exterior.webp',import.meta.url).href;
mall.west1.eras.future.art.exterior=new URL('../assets/mall/concourse/west-concourse_future_exterior.webp',import.meta.url).href;

mall.east1.eras.past.art.exterior=new URL('../assets/mall/concourse/east-concourse_1986_exterior.webp',import.meta.url).href;
mall.east1.eras.future.art.exterior=new URL('../assets/mall/concourse/east-concourse_future_exterior.webp',import.meta.url).href;

mall['101'].eras.past.art.exterior=new URL('../assets/mall/marigold-fashions/marigold_1986_exterior.webp?v=phase4-3',import.meta.url).href;
mall['101'].eras.past.art.interior=new URL('../assets/mall/marigold-fashions/marigold_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall['101'].eras.future.art.exterior=new URL('../assets/mall/marigold-fashions/marigold_future_exterior.webp?v=phase4-3',import.meta.url).href;
mall['101'].eras.future.art.interior=new URL('../assets/mall/marigold-fashions/marigold_future_interior.webp?v=phase4-2',import.meta.url).href;

mall['102'].eras.past.art.exterior=new URL('../assets/mall/walkaway-shoes/walkaway_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['102'].eras.past.art.interior=new URL('../assets/mall/walkaway-shoes/walkaway_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall['102'].eras.future.art.exterior=new URL('../assets/mall/walkaway-shoes/walkaway_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['102'].eras.future.art.interior=new URL('../assets/mall/walkaway-shoes/walkaway_future_interior.webp?v=phase4-2',import.meta.url).href;

mall['103'].eras.past.art.exterior=new URL('../assets/mall/hats-things/hats_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['103'].eras.past.art.interior=new URL('../assets/mall/hats-things/hats_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall['103'].eras.future.art.exterior=new URL('../assets/mall/hats-things/hats_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['103'].eras.future.art.interior=new URL('../assets/mall/hats-things/hats_future_interior.webp?v=phase4-2',import.meta.url).href;

mall['104'].eras.past.art.exterior=new URL('../assets/mall/mens-fashion/mens_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['104'].eras.past.art.interior=new URL('../assets/mall/mens-fashion/mens_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall['104'].eras.future.art.exterior=new URL('../assets/mall/mens-fashion/mens_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['104'].eras.future.art.interior=new URL('../assets/mall/mens-fashion/mens_future_interior.webp?v=phase4-2',import.meta.url).href;

mall['105'].eras.past.art.exterior=new URL('../assets/mall/pink-willow-boutique/pinkwillow_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['105'].eras.past.art.interior=new URL('../assets/mall/pink-willow-boutique/pinkwillow_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall['105'].eras.future.art.exterior=new URL('../assets/mall/pink-willow-boutique/pinkwillow_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['105'].eras.future.art.interior=new URL('../assets/mall/pink-willow-boutique/pinkwillow_future_interior.webp?v=phase4-2',import.meta.url).href;

mall['106'].eras.past.art.exterior=new URL('../assets/mall/sunnyside-hardware/hardware_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['106'].eras.past.art.interior=new URL('../assets/mall/sunnyside-hardware/hardware_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall['106'].eras.future.art.exterior=new URL('../assets/mall/sunnyside-hardware/hardware_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['106'].eras.future.art.interior=new URL('../assets/mall/sunnyside-hardware/hardware_future_interior.webp?v=phase4-2',import.meta.url).href;

mall['107'].eras.past.art.exterior=new URL('../assets/mall/copper-nickel-pawn/pawn_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['107'].eras.past.art.interior=new URL('../assets/mall/copper-nickel-pawn/pawn_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall['107'].eras.future.art.exterior=new URL('../assets/mall/copper-nickel-pawn/pawn_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['107'].eras.future.art.interior=new URL('../assets/mall/copper-nickel-pawn/pawn_future_interior.webp?v=phase4-2',import.meta.url).href;

mall['108'].eras.past.art.exterior=new URL('../assets/mall/acre-gold-silver/acre_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['108'].eras.past.art.interior=new URL('../assets/mall/acre-gold-silver/acre_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall['108'].eras.future.art.exterior=new URL('../assets/mall/acre-gold-silver/acre_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['108'].eras.future.art.interior=new URL('../assets/mall/acre-gold-silver/acre_future_interior.webp?v=phase4-2',import.meta.url).href;

mall['109'].eras.past.art.exterior=new URL('../assets/mall/camera-corner/camera-corner_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['109'].eras.past.art.interior=new URL('../assets/mall/camera-corner/camera-corner_1986_interior.png',import.meta.url).href;
mall['109'].eras.future.art.exterior=new URL('../assets/mall/camera-corner/camera-corner_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['109'].eras.future.art.interior=new URL('../assets/mall/camera-corner/camera-corner_future_interior.png',import.meta.url).href;

mall['110'].eras.past.art.exterior=new URL('../assets/mall/electrical-supply/electrical-supply_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['110'].eras.past.art.interior=new URL('../assets/mall/electrical-supply/electrical-supply_1986_interior.png',import.meta.url).href;
mall['110'].eras.future.art.exterior=new URL('../assets/mall/electrical-supply/electrical-supply_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['110'].eras.future.art.interior=new URL('../assets/mall/electrical-supply/electrical-supply_future_interior.png',import.meta.url).href;

mall['111'].eras.past.art.exterior=new URL('../assets/mall/velvet-jewel/velvet-jewel_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['111'].eras.past.art.interior=new URL('../assets/mall/velvet-jewel/velvet-jewel_1986_interior.png',import.meta.url).href;
mall['111'].eras.future.art.exterior=new URL('../assets/mall/velvet-jewel/velvet-jewel_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['111'].eras.future.art.interior=new URL('../assets/mall/velvet-jewel/velvet-jewel_future_interior.png',import.meta.url).href;

mall['112'].eras.past.art.exterior=new URL('../assets/mall/sunglasses-accessories/sunglasses-accessories_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['112'].eras.past.art.interior=new URL('../assets/mall/sunglasses-accessories/112_1986_interior_phase14.webp',import.meta.url).href;
mall['112'].eras.future.art.exterior=new URL('../assets/mall/sunglasses-accessories/sunglasses-accessories_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['112'].eras.future.art.interior=new URL('../assets/mall/sunglasses-accessories/sunglasses-accessories_future_interior.png',import.meta.url).href;

mall['113'].eras.past.art.exterior=new URL('../assets/mall/needle-groove-records/needle-groove_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['113'].eras.past.art.interior=new URL('../assets/mall/needle-groove-records/needle-groove_1986_interior.png',import.meta.url).href;
mall['113'].eras.future.art.exterior=new URL('../assets/mall/needle-groove-records/needle-groove_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['113'].eras.future.art.interior=new URL('../assets/mall/needle-groove-records/needle-groove_future_interior.png',import.meta.url).href;

mall['114'].eras.past.art.exterior=new URL('../assets/mall/hobby-workshop/hobby-workshop_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['114'].eras.past.art.interior=new URL('../assets/mall/hobby-workshop/hobby-workshop_1986_interior.png',import.meta.url).href;
mall['114'].eras.future.art.exterior=new URL('../assets/mall/hobby-workshop/hobby-workshop_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['114'].eras.future.art.interior=new URL('../assets/mall/hobby-workshop/hobby-workshop_future_interior.png',import.meta.url).href;

mall['115'].eras.past.art.exterior=new URL('../assets/mall/paper-prose-books/paper-prose_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['115'].eras.past.art.interior=new URL('../assets/mall/paper-prose-books/paper-prose_1986_interior.png',import.meta.url).href;
mall['115'].eras.future.art.exterior=new URL('../assets/mall/paper-prose-books/paper-prose_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['115'].eras.future.art.interior=new URL('../assets/mall/paper-prose-books/paper-prose_future_interior.png',import.meta.url).href;

mall['116'].eras.past.art.exterior=new URL('../assets/mall/health-beauty/health-beauty_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['116'].eras.past.art.interior=new URL('../assets/mall/health-beauty/health-beauty_1986_interior.png',import.meta.url).href;
mall['116'].eras.future.art.exterior=new URL('../assets/mall/health-beauty/health-beauty_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['116'].eras.future.art.interior=new URL('../assets/mall/health-beauty/health-beauty_future_interior.png',import.meta.url).href;

mall['117'].eras.past.art.exterior=new URL('../assets/mall/sunnyside-pharmacy/pharmacy_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['117'].eras.past.art.interior=new URL('../assets/mall/sunnyside-pharmacy/pharmacy_1986_interior.png',import.meta.url).href;
mall['117'].eras.future.art.exterior=new URL('../assets/mall/sunnyside-pharmacy/pharmacy_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['117'].eras.future.art.interior=new URL('../assets/mall/sunnyside-pharmacy/pharmacy_future_interior.png',import.meta.url).href;

mall['118'].eras.past.art.exterior=new URL('../assets/mall/greenhouse/greenhouse_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['118'].eras.past.art.interior=new URL('../assets/mall/greenhouse/greenhouse_1986_interior.png',import.meta.url).href;
mall['118'].eras.future.art.exterior=new URL('../assets/mall/greenhouse/greenhouse_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['118'].eras.future.art.interior=new URL('../assets/mall/greenhouse/greenhouse_future_interior.png',import.meta.url).href;

mall['119'].eras.past.art.exterior=new URL('../assets/mall/home-furnishings/home-furnishings_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['119'].eras.past.art.interior=new URL('../assets/mall/home-furnishings/home-furnishings_1986_interior.png',import.meta.url).href;
mall['119'].eras.future.art.exterior=new URL('../assets/mall/home-furnishings/home-furnishings_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['119'].eras.future.art.interior=new URL('../assets/mall/home-furnishings/home-furnishings_future_interior.png',import.meta.url).href;

mall['120'].eras.past.art.exterior=new URL('../assets/mall/household-essentials/household-essentials_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall['120'].eras.past.art.interior=new URL('../assets/mall/household-essentials/household-essentials_1986_interior.png',import.meta.url).href;
mall['120'].eras.future.art.exterior=new URL('../assets/mall/household-essentials/household-essentials_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall['120'].eras.future.art.interior=new URL('../assets/mall/household-essentials/household-essentials_future_interior.png',import.meta.url).href;

mall['201'].eras.past.art.exterior=new URL('../assets/mall/melody-junction/melody-junction_1986_exterior.png',import.meta.url).href;
mall['201'].eras.past.art.interior=new URL('../assets/mall/melody-junction/melody-junction_1986_interior.png',import.meta.url).href;
mall['201'].eras.future.art.exterior=new URL('../assets/mall/melody-junction/melody-junction_future_exterior.png',import.meta.url).href;
mall['201'].eras.future.art.interior=new URL('../assets/mall/melody-junction/melody-junction_future_interior.png',import.meta.url).href;

mall['202'].eras.past.art.exterior=new URL('../assets/mall/electronic-horizons/electronic-horizons_1986_exterior.png',import.meta.url).href;
mall['202'].eras.past.art.interior=new URL('../assets/mall/electronic-horizons/electronic-horizons_1986_interior-phase16.webp',import.meta.url).href;
mall['202'].eras.future.art.exterior=new URL('../assets/mall/electronic-horizons/electronic-horizons_future_exterior.png',import.meta.url).href;
mall['202'].eras.future.art.interior=new URL('../assets/mall/electronic-horizons/electronic-horizons_future_interior-phase16.webp',import.meta.url).href;

mall['203'].eras.past.art.exterior=new URL('../assets/mall/portrait-studio/portrait-studio_1986_exterior.png',import.meta.url).href;
mall['203'].eras.past.art.interior=new URL('../assets/mall/portrait-studio/portrait-studio_1986_interior.png',import.meta.url).href;
mall['203'].eras.future.art.exterior=new URL('../assets/mall/portrait-studio/portrait-studio_future_exterior.png',import.meta.url).href;
mall['203'].eras.future.art.interior=new URL('../assets/mall/portrait-studio/portrait-studio_future_interior.png',import.meta.url).href;

mall['204'].eras.past.art.exterior=new URL('../assets/mall/stereo-central/stereo-central_1986_exterior-phase16.webp',import.meta.url).href;
mall['204'].eras.past.art.interior=new URL('../assets/mall/stereo-central/stereo-central_1986_interior-phase16.webp',import.meta.url).href;
mall['204'].eras.future.art.exterior=new URL('../assets/mall/stereo-central/stereo-central_future_exterior-phase16.webp',import.meta.url).href;
mall['204'].eras.future.art.interior=new URL('../assets/mall/stereo-central/stereo-central_future_interior-phase16.webp',import.meta.url).href;

mall['205'].eras.past.art.exterior=new URL('../assets/mall/trailhead-outfitters/trailhead_1986_exterior.webp',import.meta.url).href;
mall['205'].eras.past.art.interior=new URL('../assets/mall/trailhead-outfitters/trailhead_1986_interior.webp',import.meta.url).href;
mall['205'].eras.future.art.exterior=new URL('../assets/mall/trailhead-outfitters/trailhead_future_exterior.webp',import.meta.url).href;
mall['205'].eras.future.art.interior=new URL('../assets/mall/trailhead-outfitters/trailhead_future_interior.webp',import.meta.url).href;

mall['206'].eras.past.art.exterior=new URL('../assets/mall/collectors-cabinet/collectors-cabinet_1986_exterior.png',import.meta.url).href;
mall['206'].eras.past.art.interior=new URL('../assets/mall/collectors-cabinet/collectors-cabinet_1986_interior.png',import.meta.url).href;
mall['206'].eras.future.art.exterior=new URL('../assets/mall/collectors-cabinet/collectors-cabinet_future_exterior.png',import.meta.url).href;
mall['206'].eras.future.art.interior=new URL('../assets/mall/collectors-cabinet/collectors-cabinet_future_interior.png',import.meta.url).href;

mall['207'].eras.past.art.exterior=new URL('../assets/mall/sporting-goods/sporting-goods_1986_exterior.png',import.meta.url).href;
mall['207'].eras.past.art.interior=new URL('../assets/mall/sporting-goods/sporting-goods_1986_interior-phase16.webp',import.meta.url).href;
mall['207'].eras.future.art.exterior=new URL('../assets/mall/sporting-goods/sporting-goods_future_exterior.png',import.meta.url).href;
mall['207'].eras.future.art.interior=new URL('../assets/mall/sporting-goods/sporting-goods_future_interior.png',import.meta.url).href;

mall['208'].eras.past.art.exterior=new URL('../assets/mall/toy-chest/toy-chest_1986_exterior.png',import.meta.url).href;
mall['208'].eras.past.art.interior=new URL('../assets/mall/toy-chest/toy-chest_1986_interior_phase16.webp',import.meta.url).href;
mall['208'].eras.future.art.exterior=new URL('../assets/mall/toy-chest/toy-chest_future_exterior.png',import.meta.url).href;
mall['208'].eras.future.art.interior=new URL('../assets/mall/toy-chest/toy-chest_future_interior-phase16.webp',import.meta.url).href;

mall['209'].eras.past.art.exterior=new URL('../assets/mall/cosmic-comics/cosmic-comics_1986_exterior.png',import.meta.url).href;
mall['209'].eras.past.art.interior=new URL('../assets/mall/cosmic-comics/cosmic-comics_1986_interior_phase16.webp',import.meta.url).href;
mall['209'].eras.future.art.exterior=new URL('../assets/mall/cosmic-comics/cosmic-comics_future_exterior.png',import.meta.url).href;
mall['209'].eras.future.art.interior=new URL('../assets/mall/cosmic-comics/cosmic-comics_future_interior-phase16.webp',import.meta.url).href;

mall['210'].eras.past.art.exterior=new URL('../assets/mall/paperback-place/paperback-place_1986_exterior.png',import.meta.url).href;
mall['210'].eras.past.art.interior=new URL('../assets/mall/paperback-place/paperback-place_1986_interior_phase16.webp',import.meta.url).href;
mall['210'].eras.future.art.exterior=new URL('../assets/mall/paperback-place/paperback-place_future_exterior.png',import.meta.url).href;
mall['210'].eras.future.art.interior=new URL('../assets/mall/paperback-place/paperback-place_future_interior.png',import.meta.url).href;

mall['211'].eras.past.art.exterior=new URL('../assets/mall/pixel-planet/pixel-planet_1986_exterior-phase16.webp',import.meta.url).href;
mall['211'].eras.past.art.interior=new URL('../assets/mall/pixel-planet/pixel-planet_1986_interior-phase16.webp',import.meta.url).href;
mall['211'].eras.future.art.exterior=new URL('../assets/mall/pixel-planet/pixel-planet_future_exterior-phase16.webp',import.meta.url).href;
mall['211'].eras.future.art.interior=new URL('../assets/mall/pixel-planet/pixel-planet_future_interior-phase16.webp',import.meta.url).href;

mall['212'].eras.past.art.exterior=new URL('../assets/mall/diamond-dugout/diamond-dugout_1986_exterior.png',import.meta.url).href;
mall['212'].eras.past.art.interior=new URL('../assets/mall/diamond-dugout/diamond-dugout_1986_interior-phase16.webp',import.meta.url).href;
mall['212'].eras.future.art.exterior=new URL('../assets/mall/diamond-dugout/diamond-dugout_future_exterior-phase16.webp',import.meta.url).href;
mall['212'].eras.future.art.interior=new URL('../assets/mall/diamond-dugout/diamond-dugout_future_interior-phase16.webp',import.meta.url).href;

mall['213'].eras.past.art.exterior=new URL('../assets/mall/model-makers/model-makers_1986_exterior-phase17.webp',import.meta.url).href;
mall['213'].eras.past.art.interior=new URL('../assets/mall/model-makers/model-makers_1986_interior-phase17.webp',import.meta.url).href;
mall['213'].eras.future.art.exterior=new URL('../assets/mall/model-makers/model-makers_future_exterior.png',import.meta.url).href;
mall['213'].eras.future.art.interior=new URL('../assets/mall/model-makers/model-makers_future_interior-phase17.webp',import.meta.url).href;

mall['214'].eras.past.art.exterior=new URL('../assets/mall/arts-crafts/arts-crafts_1986_exterior.png',import.meta.url).href;
mall['214'].eras.past.art.interior=new URL('../assets/mall/arts-crafts/arts-crafts_1986_interior.png',import.meta.url).href;
mall['214'].eras.future.art.exterior=new URL('../assets/mall/arts-crafts/arts-crafts_future_exterior.png',import.meta.url).href;
mall['214'].eras.future.art.interior=new URL('../assets/mall/arts-crafts/arts-crafts_future_interior.png',import.meta.url).href;

mall['215'].eras.past.art.exterior=new URL('../assets/mall/little-sprouts/little-sprouts_1986_exterior.png',import.meta.url).href;
mall['215'].eras.past.art.interior=new URL('../assets/mall/little-sprouts/little-sprouts_1986_interior.png',import.meta.url).href;
mall['215'].eras.future.art.exterior=new URL('../assets/mall/little-sprouts/little-sprouts_future_exterior.png',import.meta.url).href;
mall['215'].eras.future.art.interior=new URL('../assets/mall/little-sprouts/little-sprouts_future_interior.png',import.meta.url).href;

mall['216'].eras.past.art.exterior=new URL('../assets/mall/computer-connection/computer-connection_1986_exterior-phase16.webp',import.meta.url).href;
mall['216'].eras.past.art.interior=new URL('../assets/mall/computer-connection/computer-connection_1986_interior-phase16.webp',import.meta.url).href;
mall['216'].eras.future.art.exterior=new URL('../assets/mall/computer-connection/computer-connection_future_exterior-phase16.webp',import.meta.url).href;
mall['216'].eras.future.art.interior=new URL('../assets/mall/computer-connection/computer-connection_future_interior-phase16.webp',import.meta.url).href;

mall['217'].eras.past.art.exterior=new URL('../assets/mall/waterbed-gallery/waterbed-gallery_1986_exterior.png',import.meta.url).href;
mall['217'].eras.past.art.interior=new URL('../assets/mall/waterbed-gallery/waterbed-gallery_1986_interior.png',import.meta.url).href;
mall['217'].eras.future.art.exterior=new URL('../assets/mall/waterbed-gallery/waterbed-gallery_future_exterior.png',import.meta.url).href;
mall['217'].eras.future.art.interior=new URL('../assets/mall/waterbed-gallery/waterbed-gallery_future_interior.png',import.meta.url).href;

mall['218'].eras.past.art.exterior=new URL('../assets/mall/sugar-swirl/sugar-swirl_1986_exterior.png',import.meta.url).href;
mall['218'].eras.past.art.interior=new URL('../assets/mall/sugar-swirl/sugar-swirl_1986_interior.png',import.meta.url).href;
mall['218'].eras.future.art.exterior=new URL('../assets/mall/sugar-swirl/sugar-swirl_future_exterior.png',import.meta.url).href;
mall['218'].eras.future.art.interior=new URL('../assets/mall/sugar-swirl/sugar-swirl_future_interior.png',import.meta.url).href;

mall['219'].eras.past.art.exterior=new URL('../assets/mall/gifts-novelties/gifts-novelties_1986_exterior.png',import.meta.url).href;
mall['219'].eras.past.art.interior=new URL('../assets/mall/gifts-novelties/gifts-novelties_1986_interior.png',import.meta.url).href;
mall['219'].eras.future.art.exterior=new URL('../assets/mall/gifts-novelties/gifts-novelties_future_exterior.png',import.meta.url).href;
mall['219'].eras.future.art.interior=new URL('../assets/mall/gifts-novelties/gifts-novelties_future_interior.png',import.meta.url).href;

mall['220'].eras.past.art.exterior=new URL('../assets/mall/watches-accessories/watches-accessories_1986_exterior.png',import.meta.url).href;
mall['220'].eras.past.art.interior=new URL('../assets/mall/watches-accessories/watches-accessories_1986_interior.png',import.meta.url).href;
mall['220'].eras.future.art.exterior=new URL('../assets/mall/watches-accessories/watches-accessories_future_exterior.png',import.meta.url).href;
mall['220'].eras.future.art.interior=new URL('../assets/mall/watches-accessories/watches-accessories_future_interior.png',import.meta.url).href;

mall.department.eras.past.art.exterior=new URL('../assets/mall/department-store/department-store_1986_exterior.png',import.meta.url).href;
mall.department.eras.past.art.interior=new URL('../assets/mall/department-store/department-store_1986_interior.png',import.meta.url).href;
mall.department.eras.future.art.exterior=new URL('../assets/mall/department-store/department-store_future_exterior.png',import.meta.url).href;
mall.department.eras.future.art.interior=new URL('../assets/mall/department-store/department-store_future_interior.png',import.meta.url).href;

mall.supermarket.eras.past.art.exterior=new URL('../assets/mall/supermarket/supermarket_1986_exterior.png',import.meta.url).href;
mall.supermarket.eras.past.art.interior=new URL('../assets/mall/supermarket/supermarket_1986_interior.png',import.meta.url).href;
mall.supermarket.eras.future.art.exterior=new URL('../assets/mall/supermarket/supermarket_future_exterior.png',import.meta.url).href;
mall.supermarket.eras.future.art.interior=new URL('../assets/mall/supermarket/supermarket_future_interior.png',import.meta.url).href;

mall.burger.eras.past.art.exterior=new URL('../assets/mall/burger-junction/burger-junction_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall.burger.eras.past.art.interior=new URL('../assets/mall/burger-junction/burger-junction_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall.burger.eras.future.art.exterior=new URL('../assets/mall/burger-junction/burger-junction_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall.burger.eras.future.art.interior=new URL('../assets/mall/burger-junction/burger-junction_future_interior.webp?v=phase4-2',import.meta.url).href;

mall.citrus.eras.past.art.exterior=new URL('../assets/mall/citrus-sunshine/citrus-sunshine_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall.citrus.eras.past.art.interior=new URL('../assets/mall/citrus-sunshine/citrus-sunshine_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall.citrus.eras.future.art.exterior=new URL('../assets/mall/citrus-sunshine/citrus-sunshine_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall.citrus.eras.future.art.interior=new URL('../assets/mall/citrus-sunshine/citrus-sunshine_future_interior.webp?v=phase4-2',import.meta.url).href;

mall.pizza.eras.past.art.exterior=new URL('../assets/mall/pizza-palace/pizza-palace_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall.pizza.eras.past.art.interior=new URL('../assets/mall/pizza-palace/pizza-palace_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall.pizza.eras.future.art.exterior=new URL('../assets/mall/pizza-palace/pizza-palace_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall.pizza.eras.future.art.interior=new URL('../assets/mall/pizza-palace/pizza-palace_future_interior.webp?v=phase4-2',import.meta.url).href;
mall.taco.eras.past.art.exterior=new URL('../assets/mall/taco-counter/taco-counter_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall.taco.eras.past.art.interior=new URL('../assets/mall/taco-counter/taco-counter_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall.taco.eras.future.art.exterior=new URL('../assets/mall/taco-counter/taco-counter_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall.taco.eras.future.art.interior=new URL('../assets/mall/taco-counter/taco-counter_future_interior.webp?v=phase4-2',import.meta.url).href;
mall.kitchen.eras.past.art.exterior=new URL('../assets/mall/golden-lantern-kitchen/golden-lantern-kitchen_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall.kitchen.eras.past.art.interior=new URL('../assets/mall/golden-lantern-kitchen/golden-lantern-kitchen_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall.kitchen.eras.future.art.exterior=new URL('../assets/mall/golden-lantern-kitchen/golden-lantern-kitchen_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall.kitchen.eras.future.art.interior=new URL('../assets/mall/golden-lantern-kitchen/golden-lantern-kitchen_future_interior.webp?v=phase4-2',import.meta.url).href;
mall.sandwich.eras.past.art.exterior=new URL('../assets/mall/sandwich-counter/sandwich-counter_1986_exterior.webp?v=phase4-2',import.meta.url).href;
mall.sandwich.eras.past.art.interior=new URL('../assets/mall/sandwich-counter/sandwich-counter_1986_interior.webp?v=phase4-2',import.meta.url).href;
mall.sandwich.eras.future.art.exterior=new URL('../assets/mall/sandwich-counter/sandwich-counter_future_exterior.webp?v=phase4-2',import.meta.url).href;
mall.sandwich.eras.future.art.interior=new URL('../assets/mall/sandwich-counter/sandwich-counter_future_interior.webp?v=phase4-2',import.meta.url).href;
mall['east1-0'].eras.past.art.exterior=new URL('../assets/mall/east-storefront-block-1/east-storefront-block-1_1986_exterior.png',import.meta.url).href;
mall['east1-0'].eras.future.art.exterior=new URL('../assets/mall/east-storefront-block-1/east-storefront-block-1_future_exterior.png',import.meta.url).href;
mall['east1-1'].eras.past.art.exterior=new URL('../assets/mall/east-storefront-block-2/east-storefront-block-2_1986_exterior.png',import.meta.url).href;
mall['east1-1'].eras.future.art.exterior=new URL('../assets/mall/east-storefront-block-2/east-storefront-block-2_future_exterior.png',import.meta.url).href;
mall['west1-0'].eras.past.art.exterior=new URL('../assets/mall/west-storefront-block-1/west-storefront-block-1_1986_exterior.png',import.meta.url).href;
mall['west1-0'].eras.future.art.exterior=new URL('../assets/mall/west-storefront-block-1/west-storefront-block-1_future_exterior.png',import.meta.url).href;
mall['west1-1'].eras.past.art.exterior=new URL('../assets/mall/west-storefront-block-2/west-storefront-block-2_1986_exterior.png',import.meta.url).href;
mall['west1-1'].eras.future.art.exterior=new URL('../assets/mall/west-storefront-block-2/west-storefront-block-2_future_exterior.png',import.meta.url).href;

// The opening uses the same Food Court layout and counters as the explorable mall.
opening[5].art=mall.food.eras.future.art.exterior;
mall.corridor2.eras.past.art.exterior=new URL('../assets/mall/employee-corridor/employee-corridor_1986.webp',import.meta.url).href;
mall.corridor2.eras.future.art.exterior=new URL('../assets/mall/employee-corridor/employee-corridor_future.webp',import.meta.url).href;
const upperAttractions=['cinema','arcade','rink'];
const upperScenes=['balcony','service2','west2','west2-0','west2-1','east2','east2-0','east2-1',...upperAttractions];
const upperArt=(id,view)=>new URL('../assets/mall/upper-floor/'+id+'-'+view+'.webp',import.meta.url).href;
for(const id of upperScenes){
 for(const era of ['past','future']){
  const art=mall[id].eras[era].art;
  art.exterior=upperArt(id,era+'-exterior');
  if(upperAttractions.includes(id))art.interior=upperArt(id,era+'-interior');
 }
}
mall.rink.eras.past.art.exterior=upperArt('rink','past-exterior-arcade');
mall.rink.eras.future.art.exterior=upperArt('rink','future-exterior-arcade');
for(const id of ['westescalator','eastescalator']){
 for(const era of ['past','future'])mall[id].eras[era].art.upper=upperArt(id,era+'-upper');
}
for(const id of [...retail[1].map((_,i)=>String(201+i)),...upperAttractions,'restrooms2']){
 mall[id].eras.future.art.restoration={cleaned:{interior:upperArt(id,'cleaned')}};
}
for(const scene of opening.filter(scene=>!scene.art)){
 const era=['arrival','pastCorridor','pastBalcony','pastFood','sample'].includes(scene.stage)?'past':'future';
 scene.art=mall[scene.location].eras[era].art[scene.stage==='sample'?'interior':'exterior']
  ||mall.atrium.eras[era].art.exterior;
}

mall['109'].eras.future.art.restoration={
 cleaned:{interior:new URL('../assets/mall/camera-corner/camera-corner_future_cleaned.webp',import.meta.url).href},
 repaired:{interior:new URL('../assets/mall/camera-corner/camera-corner_future_repaired.webp',import.meta.url).href}
};

// Phase 6 artwork from the existing western storefront interiors and public restroom approaches.
mall['101'].eras.future.art.restoration={};
mall['101'].eras.future.art.restoration.cleaned={interior:new URL('../assets/mall/marigold-fashions/101_cleaned.webp',import.meta.url).href};
mall['101'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/marigold-fashions/101_repaired.webp',import.meta.url).href};
mall['102'].eras.future.art.restoration={};
mall['102'].eras.future.art.restoration.cleaned={interior:new URL('../assets/mall/walkaway-shoes/102_cleaned.webp',import.meta.url).href};
mall['102'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/walkaway-shoes/102_repaired.webp',import.meta.url).href};
mall['103'].eras.future.art.restoration={};
mall['103'].eras.future.art.restoration.cleaned={interior:new URL('../assets/mall/hats-things/103_cleaned.webp',import.meta.url).href};
mall['103'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/hats-things/103_repaired.webp',import.meta.url).href};
mall['104'].eras.future.art.restoration={};
mall['104'].eras.future.art.restoration.cleaned={interior:new URL('../assets/mall/mens-fashion/104_cleaned_phase12.webp',import.meta.url).href};
mall['104'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/mens-fashion/104_repaired.webp',import.meta.url).href};
mall['105'].eras.future.art.restoration={};
mall['105'].eras.future.art.restoration.cleaned={interior:new URL('../assets/mall/pink-willow-boutique/105_cleaned.webp',import.meta.url).href};
mall['105'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/pink-willow-boutique/105_repaired.webp',import.meta.url).href};
mall['106'].eras.future.art.restoration={};
mall['106'].eras.future.art.restoration.cleaned={interior:new URL('../assets/mall/sunnyside-hardware/106_cleaned.webp',import.meta.url).href};
mall['106'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/sunnyside-hardware/106_repaired.webp',import.meta.url).href};
mall['107'].eras.future.art.restoration={};
mall['107'].eras.future.art.restoration.cleaned={interior:new URL('../assets/mall/copper-nickel-pawn/107_cleaned.webp',import.meta.url).href};
mall['107'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/copper-nickel-pawn/107_repaired.webp',import.meta.url).href};
mall['108'].eras.future.art.restoration={};
mall['108'].eras.future.art.restoration.cleaned={interior:new URL('../assets/mall/acre-gold-silver/108_cleaned.webp',import.meta.url).href};
mall['108'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/acre-gold-silver/108_repaired.webp',import.meta.url).href};
mall['109'].eras.future.art.restoration.dormitory={interior:new URL('../assets/mall/camera-corner/109_dormitory.webp',import.meta.url).href};
mall['109'].eras.future.art.restoration.garden={interior:new URL('../assets/mall/camera-corner/109_garden.webp',import.meta.url).href};
mall['109'].eras.future.art.restoration.kitchen={interior:new URL('../assets/mall/camera-corner/109_kitchen.webp',import.meta.url).href};
mall['109'].eras.future.art.restoration.recreation={interior:new URL('../assets/mall/camera-corner/109_recreation.webp',import.meta.url).href};
mall['109'].eras.future.art.restoration.residential={interior:new URL('../assets/mall/camera-corner/109_residential.webp',import.meta.url).href};
mall['109'].eras.future.art.restoration.security={interior:new URL('../assets/mall/camera-corner/109_security.webp',import.meta.url).href};
mall['109'].eras.future.art.restoration.storage={interior:new URL('../assets/mall/camera-corner/109_storage.webp',import.meta.url).href};
mall['109'].eras.future.art.restoration.workshop={interior:new URL('../assets/mall/camera-corner/109_workshop.webp',import.meta.url).href};
mall['110'].eras.future.art.restoration={};
mall['110'].eras.future.art.restoration.cleaned={interior:new URL('../assets/mall/electrical-supply/110_cleaned.webp',import.meta.url).href};
mall['110'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/electrical-supply/110_repaired.webp',import.meta.url).href};
mall.restrooms1.eras.future.art.interior=new URL('../assets/mall/restrooms/restrooms1_future.webp',import.meta.url).href;
mall.restrooms1.eras.past.art.interior=new URL('../assets/mall/restrooms/restrooms1_past.webp',import.meta.url).href;
mall.restrooms2.eras.future.art.exterior=new URL('../assets/mall/restrooms/restrooms_future_exterior.webp',import.meta.url).href;
mall.restrooms2.eras.past.art.exterior=new URL('../assets/mall/restrooms/restrooms_1986_exterior.webp',import.meta.url).href;
mall.restrooms2.eras.future.art.interior=new URL('../assets/mall/restrooms/restrooms2_future.webp',import.meta.url).href;
mall.restrooms2.eras.past.art.interior=new URL('../assets/mall/restrooms/restrooms2_past.webp',import.meta.url).href;

for(const id of ['restrooms1','restrooms2'])for(const era of ['future','past'])mall[id].eras[era].interior=mall[id].eras[era].description;

for(const [id,folder,view] of [
 ['111','velvet-jewel','interior'],['112','sunglasses-accessories','interior'],
 ['113','needle-groove-records','interior'],['114','hobby-workshop','interior'],
 ['115','paper-prose-books','interior'],['116','health-beauty','interior'],
 ['117','sunnyside-pharmacy','interior'],['118','greenhouse','interior'],
 ['119','home-furnishings','interior'],['120','household-essentials','interior'],
 ['department','department-store','interior'],['supermarket','supermarket','interior'],
 ['food','food-court','exterior'],['docks','loading-docks','exterior'],
 ['restrooms1','restrooms','interior'],['burger','burger-junction','interior'],
 ['citrus','citrus-sunshine','interior'],['pizza','pizza-palace','interior'],
 ['taco','taco-counter','interior'],['kitchen','golden-lantern-kitchen','interior'],
 ['sandwich','sandwich-counter','interior']
]){
 const art=mall[id].eras.future.art;
 art.restoration??={};
 art.restoration.cleaned={[view]:new URL('../assets/mall/'+folder+'/'+id+'_cleaned.webp',import.meta.url).href};
}
// Phase 16 fictional-brand artwork variants.
mall['202'].eras.future.art.restoration.cleaned.interior=new URL('../assets/mall/upper-floor/202-cleaned-phase16.webp',import.meta.url).href;
mall['204'].eras.future.art.restoration.cleaned.interior=new URL('../assets/mall/upper-floor/204-cleaned-phase16.webp',import.meta.url).href;
mall['207'].eras.future.art.restoration.cleaned.interior=new URL('../assets/mall/upper-floor/207-cleaned-phase16.webp',import.meta.url).href;
mall['209'].eras.future.art.restoration.cleaned.interior=new URL('../assets/mall/upper-floor/209-cleaned-phase16.webp',import.meta.url).href;
mall['211'].eras.future.art.restoration.cleaned.interior=new URL('../assets/mall/upper-floor/211-cleaned-phase16.webp',import.meta.url).href;
mall['east2-0'].eras.past.art.exterior=new URL('../assets/mall/upper-floor/east2-0-past-exterior-phase16.webp',import.meta.url).href;
mall['west2-0'].eras.future.art.exterior=new URL('../assets/mall/upper-floor/west2-0-future-exterior-phase16.webp',import.meta.url).href;
mall['west2-0'].eras.past.art.exterior=new URL('../assets/mall/upper-floor/west2-0-past-exterior-phase16.webp',import.meta.url).href;

// Future common-area cleaning views preserve the original vantage points.
const cleanCommonViews={
 'entrance':{exterior:new URL('../assets/mall/cleaned-common/entrance.webp',import.meta.url).href},
 'atrium':{exterior:new URL('../assets/mall/cleaned-common/atrium.webp',import.meta.url).href},
 'fountain':{exterior:new URL('../assets/mall/cleaned-common/fountain.webp',import.meta.url).href},
 'west1':{exterior:new URL('../assets/mall/cleaned-common/west1.webp',import.meta.url).href},
 'east1':{exterior:new URL('../assets/mall/cleaned-common/east1.webp',import.meta.url).href},
 'west1-0':{exterior:new URL('../assets/mall/cleaned-common/west1-0.webp',import.meta.url).href},
 'west1-1':{exterior:new URL('../assets/mall/cleaned-common/west1-1.webp',import.meta.url).href},
 'east1-0':{exterior:new URL('../assets/mall/cleaned-common/east1-0.webp',import.meta.url).href},
 'east1-1':{exterior:new URL('../assets/mall/cleaned-common/east1-1.webp',import.meta.url).href},
 'service':{exterior:new URL('../assets/mall/service-corridor/service-corridor_cleaned_workshop.webp',import.meta.url).href},
 'maintenance':{exterior:new URL('../assets/mall/cleaned-common/maintenance.webp',import.meta.url).href},
 'balcony':{exterior:new URL('../assets/mall/cleaned-common/balcony.webp',import.meta.url).href},
 'west2':{exterior:new URL('../assets/mall/cleaned-common/west2.webp',import.meta.url).href},
 'east2':{exterior:new URL('../assets/mall/cleaned-common/east2.webp',import.meta.url).href},
 'west2-0':{exterior:new URL('../assets/mall/cleaned-common/west2-0.webp',import.meta.url).href},
 'west2-1':{exterior:new URL('../assets/mall/cleaned-common/west2-1.webp',import.meta.url).href},
 'east2-0':{exterior:new URL('../assets/mall/cleaned-common/east2-0.webp',import.meta.url).href},
 'east2-1':{exterior:new URL('../assets/mall/cleaned-common/east2-1.webp',import.meta.url).href},
 'service2':{exterior:new URL('../assets/mall/cleaned-common/service2.webp',import.meta.url).href},
 'corridor2':{exterior:new URL('../assets/mall/cleaned-common/corridor2.webp',import.meta.url).href},
 'westescalator':{exterior:new URL('../assets/mall/cleaned-common/westescalator.webp',import.meta.url).href,upper:new URL('../assets/mall/cleaned-common/westescalator-upper.webp',import.meta.url).href},
 'eastescalator':{exterior:new URL('../assets/mall/cleaned-common/eastescalator.webp',import.meta.url).href,upper:new URL('../assets/mall/cleaned-common/eastescalator-upper.webp',import.meta.url).href}
};
for(const [id,views] of Object.entries(cleanCommonViews)){
 (mall[id].eras.future.art.restoration??={}).cleaned=views;
}

mall['211'].eras.future.art.restoration.cleared={interior:new URL('../assets/mall/pixel-planet/cleared.webp',import.meta.url).href};

// Dedicated artwork for newly restored numbered stores.
mall['111'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/velvet-jewel/111_repaired.webp',import.meta.url).href};
mall['112'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/sunglasses-accessories/112_repaired.webp',import.meta.url).href};
mall['113'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/needle-groove-records/113_repaired.webp',import.meta.url).href};
mall['114'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/hobby-workshop/114_repaired.webp',import.meta.url).href};
mall['115'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/paper-prose-books/115_repaired.webp',import.meta.url).href};
mall['116'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/health-beauty/116_repaired.webp',import.meta.url).href};
mall['117'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/sunnyside-pharmacy/117_repaired.webp',import.meta.url).href};
mall['118'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/greenhouse/118_repaired.webp',import.meta.url).href};
mall['119'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/home-furnishings/119_repaired.webp',import.meta.url).href};
mall['120'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/household-essentials/120_repaired.webp',import.meta.url).href};
mall['201'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/201_repaired.webp',import.meta.url).href};
mall['202'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/202_repaired.webp',import.meta.url).href};
mall['203'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/203_repaired.webp',import.meta.url).href};
mall['204'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/204_repaired.webp',import.meta.url).href};
mall['205'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/205_repaired.webp',import.meta.url).href};
mall['206'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/206_repaired.webp',import.meta.url).href};
mall['207'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/207_repaired.webp',import.meta.url).href};
mall['208'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/208_repaired.webp',import.meta.url).href};
mall['209'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/209_repaired.webp',import.meta.url).href};
mall['210'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/210_repaired.webp',import.meta.url).href};
mall['212'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/212_repaired.webp',import.meta.url).href};
mall['213'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/213_repaired.webp',import.meta.url).href};
mall['214'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/214_repaired.webp',import.meta.url).href};
mall['215'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/215_repaired.webp',import.meta.url).href};
mall['216'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/216_repaired.webp',import.meta.url).href};
mall['217'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/217_repaired.webp',import.meta.url).href};
mall['218'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/218_repaired.webp',import.meta.url).href};
mall['219'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/219_repaired.webp',import.meta.url).href};
mall['220'].eras.future.art.restoration.repaired={interior:new URL('../assets/mall/upper-floor/220_repaired.webp',import.meta.url).href};

// The three commissioned views share storefront geometry for each bank.
for(const id of ['west2-0','west2-1','east2-0','east2-1']){
 const past=mall[id].eras.past.art;
 const future=mall[id].eras.future.art;
 past.exterior=new URL('../assets/mall/consolidation/'+id+'-past.webp',import.meta.url).href;
 future.exterior=new URL('../assets/mall/consolidation/'+id+'-future.webp',import.meta.url).href;
 future.restoration.cleaned.exterior=new URL('../assets/mall/consolidation/'+id+'-cleaned.webp',import.meta.url).href;
}

const futureAtrium=mall.atrium.eras.future.art;
futureAtrium.exterior=new URL('../assets/mall/consolidation/atrium-future.webp',import.meta.url).href;
futureAtrium.restoration.cleaned.exterior=new URL('../assets/mall/consolidation/atrium-cleaned.webp',import.meta.url).href;
futureAtrium.restoration.fountain={exterior:new URL('../assets/mall/consolidation/atrium-restored.webp',import.meta.url).href};
opening.find(scene=>scene.location==='atrium').art=futureAtrium.exterior;
