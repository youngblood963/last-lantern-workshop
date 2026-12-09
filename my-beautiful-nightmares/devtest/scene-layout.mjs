// Coordinates are percentages of the complete, uncropped scene image.
export const dollShelf = {
  sprite: [83.1,17.9,10.4,6.29],
  hotspot: [82.3,12.6,12.2,12.4],
};
export const actions = {
  lottie: ['Talk to Lottie','talk',[38,29,18,61],'Lottie is holding a stitched rabbit.'],
  book: ['Examine the old book','hand',[43,61,9,10],'An old book rests on the coffee table.','Examine old book'],
  couch: ['Look beneath the couch','eye',[9,73,25,15],'Something catches the light beneath the couch.'],
  box: ['Examine the storage box','hand',[32,56,12,15],'An old storage box sits beside the shelves.','Examine storage box'],
  shelf: ['Examine the doll shelf','eye',dollShelf.hotspot,'The dolls sit in a row on the shelf.'],
  flashlight: ['Pick Up Flashlight','hand',[47,44,16,15],'A flashlight lies on the chest.','Examine flashlight'],
  bed: ['Look under the bed','eye',[10,60,32,13],'The shadows beneath the bed are too deep to see into.'],
  jar: ['Open the cookie jar','hand',[67,50,10,17],'A cookie jar sits on the kitchen table.','Examine cookie jar'],
  soil: ['Examine the disturbed soil','eye',[73,60,16,17],'The soil between the tree roots looks loose.'],
  knock: ['Knock on the door','hand',[42,34,18,43],'The neighbor’s front door is closed.','Examine door'],
};

// Use visible thresholds, stairs and paths where present. Off-screen rooms
// are reached at the corresponding open edge of the foreground.
export const exits = {
  street: { yard:[0,19,23,39], porch:[81,23,19,30] },
  yard: { street:[41,83,25,17], living:[44,45,12,34], backyard:[0,53,19,33] },
  living: { yard:[36,87,29,13], bedroom:[34,14,12,24], basement:[26,35,14,16], kitchen:[87,82,13,18] },
  bedroom: { living:[93,29,7,68] },
  basement: { living:[0,8,19,86] },
  kitchen: { living:[0,85,28,15], backyard:[39,16,16,31] },
  backyard: { yard:[31,61,13,27], kitchen:[23,21,13,43] },
  porch: { street:[33,82,36,18] },
};

export const shadows = { street:[72,59,11,19], yard:[25,64,11,19], backyard:[44,43,12,24] };
