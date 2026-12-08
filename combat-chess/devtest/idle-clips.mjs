const corvette = {
  width: 600, height: 327, frames: 9, columns: 3, frameMs: 220,
  motion: 'rev',
  url: new URL('./art/corvette-rev.webp', import.meta.url)
};
function spriteClip(name, width, height, frameMs, columns = 3, frames = 9) {
  return {
    width, height, frames, columns, frameMs,
    url: new URL(`./art/${name}.webp`, import.meta.url)
  };
}

// Flora’s war dance and the Foreman’s laugh are also available as victory celebrations.
export const cinematicClips = {
  corvette,
  dogHowl: spriteClip('dog-howl', 320, 239, 220),
  dogScratch: spriteClip('dog-scratch', 320, 239, 220),
  floraWarDance: spriteClip('flora-war-dance', 300, 223, 140),
  floraEarScratch: spriteClip('flora-ear-scratch', 300, 223, 180),
  foremanLaugh: {...spriteClip('foreman-laugh', 260, 285, 230), boardLayout: 'standing'},
  jinxHorsePats: {...spriteClip('jinx-horse-pats', 278, 284, 180, 4, 16), boardLayout: 'standing'},
  lunaSip: {...spriteClip('luna-sip', 206, 228, 160, 4, 12), boardLayout: 'standing'},
  synKnuckles: {...spriteClip('syn-knuckles', 208, 228, 145, 4, 12), boardLayout: 'standing'},
  shadowGlitch: {...spriteClip('shadow-glitch', 206, 228, 95, 4, 12), boardLayout: 'standing'},
  steveScratch: {...spriteClip('steve-scratch', 162, 228, 180, 4, 12), boardLayout: 'standing'},
  preacherSermon: {...spriteClip('preacher-sermon', 150, 228, 170, 4, 12), boardLayout: 'standing'},
  taxiIdle: spriteClip('taxi-idle', 240, 134, 260, 3, 6),
  outriderRev: spriteClip('outrider-rev', 240, 160, 140, 4, 12)
};

export const idleProfiles = {
  'corvette.webp': {minDelay: 15000, maxDelay: 45000, clips: [corvette]},
  'dog.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.dogHowl, cinematicClips.dogScratch]},
  'flora.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.floraWarDance, cinematicClips.floraEarScratch]},
  'foreman.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.foremanLaugh]},
  'jinx.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.jinxHorsePats]},
  'luna.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.lunaSip]},
  'syn.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.synKnuckles]},
  'shadow.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.shadowGlitch]},
  'steve.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.steveScratch]},
  'preacher.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.preacherSermon]},
  'taxi.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.taxiIdle]},
  'outrider.webp': {minDelay: 15000, maxDelay: 45000, clips: [cinematicClips.outriderRev]}
};

const atlases = new Map();
function atlasFor(clip) {
  if (!atlases.has(clip)) {
    const image = new Image();
    image.src = clip.url;
    atlases.set(clip, image);
  }
  return atlases.get(clip);
}

export function playClip(host, clip, duration = clip.frameMs * clip.frames) {
  const atlas = atlasFor(clip);
  if (!atlas.complete || !atlas.naturalWidth || host.classList.contains('clip-playing')) return null;
  const canvas = document.createElement('canvas');
  canvas.width = clip.width;
  canvas.height = clip.height;
  canvas.className = 'sprite-clip';
  if (clip.boardLayout) canvas.dataset.boardLayout = clip.boardLayout;
  if (clip.motion) canvas.dataset.clipMotion = clip.motion;
  const context = canvas.getContext('2d');
  if (!context) return null;
  let raf, frame = -1;
  const started = performance.now();
  function stop() {
    cancelAnimationFrame(raf);
    canvas.remove();
    host.classList.remove('clip-playing');
  }
  function draw(now) {
    if (!host.isConnected || now - started >= duration) return stop();
    const next = Math.floor(Math.max(0, now - started) / duration * clip.frames);
    if (frame !== next) {
      frame = next;
      context.clearRect(0, 0, clip.width, clip.height);
      context.drawImage(atlas, frame % clip.columns * clip.width,
        Math.floor(frame / clip.columns) * clip.height,
        clip.width, clip.height, 0, 0, clip.width, clip.height);
    }
    raf = requestAnimationFrame(draw);
  }
  host.append(canvas);
  host.classList.add('clip-playing');
  draw(started);
  return stop;
}

export function idleDelay(profile, random = Math.random) {
  return profile.minDelay + random() * (profile.maxDelay - profile.minDelay);
}

export function createBoardIdles(canPlay) {
  const pieces = new Map();
  let running = false;
  function dispose(entry) {
    if (!entry) return;
    clearTimeout(entry.timer);
    clearTimeout(entry.finish);
    entry.stop?.();
  }
  function schedule(entry) {
    if (!running) return;
    for (const clip of entry.profile.clips) atlasFor(clip);
    entry.timer = setTimeout(() => {
      if (canPlay() && entry.host?.isConnected) {
        const {clips} = entry.profile;
        const clip = clips.length === 1 ? clips[0] : clips[Math.floor(Math.random() * clips.length)];
        entry.stop = playClip(entry.host, clip);
        if (entry.stop) {
          entry.finish = setTimeout(() => {
            entry.stop?.();
            entry.stop = null;
            schedule(entry);
          }, clip.frameMs * clip.frames);
          return;
        }
      }
      schedule(entry);
    }, idleDelay(entry.profile));
  }
  return {
    bind(square, host, file) {
      const profile = idleProfiles[file];
      if (!profile) return;
      let entry = pieces.get(square);
      if (entry?.profile !== profile) {
        dispose(entry);
        entry = {profile};
        pieces.set(square, entry);
        schedule(entry);
      }
      if (entry.host !== host) entry.stop?.();
      entry.host = host;
    },
    remove(square) {
      dispose(pieces.get(square));
      pieces.delete(square);
    },
    move(from, to) {
      this.remove(to);
      const entry = pieces.get(from);
      if (!entry) return;
      pieces.delete(from);
      pieces.set(to, entry);
    },
    pause() {
      running = false;
      for (const entry of pieces.values()) {
        dispose(entry);
        entry.stop = null;
      }
    },
    resume() {
      if (running) return;
      running = true;
      for (const entry of pieces.values()) schedule(entry);
    },
    clear() {
      for (const entry of pieces.values()) dispose(entry);
      pieces.clear();
    }
  };
}
