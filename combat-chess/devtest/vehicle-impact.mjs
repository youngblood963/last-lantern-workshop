const frameWidth = 512;
const frameHeight = 341;
const frameMs = 140;
const frameCount = 9;
const impactAt = 1120;
const resolveAt = impactAt + frameMs * frameCount;
const exitAt = 3360;

export function vehicleApproach(file) {
  const left = file === 'corvette.webp';
  const x = left ? 32.5 : 69;
  const face = left ? 1 : -1;
  return [{time: 0, x: left ? 7 : 93, face}, {time: 1040, x, face}, {time: impactAt, x, face}];
}

export function preloadVehicleImpact() {
  const atlas = new Image();
  atlas.src = new URL('./art/fender-impact.webp', import.meta.url).href;
  return atlas;
}

export function playVehicleImpact(stage, atlas, actors, attackerFile, schedule, animate) {
  const makeCanvas = (width, className) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = frameHeight;
    canvas.className = 'vehicle-frame ' + className;
    canvas.hidden = true;
    return canvas;
  };
  const impact = makeCanvas(frameWidth, 'vehicle-impact');
  const corvette = makeCanvas(frameWidth / 2, 'vehicle-corvette');
  const taxi = makeCanvas(frameWidth / 2, 'vehicle-taxi');
  const impactContext = impact.getContext('2d');
  const corvetteContext = corvette.getContext('2d');
  const taxiContext = taxi.getContext('2d');
  if (!impactContext || !corvetteContext || !taxiContext) return false;

  const corvetteWins = attackerFile === 'corvette.webp';
  const winner = corvetteWins ? corvette : taxi;
  const loser = corvetteWins ? taxi : corvette;
  winner.classList.add('vehicle-winner');
  stage.append(impact, corvette, taxi);

  for (let frame = 0; frame < frameCount; frame++) {
    schedule(() => {
      impactContext.clearRect(0, 0, frameWidth, frameHeight);
      impactContext.drawImage(atlas, frame % 3 * frameWidth, Math.floor(frame / 3) * frameHeight,
        frameWidth, frameHeight, 0, 0, frameWidth, frameHeight);
      if (frame === 0) {
        impact.hidden = false;
        actors.attacker.track.hidden = true;
        actors.defender.track.hidden = true;
      }
    }, impactAt + frame * frameMs);
  }

  schedule(() => {
    const half = frameWidth / 2;
    corvetteContext.drawImage(atlas, 2 * frameWidth, 2 * frameHeight, half, frameHeight, 0, 0, half, frameHeight);
    taxiContext.drawImage(atlas, 2 * frameWidth + half, 2 * frameHeight, half, frameHeight, 0, 0, half, frameHeight);
    impact.hidden = true;
    corvette.hidden = taxi.hidden = false;
    animate(loser, [{filter: 'brightness(1)'}, {filter: 'brightness(.68)'}], 470);
    animate(loser, [{opacity: 1}, {opacity: 0}], 640, 1020);
    const direction = corvetteWins ? 1 : -1;
    animate(winner, [
      {transform: 'translate(0, 0)'},
      {offset: .25, transform: 'translate(' + direction * 26 + '%, 9%)'},
      {transform: 'translate(' + direction * 100 + '%, 15%)'}
    ], 1530, exitAt - resolveAt);
  }, resolveAt);
  return true;
}

const outriderImpact = {
  width: 512, height: 288, columns: 4, frames: 12, frameMs: 70,
  url: new URL('./art/outrider-impact.webp', import.meta.url)
};

export function preloadOutriderImpact() {
  const atlas = new Image();
  atlas.src = outriderImpact.url;
  return atlas;
}

export function playOutriderImpact(stage, atlas, actors, attackerFile, schedule) {
  if (!atlas.complete || atlas.naturalWidth !== outriderImpact.width * outriderImpact.columns) return;
  const {width, height, columns, frames, frameMs} = outriderImpact;
  const canvas = document.createElement('canvas');
  canvas.className = 'outrider-impact';
  canvas.width = width;
  canvas.height = height;
  canvas.hidden = true;
  canvas.classList.toggle('impact-mirrored', attackerFile === 'outrider.webp');
  const context = canvas.getContext('2d');
  if (!context) return;
  stage.append(canvas);
  const start = 1710;
  for (let index = 0; index < frames; index++) {
    schedule(() => {
      context.clearRect(0, 0, width, height);
      context.drawImage(atlas, index % columns * width, Math.floor(index / columns) * height,
        width, height, 0, 0, width, height);
      canvas.hidden = false;
      actors.attacker.track.hidden = true;
      actors.defender.track.hidden = true;
    }, start + index * frameMs);
  }
  schedule(() => {
    canvas.remove();
    actors.attacker.track.hidden = false;
    actors.defender.track.hidden = false;
  }, start + frames * frameMs);
}
