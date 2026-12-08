// Primary artwork plays once. Each encounter gets a fresh URL for the same cached bytes.
const clips = {
  dust: {file: 'dust-bowl.gif', start: 1410, length: 1520, width: 53, bottom: 17},
  pacify: {file: 'come-here.gif', start: 1100, length: 1760, width: 43, bottom: 18},
  climbGlitch: {file: 'unwanted-passenger.gif', start: 1320, length: 1440, width: 38, bottom: 18},
  joust: {file: 'wasteland-joust.gif', start: 1250, length: 1440, width: 64, bottom: 19},
  book: {file: 'borrowed-scripture.gif', start: 1310, length: 1520, width: 53, bottom: 19},
  ramp: {file: 'ramp-special.gif', start: 1190, length: 1600, width: 57, bottom: 18},
  cage: {file: 'small-containment.gif', start: 1190, length: 1600, width: 43, bottom: 20},
  unplug: {file: 'unplugged.gif', start: 1230, length: 1560, width: 43, bottom: 20},
  coffeeDuel: {file: 'coffee-break.gif', start: 1100, length: 1680, width: 48, bottom: 20},
  sermon: {file: 'interrupted-sermon.gif', start: 1170, length: 1600, width: 45, bottom: 20},
  crash: {file: 'two-wheels-too-many.gif', start: 1280, length: 1440, width: 62, bottom: 20},
  carrot: {file: 'carrot-negotiations.gif', start: 1160, length: 1600, width: 48, bottom: 20},
  stopSign: {file: 'stop-means-stop.gif', start: 1150, length: 1600, width: 49, bottom: 20},
  synGrowl: {file: 'bigger-growl.gif', start: 1130, length: 1560, width: 46, bottom: 20},
  underVehicle: {file: 'under-the-hood.gif', start: 1120, length: 1480, width: 54, bottom: 19},
  taxiJinxLights: {file: 'high-beams-trail.gif', start: 1210, length: 1600, width: 59, bottom: 19},
  preacherFloraLightning: {file: 'small-sign.gif', start: 1160, length: 1520, width: 43, bottom: 20},
  remote: {file: 'out-of-service.gif', start: 1170, length: 1600, width: 52, bottom: 20},
  hail: {file: 'hail-a-taxi.gif', start: 1100, length: 1600, width: 45, bottom: 20},
  dogGrowl: {file: 'big-dog.gif', start: 1190, length: 1600, width: 49, bottom: 20},
  reverse: {file: 'reverse-please.gif', start: 1190, length: 1560, width: 60, bottom: 19},
  boardBang: {file: 'very-loud-sign.gif', start: 1170, length: 1600, width: 49, bottom: 20},
  preacherJinxLightning: {file: 'thunder-on-the-trail.gif', start: 1140, length: 1600, width: 56, bottom: 19},
  rideThrough: {file: 'ride-through-static.gif', start: 1190, length: 1520, width: 56, bottom: 19},
  boardGlitch: {file: 'sign-through-static.gif', start: 1170, length: 1520, width: 49, bottom: 20},
  duplicates: {file: 'too-many-shadows.gif', start: 1150, length: 1600, width: 49, bottom: 20},
  underRobes: {file: 'something-under-the-robes.gif', start: 1150, length: 1600, width: 43, bottom: 20},
  jinxShockwave: {file: 'bad-ground.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  playDead: {file: 'playing-dead.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  dogLunaChase: {file: 'coffee-to-go-dog.gif', start: 1150, length: 1600, width: 48, bottom: 20},
  lightningDodge: {file: 'a-step-to-the-side.gif', start: 1150, length: 1600, width: 47, bottom: 20},
  rope: {file: 'end-of-the-road.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  foremanExit: {file: 'the-exit-is-that-way.gif', start: 1150, length: 1600, width: 47, bottom: 20},
  taxiFloraLights: {file: 'taxi-high-beams.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  taxiSteveHorn: {file: 'horn-section.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  taxiLunaHorn: {file: 'no-coffee-in-the-cab.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  corvetteDogLights: {file: 'high-beams.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  bumper: {file: 'hold-that-bumper.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  jinxRear: {file: 'easy-now.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  dogChaseJinx: {file: 'heel.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  burnout: {file: 'burnout.gif', start: 1150, length: 1600, width: 55, bottom: 20},
  hack: {file: 'check-engine.gif', start: 1150, length: 1600, width: 55, bottom: 20},
  exhaustSermon: {file: 'exhausted-sermon.gif', start: 1150, length: 1600, width: 55, bottom: 20},
  preacherCarLightning: {file: 'divine-service-warning.gif', start: 1150, length: 1600, width: 55, bottom: 20},
  pillion: {file: 'unwanted-pillion.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  loudPipes: {file: 'loud-pipes.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  lunaSidestep: {file: 'coffee-before-chaos.gif', start: 1150, length: 1600, width: 55, bottom: 20},
  outriderChase: {file: 'coffee-to-go.gif', start: 1150, length: 1600, width: 55, bottom: 20},
  closing: {file: 'closing-time.gif', start: 1150, length: 1600, width: 46, bottom: 20},
  wrench: {file: 'under-new-management.gif', start: 1150, length: 1600, width: 54, bottom: 20},
  earplugs: {file: 'selective-hearing.gif', start: 1150, length: 1600, width: 46, bottom: 20},
  preacherLunaLightning: {file: 'storm-in-a-coffee-cup.gif', start: 1150, length: 1600, width: 46, bottom: 20},
  floraShockwave: {file: 'signal-interference.gif', start: 1170, length: 1520, width: 43, bottom: 20}
};

const sources = new Map();
export function preloadCombatArt() {
  for (const clip of Object.values(clips)) {
    if (sources.has(clip)) continue;
    const source = {blob: null, request: null};
    sources.set(clip, source);
    source.request = fetch(new URL('./art/' + clip.file, import.meta.url))
      .then(response => {
        if (!response.ok) throw new Error('Combat artwork unavailable');
        return response.blob();
      })
      .then(blob => { source.blob = blob; })
      .catch(() => { sources.delete(clip); });
  }
}

export function playCombatArt(scene, stage, actors, schedule, signal) {
  const clip = clips[scene.story];
  if (!clip) return;
  const source = sources.get(clip);
  if (!source) return;
  schedule(() => {
    if (!source.blob || signal.aborted) return;
    const url = URL.createObjectURL(source.blob);
    const image = new Image();
    image.alt = '';
    image.className = 'combat-interaction';
    image.dataset.clip = clip.file;
    image.dataset.story = scene.story;
    image.hidden = true;
    image.style.width = clip.width + '%';
    image.style.bottom = clip.bottom + '%';
    image.classList.toggle('combat-interaction-mirrored', scene.mirrorArt);
    function remove() {
      stage.classList.remove('combat-interaction-active', 'combat-interaction-' + scene.story);
      actors.attacker.track.hidden = false;
      actors.defender.track.hidden = false;
      image.remove();
      URL.revokeObjectURL(url);
    }
    image.addEventListener('load', () => {
      if (signal.aborted || !image.isConnected) return;
      image.hidden = false;
      actors.attacker.track.hidden = true;
      actors.defender.track.hidden = true;
      stage.classList.add('combat-interaction-active', 'combat-interaction-' + scene.story);
    }, {once: true});
    image.addEventListener('error', remove, {once: true});
    signal.addEventListener('abort', remove, {once: true});
    stage.append(image);
    image.src = url;
    schedule(remove, clip.length);
  }, clip.start);
}
