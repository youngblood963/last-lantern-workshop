import { setMusicDucked } from './audio.mjs?v=chapter-four-music-1';
import { voiceAssets } from './voice-assets.mjs?v=chapter-four-voices-1';

const preferenceKey = 'llw-mbn-voice';
const tracks = new Map();
for (const {speaker, text, file} of voiceAssets) {
  if (!tracks.has(speaker)) tracks.set(speaker, new Map());
  tracks.get(speaker).set(text, new URL(file, import.meta.url).href);
}

let enabled = true;
try {
  enabled = localStorage.getItem(preferenceKey) !== 'off';
} catch {
  // Use the session default when browser storage is unavailable.
}

let visitedDialogue;
let visitedIndex;
let current;

export function voiceEnabled() {
  return enabled;
}

export function setVoiceEnabled(value) {
  enabled = value;
  try {
    localStorage.setItem(preferenceKey, value ? 'on' : 'off');
  } catch {
    // The preference still applies to this session.
  }
  clearDialogueVoice();
}

function stopVoice() {
  if (!current) return;
  const {clip, events} = current;
  current = undefined;
  events.abort();
  clip.pause();
  clip.removeAttribute('src');
  clip.load();
  setMusicDucked(false);
}

export function clearDialogueVoice() {
  stopVoice();
  visitedDialogue = undefined;
  visitedIndex = undefined;
}

export function syncDialogueVoice(dialogue) {
  if (!dialogue) {
    clearDialogueVoice();
    return;
  }
  const index = dialogue.index ?? 0;
  if (dialogue === visitedDialogue && index === visitedIndex) return;
  stopVoice();
  visitedDialogue = dialogue;
  visitedIndex = index;
  if (!enabled) return;
  const [speaker, text] = dialogue.lines[index];
  const url = tracks.get(speaker)?.get(text);
  if (!url) return;

  const clip = new Audio(url);
  const events = new AbortController();
  current = {clip, events};
  const options = {signal: events.signal};
  clip.addEventListener('playing', () => {
    if (current?.clip === clip) setMusicDucked(true);
  }, options);
  clip.addEventListener('waiting', () => {
    if (current?.clip === clip) setMusicDucked(false);
  }, options);
  function finish() {
    if (current?.clip === clip) stopVoice();
  }
  for (const event of ['ended','error','pause']) clip.addEventListener(event, finish, options);
  clip.play().catch(finish);
}
