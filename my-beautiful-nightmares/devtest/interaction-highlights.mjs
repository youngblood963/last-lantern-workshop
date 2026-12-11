// Reviewed target classifications are scoped to a scene. New targets start dark.
const visible = (...art) => ({highlight:true, art});
const embedded = mask => ({highlight:true, mask});
const secret = Object.freeze({highlight:false, secret:true});
const plain = Object.freeze({highlight:false});

const scenes = {
  study: {
    'study-lottie':visible('lottie'), 'chest-key':visible('chest-key'),
    mumbles:visible('mumbles'), 'study-chest':embedded('study-chest'),
    'broken-bell':visible('broken-bell'), clapper:visible('clapper'),
    'study-opening':visible('study-door-opening'), 'study-door':embedded('study-door'),
  },
  street: {lottie:visible('lottie'), shadow:secret},
  yard: {shadow:secret},
  living: {book:embedded('book'), couch:embedded('couch')},
  basement: {box:embedded('box')},
  bedroom: {shelf:visible('shelf-empty'), flashlight:visible('flashlight'), bed:secret},
  kitchen: {jar:embedded('jar')},
  backyard: {soil:secret, shadow:secret},
  porch: {knock:embedded('knock'), neighbor:secret, elbow:secret},
  'cemetery-entrance': {gate:embedded('gate'), toy:visible('toy'), toe:secret},
  graveyard: {grave:visible('grave-filled','grave-open')},
  'cottage-front': {'cottage-door':embedded('cottage-door'), porch:secret},
  'cottage-rear': {rib:secret, crowbar:visible('crowbar')},
  'cottage-interior': {
    undertaker:visible('undertaker-human'), recipe:embedded('recipe'), tonic:visible('tonic'), teddy:visible('teddy'),
  },
  mausoleum: {'dark-floor':secret, 'cottage-key':visible('cottage-key'), nightshade:visible('nightshade'), coffin:secret},
  meadow: {wolf:visible('werewolf-well','werewolf-itchy'), hedge:embedded('hedge'), jaw:secret},
  casket: {ointment:visible('ointment'), remains:secret},
  'cathedral-exterior': {'cathedral-soil':secret},
  'cathedral-interior': {sister:visible('sister','sister-talk')},
  sacristy: {furnishings:embedded('furnishings'), robes:embedded('robes'), web:secret, 'sacristy-chest':secret},
  'cathedral-rooftop': {
    brother:visible('brother','brother-talk'), bucket:visible('worm-bucket'), pole:visible('fishing-pole'),
    gargoyle:visible('gargoyle'), 'roof-flight':plain,
  },
  'moonlit-dock': {fisher:visible('fisher'), 'dock-water':secret, 'dock-steps':secret},
  'aerial-lake': {'crow-feather':visible('lake-feather'), bridge:embedded('bridge'), 'return-roof':embedded('return-roof')},
  'under-bridge': {troll:visible('troll'), 'bridge-flight':plain},
  'cornfield-road': {'dog-bone':visible('farm-dog-bone')},
  'farm-road': {scarecrow:embedded('scarecrow')},
  'farm-porch': {gracie:visible('farm-gracie')},
  'farm-barn': {wheelbarrow:visible('farm-wheelbarrow'), 'work-gloves':visible('farm-work-gloves'), silk:secret},
  'farm-backyard': {stick:visible('farm-stick'), cellar:embedded('cellar')},
  'farm-interior': {shawl:embedded('shawl')},
  'farm-basement': {
    cabinet:visible('farm-cabinet','farm-cabinet-open','farm-cabinet-broken'),
    'worn-shoes':visible('farm-worn-shoes'), bust:secret, bonnet:visible('farm-bonnet','farm-bust-bonneted'),
    'farm-window':visible('farm-window-open','farm-window-closed'),
  },
  'farm-woods': {woman:visible('farm-woman'), crow:visible('farm-crow'), 'nest-mirror':secret, 'distant-tower':embedded('distant-tower')},
  'farm-tower': {tower:embedded('tower')},
  'farm-study': {witch:visible('farm-witch')},
};

export function interactionHighlight(room, target, {wolfRevealed, trollRevealed, dollRecruited} = {}) {
  if ((target === 'wolf' && !wolfRevealed) || (target === 'troll' && !trollRevealed) ||
      (target === 'shelf' && !dollRecruited)) return secret;
  return scenes[room]?.[target] ?? plain;
}

// Alpha contours traced from the existing background artwork.
export const highlightMasks = {
  'study-chest': [62.0192,42.9688,17.0673,27.1484],
  'study-door': [89.0024,8.1055,10.9976,67.8711],
  'book': [42.1274,62.207,8.3534,6.0547],
  'couch': [6.9712,45.0195,31.0697,43.0664],
  'box': [41.5865,55.957,13.4615,13.4766],
  'jar': [68.3293,54.0039,7.1514,12.793],
  'knock': [43.8101,34.668,14.8438,42.5781],
  'gate': [30.4087,29.0039,38.6418,57.1289],
  'cottage-door': [44.5913,40.0391,9.5553,31.0547],
  'recipe': [3.125,63.5742,10.1562,6.6406],
  'hedge': [39.0024,1.9531,60.9976,72.0703],
  'furnishings': [42.0072,54.9805,43.0288,40.1367],
  'robes': [4.0264,29.0039,16.0457,51.0742],
  'bridge': [17.0072,41.0156,69.0505,35.0586],
  'return-roof': [0.0,8.9844,24.0385,33.1055],
  'scarecrow': [15.024,25.9766,15.024,56.1523],
  'cellar': [15.024,50.0,43.0288,40.1367],
  'shawl': [0.0,58.9844,17.0673,24.1211],
  'tower': [21.9952,0.0,66.0457,86.1328],
  'distant-tower': [57.9928,0.0,27.0433,53.125],
};
