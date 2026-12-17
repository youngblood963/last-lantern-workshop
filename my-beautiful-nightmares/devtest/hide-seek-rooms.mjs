// Percentage rectangles follow the original painted object silhouettes.
// Spectral navigation follows painted architecture, with nonoverlapping native click areas.
export const hideRooms={
 garden:{name:'Enchanted Garden',art:'hide-garden',exits:[['pond','←'],['exterior','→']],spots:[
  ['lantern','Hanging lantern',[16,10,10,20]],['birdhouse','Wooden birdhouse',[27,11,9,15]],
  ['beehive','Hanging beehive',[42,12,9,11]],['statues','Rabbit and cat statues',[47,23,12,17]],
  // The fountain overlaps Lottie's foreground introduction placement.
  ['bench','Garden bench',[20,34,14,16]],
  ['sundial','Stone sundial',[9,50,14,27]],['mushrooms','Mushroom cluster',[21,77,10,15]],
  ['wheelbarrow','Flower-filled wheelbarrow',[73,34,15,24]],['topiary','Spiral topiary',[59,11,12,29]],
  ['watering-can','Watering can',[55,69,11,16]],['flowerpot','Purple flowerpot',[67,67,11,22]],
  ['basket','Wicker basket',[79,68,13,18]],['bridge','Distant stone bridge',[2,25,13,20]]
 ]},
 exterior:{name:'Cottage Exterior',art:'hide-exterior',exits:[['garden','←'],['living','↑']],spots:[
  ['bench','Porch bench',[0,60,20,24]],['shutters','Left cottage shutters',[22,39,12,17]],
  ['boots','Boot rack',[23,58,10,11]],['watering-can','Watering can',[27,69,10,14]],
  ['planter','Hydrangea planter',[34,51,11,18]],['basket','Porch basket',[49,60,10,13]],
  ['window','Upper window',[50,0,11,16]],['birdhouse','Cottage birdhouse',[64,21,10,14]],
  ['mailbox','Ornate mailbox',[59,59,10,36]],['firewood','Stacked firewood',[69,62,10,18]],
  ['barrel','Rain barrel',[79,56,11,25]],['balcony','Cottage balcony',[77,6,19,27]]
 ]},
 pond:{name:'Woodland Pond',art:'hide-pond',exits:[['garden','→']],spots:[
  ['hollow','Hollow tree',[2,18,13,27]],['birdhouse','Woodland birdhouse',[20,10,9,17]],
  ['bridge','Stone footbridge',[32,21,29,24]],['lantern','Path lantern',[78,19,11,18]],
  ['cairn','Stacked stone cairn',[76,39,12,20]],['stump','Tree stump',[80,67,17,25]],
  ['stepping-stones','Stepping stones',[65,68,13,15]],['log','Floating log',[53,45,18,12]],
  ['lily','Water lily and lily pads',[51,57,14,11]],['boat','Wooden rowboat',[24,55,26,24]],
  ['basket','Fishing basket',[12,61,11,16]],['mushrooms','Toadstools',[0,69,12,18]],
  ['reeds','Tall pond reeds',[50,68,10,20]]
 ]},
 living:{name:'Cottage Living Room',art:'hide-living',exits:[['exterior','→'],['bedroom','↑'],['basement','↓']],spots:[
  ['lantern','Standing lantern',[2,30,10,28]],['cellar-door','Cellar hatch',[0,63,19,28]],
  ['clock','Grandfather clock',[21,17,10,32]],['fireplace','Fireplace',[34,40,15,11]],
  ['chair','Velvet armchair',[23,51,21,30]],['painting','Framed landscape',[31,8,14,24]],
  ['chandelier','Chandelier',[45,0,19,17]],['window','Curtained window',[52,18,15,27]],
  ['bookshelf','Bookshelf',[72,17,13,19]],['cabinet','Antique cabinet',[71,49,15,20]],
  ['teapot','Porcelain teapot',[49,60,11,13]],['vase','Flower vase',[57,45,12,15]],
  ['trunk','Antique trunk',[83,70,17,28]]
 ]},
 bedroom:{name:'Cottage Bedroom',art:'hide-bedroom',exits:[['living','↓']],spots:[
  ['wardrobe','Wardrobe',[19,17,14,34]],['toy-chest','Toy chest',[10,52,17,34]],
  ['chandelier','Chandelier',[38,0,18,17]],['mirror','Vanity mirror',[34,34,10,22]],
  ['shelf','Bedroom bookcase',[33,19,12,15]],['window','Window',[48,18,16,31]],
  ['curtains','Bed and window curtains',[66,17,12,31]],['clock','Dresser clock',[83,20,10,16]],
  ['bed','Four-poster bed',[64,49,23,22]],['under-bed','Trunk beneath the bed',[65,72,18,11]],
  ['basket','Laundry basket',[85,72,14,24]],['rocking-horse','Rocking horse',[28,59,14,27]]
 ]},
 basement:{name:'Cottage Basement',art:'hide-basement',exits:[['living','↑']],spots:[
  ['wardrobe','Painted wardrobe',[14,17,16,42]],['pots','Hanging copper pots',[28,0,20,17]],
  ['jars','Shelves of jars',[50,18,14,21]],['fireplace','Basement fireplace',[34,41,13,22]],
  ['trunks','Stacked traveling trunks',[47,42,13,23]],['barrels','Wooden barrels',[60,39,10,24]],
  ['clock','Grandfather clock',[70,10,10,48]],['alcove','Under-stair alcove',[81,30,11,26]],
  ['broom','Broom',[81,56,10,19]],['crate','Wooden crate',[74,76,18,23]],
  ['basket','Apple basket',[33,66,12,21]]
 ]}
};

export const hideExitBounds={garden:{pond:[1,48,8,17],exterior:[88,46,12,15]},exterior:{garden:[2,84,13,14],living:[45,34,13,19]},pond:{garden:[90,40,10,25]},living:{exterior:[87,39,13,20],bedroom:[12,29,9,27],basement:[5,91,14,9]},bedroom:{living:[44,83,15,15]},basement:{living:[84,5,15,20]}};

// Lottie's existing transparent color sprite stands on the foreground pathway.
export const hideIntroBounds=[43,64,10.5,36];
