const preferenceKey = 'llw-mbn-sound';
const lottiesTheme = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/1ab115c2806193094a9096e0debb0e6b7016ec98a755d7983118cb6136c9078d/lotties-theme.m4a';
const soundtrack = new Map([
  ['title', lottiesTheme],
  ['tutorial', lottiesTheme],
  [1, lottiesTheme],
  [2, lottiesTheme],
  [3, lottiesTheme],
  [4, lottiesTheme],
]);
const fadeSeconds = 1.5;
const effects = new Set();
let enabled = true;
try {
  enabled = localStorage.getItem(preferenceKey) !== 'off';
} catch {
  // Keep the session preference when browser storage is unavailable.
}

let context;
let musicGain;
let desiredTrack = lottiesTheme;
let currentTrack;
let fadingTrack;
let pendingTrack;

export function soundEnabled() {
  return enabled;
}

export function setSoundEnabled(value) {
  enabled = value;
  try {
    localStorage.setItem(preferenceKey, value ? 'on' : 'off');
  } catch {
    // The toggle still works for this session.
  }
  if (musicGain) musicGain.gain.value = Number(value);
  if (value) unlockSound();
  else for (const effect of effects) effect.pause();
}

export function playEffect(effect) {
  if (!enabled) return;
  effect.currentTime = 0;
  if (!effects.has(effect)) {
    effects.add(effect);
    function forget() {
      effects.delete(effect);
      effect.removeEventListener('ended', forget);
      effect.removeEventListener('pause', forget);
      effect.removeEventListener('error', forget);
    }
    effect.addEventListener('ended', forget);
    effect.addEventListener('pause', forget);
    effect.addEventListener('error', forget);
    effect.play().catch(forget);
  }
}

export function unlockSound() {
  if (!enabled) return;
  const AudioContext = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContext) return;
  if (!context) {
    context = new AudioContext();
    musicGain = context.createGain();
    musicGain.connect(context.destination);
  }
  if (context.state !== 'running') context.resume().catch(() => {});
  syncTrack();
}

export function selectSoundtrack(section) {
  const track = soundtrack.get(section) ?? lottiesTheme;
  if (track === desiredTrack) return;
  desiredTrack = track;
  syncTrack();
}

function syncTrack() {
  if (!context || !enabled || pendingTrack || currentTrack?.url === desiredTrack) return;
  const url = desiredTrack;
  pendingTrack = loadTrack(url).finally(() => {
    pendingTrack = undefined;
    if (url !== desiredTrack) syncTrack();
  });
}

async function loadTrack(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Soundtrack HTTP ${response.status}`);
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    if (url !== desiredTrack) return;

    const source = context.createBufferSource();
    const gain = context.createGain();
    const now = context.currentTime;
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain).connect(musicGain);
    source.onended = () => {
      if (fadingTrack?.source === source) fadingTrack = undefined;
      source.disconnect();
      gain.disconnect();
    };

    if (currentTrack) {
      fadingTrack?.source.stop(now);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(1, now + fadeSeconds);
      const previous = currentTrack;
      const previousLevel = Math.min(1, (now - previous.startedAt) / fadeSeconds);
      previous.gain.gain.cancelScheduledValues(now);
      previous.gain.gain.setValueAtTime(previousLevel, now);
      previous.gain.gain.linearRampToValueAtTime(0, now + fadeSeconds);
      previous.source.stop(now + fadeSeconds);
      fadingTrack = previous;
    }
    source.start(now);
    currentTrack = {url, source, gain, startedAt: currentTrack ? now : now - fadeSeconds};
  } catch (error) {
    console.warn('My Beautiful Nightmares soundtrack could not load.', error);
  }
}
