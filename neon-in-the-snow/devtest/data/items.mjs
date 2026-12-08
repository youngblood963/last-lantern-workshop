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
 ['wristwatch','Old Wristwatch',20,'Its ticking stopped long ago.'],
 ['pocket-watch','Pocket Watch',25,'A small watch with a worn chain.'],
 ['bracelet','Silver Bracelet',35,'Tarnished, with the clasp intact.',{jewelry:true}],
 ['camera','Vintage Camera',40,'The shutter still clicks.'],
 ['record','Collectible Record',45,'The sleeve is battered. The vinyl looks clean.'],
 ['coins','Coin Collection',50,'A binder of coins in labeled sleeves.',{jewelry:true}],
 ['wedding-band','Gold Wedding Band',60,'A plain gold band.',{jewelry:true}],
 ['guitar','Electric Guitar',65,'Rust on the strings. The body and neck are sound.'],
 ['baseball-cards','Collectible Baseball Cards',75,'A stack of cards in protective sleeves.'],
 ['necklace','Gold Necklace',125,'The chain has survived the cold.',{jewelry:true}],
 ['diamond-ring','Diamond Ring',200,'A diamond set in a gold band.',{jewelry:true}],
 ['rare-instrument','Rare Musical Instrument',350,'A well-preserved instrument in a hard case.']
],'resale');
catalog('Cleaning Supplies','106',[
 ['cleaning','Cleaning Supplies',5,'Supplies for clearing grime and debris.'],
 ['remover','Graffiti Remover',6,'Solvent for removing old graffiti.']
]);
catalog('Construction Supplies','106',[
 ...[['white','White','#ece9dc'],['cream','Cream','#e1cca3'],['pink','Pastel Pink','#e7adbd'],['turquoise','Turquoise','#55b5a9'],['yellow','Sunshine Yellow','#f2cb58']].map(([id,name,color])=>['paint-'+id,name+' Paint',8,'A can of '+name.toLowerCase()+' paint.',{color}]),
 ['brush','Paint Brushes',3,'Brushes for applying paint.'],
 ['joint-compound','Joint Compound',5,'Patches structural wall damage before painting.'],
 ['lumber','Lumber',5,'Cut boards for patching and building.'],
 ['hardware','Hardware Kit',4,'Basic fasteners and fittings.'],
 ['lockset','Lockset',10,'Replacement door lock and associated mounting hardware.'],
 ['glass','Replacement Glass',15,'A pane of clear replacement glass.'],
 ['tools','Basic Tool Kit',20,'Common hand tools for repair work.',{purchaseClass:'permanent'}]
]);
catalog('Electrical Supplies','110',[
 ['bulb','Incandescent Light Bulb',1,'A standard incandescent bulb.'],
 ['colored-bulb','Colored Light Bulb',2,'A colored bulb for accent lighting.'],
 ['tube','Fluorescent Tube',4,'A replacement tube for an overhead fixture.'],
 ['tube-pack','Fluorescent Tubes — 10 Pack',35,'Ten replacement tubes for overhead lighting. Save $5 compared with buying ten individual tubes.',{product:'tube',size:10}],
 ['wire','Electrical Wire',5,'A coil of insulated wire.'],
 ['electrical-kit','Electrical Repair Kit',12,'Connectors and spare parts for basic repairs.'],
 ['extension','Extension Cord',8,'A grounded power cord.',{purchaseClass:'installable'}],
 ['generator','Portable Generator',350,'A portable source of temporary power.',{purchaseClass:'installable'}]
]);
catalog('Furnishings','department',[['blanket','Blanket',8,'A warm blanket.']]);
catalog('Bedding Supplies','department',[
 ['sleeping-bag','Basic Sleeping Bag',15,'Place in any cleaned future location for +1 community Bedding.',{capacity:1}],
 ['insulated-bag','Insulated Sleeping Bag',25,'Place in any cleaned future location for +1 community Bedding and +1 Warmth.',{capacity:1}],
 ['double-bag','Double Sleeping Bag',35,'Place in any cleaned future location for +2 community Bedding.',{capacity:2}],
 ['small-tent','Small Tent',45,'Place in any cleaned future location for +2 community Bedding and +1 Warmth.',{capacity:2,warmth:1}],
 ['family-tent','Family Tent',80,'Place in any cleaned future location for +4 community Bedding and +2 Warmth.',{capacity:4,warmth:2}],
 ['cot','Folding Cot',30,'Place in any cleaned future location for +1 community Bedding.',{capacity:1}]
]);
catalog('Food','supermarket',[
 ['food','Food Supplies',2,'One unit of shelf-stable food.'],
 ['food-bundle','Food Supplies — 10 Units',18,'Ten units of shelf-stable food.',{product:'food',size:10}]
]);
catalog('Water','supermarket',[
 ['water','Drinking Water',.5,'One unit of bottled water.'],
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
 ['heater','Portable Heater',24,'Provides warmth when installed in a cleaned room.',{purchaseClass:'installable'}],
 ['planter','Growing Planter',12,'A container for growing crops indoors.',{purchaseClass:'installable'}]
]);
catalog('Community Supplies','department',[
 ['entertainment','Portable Radio',14,'An entertainment item for a living room.',{purchaseClass:'installable'}]
]);
catalog('Community Supplies','supermarket',[
 ['seeds','Vegetable Seeds',3,'Seed for an indoor crop.'],
 ['ingredients','Canned Ingredients',2,'An ingredient for community cooking.']
]);
catalog('Community Supplies',null,[
 ['bed','Standard Bed',0,'A built bed.'],['bunk','Bunk Bed',0,'A built bunk bed.'],['produce','Garden Produce',0,'Harvested ingredients for cooking.']
]);

catalog('Cleaning Supplies','supermarket',[
 ['garbage-bag-pack','Garbage Bags — 10 Pack',1.99,'Ten bags for removing garbage.',{product:'garbage-bag',size:10}]
]);
catalog('Cleaning Supplies',null,[['garbage-bag','Garbage Bag',0,'One bag for removing garbage.']]);
catalog('Furnishings','department',[['lamp','Floor Lamp',18,'A freestanding lamp.']]);

Object.assign(retailers,{'208':'Toy Clerk','115':'Bookseller','201':'Music Clerk','113':'Record Clerk','202':'Electronics Clerk'});
for(const [shop,rows] of Object.entries({
 '208':[['playing-cards','Deck of Playing Cards',2,1],['jigsaw-puzzle','Jigsaw Puzzle',4,1],['board-game','Board Game',10,2],['tabletop-games','Tabletop Game Collection',25,4]],
 '115':[['comic-collection','Comic Book Collection',3,1],['paperbacks','Paperback Novel Collection',8,2],['community-books','Community Book Collection',25,4]],
 '201':[['harmonica','Harmonica',8,2],['acoustic-guitar','Acoustic Guitar',65,5],['electronic-keyboard','Electronic Keyboard',120,8,'power']],
 '113':[['cassettes','Cassette Collection',10,2,'cassette'],['vinyl-records','Vinyl Record Collection',20,3,'record']],
 '202':[
  ['cassette-player','Portable Cassette Player',30,3,'battery'],['record-player','Record Player',75,5,'power'],
  ['color-tv','Color Television',200,8,'tv'],['game-console','Video Game Console',150,8,'console'],
  ['battery-pack','Battery Pack',3,0],['game-cartridge','Video Game Cartridge',25,0],
  ['vcr','VCR',180,0,'power'],['vhs-movies','VHS Movie Collection',20,0]
 ]
})){
 catalog('Recreation',shop,rows.map(([id,name,price,happiness,requirement])=>[
  id,name,pri