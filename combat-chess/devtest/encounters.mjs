import {idleProfiles} from './idle-clips.mjs?v=5';

const road = new URL('./art/arena-road.webp', import.meta.url).href;
const factory = new URL('./art/arena-factory.webp', import.meta.url).href;
const harbor = new URL('./art/arena-harbor.webp', import.meta.url).href;
const floraRun = new URL('./art/flora-run.webp', import.meta.url).href;

const names = {
  syn: 'Syn', luna: 'Luna', corvette: 'Corvette', steve: 'Crazy Steve',
  jinx: 'Jinx', flora: 'Flora', foreman: 'Foreman', shadow: 'User4387',
  taxi: 'Autonomous Taxi', preacher: 'Preacher', outrider: 'Outrider', dog: 'Feral Dog'
};
const vehicles = new Set(['corvette', 'taxi', 'outrider']);
const animals = new Set(['flora', 'dog']);
const id = ({file}) => file.replace(/\.webp$/, '');
const pose = (time, x, options = {}) => ({time, x, ...options});
const faceLeft = {face: -1};
const cue = (kind, start, end, from, bottom, to = from) => ({kind, start, end, from, bottom, to});

// Each recipe selects the actors' motion and a timed prop or effect sequence.
const encounters = {
  'flora/dog': ['Dust Bowl', 'dust'],
  'dog/flora': ['Dust Bowl', 'dust'],
  'jinx/outrider': ['Wasteland Jousting', 'joust'],
  'outrider/jinx': ['Wasteland Jousting', 'joust'],
  'luna/shadow': ['Coffee Break', 'coffeeDuel'],
  'shadow/luna': ['Coffee Break', 'coffeeDuel'],
  'steve/preacher': ['Interrupted Sermon', 'sermon'],
  'preacher/steve': ['Interrupted Sermon', 'sermon'],
  'flora/taxi': ['Under the Hood', 'underVehicle'],
  'dog/corvette': ['Hold That Bumper', 'bumper'],
  'taxi/flora': ['High Beams', 'taxiFloraLights'],
  'corvette/dog': ['High Beams', 'corvetteDogLights'],
  'flora/outrider': ['Unwanted Pillion', 'pillion'],
  'dog/jinx': ['Heel!', 'dogChaseJinx'],
  'outrider/flora': ['Loud Pipes', 'loudPipes'],
  'jinx/dog': ['Easy, Now', 'jinxRear'],
  'flora/preacher': ['Something Under the Robes', 'underRobes'],
  'preacher/flora': ['A Small Sign from Above', 'preacherFloraLightning'],
  'dog/steve': ['That Is a Big Dog', 'dogGrowl'],
  'steve/dog': ['A Very Loud Sign', 'boardBang'],
  'flora/shadow': ['Unwanted Passenger', 'climbGlitch'],
  'shadow/flora': ['Signal Interference', 'floraShockwave'],
  'luna/dog': ['Come Here, You', 'pacify'],
  'dog/luna': ['Coffee to Go', 'dogLunaChase'],
  'jinx/preacher': ['Borrowed Scripture', 'book'],
  'preacher/jinx': ['Thunder on the Trail', 'preacherJinxLightning'],
  'outrider/steve': ['Playing Dead', 'playDead'],
  'steve/outrider': ['Ramp Special', 'ramp'],
  'corvette/outrider': ['Two Wheels Too Many', 'crash'],
  'outrider/corvette': ['Two Wheels Too Many', 'crash'],
  'taxi/jinx': ['High Beams on the Trail', 'taxiJinxLights'],
  'jinx/taxi': ['Reverse, Please', 'reverse'],
  'jinx/shadow': ['Ride Through the Static', 'rideThrough'],
  'shadow/jinx': ['Bad Ground', 'jinxShockwave'],
  'outrider/luna': ['Coffee to Go', 'outriderChase'],
  'luna/outrider': ['Coffee Before Chaos', 'lunaSidestep'],
  'steve/taxi': ['Stop Means Stop', 'stopSign'],
  'taxi/steve': ['Horn Section', 'taxiSteveHorn'],
  'preacher/corvette': ['Divine Service Warning', 'preacherCarLightning'],
  'corvette/preacher': ['Exhausted Sermon', 'exhaustSermon'],
  'steve/shadow': ['Sign Through Static', 'boardGlitch'],
  'shadow/steve': ['Too Many Shadows', 'duplicates'],
  'preacher/luna': ['Storm in a Coffee Cup', 'preacherLunaLightning'],
  'luna/preacher': ['Selective Hearing', 'earplugs'],
  'luna/taxi': ['Taxi!', 'hail'],
  'taxi/luna': ['No Coffee in the Cab', 'taxiLunaHorn'],
  'shadow/corvette': ['Check Engine', 'hack'],
  'corvette/shadow': ['Burnout', 'burnout'],
  'syn/dog': ['The Bigger Growl', 'synGrowl'],
  'syn/outrider': ['End of the Road', 'rope'],
  'syn/preacher': ['A Step to the Side', 'lightningDodge'],
  'syn/taxi': ['Out of Service', 'remote'],
  'syn/shadow': ['Unplugged', 'unplug'],
  'foreman/flora': ['A Small Containment Issue', 'cage'],
  'foreman/jinx': ['Carrot Negotiations', 'carrot'],
  'foreman/steve': ['The Exit Is That Way', 'foremanExit'],
  'foreman/corvette': ['Under New Management', 'wrench'],
  'foreman/luna': ['Closing Time', 'closing'],
};

const approach = {
  charge: [pose(0, 19), pose(850, 23), pose(1780, 47), pose(2450, 49)],
  cross: [pose(0, 19), pose(1040, 22), pose(1900, 51), pose(2490, 76), pose(2790, 76, faceLeft)],
  low: [pose(0, 19), pose(1100, 37), pose(1690, 57, {flat: .68, layer: 5}), pose(2420, 67, {opacity: .18}), pose(3070, 49)],
  climb: [pose(0, 19), pose(1030, 58), pose(1520, 68, {y: -21, tilt: -30, layer: 5}), pose(2050, 72, {y: -37, layer: 5}), pose(2880, 53)],
  stand: [pose(0, 26), pose(1150, 35), pose(2370, 35), pose(3020, 41)],
  rear: [pose(0, 25), pose(1200, 35), pose(1660, 38, {tilt: -22, y: -5}), pose(2050, 39), pose(3020, 42)],
  kneel: [pose(0, 25), pose(920, 34), pose(1340, 34, {y: 4, flat: .9, tilt: 7}), pose(2080, 34, {y: 4, flat: .9, tilt: 6}), pose(3140, 36)],
  bumper: [pose(0, 19), pose(1000, 35), pose(1590, 52), pose(1770, 54, {tilt: -8}), pose(1960, 51, {tilt: 7}), pose(2210, 54, {tilt: -6}), pose(2450, 49)],
  dodge: [pose(0, 26), pose(1380, 35), pose(2040, 23, {tilt: -8}), pose(2880, 32)],
  ram: [pose(0, 16), pose(940, 24), pose(1710, 38), pose(1960, 46), pose(2190, 40, {tilt: -7}), pose(2690, 42), pose(3410, 53)],
};

const reaction = {
  retreat: [pose(0, 76, faceLeft), pose(1610, 71, faceLeft), pose(2300, 68, {face: -1, tilt: -12}), pose(3100, 84)],
  stall: [pose(0, 77, faceLeft), pose(1810, 69, faceLeft), pose(2060, 73, {face: -1, tilt: 7}), pose(2780, 72, {face: -1, dim: .66})],
  close: [pose(0, 77, faceLeft), pose(1450, 65, faceLeft), pose(2220, 51, faceLeft), pose(2990, 49, {face: -1, flat: .82})],
  collide: [pose(0, 84, faceLeft), pose(940, 76, faceLeft), pose(1710, 62, faceLeft), pose(1960, 55, faceLeft), pose(2240, 67, {face: -1, tilt: -11}), pose(2950, 73, {face: -1, dim: .72})],
  cross: [pose(0, 81, faceLeft), pose(1040, 78, faceLeft), pose(1900, 49, faceLeft), pose(2490, 24, faceLeft), pose(2790, 24)],
  tumble: [pose(0, 75, faceLeft), pose(1590, 67, faceLeft), pose(2330, 74, {face: -1, tilt: -38, y: 8}), pose(3000, 80, {face: -1, tilt: -61, y: 9})],
  jump: [pose(0, 81, faceLeft), pose(1510, 61, faceLeft), pose(2200, 48, {face: -1, y: -35, tilt: 26, layer: 7}), pose(2770, 31, {face: -1, y: -13, tilt: -14}), pose(3150, 28, {face: -1, tilt: 4})],
  glitch: [pose(0, 75, faceLeft), pose(1490, 68, faceLeft), pose(2050, 66, {face: -1, glitch: 1}), pose(2390, 70, {face: -1, glitch: -1}), pose(3080, 74, {face: -1, glitch: 1})],
  reverse: [pose(0, 78, faceLeft), pose(1700, 67, faceLeft), pose(2260, 71, faceLeft), pose(3120, 89, faceLeft)],
  shake: [pose(0, 75, faceLeft), pose(1480, 69, faceLeft), pose(1700, 71, {face: -1, tilt: -5}), pose(1920, 68, {face: -1, tilt: 6}), pose(2190, 72, {face: -1, tilt: -5}), pose(3000, 79)],
  spooked: [pose(0, 76, faceLeft), pose(1560, 72, faceLeft), pose(1890, 74, {face: -1, tilt: 22, y: -9}), pose(2320, 76, {tilt: -10}), pose(3210, 87)],
  wait: [pose(0, 75, faceLeft), pose(1960, 73, faceLeft), pose(3100, 73, faceLeft)],
};

const pow = cue('pow', 1790, 2260, 50, 43);
const strikes = cue('lightning', 1530, 2300, 68, 21);
const sparks = cue('impact', 1820, 2310, 65, 27);
const exhaust = cue('smoke', 1850, 3100, 45, 25, 75);
const staticBurst = cue('glitch', 1550, 3100, 69, 38);
const brake = cue('dust', 1770, 2770, 64, 20, 82);
const cup = cue('mug', 1240, 3310, 33, 21);
const board = cue('board', 1150, 3280, 44, 24);

const recipes = {
  dust: ['charge', 'close', [cue('dustball', 1500, 3090, 54, 18)]],
  joust: ['cross', 'cross', [pow, brake]],
  coffeeDuel: ['cross', 'cross', [cue('mug', 1060, 3310, 28, 21), staticBurst, pow]],
  sermon: ['charge', 'collide', [board, pow]],
  underVehicle: ['low', 'stall', [sparks, cue('smoke', 2250, 3340, 73, 27)]],
  bumper: ['bumper', 'stall', [cue('growl', 1570, 2510, 57, 30), sparks]],
  headlights: ['stand', 'reverse', [cue('light', 1390, 2190, 43, 30), cue('startle', 1670, 2260, 71, 49), brake]],
  climb: ['climb', 'shake', [cue('startle', 1600, 2500, 69, 62), brake]],
  chase: ['charge', 'retreat', [cue('bark', 1050, 1650, 39, 36), brake]],
  rev: ['ram', 'retreat', [exhaust, brake]],
  rear: ['rear', 'retreat', [cue('startle', 1580, 2340, 68, 37), brake]],
  underRobes: ['low', 'shake', [cue('startle', 1510, 2360, 66, 60), brake]],
  lightning: ['stand', 'tumble', [strikes, sparks]],
  growl: ['charge', 'retreat', [cue('growl', 1380, 2420, 49, 41), brake]],
  boardBang: ['stand', 'retreat', [board, cue('clang', 1670, 2230, 47, 43)]],
  climbGlitch: ['climb', 'glitch', [staticBurst, brake]],
  shockwave: ['stand', 'retreat', [cue('shockwave', 1420, 2440, 46, 31, 75), staticBurst]],
  pacify: ['kneel', 'close', [cue('pat', 1030, 1730, 34, 38), cue('pant', 2350, 3340, 56, 37)]],
  book: ['cross', 'wait', [cue('book', 1530, 3250, 70, 49, 82), cue('startle', 2180, 2810, 72, 53)]],
  playDead: ['ram', 'tumble', [brake, cue('dizzy', 2410, 3450, 78, 32)]],
  ramp: ['stand', 'jump', [cue('ramp', 1100, 2900, 52, 20), sparks, brake]],
  crash: ['ram', 'collide', [pow, sparks, exhaust, brake]],
  reverse: ['charge', 'reverse', [cue('startle', 1470, 2160, 70, 49), brake]],
  rideThrough: ['cross', 'glitch', [staticBurst, sparks]],
  outriderChase: ['charge', 'retreat', [brake]],
  sidestep: ['dodge', 'tumble', [cup, brake, sparks]],
  stopSign: ['stand', 'stall', [cue('stop', 1170, 2820, 47, 43), brake]],
  honk: ['stand', 'retreat', [cue('honk', 1190, 1670, 43, 42), cue('honk', 1800, 2330, 48, 45), cue('light', 1590, 2280, 45, 30)]],
  smoke: ['ram', 'stall', [exhaust, cue('smoke', 2020, 3390, 59, 36, 78)]],
  boardGlitch: ['charge', 'glitch', [cue('board', 1370, 2670, 45, 33, 67), staticBurst]],
  duplicates: ['stand', 'tumble', [cue('duplicate', 1150, 2870, 57, 21), cue('dizzy', 2240, 3310, 76, 57)]],
  earplugs: ['stand', 'wait', [cup, cue('earplugs', 1490, 2410, 35, 61), cue('confused', 2410, 3190, 74, 59)]],
  hail: ['stand', 'close', [cue('hail', 1100, 1830, 36, 57), brake]],
  hack: ['stand', 'stall', [staticBurst, cue('light', 1660, 2310, 70, 29), exhaust]],
  rope: ['stand', 'stall', [cue('rope', 1070, 3010, 56, 26), brake]],
  lightningDodge: ['dodge', 'retreat', [strikes, cue('startle', 2070, 2610, 71, 54)]],
  remote: ['stand', 'stall', [cue('remote', 1120, 2130, 40, 43), cue('outOfService', 2760, 3450, 67, 49)]],
  unplug: ['stand', 'glitch', [cue('plug', 1180, 2220, 49, 42), staticBurst]],
  cage: ['stand', 'wait', [cue('cage', 2690, 3490, 65, 19)]],
  carrot: ['stand', 'close', [cue('carrot', 1120, 3330, 47, 34)]],
  exit: ['stand', 'retreat', [cue('exit', 1320, 2580, 52, 55)]],
  wrench: ['charge', 'stall', [cue('wrench', 1320, 2650, 61, 38, 66), sparks, exhaust]],
  closing: ['stand', 'retreat', [cue('watch', 1260, 2050, 38, 49), cue('exit', 2250, 2980, 53, 54), cup]],
};

const fallback = {
  flora: 'low', dog: 'chase', syn: 'growl', luna: 'sidestep', taxi: 'headlights',
  corvette: 'rev', jinx: 'rear', foreman: 'exit', preacher: 'lightning',
  outrider: 'rev', shadow: 'shockwave', steve: 'boardBang'
};

export function hybridEncounter(attacker, defender, variation = 0) {
  const winner = id(attacker), loser = id(defender);
  const explicit = encounters[winner + '/' + loser];
  const [title, story] = explicit ?? [attacker.captureStyle === 'preacherPardon'
    ? 'A Peaceful Resolution' : names[winner] + ' Takes the Square', fallback[winner]];
  const baseStory = {dogLunaChase: 'chase', jinxShockwave: 'shockwave', foremanExit: 'exit', taxiFloraLights: 'headlights', taxiSteveHorn: 'honk', taxiLunaHorn: 'honk', corvetteDogLights: 'headlights', jinxRear: 'rear', dogChaseJinx: 'chase', burnout: 'smoke', exhaustSermon: 'smoke', preacherCarLightning: 'lightning', pillion: 'climb', loudPipes: 'rev', lunaSidestep: 'sidestep', synGrowl: 'growl', dogGrowl: 'growl', taxiJinxLights: 'headlights', preacherFloraLightning: 'lightning', preacherJinxLightning: 'lightning', floraShockwave: 'shockwave', preacherLunaLightning: 'lightning'}[story] ?? story;
  const [movement, response, effects] = recipes[baseStory];
  let winnerFrames = approach[movement], loserFrames = reaction[response];
  if (story === 'dust') {
    winnerFrames = [pose(0, 19), pose(1410, 34), pose(2930, 34), pose(3360, 39)];
    loserFrames = [pose(0, 77, faceLeft), pose(1410, 65, faceLeft),
      pose(2930, 66, faceLeft), pose(3190, 72)];
  }
  if (story === 'pacify') {
    winnerFrames = [pose(0, 24), pose(1100, 36), pose(2860, 37, {flat: .88, y: 4}), pose(3370, 38)];
    loserFrames = [pose(0, 76, faceLeft), pose(1100, 64, faceLeft),
      pose(2860, 63, {face: -1, flat: .79}), pose(3160, 63, {face: -1, flat: .79})];
  }
  if (story === 'climbGlitch') {
    winnerFrames = [pose(0, 19), pose(620, 46), pose(1320, 57), pose(2760, 58), pose(3370, 51)];
    loserFrames = [pose(0, 76, faceLeft), pose(1320, 47, faceLeft),
      pose(2760, 47, {face: -1, glitch: 1}), pose(3090, 61, {face: -1, glitch: -1})];
  }
  if (story === 'joust') {
    winnerFrames = [pose(0, 19), pose(1250, 32), pose(2690, 73), pose(3100, 73, faceLeft)];
    loserFrames = [pose(0, 81, faceLeft), pose(1250, 68, faceLeft),
      pose(2690, 27, faceLeft), pose(3100, 27)];
  }
  if (story === 'book') {
    winnerFrames = [pose(0, 18), pose(1310, 39), pose(2830, 39), pose(3300, 75)];
    loserFrames = [pose(0, 75, faceLeft), pose(1310, 68, faceLeft),
      pose(2830, 68, faceLeft), pose(3180, 64, {face: -1, tilt: -7})];
  }
  if (story === 'ramp') {
    winnerFrames = [pose(0, 25), pose(1190, 31), pose(2790, 31), pose(3310, 36)];
    loserFrames = [pose(0, 83, faceLeft), pose(1190, 63, faceLeft),
      pose(2050, 53, {face: -1, y: -28, tilt: 24, layer: 7}),
      pose(2530, 51, {face: -1, y: -12, tilt: -7}), pose(2790, 51, faceLeft), pose(3190, 55, faceLeft)];
  }
  if (story === 'cage') {
    winnerFrames = [pose(0, 25), pose(1190, 37), pose(2790, 37), pose(3350, 40)];
    loserFrames = [pose(0, 76, faceLeft), pose(1190, 62, faceLeft), pose(3160, 65, faceLeft)];
  }
  if (story === 'unplug') {
    winnerFrames = [pose(0, 25), pose(1230, 40), pose(2790, 40), pose(3330, 43)];
    loserFrames = [pose(0, 74, faceLeft), pose(1230, 66, faceLeft),
      pose(2790, 66, {face: -1, flat: .83, glitch: 1}),
      pose(3180, 70, {face: -1, flat: .83, glitch: -1})];
  }
  if (story === 'coffeeDuel') {
    winnerFrames = [pose(0, 24), pose(1100, 37), pose(2780, 38)];
    if (winner === 'luna') winnerFrames.push(
      pose(3070, 33, faceLeft), pose(3360, 31, {face: -1, tilt: 12, flat: .9}), pose(3490, 36));
    loserFrames = [pose(0, 76, faceLeft), pose(1100, 65, faceLeft), pose(2780, 65, faceLeft),
      pose(3180, 70, {face: -1, tilt: -7})];
  }
  if (story === 'carrot') {
    winnerFrames = [pose(0, 25), pose(1160, 36), pose(2760, 35), pose(3360, 38)];
    loserFrames = [pose(0, 76, faceLeft), pose(1160, 63, faceLeft),
      pose(2760, 60, {face: -1, tilt: -4}), pose(3170, 60, {face: -1, tilt: -4})];
  }
  if (story === 'stopSign') {
    winnerFrames = [pose(0, 25), pose(1150, 35), pose(2750, 35), pose(3370, 39)];
    loserFrames = [pose(0, 88, faceLeft), pose(1150, 80, faceLeft),
      pose(2750, 62, {face: -1, dim: .83}), pose(3170, 62, {face: -1, dim: .73})];
  }
  if (story === 'synGrowl') {
    winnerFrames = [pose(0, 25), pose(1130, 37), pose(2690, 37), pose(3330, 41)];
    loserFrames = [pose(0, 76, faceLeft), pose(1130, 61, faceLeft), pose(2690, 65), pose(3210, 85)];
  }
  if (story === 'underVehicle') {
    winnerFrames = [pose(0, 16), pose(1120, 30), pose(2600, 76), pose(3370, 72, faceLeft)];
    loserFrames = [pose(0, 73, faceLeft), pose(1120, 58, faceLeft),
      pose(2600, 58, {face: -1, dim: .83}), pose(3170, 58, {face: -1, dim: .69})];
  }
  if (story === 'taxiJinxLights') {
    winnerFrames = [pose(0, 24), pose(1210, 36), pose(2810, 36), pose(3280, 40)];
    loserFrames = [pose(0, 73), pose(1210, 66), pose(2810, 66), pose(3160, 86)];
  }
  if (story === 'preacherFloraLightning') {
    winnerFrames = [pose(0, 25), pose(1160, 36), pose(2680, 36), pose(3330, 39)];
    loserFrames = [pose(0, 75, faceLeft), pose(1160, 64), pose(2680, 69), pose(3190, 88)];
  }
  if (story === 'remote') {
    winnerFrames = [pose(0, 24), pose(1170, 32), pose(2770, 32), pose(3370, 38)];
    loserFrames = [pose(0, 82, faceLeft), pose(1170, 67, {face: -1, y: -7}),
      pose(2770, 67, {face: -1, y: -7, dim: .76}), pose(3160, 67, {face: -1, y: -7, dim: .67})];
  }
  if (story === 'hail') {
    winnerFrames = [pose(0, 25), pose(1100, 34), pose(2700, 34), pose(3370, 39)];
    loserFrames = [pose(0, 119, faceLeft), pose(1100, 119, faceLeft),
      pose(2700, 63, {face: -1, y: -6}), pose(3170, 63, {face: -1, y: -6, dim: .81})];
  }
  if (story === 'dogGrowl') {
    winnerFrames = [pose(0, 21), pose(1190, 35), pose(2790, 37), pose(3330, 45)];
    loserFrames = [pose(0, 75, faceLeft), pose(1190, 65, faceLeft),
      pose(2790, 70, {face: -1, tilt: -6}), pose(3160, 83)];
  }
  if (story === 'reverse') {
    winnerFrames = [pose(0, 17), pose(1190, 35), pose(2750, 37), pose(3360, 44)];
    loserFrames = [pose(0, 83, faceLeft), pose(1190, 65, faceLeft),
      pose(2750, 74, faceLeft), pose(3170, 87, faceLeft)];
  }
  if (story === 'boardBang') {
    winnerFrames = [pose(0, 25), pose(1170, 37), pose(2770, 37), pose(3360, 41)];
    loserFrames = [pose(0, 77, faceLeft), pose(1170, 64), pose(2770, 65), pose(3180, 85)];
  }
  if (story === 'preacherJinxLightning') {
    winnerFrames = [pose(0, 23), pose(1140, 32), pose(2740, 32), pose(3350, 38)];
    loserFrames = [pose(0, 75, faceLeft), pose(1140, 63, faceLeft),
      pose(2740, 65, faceLeft), pose(3140, 81, {tilt: 8})];
  }
  if (story === 'rideThrough') {
    winnerFrames = [pose(0, 19), pose(1190, 40), pose(2710, 62), pose(3350, 71)];
    loserFrames = [pose(0, 75, faceLeft), pose(1190, 68, faceLeft),
      pose(2710, 33, {glitch: 1}), pose(3150, 31, {glitch: -1})];
  }
  if (story === 'boardGlitch') {
    winnerFrames = [pose(0, 24), pose(1170, 38), pose(2690, 38), pose(3330, 45)];
    loserFrames = [pose(0, 74, faceLeft), pose(1170, 65, faceLeft),
      pose(2690, 66, {face: -1, glitch: 1}), pose(3160, 72, {face: -1, glitch: -1})];
  }
  if (story === 'duplicates') {
    winnerFrames = [pose(0, 25), pose(1150, 37), pose(2750, 37), pose(3350, 41)];
    loserFrames = [pose(0, 75, faceLeft), pose(1150, 64, faceLeft),
      pose(2750, 65, {face: -1, tilt: -6}), pose(3190, 72, {face: -1, tilt: 7})];
  }
  if (story === 'floraShockwave') {
    winnerFrames = [pose(0, 25), pose(1170, 36), pose(2690, 38), pose(3330, 41)];
    loserFrames = [pose(0, 76, faceLeft), pose(1170, 63), pose(2690, 70), pose(3180, 90)];
  }
  if (['underRobes', 'jinxShockwave', 'playDead', 'dogLunaChase'].includes(story)) {
    const staysPut = story === 'playDead';
    winnerFrames = [pose(0, 22), pose(1150, 36), pose(2750, 38), pose(3330, 41)];
    loserFrames = [pose(0, 77, faceLeft), pose(1150, 65, faceLeft),
      pose(2750, staysPut ? 67 : 71, staysPut ? {face: -1, tilt: -78} : {}),
      pose(3190, staysPut ? 67 : 81, staysPut ? {face: -1, tilt: -78} : {})];
  }
  if (['lightningDodge', 'rope', 'foremanExit'].includes(story)) {
    const rider = story === 'rope';
    winnerFrames = [pose(0, 24), pose(1150, 36), pose(2750, 36), pose(3330, 39)];
    loserFrames = [pose(0, 77, faceLeft), pose(1150, 65, faceLeft),
      pose(2750, rider ? 65 : 70, rider ? faceLeft : {}),
      pose(3190, rider ? 65 : 79, rider ? faceLeft : {})];
  }
  if (['taxiFloraLights', 'taxiSteveHorn', 'taxiLunaHorn'].includes(story)) {
    const taxiFacing = story === 'taxiFloraLights' ? {} : faceLeft;
    winnerFrames = [pose(0, 21, taxiFacing), pose(1150, 36, taxiFacing),
      pose(2750, 37, taxiFacing), pose(3330, 42, taxiFacing)];
    loserFrames = [pose(0, 79, faceLeft), pose(1150, 66, faceLeft),
      pose(2750, 73), pose(3190, 84)];
  }
  if (story === 'corvetteDogLights' || story === 'bumper') {
    const carWins = story === 'corvetteDogLights';
    winnerFrames = [pose(0, 22), pose(1150, 36), pose(2750, 37), pose(3330, 42)];
    loserFrames = [pose(0, 79, faceLeft), pose(1150, 65, faceLeft),
      pose(2750, carWins ? 72 : 65, carWins ? {} : {face: -1, dim: .83}),
      pose(3190, carWins ? 83 : 65, carWins ? {} : {face: -1, dim: .66})];
  }
  if (story === 'jinxRear' || story === 'dogChaseJinx') {
    winnerFrames = [pose(0, 22), pose(1150, 35), pose(2750, 38), pose(3330, 41)];
    loserFrames = [pose(0, 79, faceLeft), pose(1150, 65, faceLeft),
      pose(2750, 72), pose(3190, 83)];
  }
  if (story === 'burnout' || story === 'hack') {
    const carWins = story === 'burnout';
    winnerFrames = [pose(0, 23), pose(1150, 36, carWins ? faceLeft : {}),
      pose(2750, 36, carWins ? faceLeft : {}), pose(3330, carWins ? 32 : 39, carWins ? faceLeft : {})];
    loserFrames = [pose(0, 78, faceLeft), pose(1150, 65, carWins ? faceLeft : {}),
      pose(2750, carWins ? 69 : 65, carWins ? {glitch: 1} : {dim: .82}),
      pose(3190, carWins ? 76 : 65, carWins ? {glitch: -1} : {dim: .65})];
  }
  if (story === 'exhaustSermon' || story === 'preacherCarLightning') {
    const carWins = story === 'exhaustSermon';
    winnerFrames = [pose(0, 23), pose(1150, 36, carWins ? faceLeft : {}),
      pose(2750, 36, carWins ? faceLeft : {}), pose(3330, carWins ? 32 : 39, carWins ? faceLeft : {})];
    loserFrames = [pose(0, 78, faceLeft), pose(1150, 65, carWins ? faceLeft : {}),
      pose(2750, carWins ? 71 : 65, carWins ? {} : {dim: .82}),
      pose(3190, carWins ? 82 : 65, carWins ? {} : {dim: .65})];
  }
  if (story === 'pillion' || story === 'loudPipes') {
    const floraWins = story === 'pillion';
    winnerFrames = [pose(0, 22), pose(1150, 35), pose(2750, 36), pose(3330, 40)];
    loserFrames = [pose(0, 79, faceLeft), pose(1150, 65, faceLeft),
      pose(2750, floraWins ? 65 : 71, floraWins ? faceLeft : {}),
      pose(3190, floraWins ? 68 : 82, floraWins ? faceLeft : {})];
  }
  if (story === 'lunaSidestep' || story === 'outriderChase') {
    const riderWins = story === 'outriderChase';
    winnerFrames = [pose(0, 21), pose(1150, 36), pose(2750, 37), pose(3330, 40)];
    loserFrames = [pose(0, 80, faceLeft), pose(1150, 64, faceLeft),
      pose(2750, riderWins ? 71 : 64, riderWins ? {} : faceLeft),
      pose(3190, riderWins ? 82 : 66, riderWins ? {} : {face: -1, tilt: -5})];
  }
  if (story === 'closing' || story === 'wrench') {
    const vehicle = story === 'wrench';
    const target = vehicle ? 63 : 65;
    winnerFrames = [pose(0, 24), pose(1150, 36), pose(2750, 36), pose(3310, 39)];
    loserFrames = [pose(0, 76, faceLeft), pose(1150, target, faceLeft),
      pose(2750, vehicle ? target : 70, vehicle ? faceLeft : {}),
      pose(3190, vehicle ? target : 79, vehicle ? {face: -1, dim: .72} : {})];
  }
  if (story === 'earplugs' || story === 'preacherLunaLightning') {
    winnerFrames = [pose(0, 24), pose(1150, 36), pose(2750, 36), pose(3300, 39)];
    loserFrames = [pose(0, 76, faceLeft), pose(1150, 64, faceLeft),
      pose(2750, 65, faceLeft), pose(3190, 74)];
  }
  if (story === 'sermon') {
    winnerFrames = [pose(0, 24), pose(1170, 37), pose(2770, 37), pose(3250, 40)];
    loserFrames = [pose(0, 76, faceLeft), pose(1170, 64, faceLeft), pose(2770, 64, faceLeft),
      pose(3180, 70, {face: -1, tilt: -7})];
  }
  if (story === 'crash') {
    const carWins = winner === 'corvette';
    const startWinner = carWins ? 38 : 29;
    const startLoser = carWins ? 71 : 62;
    winnerFrames = [pose(0, 16), pose(1280, startWinner), pose(2720, startWinner), pose(3330, 48)];
    loserFrames = [pose(0, 84, faceLeft), pose(1280, startLoser, faceLeft),
      pose(2720, startLoser, {face: -1, dim: .83}), pose(3110, startLoser, {face: -1, dim: .66})];
  }
  if ((story === 'headlights' || story === 'lightning' || story === 'shockwave') && loser === 'jinx') {
    loserFrames = reaction.spooked;
  }
  const loserLast = loserFrames.at(-1);
  const attackerClip = idleProfiles[attacker.file].clips;
  const defenderClip = idleProfiles[defender.file].clips;
  const selected = attackerClip[story === 'dust' ? variation % attackerClip.length : 0];
  const celebration = 3530;
  const duration = 4770;
  const timedEffects = story === 'book'
    ? [cue('book', 2830, 3460, 47, 50, 77), cue('startle', 2500, 3150, 68, 57)]
    : [...effects];
  if (story === 'coffeeDuel' && winner === 'luna') timedEffects.push(cue('mug', 3070, 3510, 28, 21, 36));
  if ((story === 'sermon' && winner === 'steve') || story === 'boardBang') {
    timedEffects.push(cue('board', 3290, 4130, 47, 22, 54));
  }
  if (story === 'preacherLunaLightning') timedEffects.push(cue('mug', 1890, 2870, 67, 43, 91));
  if (story === 'chase' && winner !== 'dog') timedEffects[0] = cue('impact', 1300, 1760, 49, 31);
  const usesFloraRun = winner === 'flora' || (story === 'dust' && loser === 'flora');
  const openingLength = (clip, side) => {
    if (id(side) === 'jinx' && story === 'joust') return 1090;
    if (story === 'crash') return 1710;
    return Math.min(clip.frames * clip.frameMs, 1470);
  };
  return {
    title, story, mirrorArt: story === 'dust' && winner === 'dog' || story === 'joust' && winner === 'outrider' ||
      story === 'coffeeDuel' && winner === 'shadow' || story === 'sermon' && winner === 'preacher' ||
      story === 'crash' && winner === 'outrider', explicit: Boolean(explicit), duration, celebration,
    background: vehicles.has(winner) || vehicles.has(loser) ? factory :
      winner === 'jinx' || loser === 'jinx' ? harbor : road,
    attacker: winnerFrames,
    defender: [...loserFrames, {...loserLast, time: 3420, opacity: 0}],
    effects: timedEffects,
    clips: [
      {actor: 'attacker', clip: attackerClip[0], start: 110, length: openingLength(attackerClip[0], attacker)},
      {actor: 'defender', clip: defenderClip[0], start: 150, length: openingLength(defenderClip[0], defender)},
      {actor: 'attacker', clip: selected, start: celebration, length: duration - celebration - 80}
    ],
    spriteChanges: usesFloraRun ? [{
      actor: winner === 'flora' ? 'attacker' : 'defender',
      file: floraRun, start: 1080, end: story.startsWith('climb') ? 2610 : 2110
    }] : []
  };
}

export const encounterPairs = Object.freeze(Object.keys(encounters));
