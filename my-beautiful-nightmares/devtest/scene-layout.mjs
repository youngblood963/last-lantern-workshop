// Coordinates are percentages of the complete, uncropped scene image.
export const dollShelf = {
  sprite: [83.1,17.9,10.4,6.29],
  hotspot: [82.3,12.6,12.2,12.4],
};
export const actions = {
  lottie: [38,29,18,61],
  book: [42,60,11,12],
  couch: [4,71,30,17],
  box: [30.5,54,15,19],
  shelf: dollShelf.hotspot,
  flashlight: [45,42,20,18],
  bed: [10,60,32,13],
  jar: [66,48,12.5,21],
  soil: [73,60,16,17],
  knock: [42,34,18,43],
  neighbor: [42,29,21,55],
  elbow: [47.7,42.8,9.7,9.2],
};
// Each exit pairs its travel direction with the visible threshold or open path.
export const exits = {
  street: {
    yard: ['left',[0,15,27,59]],
    porch: ['right',[79,18,21,39]],
  },
  yard: {
    street: ['down',[36,81,33,19]],
    living: ['up',[39,43,24,37]],
    backyard: ['left',[0,49,24,39]],
  },
  living: {
    yard: ['down',[35,83,33,17]],
    bedroom: ['up',[25,9,20,26]],
    basement: ['down',[27,35,17,24]],
    kitchen: ['right',[82,79,18,21]],
  },
  bedroom: { living: ['right',[87,27,13,70]] },
  basement: { living: ['up',[0,0,26,94]] },
  kitchen: {
    living: ['left',[0,76,38,24]],
    backyard: ['up',[35,11,24,42]],
  },
  backyard: {
    yard: ['down',[22,65,22,35]],
    kitchen: ['left',[20,14,18,49]],
  },
  porch: { street: ['down',[25,84,50,16]] },
};

export const shadows = { street:[72,59,11,19], yard:[25,64,11,19], backyard:[44,43,12,24] };
