const corvette = {
  width: 600, height: 327, frames: 9, columns: 3, frameMs: 220,
  minDelay: 15000, maxDelay: 45000,
  url: new URL('./art/corvette-rev.webp', import.meta.url)
};
export const idleClips = {'corvette.webp': corvette};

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

export function idleDelay(clip, random = Math.random) {
  return clip.minDelay + random() * (clip.maxDelay - clip.minDelay);
}

export function createBoardIdles(canPlay) {
  const pieces = new Map();
  function dispose(entry) {
    if (!entry) return;
    clearTimeout(entry.timer);
    clearTimeout(entry.finish);
    entry.stop?.();
  }
  function schedule(entry) {
    entry.timer = setTimeout(() => {
      if (canPlay() && entry.host?.isConnected) {
        entry.stop = playClip(entry.host, entry.clip);
        if (entry.stop) {
          entry.finish = setTimeout(() => {
            entry.stop = null;
            schedule(entry);
          }, entry.clip.frameMs * entry.clip.frames);
          return;
        }
      }
      schedule(entry);
    }, idleDelay(entry.clip));
  }
  return {
    bind(square, host, file) {
      const clip = idleClips[file];
      if (!clip) return;
      let entry = pieces.get(square);
      if (entry?.clip !== clip) {
        dispose(entry);
        entry = {clip};
        pieces.set(square, entry);
        atlasFor(clip);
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
      for (const entry of pieces.values()) {
        dispose(entry);
        entry.stop = null;
      }
    },
    resume() {
      for (const entry of pieces.values()) schedule(entry);
    },
    clear() {
      for (const entry of pieces.values()) dispose(entry);
      pieces.clear();
    }
  };
}
