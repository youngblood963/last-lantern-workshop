import {majorEquipment,majorEquipmentStock} from './major-equipment.mjs';
export const items=Object.create(null);
export const purchaseClasses={
 consumable:'Consumable Supplies',
 installable:'Installable Equipment',
 permanent:'Permanent Equipment'
};
function catalog(category,shop,rows,kind='price'){
 for(const [id,name,dollars,description,properties] of rows)
  items[id]={id,name,category,shop,[kind]:Math.round(dollars*100),description,art:null,purchaseClass:kind==='price'?(category==='Bedding Supplies'||category==='Furnishings'?'installable':'consumable'):null,...properties};
}
catalog('Valuables',null,[
 ['wristwatch','Old Wristwatch',5,'Its ticking stopped long ago.'],
 ['pocket-watch','Pocket Watch',9,'A small watch with a worn chain.'],
 ['bracelet','Silver Bracelet',8,'Tarnished, with the clasp intact.',{jewelry:true}],
 ['camera','Vintage Camera',18,'The shutter still clicks.'],
 ['record','Collectible Record',7,'The sleeve is battered. The vinyl looks clean.'],
 ['coins','Coin Collection',16,'A binder of coins in labeled sleeves.',{jewelry:true}],
 ['wedding-band','Gold Wedding Band',20,'A plain gold band.',{jewelry:true}],
 ['guitar','Electric Guitar',30,'Rust on the strings. The body and neck are sound.'],
 ['baseball-cards','Collectible Baseball Cards',12,'A stack of cards in protective sleeves.'],
 ['necklace','Gold Necklace',45,'The chain has survived the cold.',{jewelry:true}],
 ['diamond-ring','Diamond Ring',65,'A diamond set in a gold band.',{jewelry:true}],
 ['rare-instrument','Rare Musical Instrument',120,'A well-preserved instrument in a hard case.']
],'resale');
catalog('Cleaning Supplies','106',[
 ['cleaning','Cleaning Supplies',3.5,'Supplies for clearing grime and debris.'],
 ['remover','Graffiti Remover',5.5,'Solvent for removing old graffiti.']
]);
// Color identifiers are saved surface finishes, with no merchant stock.
catalog('Paint Finishes',null,[['white','White','#ece9dc'],['cream','Cream','#e1cca3'],['pink','Pastel Pink','#e7adbd'],['turquoise','Turquoise','#55b5a9'],['yellow','Sunshine Yellow','#f2cb58']].map(([id,name,color])=>['paint-'+id,name,0,'Selectable wall finish.',{color}]));
catalog('Construction Supplies','106',[
 ['paint','Paint',13,'One gallon of paint. Choose its color when planning a room finish.'],
 ['brush','Paint Brushes',3.5,'Brushes for applying paint.'],
 ['joint-compound','Joint Compound',4.5,'Patches structural wall damage before painting.'],
 ['lumber','Lumber',5,'Cut boards for patching and building.'],
 ['hardware','Hardware Kit',3.5,'Basic fasteners and fittings.'],
 ['lockset','Lockset',11,'Replacement door lock and associated mounting hardware.'],
 ['glass','Replacement Glass',15,'A pane of clear replacement glass.'],
 ['tools','Basic Tool Kit',20,'Common hand tools for repair work.',{purchaseClass:'permanent'}]
]);
catalog('Electrical Supplies','110',[
 ['bulb','Incandescent Light Bulb',1,'A standard incandescent bulb.'],
 ['bulb-pack','Incandescent Bulbs — 4 Pack',4,'Four standard incandescent bulbs.',{product:'bulb',size:4}],
 ['colored-bulb','Colored Light Bulb',1.5,'A colored bulb for accent lighting.'],
 ['tube','Fluorescent Tube',3.5,'A replacement tube for an overhead fixture.'],
 ['tube-case','Fluorescent Tubes — Commercial Case',85,'Thirty replacement fluorescent tubes.',{product:'tube',size:30}],
 ['tube-pack','Fluorescent Tubes — 10 Pack',30.5,'Ten replacement tubes for overhead lighting. Save $4.50 compared with buying ten individual tubes.',{product:'tube',size:10}],
 ['wire','Electrical Wire',5.5,'A coil of insulated wire.'],
 ['electrical-kit','Electrical Repair Kit',9.5,'Connectors and spare parts for basic repairs.'],
 ['extension','Extension Cord',9,'A grounded power cord.',{purchaseClass:'installable'}],
 ['generator','Portable Generator',350,'A portable source of temporary power.',{purchaseClass:'installable'}]
]);
catalog('Furnishings','department',[['blanket','Blanket',10,'Material required for Residential Tent City.']]);
catalog('Bedding Supplies','department',[
 ['sleeping-bag','Basic Sleeping Bag',17,'Place in any cleaned future location for +1 community Bedding.',{capacity:1}],
 ['insulated-bag','Insulated Sleeping Bag',26,'Place in a cleaned future location for +1 community Bedding.',{capacity:1}],
 ['double-bag','Double Sleeping Bag',35,'Place in any cleaned future location for +2 community Bedding.',{capacity:2}],
 ['small-tent','Small Tent',45,'Place in any cleaned future location for +2 community Bedding and +1 Warmth.',{capacity:2,warmth:1}],
 ['family-tent','Family Tent',80,'Place in any cleaned future location for +4 community Bedding and +2 Warmth.',{capacity:4,warmth:2}],
 ['cot','Folding Cot',30,'Place in any cleaned future location for +1 community Bedding.',{capacity:1}]
]);
catalog('Food','supermarket',[
 ['food','Food Supplies',0.5,'One unit of shelf-stable food.'],
 ['food-bundle','Food Supplies — 10 Units',4.5,'Ten units of shelf-stable food.',{product:'food',size:10}]
]);
catalog('Water','supermarket',[
 ['water','Drinking Water',0.5,'One unit of bottled water.'],
 ['water-bundle','Drinking Water — 10 Units',4,'Ten units of bottled water.',{product:'water',size:10}]
]);

export const salvage={
 '111':{finds:['bracelet','wedding-band','necklace','diamond-ring'],description:'A locked display tray survived under the fallen counter.'},
 '113':{finds:['record','guitar'],description:'A guitar case and a sleeve of vinyl lie beneath the collapsed racks.'},
 '109':{finds:['camera'],description:'A camera is tucked away in a padded case.'},
 '206':{finds:['coins','baseball-cards'],description:'You find a coin binder and a sleeve of baseball cards.'},
 department:{finds:['wristwatch','pocket-watch'],description:'Two watches sit in a drawer beneath the old display case.'},
 '201':{finds:['rare-instrument'],description:'A hard case under a counter has kept its instrument dry.'}
};
export const buyers={'107':'Pawnbroker','108':'Jewelry Clerk'};
export const retailers={'106':'Hardware Clerk','110':'Electrical Clerk',department:'Department Store Clerk',supermarket:'Grocery Clerk'};

catalog('Community Supplies','106',[
 ['heater','Portable Heater',25,'Provides +5 Warmth when installed and powered.',{purchaseClass:'installable'}],
 ['planter','Growing Planter',10,'A container for growing crops indoors.',{purchaseClass:'installable'}]
]);
catalog('Community Supplies','department',[
 ['entertainment','Portable Radio',15,'An entertainment item for a living room.',{purchaseClass:'installable'}]
]);
catalog('Community Supplies','supermarket',[
 ['seeds','Vegetable Seeds',1,'Seed for an indoor crop.'],
 ['ingredients','Canned Ingredients',1,'An ingredient for community cooking.']
]);
catalog('Community Supplies',null,[
 ['bed','Standard Bed',0,'A built bed.'],['bunk','Bunk Bed',0,'A built bunk bed.'],['produce','Garden Produce',0,'Harvested ingredients for cooking.']
]);

catalog('Cleaning Supplies','supermarket',[
 ['garbage-bag-pack','Garbage Bags — 10 Pack',2,'Ten bags for removing garbage.',{product:'garbage-bag',size:10}]
]);
catalog('Cleaning Supplies',null,[['garbage-bag','Garbage Bag',0,'One bag for removing garbage.']]);
catalog('Furnishings','department',[['lamp','Floor Lamp',19,'A freestanding lamp.']]);

Object.assign(retailers,{'208':'Toy Clerk','115':'Bookseller','201':'Music Clerk','113':'Record Clerk','202':'Electronics Clerk'});
for(const [shop,rows] of Object.entries({
 '208':[['playing-cards','Deck of Playing Cards',1.5,1],['jigsaw-puzzle','Jigsaw Puzzle',4,1],['board-game','Board Game',10,2],['tabletop-games','Tabletop Game Collection',25,4]],
 '115':[['comic-collection','Comic Book Collection',3.5,1],['paperbacks','Paperback Novel Collection',9,2],['community-books','Community Book Collection',25,4]],
 '201':[['harmonica','Harmonica',9,2],['acoustic-guitar','Acoustic Guitar',70,5],['electronic-keyboard','Electronic Keyboard',120,8,'power']],
 '113':[['cassettes','Cassette Collection',13,2,'cassette'],['vinyl-records','Vinyl Record Collection',18,3,'record']],
 '202':[
  ['cassette-player','Portable Cassette Player',30,3,'battery'],['record-player','Record Player',70,5,'power'],
  ['color-tv','Color Television',200,8,'tv'],['game-console','Video Game Console',150,8,'console'],
  ['battery-pack','Battery Pack',3,0],['game-cartridge','Video Game Cartridge',30,0],
  ['vcr','VCR',270,0,'power'],['vhs-movies','VHS Movie Collection',25,0]
 ]
})){
 catalog('Recreation',shop,rows.map(([id,name,price,happiness,requirement])=>[
  id,name,price,happiness?'Place in a cleaned future room to provide communal happiness.':'Place in the same room as compatible recreation equipment.',
  {purchaseClass:'installable',recreation:true,happiness,requirement}
 ]));
}

retailers['205']='Outfitter';
export const additionalStock={
 '205':['sleeping-bag','insulated-bag','double-bag','blanket','small-tent','family-tent','cot','heater',
  'battery-pack','tools']
};

const supply=(shop,rows,category='Community Supplies')=>catalog(category,shop,rows.map(
 ([id,name,price,description,attributes])=>[id,name,price,description,{...attributes}]));
const future=(id,name,price,reusable=false)=>[id,name,price,'Reserved for a future development phase.',{future:true,purchaseClass:reusable?'installable':'consumable'}];
const reusable={purchaseClass:'installable'};
supply('106',[
 ['pipe','Plumbing Pipe',5,'Consumed with a Plumbing Repair Kit during plumbing repairs.'],
 ['plumbing-kit','Plumbing Repair Kit',11,'Consumed with Plumbing Pipe during plumbing repairs.'],
 ['ceiling-tile','Replacement Ceiling Tiles',11,'Fits the existing ceiling grid in Pixel Planet.'],
 ['flooring','Flooring Materials',25,'Use for either tile or carpet in Pixel Planet.']
]);
Object.assign(items.extension,{name:'Power Strip',description:'Reusable electrical equipment. Additional powered slots are reserved for room customization.',future:true});
Object.assign(items['battery-pack'],{name:'Batteries',description:'Reusable power for compatible portable equipment. Place in the same room as the device.'});
Object.assign(items.bulb,{happiness:1,description:'Install in a powered floor lamp for +1 Happiness.'});
Object.assign(items['colored-bulb'],{happiness:1,description:'Install in a powered floor lamp for +1 Happiness.'});
items.tube.description='Overhead lighting material. Completed and powered overhead lighting adds +1 community Security.';
items.lamp.description='Accepts an incandescent or colored bulb. Requires repaired wiring and a fueled regional generator.';
items.generator.description='Install at a concourse or common-area generator point. Consumes 1 Fuel per operating day.';
for(const [id,warmth,happiness] of [['sleeping-bag',0,0],['insulated-bag',0,0],['double-bag',0,0],['small-tent',1,0],['family-tent',2,0],['cot',0,1]]){
 Object.assign(items[id],{shop:'205',warmth,happiness});
}
const furniture=(shop,rows)=>supply(shop,rows.map(([id,name,price,capacity,happiness])=>[id,name,price,'Place in a cleaned future room.',{...reusable,furnishing:true,capacity,happiness}]),'Furnishings');
const sharedFurniture=[
 ['area-rug','Area Rug',20,0,1],['large-rug','Large Rug',40,0,2],['armchair','Armchair',70,0,2],
 ['sofa','Sofa',130,0,3],['single-bed','Single Bed',90,1,2],['double-bed','Double Bed',130,2,3]
];
furniture('department',sharedFurniture);
furniture('119',[
 ['recliner','Recliner',130,0,2],['sectional','Sectional Sofa',250,0,4],['queen-bed','Queen Bed',180,2,3],
 ['retail-bunk','Bunk Bed',120,2,0],['bookshelf','Bookshelf',35,0,1],['dining-set','Dining Table & Chairs',120,0,2],
 ['coffee-table','Coffee Table',30,0,1],['wall-art','Decorative Wall Art',13,0,1]
]);
const recreation=(shop,rows)=>supply(shop,rows.map(([id,name,price,happiness,requirement])=>[id,name,price,'Place in a cleaned future room for communal recreation.',{...reusable,recreation:true,happiness,requirement}]),'Recreation');
recreation('109',[['photo-album','Photo Album',5,1],['instant-camera','Instant Camera',40,2]]);
recreation('114',[
 ['model-car','Model Car Kit',7,1],['model-airplane','Model Airplane Kit',10,2],['model-train','Model Train Set',60,4,'power'],
 ['rc-car','Remote-Control Car',45,3,'battery'],['craft-kit','Arts & Crafts Kit',13,2],['easel','Painting Easel & Supplies',25,3]
]);
recreation('118',[['decorative-plants','Decorative Plants',9,1]]);
supply('114',[future('glue','Multipurpose Glue',2.5),future('sandpaper','Sandpaper',1.5),future('craft-knife','Craft Knife',4,true),future('model-tools','Model Building Tools',10,true)]);
supply('118',[future('soil','Potting Soil',3.5),future('fertilizer','Fertilizer',4),future('watering-can','Watering Can',7,true),future('garden-tools','Gardening Tool Kit',15,true)]);
for(const id of ['comic-collection','paperbacks','community-books']){
 Object.assign(items[id],{recreation:false,purchaseClass:'consumable',happiness:0,temporaryHappiness:1,
  description:'Purchasing applies +1 community Happiness for the current day immediately.'});
}
supply('115',[
 ['handyman-guide','Home Improvement Guide',10,'Teaches Handyman.',{...reusable,skill:'Handyman'}],
 ['electrical-guide','Practical Electrical Repairs',12,'Teaches Electrician.',{...reusable,skill:'Electrician'}],
 ['plumbing-guide','Home Plumbing Guide',12,'Teaches Plumber.',{...reusable,skill:'Plumber'}],
 ['gardening-guide','Indoor Gardening Guide',10,'Teaches Gardener for future applicable gardening work.',{...reusable,skill:'Gardener'}]
]);
supply('116',[
 ['soap','Soap',0.5,1],['toothpaste','Toothpaste',1.5,1],['shampoo','Shampoo',2.5,2],['hygiene-kit','Hygiene Kit',5,5]
].map(([id,name,price,size])=>[id,name,price,'Adds '+size+' Hygiene to community reserves.',{size,product:'hygiene'}]),'Hygiene');
supply(null,[['hygiene','Hygiene Supplies',0,'Shared Hygiene reserve. Each person needs one unit per day.']],'Hygiene');
supply('117',[
 ['pain-relievers','Pain Relievers',3.5],['cold-medicine','Cold & Flu Medicine',5],['antibiotics','Antibiotics',15],
 ['first-aid','First Aid Kit',10],['vitamins','Vitamins',5],['antiseptic','Antiseptic',3],['bandages','Bandages',2]
].map(args=>future(...args)),'Medical Supplies');
supply('120',[
 ['towels','Towels',5,'Provides 3 community Hygiene.',{size:3,product:'hygiene'}],
 ['detergent','Laundry Detergent',4,'Provides 2 community Hygiene.',{size:2,product:'hygiene'}],
 future('mop','Mop & Bucket',10,true),future('shelves','Storage Shelves',25,true),future('trash-can','Trash Can',8,true)
]);
supply('110',[['fuel','Fuel',8.5,'One generator-day of community fuel.']]);
items.cassettes.happiness=1;
items['vinyl-records'].happiness=1;
Object.assign(buyers,{'111':'Jeweler','109':'Camera Clerk','113':'Record Clerk'});
Object.assign(retailers,Object.fromEntries(['109','114','116','117','118','119','120','burger','citrus','pizza','taco','sandwich','kitchen'].map(id=>[id,'Clerk'])));
for(const shop of ['110','department','208'])additionalStock[shop]=['battery-pack'];
additionalStock['119']=sharedFurniture.map(([id])=>id);
additionalStock['118']=['seeds','planter'];
additionalStock['120']=['cleaning','garbage-bag-pack','battery-pack','blanket','bulb','extension','soap'];

export const restaurantMenus={
 burger:['Burger','Fries','Soda',"Kids’ Meal with Toy",1,1,2,[1,1.5,1.5,2,1,2.5]],
 citrus:['Fruit Cup','Fruit Side','Orangeade','Large Fresh Fruit Smoothie',1,2,1,[1.5,2,2,2.5,1,2.5]],
 pizza:['Pizza Slice','Breadsticks','Fountain Soda','Whole Pizza',4,0,1,[1,1.5,1.5,2,1,3.5]],
 taco:['Taco','Chips','Horchata','Taco Party Pack',3,0,1,[1,1.5,1.5,2,1,2.5]],
 sandwich:['Half Sub','Chips','Iced Tea','Footlong Sub',2,0,1,[2,2.5,2.5,3,1,3.5]],
 kitchen:['Dinner Roll & Chicken','Mashed Potatoes','Lemonade','Family Dinner',4,0,2,[2,2.5,2.5,3,1,7.5]]
};
for(const [shop,[main,side,drink,signature,food,water,happiness,prices]] of Object.entries(restaurantMenus)){
 const menu=[
  [main,1,0,1,prices[0]],[main+' & '+side,2,0,1,prices[1]],[main+' & '+drink,1,1,1,prices[2]],
  [main+' Combo',2,1,1,prices[3]],[drink,0,1,1,prices[4]],[signature,food,water,happiness,prices[5]]
 ];
 supply(shop,menu.map(([name,food,water,temporaryHappiness,price],i)=>[
  shop+'-meal-'+i,name,price,'Purchasing immediately adds the listed supplies and daily Happiness to the community.',
  {meal:{food,water},temporaryHappiness}
 ]),'Prepared Food & Drinks');
}

catalog('Valuables',null,[['salvaged-comic','Collectible Comic',9,'A preserved back issue from an early print run.']],'resale');
salvage['209']={finds:['salvaged-comic'],description:'A bagged back issue survived inside a sealed display drawer.'};
Object.assign(buyers,{'201':'Instrument Buyer','206':'Collectibles Buyer','209':'Comic Buyer'});
Object.assign(retailers,{'204':'Audio Clerk','206':'Collector','207':'Sporting Goods Clerk','209':'Comic Clerk','210':'Bookseller',cinema:'Concession Clerk'});
additionalStock['204']=['battery-pack','entertainment','cassette-player','record-player'];
additionalStock['207']=['small-tent','family-tent','battery-lantern','battery-pack','binoculars'];
additionalStock['208']=['battery-pack'];
additionalStock['209']=['comic-collection'];
export const bookstoreSections=[
 ['comic-collection','paperbacks','community-books'],
 ['handyman-guide','electrical-guide','plumbing-guide','gardening-guide']
];
recreation('204',[
 ['boombox','Boombox',45,3,'battery-media'],['home-stereo','Home Stereo System',130,5,'powered-media'],
 ['deluxe-stereo','Deluxe Stereo System',230,6,'powered-media']
]);
recreation('205',[['battery-lantern','Battery Lantern',13,0,'battery']]);
Object.assign(items['battery-lantern'],{security:1,description:'Place with Batteries for +1 Security without regional power.'});
supply('205',[future('binoculars','Binoculars',25,true)]);
recreation('206',[
 ['trading-cards','Trading Card Collection',5,1],['collectible-figurines','Collectible Figurines',13,1],
 ['vintage-memorabilia','Vintage Memorabilia',20,2]
]);
recreation('207',[
 ['basketball','Basketball',12,1],['football','Football',10,1],['baseball-set','Baseball & Glove Set',20,2],
 ['dartboard','Dartboard Set',15,2],['table-tennis','Table Tennis Set',40,3],
 ['exercise-equipment','Exercise Equipment',70,3],['baseball-bat','Baseball Bat',11,0,'occupied']
]);
Object.assign(items['baseball-bat'],{requirement:null,security:0,description:'Equipment for the Security Checkpoint and Scavenging Operations Center.'});
recreation('209',[['action-figures','Action Figure Collection',9,1]]);
Object.assign(items['jigsaw-puzzle'],{recreation:false,purchaseClass:'consumable',happiness:0,temporaryHappiness:2,
 description:'Purchasing applies +2 community Happiness for the current day immediately.'});
items['board-game'].happiness=3;
const concessions=[
 ['candy-bar','Candy Bar',0.5,1,0,1],['boxed-candy','Box of Candy',1.5,1,0,2],
 ['popcorn','Popcorn',2,2,0,1],['popcorn-combo','Popcorn & Drink Combo',2.5,2,1,1],
 ['movie-snack-bundle','Movie Snack Bundle',3,3,1,2]
];
supply('cinema',concessions.map(([id,name,price,food,water,temporaryHappiness])=>[
 id,name,price,'Purchasing immediately adds the listed supplies and daily Happiness to the community.',{meal:{food,water},temporaryHappiness}
]),'Prepared Food & Drinks');
// Cinema shares the same soft drink listing as Burger Junction.
additionalStock.cinema=['burger-meal-4'];
items['burger-meal-4'].name='Soft Drink';


const dailyRecreation=(id,temporaryHappiness)=>Object.assign(items[id],{
 recreation:false,purchaseClass:'consumable',happiness:0,temporaryHappiness,
 description:'Purchasing applies +'+temporaryHappiness+' community Happiness today immediately.'
});
Object.assign(retailers,{
 '211':'Game Clerk','212':'Baseball Clerk','213':'Model Clerk','214':'Craft Clerk',
 '215':'Little Sprouts Clerk','216':'Computer Clerk','217':'Bedding Clerk','218':'Ice Cream Clerk','219':'Gift Clerk'
});
additionalStock['211']=['game-console','game-cartridge'];
// Electronic Horizons is the directory’s television retailer and already carries the shared TV.
recreation('207',[['baseball','Baseball',3,1]]);
additionalStock['212']=['baseball-bat','baseball','baseball-set'];

recreation('114',[['model-ship','Model Ship Kit',17,3],['miniature-building','Miniature Building Kit',20,3]]);
additionalStock['213']=['model-car','model-airplane','model-train','model-ship','miniature-building','glue','sandpaper','craft-knife','model-tools'];
supply('214',[future('sewing-kit','Sewing Kit',6,true),future('fabric','Fabric',4),future('yarn','Yarn',2.5)]);
recreation('214',[['knitting-kit','Knitting Kit',9,2]]);
additionalStock['214']=['craft-kit','easel','glue','craft-knife'];

additionalStock['215']=['blanket'];
recreation('215',[['stuffed-animal','Stuffed Animal',5,1],['childrens-storybook',"Children’s Storybook",3,1]]);

recreation('216',[
 ['home-computer','Home Computer',250,5,'computer'],
 ['computer-software','Computer Software Collection',25,1,'software']
]);
furniture('216',[['computer-desk','Computer Desk',50,0,1]]);
supply('216',[future('dot-matrix-printer','Dot Matrix Printer',150,true),future('floppy-disks','Floppy Disk Collection',10,true)]);

furniture('217',[['waterbed','Waterbed',150,2,3]]);
Object.assign(items.waterbed,{installWater:10,poweredWarmth:1,
 description:'Install in any cleaned future location with 10 Water. Provides +1 community Warmth when powered. Removing and reinstalling requires a fresh fill.'});

export const specialRestaurants=new Set([...Object.keys(restaurantMenus),'218']);
supply('218',[
 ['Ice Cream Cone',1,1,0,1],['Double Scoop',1.5,2,0,1],['Sundae',1.5,1,0,2],
 ['Milkshake',1.5,1,1,1],['Banana Split',2.5,2,0,2],['Family Ice Cream Tub',3.5,4,0,2]
].map(([name,price,food,water,temporaryHappiness],i)=>[
 '218-meal-'+i,name,price,'Purchasing immediately adds the listed supplies and daily Happiness to the community.',{meal:{food,water},temporaryHappiness}
]),'Prepared Food & Drinks');

recreation('219',[
 ['greeting-card','Greeting Card',1.5,1],['gift-basket','Gift Basket',9,3],
 ['decorative-figurine','Decorative Figurine',10,1],['snow-globe','Snow Globe',10,2],['novelty-lamp','Novelty Lamp',19,2,'power']
]);
additionalStock['219']=['stuffed-animal'];

Object.assign(items,majorEquipment);
for(const [shop,rows] of Object.entries(majorEquipmentStock)){
 additionalStock[shop]=[...new Set([...(additionalStock[shop]||[]),...rows.map(([id])=>id)])];
}
for(const id of ['soil','fertilizer','watering-can','garden-tools'])delete items[id].future;
Object.assign(items.soil,{description:'Potting soil for the Sunnyside Acres indoor greenhouse.'});
Object.assign(items.fertilizer,{description:'Plant nutrient mix for community greenhouse crops.'});
Object.assign(items['watering-can'],{description:'Reusable watering can for greenhouse maintenance.'});
Object.assign(items['garden-tools'],{description:'Reusable gardening tools for the indoor greenhouse.'});
additionalStock['118']=[...new Set([...(additionalStock['118']||[]),'soil','fertilizer','watering-can','garden-tools'])];
buyers['220']='Watch Buyer';

for(const id of ['model-car','model-airplane','model-ship','miniature-building','craft-kit','knitting-kit','childrens-storybook','greeting-card','gift-basket']){
 dailyRecreation(id,items[id].happiness);
}

const salvageTiers=[
 ['Common',50,[
  ['baseball-card','Baseball Card',8,'206'],['silver-round','Silver Round',10,'108'],
  ['transistor-radio','Transistor Radio',12,'204'],['pocket-calculator','Pocket Calculator',12,'204'],
  ['vinyl-record','Vinyl Record',5,'113'],['comic-book','Comic Book',5,'209'],
  ['pocket-compass','Pocket Compass',10],['salvaged-acoustic-guitar','Acoustic Guitar',34,'201']
 ]],
 ['Uncommon',30,[
  ['rookie-card','Rookie Baseball Card',30,'206'],['silver-dollar','Silver Dollar',18,'108'],
  ['salvaged-cassette-player','Portable Cassette Player',34,'204'],['film-lens','Camera Lens',44,'109'],
  ['limited-record','Limited Edition Record',28,'113'],['fountain-pen','Vintage Fountain Pen',27],
  ['collectible-figure','Collectible Action Figure',18,'206'],['salvaged-binoculars','Binoculars',33,'109']
 ]],
 ['Rare',15,[
  ['vintage-card','Vintage Baseball Card',90,'206'],['rare-silver-coin','Rare Silver Coin',85,'108'],
  ['vintage-guitar','Vintage Guitar',150,'201'],['first-pressing','Rare First Pressing',75,'113'],
  ['gold-pocket-watch','Gold Pocket Watch',130,'220']
 ]],
 ['Exceptional',5,[
  ['signed-card','Autographed Baseball Card',135,'206'],['rare-gold-coin','Rare Gold Coin',350,'108'],
  ['signed-guitar','Autographed Guitar',350,'201'],['signed-comic','Signed First Edition Comic',230,'209'],
  ['signed-album','Autographed Album',210,'113']
 ]]
];
const legacySalvage={
 wristwatch:['Common','220'], 'pocket-watch':['Uncommon','220'], bracelet:['Common','108','111'],
 camera:['Uncommon','109'], record:['Common','113'], coins:['Uncommon','108'],
 'wedding-band':['Uncommon','108','111'], guitar:['Uncommon','201'],
 'baseball-cards':['Uncommon','206'], necklace:['Rare','108','111'], 'diamond-ring':['Rare','111'],
 'rare-instrument':['Exceptional','201'], 'salvaged-comic':['Common','209']
};
for(const [id,[rarity,...specialties]] of Object.entries(legacySalvage)){
 Object.assign(items[id],{rarity,specialties});
}
for(const [rarity,,rows] of salvageTiers){
 catalog('Valuables',null,rows.map(([id,name,value,...specialties])=>
  [id,name,value,'A salvaged valuable.',{rarity,specialties}]),'resale');
}
buyers['204']='Audio Equipment Buyer';

export const salvageDistribution=salvageTiers.map(([rarity,percent])=>({
 rarity,percent,items:Object.values(items).filter(item=>item.rarity===rarity)
}));
export function rollSalvage(random=Math.random){
 let roll=Math.min(1-Number.EPSILON,random())*100;
 for(const tier of salvageDistribution){
  if(roll<tier.percent)return tier.items[Math.floor(roll/tier.percent*tier.items.length)];
  roll-=tier.percent;
 }
}

const permanent={purchaseClass:'permanent'};
Object.assign(items.wire,{name:'Spool of Electrical Wire',description:'Reusable wire spool for wiring and ballast work.',...permanent});
Object.assign(items.brush,{name:'Paint Brush Pack',description:'Reusable brushes for painting.',...permanent});
Object.assign(items['ceiling-tile'],{name:'Ceiling Tile Pack',description:'Replacement tiles for compatible ceilings.'});
Object.assign(items.flooring,{name:'Flooring Pack',description:'Universal materials for tile or carpet finishes.'});
supply('106',[
 ['broom-dustpan','Broom & Dustpan',7.5,'Provides +1 daily Hygiene.',permanent],
 ['mop-bucket','Mop & Bucket',13,'Provides +1 daily Hygiene.',permanent],
 ['scrub-brush','Scrub Brush',2.5,'Provides +1 daily Hygiene.',permanent],
 ['plumbing-tools','Plumbing Tool Kit',32,'Reusable tools for plumbing and fixtures.',permanent],
 ['replacement-toilet','Replacement Toilet',65,'Replacement restroom toilet.'],
 ['wax-ring','Wax Ring',2,'Seal for a replacement toilet.'],
 ['replacement-sink','Replacement Sink',35,'Replacement restroom sink.'],
 ['drywall-sheet','Drywall Sheet',6,'Sheet material for damaged walls.'],
 ['lubricant','Lubricant',3.5,'Machine lubricant.'],
 ['drive-belt','Drive Belt',15,'Replacement escalator drive belt.'],
 ['paint-roller-kit','Paint Roller Kit',6.5,'Reduces painting labor by 25%.',permanent],
 ['flooring-tools','Flooring Installation Kit',22,'Reusable tools for fitting flooring.',permanent],
 ['engine-oil','Engine Oil',1.5,'Oil for servicing the Central Generator.'],
 ['oil-filter','Oil Filter',4,'Replacement generator oil filter.'],
 ['fuel-filter','Fuel Filter',4.5,'Replacement generator fuel filter.'],
 ['coolant','Coolant',4.5,'Coolant for the Central Generator.'],
 ['blower-drive-belt','Blower Drive Belt',9,'Replacement HVAC blower belt.'],
 ['duct-sealant','Duct Sealant',5,'Sealant for HVAC ductwork.'],
 ['waterproof-sealant','Waterproof Sealant',5,'Sealant for waterworks and showers.'],
 ['power-drill','Power Drill',35,'Station equipment for the Community Workshop.'],
 ['circular-saw','Circular Saw',65,'Station equipment for the Community Workshop.'],
 ['bench-grinder','Bench Grinder',55,'Station equipment for the Community Workshop.'],
 ['tool-cabinet','Tool Cabinet',85,'Storage for the Community Workshop.'],
 ['socket-wrench-set','Socket & Wrench Set',29.5,'Station equipment for the Community Workshop.'],
 ['fuel-can','Fuel Can',9,'Portable fuel container for scavenging operations.'],
 ['work-gloves','Heavy-Duty Work Gloves',5,'One reusable pair is required for janitorial work. The Scavenging Operations Center requires five additional pairs.'],
 ['storage-crate','Storage Crate',7.5,'Storage for recovered goods.'],
 ['hand-truck','Hand Truck',55,'Equipment for moving recovered goods.'],
 ['dryer-vent-kit','Dryer Vent Kit',9,'Replacement venting for the Community Laundry.']
],'Restoration Supplies');
supply('110',[
 ['ballast','Fluorescent Ballast',12,'Replacement component for fluorescent fixtures.']
],'Electrical Supplies');
supply('202',[
 ['security-camera','Security Camera',180,'Closed-circuit camera for the Security Checkpoint.'],
 ['security-monitor','Security Monitor',165,'Closed-circuit monitor for the Security Checkpoint.'],
 ['projector-lamp','Projector Replacement Lamp',45,'Replacement lamp for the theater projector.']
],'Electrical Supplies');
supply('204',[['audio-cable','Audio Cable',5,'Cable for connecting theater audio equipment.']],'Electrical Supplies');
supply('118',[
 ['irrigation-kit','Irrigation Kit',22,'Watering equipment for the Indoor Greenhouse.'],
 ['planting-tray','Planting Tray',3.5,'Tray for starting greenhouse plants.']
]);
supply('department',[
 ['commercial-dishwasher','Commercial Dishwasher',1400,'Dishwashing equipment for the Communal Kitchen.'],
 ['prep-table','Stainless Steel Prep Table',175,'Work surface for the Communal Kitchen.'],
 ['popcorn-machine','Popcorn Machine',340,'Concession equipment for the movie theater.'],
 ['shower-curtain','Shower Curtain',6,'Curtain for the Community Showers.'],
 ['laundry-basket','Laundry Basket',5,'Basket for the Community Laundry.'],
 ['folding-table','Folding Table',35,'Work surface for the Community Laundry.']
]);
const overlap={
 '106':['ballast','wire','electrical-kit','garbage-bag-pack','tube','heavy-duty-wiring'],
 '202':['wire','electrical-kit'],
 '120':['broom-dustpan','mop-bucket','scrub-brush'],
 supermarket:['garbage-bag-pack','cleaning'],
 '205':['work-gloves','fuel-can'],
 '119':['folding-table','shower-curtain','laundry-basket']
};
for(const [shop,ids] of Object.entries(overlap)){
 additionalStock[shop]=[...new Set([...(additionalStock[shop]||[]),...ids])];
}

Object.assign(items.heater,{poweredWarmth:5});
items['insulated-bag'].shop=null;
additionalStock['205']=additionalStock['205'].filter(id=>id!=='insulated-bag');
supply('205',[['thermal-blanket','Emergency Thermal Blanket',2.5,'Provides +1 community Warmth today.',{dailyResource:'warmth'}]]);
supply('106',[['barricade-supplies','Barricade Supplies',4,'Provides +1 community Security today.',{dailyResource:'security'}]]);
for(const shop of ['207','117','department'])additionalStock[shop]=[...(additionalStock[shop]||[]),'thermal-blanket'];

items['battery-four-pack']={...items['battery-pack'],id:'battery-four-pack',name:'Batteries — 4 Pack',price:1200,product:'battery-pack',size:4};
for(const ids of Object.values(additionalStock)){
 if(ids.includes('battery-pack'))ids.push('battery-four-pack');
 if(ids.includes('bulb'))ids.push('bulb-pack');
 if(ids.includes('tube'))ids.push('tube-case');
}
