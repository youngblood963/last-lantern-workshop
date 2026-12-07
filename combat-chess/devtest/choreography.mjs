const sceneArt = '/route127/runtime/scene-art/';
const road = sceneArt + 'central-c40a9164.webp';
const works = sceneArt + 'industrial-239842ba.webp';
const harbor = sceneArt + 'causeway-272600e1.webp';
const floraRun = '/route127/devtest/assets/tomorrow_project/flora/flora_run.gif';
const lunaCoffee = '/route127/devtest/assets/tomorrow_project/luna/luna_coffee.gif';

const pose = (time, x, options = {}) => ({time, x, ...options});
const effect = (kind, start, end, from, bottom = 25, to = from) =>
  ({kind, start, end, from, to, bottom});
const swap = (actor, file, start, end) => ({actor, file, start, end});

// Each entry owns a winning movement, losing reaction, and staggered board idle.
export const personalities = {
  'syn.webp':                 {idle: 'steady', win: 'tactic',   lose: 'composed', title: 'One Step Ahead', background: road},
  'luna.webp':                {idle: 'sip',    win: 'coffee',   lose: 'unfazed',  title: 'Still Time for Coffee', background: harbor},
  'corvette.webp':            {idle: 'motor',  win: 'cruise',   lose: 'stalled',  title: 'A Little Showroom Shine', background: works},
  'steve.webp':               {idle: 'sway',   win: 'feint',    lose: 'tumble',   title: 'Steve Has a Plan', background: road},
  'jinx.webp':                {idle: 'mounted',win: 'circle',   lose: 'dismount', title: 'Give Jinx Some Room', background: harbor},
  'flora.webp':               {idle: 'sniff',  win: 'burrow',   lose: 'scurry',   title: 'Now You See Her', background: road},
  'foreman.webp':             {idle: 'heavy',  win: 'halt',     lose: 'composed', title: 'Work Stoppage', background: works},
  'shadow.webp':              {idle: 'glitch', win: 'blink',    lose: 'panic',    title: 'Wrong Dimension', background: works},
  'taxi.webp':                {idle: 'motor',  win: 'honk',     lose: 'stalled',  title: 'Fare Refused', background: works},
  'preacher.webp':            {idle: 'sway',   win: 'sermon',   lose: 'yield',    title: 'A Very Long Sermon', background: road},
  'preacher-redeemed.webp':   {idle: 'steady', win: 'pardon',   lose: 'yield',    title: 'A Peaceful Resolution', background: road},
  'outrider.webp':            {idle: 'mounted',win: 'swerve',   lose: 'skid',     title: 'Detour Ahead', background: works},
  'dog.webp':                 {idle: 'sniff',  win: 'bark',     lose: 'startled', title: 'A Very Loud Bark', background: road},
};

const advance = (x = 42) => [pose(0, 15), pose(1000, x)];
const hold = (x) => [pose(2100, x), pose(3200, x)];
const hop = (x, y = -6) => [pose(3450, x, {y, tilt: -5}), pose(3690, x)];
const departure = (x, start = 3750) => [pose(start, x), pose(4540, 114, {opacity: 0})];

const moves = {
  tactic: () => ({attacker: [...advance(39), pose(1600, 39), pose(1970, 53), ...hold(53), pose(3540, 54, {tilt: 4}), pose(3850, 54)]}),
  coffee: () => ({attacker: [...advance(38), ...hold(38), pose(4180, 38)],
    spriteChanges: [swap('attacker', lunaCoffee, 1040, 3650)],
    effects: [effect('steam', 1550, 2700, 42, 54)]}),
  cruise: () => ({attacker: [pose(0, 9), pose(900, 28), pose(1400, 48, {tilt: 4}), ...hold(48), ...departure(48)],
    effects: [effect('light', 1470, 1990, 58, 29), effect('dust', 3770, 4550, 54, 20, 83)]}),
  feint: () => ({attacker: [...advance(37), pose(1220, 46, {y: -9, tilt: 14}), pose(1510, 36, {face: -1, tilt: -12}), pose(1830, 49), ...hold(49), ...hop(49, -12)],
    effects: [effect('confused', 1410, 2260, 72, 57)]}),
  circle: () => ({attacker: [...advance(42), pose(1500, 65, {y: -9, layer: 2}), pose(1920, 48, {face: -1}), ...hold(48), ...departure(48)],
    effects: [effect('dust', 950, 2280, 42, 22, 64)]}),
  burrow: () => ({attacker: [...advance(34), pose(1200, 35, {y: 8, flat: .4, opacity: 0}),
    pose(1700, 75, {y: 8, opacity: 0}), pose(1950, 74, {y: -8, face: -1}), pose(2200, 69, {face: -1}),
    pose(3100, 57), ...hop(57), pose(3810, 57, {y: -4, tilt: 8}), pose(4040, 57)],
    effects: [effect('dirt', 1110, 1930, 35, 20, 74)],
    spriteChanges: [swap('attacker', floraRun, 180, 980)]}),
  halt: () => ({attacker: [...advance(38), pose(1450, 38), pose(1780, 49, {tilt: 12}), pose(2140, 49), pose(3790, 49)],
    effects: [effect('halt', 1660, 2430, 56, 57)]}),
  blink: () => ({attacker: [...advance(40), pose(1200, 40, {opacity: .05, glitch: 1}), pose(1370, 76, {opacity: .05}),
    pose(1540, 76, {face: -1, glitch: -1}), pose(1900, 76, {opacity: .04}), pose(2040, 48, {opacity: .04}),
    pose(2210, 48, {glitch: 1}), pose(3500, 48), pose(3890, 48, {glitch: -1}), pose(4120, 48)],
    effects: [effect('glitch', 1050, 1590, 41, 40, 76), effect('glitch', 1770, 2260, 77, 38, 49)]}),
  honk: () => ({attacker: [pose(0, 9), pose(890, 32), pose(1280, 47, {tilt: 6}), pose(1660, 44, {tilt: -4}),
    pose(1880, 47), ...hold(47), ...departure(47)],
    effects: [effect('light', 1430, 1770, 55, 26), effect('honk', 1760, 2320, 60, 48)]}),
  sermon: () => ({attacker: [...advance(38), pose(1530, 38, {tilt: -7}), pose(2000, 39, {tilt: 6}), ...hold(39), pose(4010, 39)],
    effects: [effect('confused', 1630, 2470, 72, 56)]}),
  pardon: () => ({attacker: [...advance(41), pose(1620, 41, {tilt: 12}), pose(2220, 42), pose(3890, 42)],
    effects: [effect('salute', 1580, 2470, 49, 54)]}),
  swerve: () => ({attacker: [pose(0, 7), pose(1100, 49, {tilt: -9, y: -5}), pose(1450, 64, {y: -7, layer: 2}),
    pose(1800, 51, {face: -1, tilt: 9}), pose(2180, 49), pose(3400, 49), ...departure(49)],
    effects: [effect('dust', 1010, 2170, 45, 20, 65), effect('light', 2110, 2530, 55, 32)]}),
  bark: () => ({attacker: [...advance(43), pose(1540, 47, {y: -8, tilt: 8}), pose(1790, 49),
    pose(2200, 49, {tilt: -6}), pose(2800, 62), pose(3280, 72), pose(3850, 72, {y: -5}), pose(4110, 72)],
    effects: [effect('bark', 1500, 2090, 56, 44), effect('bark', 2060, 2550, 59, 43)]}),
};

const retreat = (x = 76, start = 2810, end = 3650) => [pose(start, x), pose(end, 114, {opacity: 0})];
const reactions = {
  composed: () => [pose(0, 74, {face: -1}), pose(1830, 74, {face: -1}), pose(2210, 75, {tilt: -10, face: -1}), ...retreat()],
  unfazed: () => [pose(0, 74, {face: -1}), pose(2290, 74, {face: -1}), pose(2590, 74, {tilt: 5, face: -1}), ...retreat(75, 3190, 3890)],
  stalled: () => [pose(0, 83, {face: -1}), pose(1520, 73, {face: -1}), pose(2040, 81, {face: -1, tilt: 8, dim: .61})],
  tumble: () => [pose(0, 73, {face: -1}), pose(1790, 70, {face: -1}), pose(2060, 76, {tilt: 37, y: -7}), pose(2280, 79, {tilt: 79, flat: .5}), ...retreat(82, 2520, 3430)],
  dismount: () => [pose(0, 78, {face: -1}), pose(1750, 77, {face: -1}), pose(2080, 82, {face: -1, tilt: 14, y: -6}), ...retreat(85, 2660, 3650)],
  scurry: () => [pose(0, 71, {face: -1}), pose(1620, 66, {face: -1}), pose(1990, 75, {y: -8}), ...retreat(78, 2290, 3150)],
  panic: () => [pose(0, 73, {face: -1}), pose(1740, 74, {face: -1, glitch: 1}), pose(1970, 71, {tilt: -12, face: -1, glitch: -1}),
    pose(2230, 79, {tilt: 14, glitch: 1}), pose(2510, 78, {opacity: .1, glitch: -1}), pose(2640, 84), ...retreat(85, 2730, 3420)],
  yield: () => [pose(0, 75, {face: -1}), pose(1990, 75, {face: -1}), pose(2290, 76, {face: -1, tilt: -15, flat: .9}), ...retreat(79, 2890, 3790)],
  skid: () => [pose(0, 79, {face: -1}), pose(1740, 75, {face: -1}), pose(2030, 83, {tilt: 18}), ...retreat(86, 2450, 3360)],
  startled: () => [pose(0, 73, {face: -1}), pose(1870, 73, {face: -1}), pose(2080, 75, {y: -12, tilt: 10}), ...retreat(78, 2350, 3240)],
};

export function characterScene(attacker, defender, variation = 0, mate = false) {
  const lead = personalities[attacker.file] ?? personalities['syn.webp'];
  const response = personalities[defender.file] ?? personalities['syn.webp'];
  const secondBark = lead.win === 'bark' && variation % 2 === 1;
  const action = moves[secondBark ? 'circle' : lead.win]();
  const defenderPoses = reactions[response.lose]();
  const effects = [...(action.effects ?? [])];
  const spriteChanges = [...(action.spriteChanges ?? [])];
  if (response.lose === 'stalled') effects.push(effect('smoke', 2130, 4680, 81, 34, 86));
  if (response.lose === 'panic') effects.push(effect('glitch', 1760, 2870, 77, 35, 84));
  if (response.lose === 'startled') effects.push(effect('startle', 1820, 2390, 75, 47));
  if (response.lose === 'unfazed') spriteChanges.push(swap('defender', lunaCoffee, 650, 2340));
  if (response.lose === 'scurry') spriteChanges.push(swap('defender', floraRun, 2000, 2950));
  return {
    ...action, effects, spriteChanges, defender: defenderPoses,
    title: mate ? 'Checkmate' : secondBark ? 'Dog Takes the Shortcut' : lead.title,
    background: lead.background, duration: 4840, celebration: 3270
  };
}
