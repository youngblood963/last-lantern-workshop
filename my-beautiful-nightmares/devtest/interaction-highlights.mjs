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
  bedroom: {shelf:visible('shelf-empty'), flashlight:visible('flashlight'), bed:secret,'env-bedroom-rocking-horse-87-48':embedded('rocking-horse')},
  kitchen: {jar:embedded('jar')},
  backyard: {soil:secret, shadow:secret,'env-backyard-rope-swing-69-40':embedded('rope-swing-seat'),'env-backyard-rope-swing-69-54':embedded('rope-swing-seat')},
  porch: {neighbor:secret, elbow:secret},
  'cemetery-entrance': {toy:visible('toy'), toe:secret},
  graveyard: {grave:visible('grave-filled','grave-open')},
  'cottage-front': {},
  'cottage-rear': {rib:secret, axe:visible('cemetery-axe'),'cottage-toolbox':visible('toolbox'),crowbar:visible('cemetery-crowbar')},
  'burial-grounds':{'fallen-tree':plain},
  'gravedigger-shed':{'shed-opening':plain},
  'gravedigger-shed-interior':{shovel:visible('cemetery-shovel'),'shed-latch':plain},
  'cottage-interior': {
    recipe:embedded('recipe'), tonic:visible('tonic'), teddy:plain,
  },
  mausoleum: {'dark-floor':secret, 'cottage-key':visible('cottage-key'), nightshade:visible('nightshade'), coffin:secret},
  meadow: {hedge:plain, jaw:secret},
  casket: {ointment:visible('ointment'), remains:secret},
  'cathedral-exterior': {'cathedral-soil':secret},
  sacristy: {furnishings:embedded('furnishings'), robes:embedded('robes'), web:secret, 'sacristy-chest':secret,'env-sacristy-book-stack-62-80':embedded('sacristy-books')},
  'cathedral-rooftop': {
    bucket:visible('worm-bucket'), pole:visible('fishing-pole'),
    'roof-flight':plain,
  },
  'moonlit-dock': {'dock-water':secret, 'dock-steps':secret},
  'aerial-lake': {'crow-feather':visible('lake-feather')},
  'under-bridge': {'bridge-flight':plain},
  'cornfield-road': {'dog-bone':visible('farm-dog-bone')},
  'farm-barn': {wheelbarrow:visible('farm-wheelbarrow'), 'gloves-box':visible('item-gloves-box'), silk:secret},
  'farm-porch': {'env-farm-porch-porch-lantern-42-37':embedded('farm-porch-lantern')},
  'farm-backyard': {stick:visible('farm-stick')},
  'farm-interior': {shawl:embedded('shawl')},
  'farm-basement': {
    cabinet:visible('farm-cabinet'),
    'worn-shoes':visible('farm-worn-shoes'), bust:secret, bonnet:visible('farm-bonnet'),
    'farm-window':visible('farm-window-open','farm-window-closed'),
  },
  'farm-woods': {'nest-mirror':secret},
  'factory-woods': {wendigo:secret},
  'factory-parking': {slime:secret},
  'factory-rear': {'empty-bottle':visible('item-empty-bottle')},
  'factory-interior': {cog:visible('item-wooden-cogwheel')},
  'factory-basement': {cabinet:visible('five-cabinet'),glue:visible('item-glue')},
  'ferris-wheel': {wheel:secret,toolbox:visible('item-toolbox')},
  'carousel-rear': {puppet:visible('item-broken-marionette')},
  'marionette-stage': {'stage-teddy':secret,'prop-chain':visible('item-prop-chain'),'winding-crank':visible('item-winding-crank')},
  'six-side': {'env-six-side-wall-lantern-71-29':embedded('castle-side-lantern')},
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
  'box': [34.0, 57.7014, 9.6, 13.5071],
  'jar': [68.3293,54.0039,7.1514,12.793],
  'recipe': [3.125,63.5742,10.1562,6.6406],
  'furnishings': [42.0072,54.9805,43.0288,40.1367],
  'robes': [4.0264,29.0039,16.0457,51.0742],
  'shawl': [0.0,58.9844,17.0673,24.1211],
  'rocking-horse': [86.0, 41.5877, 10.5333, 27.6066],
  'rope-swing-seat': [68.6, 53.3175, 7.0, 2.6066],
  'sacristy-books': [64.5123, 80.5526, 9.1562, 14.559],
  'farm-porch-lantern': [49.9333, 40.1659, 2.6667, 6.0427],
  'castle-side-lantern': [69.1388, 27.6302, 5.0239, 17.9596],
};
