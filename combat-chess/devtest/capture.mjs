import {cinematicClips, playClip} from './idle-clips.mjs?v=3';
import {playVehicleImpact, preloadVehicleImpact, vehicleApproach} from './vehicle-impact.mjs?v=1';
import {characterScene} from './choreography.mjs?v=3';

const scenery = '/route127/runtime/scene-art/';
const floraRun = '/route127/devtest/assets/tomorrow_project/flora/flora_run.gif';
const crossroads = scenery + 'central-c40a9164.webp';
const factoryRoad = scenery + 'industrial-239842ba.webp';

const pose = (time, x, options = {}) => ({time, x, ...options});

const surprise = {
  title: 'The Surprise', background: crossroads, duration: 5400, celebration: 4070,
  attacker: [
    pose(0, 14), pose(850, 39), pose(1090, 40, {y: 5, flat: .42, opacity: 0}),
    pose(2200, 79, {y: 5, flat: .35, opacity: 0}),
    pose(2460, 79, {y: -7, face: -1}), pose(2780, 79, {face: -1}),
    pose(3720, 62, {face: -1}), pose(4060, 55), pose(4240, 55, {y: -5, tilt: -9}),
    pose(4400, 55, {tilt: 9}), pose(4590, 55, {y: -5, tilt: -9}), pose(4770, 55)
  ],
  defender: [
    pose(0, 68, {face: -1}), pose(2480, 68, {face: -1}),
    pose(2700, 64, {y: -12, face: -1, tilt: -11}), pose(2930, 65, {face: -1}),
    pose(3700, 112, {opacity: 0})
  ],
  effects: [
    {kind: 'dirt', start: 910, end: 2420, from: 40, to: 79, bottom: 20},
    {kind: 'startle', start: 2450, end: 3020, from: 66, bottom: 45},
    {kind: 'dust', start: 3020, end: 3900, from: 68, to: 95, bottom: 20}
  ],
  spriteChanges: [{actor: 'attacker', file: floraRun, start: 270, end: 910},
    {actor: 'attacker', file: floraRun, start: 3200, end: 3880}]
};

const passenger = {
  title: 'Unwanted Passenger', background: factoryRoad, duration: 5850, celebration: 4550,
  attacker: [
    pose(0, 14), pose(990, 63), pose(1180, 66, {y: -13, tilt: -45, layer: 5}),
    pose(1510, 70, {y: -26, tilt: -33, layer: 5}),
    pose(1790, 69, {y: -40, layer: 5}), pose(2600, 74, {y: -36, layer: 5}),
    pose(3040, 71, {y: -39, layer: 5}), pose(3350, 59, {y: -22, tilt: -14}),
    pose(3770, 51), pose(4500, 51), pose(4670, 51, {y: -5, tilt: -10}),
    pose(4850, 51, {tilt: 9}), pose(5030, 51, {y: -5, tilt: -9}), pose(5220, 51)
  ],
  defender: [
    pose(0, 72, {face: -1}), pose(1680, 72, {face: -1}),
    pose(1870, 74, {tilt: 9, face: -1, glitch: 1}), pose(2060, 69, {tilt: -10, face: -1, glitch: -1}),
    pose(2240, 74, {tilt: 10, glitch: 1}), pose(2430, 71, {tilt: -8, face: -1, glitch: -1}),
    pose(2670, 74, {tilt: 8}), pose(3050, 72, {face: -1}), pose(3620, 73),
    pose(4610, 113, {opacity: 0})
  ],
  effects: [
    {kind: 'glitch', start: 1660, end: 3240, from: 72, bottom: 28},
    {kind: 'dust', start: 3780, end: 4690, from: 75, to: 98, bottom: 20}
  ],
  spriteChanges: [{actor: 'attacker', file: floraRun, start: 200, end: 1170}]
};

const fender = {
  title: 'Fender Bender', background: factoryRoad, duration: 5400, celebration: 3860,
  attacker: [
    pose(0, 8), pose(1320, 42), pose(1490, 38, {tilt: -6}),
    pose(1700, 42, {tilt: 4}), pose(2100, 43), pose(3300, 43),
    pose(3900, 52, {tilt: -2, layer: 5}), pose(4730, 82, {layer: 5}),
    pose(5200, 112, {opacity: 0, layer: 5})
  ],
  defender: [
    pose(0, 92, {face: -1}), pose(1320, 60, {face: -1}),
    pose(1550, 69, {face: -1, tilt: 12}), pose(1860, 75, {face: -1, tilt: -8}),
    pose(2250, 80, {face: -1, tilt: 10, dim: .62})
  ],
  effects: [
    {kind: 'impact', start: 1300, end: 1700, from: 51, bottom: 33},
    {kind: 'dust', start: 1440, end: 2650, from: 52, to: 65, bottom: 22},
    {kind: 'smoke', start: 2060, end: 5230, from: 76, to: 81, bottom: 32}
  ],
  damage: 1810
};

const vehicles = new Set(['corvette.webp', 'taxi.webp']);

export function captureScene(attacker, defender, {variation = 0, mate = false, capture = false} = {}) {
  if (!mate || capture) {
    if (vehicles.has(attacker.file) && vehicles.has(defender.file)) return fender;
    if (attacker.file === 'flora.webp' && defender.file === 'dog.webp' && variation % 2 === 0) return surprise;
    if (attacker.file === 'flora.webp' && defender.file === 'shadow.webp') return passenger;
  }
  return characterScene(attacker, defender, variation, mate);
}

function node(tag, className) {
  const element = document.createElement(tag);
  element.className = className;
  return element;
}

function actor(spec, imageURL) {
  const track = node('div', 'capture-actor');
  track.dataset.piece = spec.file.replace('.webp', '');
  const sprite = node('div', 'capture-sprite');
  const fallback = node('span', 'capture-glyph');
  fallback.textContent = spec.glyph;
  const image = node('img', 'capture-image');
  image.alt = '';
  image.hidden = true;
  image.addEventListener('load', () => { image.hidden = false; fallback.hidden = true; });
  image.addEventListener('error', () => { image.hidden = true; fallback.hidden = false; });
  image.src = imageURL(spec.file);
  const damage = node('span', 'capture-fender');
  damage.hidden = true;
  sprite.append(fallback, image, damage);
  track.append(sprite);
  return {track, sprite, damage};
}

const effects = {
  dirt: ['•', '•', '•', '•', '•', '•'],
  dust: ['', '', '', '', ''],
  impact: ['✦', '·', '✧', '·', '✦'],
  startle: ['!'],
  glitch: ['', '', '', ''],
  smoke: ['', '', '', ''],
  steam: ['', '', ''],
  light: ['', ''],
  confused: ['?'],
  halt: ['‖'],
  honk: ['Honk!'],
  bark: ['Woof!'],
  salute: ['✧']
};

function effectLayer(kind, x, bottom) {
  const layer = node('div', 'capture-fx capture-fx-' + kind);
  layer.style.left = x + '%';
  layer.style.bottom = bottom + '%';
  effects[kind].forEach((text, i) => {
    const particle = node('span', 'capture-particle');
    particle.textContent = text;
    particle.style.setProperty('--i', i);
    layer.append(particle);
  });
  return layer;
}

export function createCaptureDirector(dialog, imageURL, resolveArtwork) {
  const stage = dialog.querySelector('.capture-stage');
  const title = dialog.querySelector('#capture-title');
  const matchup = dialog.querySelector('#capture-matchup');
  const outcome = dialog.querySelector('#capture-outcome');
  const vehicleAtlas = preloadVehicleImpact();
  let playing = false;

  async function play(attacker, defender, context = {}) {
    if (playing || typeof dialog.showModal !== 'function' || !stage.animate) return;
    playing = true;
    const animations = [];
    const changes = [];
    const playingClips = [];
    let timer;
    const run = new AbortController();
    const schedule = (fn, time) => changes.push(setTimeout(fn, time));
    const animate = (el, frames, duration, delay = 0, fill = 'both') => {
      animations.push(el.animate(frames, {duration, delay, fill}));
    };
    try {
      const scene = captureScene(attacker, defender, context);
      const actors = {attacker: actor(attacker, imageURL), defender: actor(defender, imageURL)};
      const background = node('img', 'capture-background');
      background.alt = '';
      background.addEventListener('error', () => background.remove(), {once: true});
      background.src = resolveArtwork(scene.background);
      stage.replaceChildren(background, actors.attacker.track, actors.defender.track);
      title.textContent = scene.title;
      matchup.textContent = context.mate && !context.capture ? defender.name + ' is checkmated' : attacker.name + ' vs. ' + defender.name;
      outcome.textContent = '';
      stage.dataset.attacker = attacker.file;
      stage.dataset.defender = defender.file;
      dialog.showModal();
      dialog.querySelector('#skip-capture').focus({preventScroll: true});

      const hybrid = scene === fender && vehicleAtlas.complete && vehicleAtlas.naturalWidth === 1536 &&
        playVehicleImpact(stage, vehicleAtlas, actors, attacker.file, schedule, animate);
      if (hybrid) stage.classList.add('hybrid-vehicles');

      for (const [side, element] of Object.entries(actors)) {
        const spec = side === 'attacker' ? attacker : defender;
        const nativeFacing = spec.file === 'taxi.webp' ? -1 : 1;
        const positions = hybrid ? vehicleApproach(spec.file) : scene[side];
        const frames = [...positions, {...positions.at(-1), time: scene.duration}];
        animate(element.track, frames.map(frame => ({
          offset: frame.time / scene.duration,
          transform: 'translate(' + frame.x + '%, ' + (frame.y ?? 0) + '%)',
          opacity: frame.opacity ?? 1,
          zIndex: frame.layer ?? 3
        })), scene.duration);
        animate(element.sprite, frames.map(frame => ({
          offset: frame.time / scene.duration,
          transform: 'translateX(-50%) rotate(' + (frame.tilt ?? 0) + 'deg) scale(' +
            (frame.face ?? 1) * nativeFacing + ', ' + (frame.flat ?? 1) + ')',
          filter: 'brightness(' + (frame.dim ?? 1) + ')' + (frame.glitch ?
            ' drop-shadow(' + (frame.glitch * 3) + 'px 0 #c49ce6) drop-shadow(' + (-frame.glitch * 2) + 'px 0 #68b7b4)' : '')
        })), scene.duration);
      }
      for (const {kind, start, end, from, to = from, bottom} of (hybrid ? [] : scene.effects)) {
        const layer = effectLayer(kind, from, bottom);
        stage.append(layer);
        animate(layer, [
          {opacity: 0, transform: 'translateX(0) scale(.6)'},
          {offset: .24, opacity: 1},
          {offset: .65, opacity: .8},
          {opacity: 0, left: to + '%', transform: 'translateY(-25%) scale(1.25)'}
        ], end - start, start, 'none');
      }
      for (const {actor: side, file, start, end} of scene.spriteChanges ?? []) {
        const swap = node('img', 'capture-image capture-swap');
        swap.alt = '';
        swap.hidden = true;
        const element = actors[side].sprite;
        element.append(swap);
        swap.src = resolveArtwork(file);
        schedule(() => {
          if (swap.complete && swap.naturalWidth) {
            swap.hidden = false;
            element.classList.add('capture-swapping');
          }
        }, start);
        schedule(() => { swap.remove(); element.classList.remove('capture-swapping'); }, end);
      }
      const rev = (host, clip, start, length) => schedule(() => {
        const stop = playClip(host, clip, length);
        if (stop) playingClips.push(stop);
      }, start);
      for (const [side, spec] of Object.entries({attacker, defender})) {
        if (spec.file !== 'corvette.webp') continue;
        const clip = cinematicClips.corvette;
        rev(actors[side].sprite, clip, 170, hybrid ? 850 : 1430);
        if (side === 'attacker' && !hybrid)
          rev(actors[side].sprite, clip, scene.celebration, Math.min(1200, scene.duration - scene.celebration));
      }
      if (scene.damage && !hybrid) {
        animate(stage, [
          {transform: 'translateX(0)'}, {transform: 'translateX(-.45%)'},
          {transform: 'translateX(.3%)'}, {transform: 'translateX(0)'}
        ], 290, 1310, 'none');
        schedule(() => { actors.attacker.damage.hidden = false; }, scene.damage);
      }
      schedule(() => { outcome.textContent = context.result || attacker.name + ' wins'; }, scene.celebration);
      animate(dialog, [{opacity: 0}, {offset: .06, opacity: 1}, {offset: .94, opacity: 1}, {opacity: 0}], scene.duration);
      await new Promise(resolve => {
        const {signal} = run;
        dialog.querySelector('#skip-capture').addEventListener('click', resolve, {once: true, signal});
        dialog.addEventListener('cancel', event => { event.preventDefault(); resolve(); }, {once: true, signal});
        dialog.addEventListener('close', resolve, {once: true, signal});
        window.addEventListener('pagehide', resolve, {once: true, signal});
        timer = setTimeout(resolve, scene.duration);
      });
    } catch {
      // An unsupported or failed presentation never blocks the next chess turn.
    } finally {
      run.abort();
      clearTimeout(timer);
      changes.forEach(clearTimeout);
      playingClips.forEach(stop => stop());
      animations.forEach(animation => animation.cancel());
      if (dialog.open) dialog.close();
      stage.replaceChildren();
      stage.classList.remove('hybrid-vehicles');
      playing = false;
    }
  }

  return {play, get playing() { return playing; }};
}
