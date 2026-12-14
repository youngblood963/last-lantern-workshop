// Only environmental interactions are eligible for a glow. New targets start dark.
const visible = (...art) => ({highlight:true, art});
const embedded = mask => ({highlight:true, mask});
const secret = Object.freeze({highlight:false, secret:true});
const plain = Object.freeze({highlight:false});

const scenes = {
  study: {
    'chest-key':visible('chest-key'),
    'study-chest':embedded('study-chest'),
    'broken-bell':visible('broken-bell'), clapper:visible('clapper'),
    'study-opening':visible('study-door-opening'),
  },
  street: {shadow:secret},
  yard: {shadow:secret},
  living: {book:embedded('book'), couch:embedded('couch')},
  basement: {box:embedded('box')},
  bedroom: {shelf:visible('shelf-empty'), flashlight:visible('flashlight'), bed:secret},
  kitchen: {jar:embedded('jar')},
  backyard: {soil:secret, shadow:secret},
  porch: {neighbor:secret, elbow:secret},
  'cemetery-entrance': {toy:visible('toy'), toe:secret},
  graveyard: {grave:visible('grave-filled','grave-open')},
  'cottage-front': {porch:secret},
  'cottage-rear': {rib:secret, crowbar:visible('crowbar')},
  'cottage-interior': {
    recipe:embedded('recipe'), tonic:visible('tonic'), teddy:visible('teddy'),
  },
  mausoleum: {'dark-floor':secret, 'cottage-key':visible('cottage-key'), nightshade:visible('nightshade'), coffin:secret},
  meadow: {hedge:embedded('hedge'), jaw:secret},
  casket: {ointment:visible('ointment'), remains:secret},
  'cathedral-exterior': {'cathedral-soil':secret},
  sacristy: {furnishings:embedded('furnishings'), robes:embedded('robes'), web:secret, 'sacristy-chest':secret},
  'cathedral-rooftop': {
    bucket:visible('worm-bucket'), pole:visible('fishing-pole'),
    'roof-flight':plain,
  },
  'moonlit-dock': {'dock-water':secret, 'dock-steps':secret},
  'aerial-lake': {'crow-feather':visible('lake-feather')},
  'under-bridge': {'bridge-flight':plain},
  'cornfield-road': {'dog-bone':visible('farm-dog-bone')},
  'farm-barn': {wheelbarrow:visible('farm-wheelbarrow'), 'work-gloves':visible('farm-work-gloves'), silk:secret},
  'farm-backyard': {stick:visible('farm-stick')},
  'farm-interior': {shawl:embedded('shawl')},
  'farm-basement': {
    cabinet:visible('farm-cabinet','farm-cabinet-open','farm-cabinet-broken'),
    'worn-shoes':visible('farm-worn-shoes'), bust:secret, bonnet:visible('farm-bonnet'),
    'farm-window':visible('farm-window-open','farm-window-closed'),
  },
  'farm-woods': {'nest-mirror':secret},
};

export function interactionHighlight(room, target, {wolfRevealed, trollRevealed, dollRecruited} = {}) {
  if ((target === 'wolf' && !wolfRevealed) || (target === 'troll' && !trollRevealed) ||
      (target === 'shelf' && !dollRecruited)) return secret;
  return scenes[room]?.[target] ?? plain;
}

// Alpha contours traced from the existing background artwork.
export const highlightMasks = {
  'study-chest': [62.0192,42.9688,17.0673,27.1484],
  'book': [42.1274,62.207,8.3534,6.0547],
  'couch': [6.9712,45.0195,31.0697,43.0664],
  'box': [41.5865,55.957,13.4615,13.4766],
  'jar': [68.3293,54.0039,7.1514,12.793],
  'recipe': [3.125,63.5742,10.1562,6.6406],
  'hedge': [39.0024,1.9531,60.9976,72.0703],
  'furnishings': [42.0072,54.9805,43.0288,40.1367],
  'robes': [4.0264,29.0039,16.0457,51.0742],
  'shawl': [0.0,58.9844,17.0673,24.1211],
};
