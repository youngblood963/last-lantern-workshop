const preferenceKey = 'llw-mbn-sound';
const buttonEyedGirl = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/c4e05007934f03efd7ae2578d98a0468a1ea55295175dfb35bab82d2a128dc13/mbnintro.m4a';
const houseThatFollowedUs = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/5efc3fd29d53b3a1283cab9c736f95a5f0c69bd392fe629522af1fe360d86506/the-house-that-followed-us.m4a';
const moonlitCemeteryWaltz = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/1358678d5562aaa56770f8de6032ccf7b5fad5994efdc27c0c87adc2a09751d9/moonlit-cemetery-waltz.m4a';
const navesSecretGame = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/534949d30bae63dcea6ce3d4ebca708727fb7e1a7e09d344fa75af97159e0c49/The%20Nave%27s%20Secret%20Game.m4a';
const scarecrowsWatch = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/093438682c0b52a6a8a51eac26c339c35ad69a611b7e7805bb8a8297db7fdec9/The%20Scarecrow%27s%20Watch.m4a';
const toyFactoryWaltz = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/08814bfeb98d863b19fcd463ea466ab7e87068af52be7f61b3549370864fabe6/the-toy-factory-waltz.mp3';
const finalLullaby = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/068ddd2ccaca14edf68ce49c3192be085c533dcc108d48ce90d21eaadaa2543f/the-final-lullaby.mp3';
const curtainCall = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/40bb950ce416500875c55ea881208eb555c75e5cd65885af4d8a9a152253be8b/the-monsters-curtain-call.mp3';
const keepsLullaby = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/0ed99fcce7820d4f9ba6ddc78253cfca032dc592d65772cdfb83013f97ee2e4c/the-keeps-lullaby.mp3';
const hideSeekScore='https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/f50423c89e2a6d4c3ce6de03412be6df26e071b2edd964c055c1c1ed3899bd1d/Come%20Out%2C%20Come%20Out.mp3';
// Playback gain matches the earlier chapter scores while preserving the supplied MP3.
const toyFactoryLevel = 10 ** (-1.5 / 20);
const soundtrack = new Map([
  ['title', buttonEyedGirl],
  ['hide-seek', hideSeekScore],
  ['tutorial', buttonEyedGirl],
  [1, houseThatFollowedUs],
  [2, moonlitCemeteryWaltz],
  [3, navesSecretGame],
  [4, scarecrowsWatch],
  [5, toyFactoryWaltz],
  [6, keepsLullaby],
  ['epilogue', finalLullaby],
  ['epilogue-title', null],
  ['credits', curtainCall],
  ['credits-end', null],
  ['library', null],
]);
export const musicLibraryTracks = [
 ['Button-Eyed Girl','title-screen',buttonEyedGirl],
 ['The House That Followed Us','street',houseThatFollowedUs],
 ['Moonlit Cemetery Waltz','graveyard',moonlitCemeteryWaltz],
 ["The Nave’s Secret Game",'cathedral-exterior',navesSecretGame],
 ["The Scarecrow’s Watch",'cornfield-road',scarecrowsWatch],
 ['The Toy Factory Waltz','five-front',toyFactoryWaltz],
 ["The Keep’s Lullaby",'six-castle-entrance',keepsLullaby],
 ['The Final Lullaby','six-epilogue-home',finalLullaby],
 ["The Monsters’ Curtain Call",'wordmark',curtainCall]
];
export const hideSeekLibraryTrack=Object.freeze(['Come Out, Come Out','hide-title',hideSeekScore]);
export function availableMusicLibraryTracks(campaignUnlocked,hideUnlocked){
  return [...(campaignUnlocked?musicLibraryTracks:[]),...(hideUnlocked?[hideSeekLibraryTrack]:[])];
}
let volume=.30;
try { const v=localStorage.getItem('llw-mbn-music-volume'); if(v!==null&&Number.isFinite(Number(v)))volume=Math.max(0,Math.min(1,Number(v))); } catch {}
export function musicVolume(){return volume;}
export function setMusicVolume(value){volume=Math.max(0,Math.min(1,Number(value)||0));try{localStorage.setItem('llw-mbn-music-volume',String(volume));}catch{}updateMusicGain();}
export function enterMusicLibrary(){cancelPendingTrack();if(context)stopScores(context.currentTime);desiredTrack=null;}
const fadeSeconds = 1.5;
const finalFadeSeconds = 2.6;
const effects = new Set();
const effectBases = new WeakMap();
const effectCleanups = new WeakMap();
function preference(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
function remember(key,value) { try { localStorage.setItem(key,String(value)); } catch {} }
const legacy=preference(preferenceKey,'on');
let enabled=preference('llw-mbn-music-enabled',legacy)!=='off';
let sfxEnabled=preference('llw-mbn-sfx-enabled',legacy)!=='off';
let sfxVolume=.60;
const savedSfx=preference('llw-mbn-sfx-volume',null);
if(savedSfx!==null&&Number.isFinite(Number(savedSfx)))sfxVolume=Math.max(0,Math.min(1,Number(savedSfx)));
export function effectVolume(){return sfxVolume;}
export function setEffectVolume(value){
  sfxVolume=Math.max(0,Math.min(1,Number(value)||0));
  remember('llw-mbn-sfx-volume',sfxVolume);
  for(const effect of effects)effect.volume=effectBases.get(effect)*sfxVolume;
}
export function musicEnabled(){return enabled;}
export function setMusicEnabled(value){
  enabled=Boolean(value);remember('llw-mbn-music-enabled',enabled?'on':'off');
  updateMusicGain();if(enabled)unlockSound();else cancelPendingTrack();
}
export function setEffectsEnabled(value){
  sfxEnabled=Boolean(value);remember('llw-mbn-sfx-enabled',sfxEnabled?'on':'off');
  if(!sfxEnabled)stopActiveEffects();
}

let context;
let musicGain;
let musicDucked = false;
let desiredTrack = buttonEyedGirl;
let currentTrack;
let fadingTrack;
let pendingTrack;
let epilogueBuffer;
let epilogueController;
let epilogueStartAt=0;
let campaignFadeIn=false;

export function soundEnabled() { return sfxEnabled; }
// Legacy combined switch is retained for older integrations, not the Options UI.
export function setSoundEnabled(value) {
  remember(preferenceKey,value?'on':'off');
  setMusicEnabled(value);setEffectsEnabled(value);
}

export function setMusicDucked(value) {
  if (musicDucked === value) return;
  musicDucked = value;
  updateMusicGain();
}

function updateMusicGain() {
  if (!musicGain) return;
  const now = context.currentTime;
  musicGain.gain.cancelScheduledValues(now);
  if (!enabled) musicGain.gain.setValueAtTime(0, now);
  else musicGain.gain.setTargetAtTime((musicDucked ? 0.25 : 1)*volume, now, 0.04);
}

export function stopActiveEffects(){for(const effect of [...effects])effect.pause();}
export function deferredEffect(url){const clip=new Audio();clip.preload='none';clip.src=url;return clip;}
export function playEffect(effect) {
  if (!sfxEnabled) return;
  if(!effectBases.has(effect))effectBases.set(effect,effect.volume);
  effect.volume=effectBases.get(effect)*sfxVolume;
  effect.currentTime = 0;
  if (!effects.has(effect)) {
    effects.add(effect);
    function forget(event) {
      // Pause/end events arrive asynchronously. A cached effect may already
      // have been restarted by the next interaction when the old event fires.
      if(event?.type==='pause'&&effect.paused===false)return;
      if(event?.type==='ended'&&effect.ended===false)return;
      if(!event&&effect.paused===false)return;
      effects.delete(effect);effectCleanups.delete(effect);
      effect.removeEventListener('ended', forget);
      effect.removeEventListener('pause', forget);
      effect.removeEventListener('error', forget);
    }
    effectCleanups.set(effect,forget);
    effect.addEventListener('ended', forget);
    effect.addEventListener('pause', forget);
    effect.addEventListener('error', forget);
  }
  // A stop followed immediately by replay of the same cached clip must play
  // again even before its queued pause event has removed it from the set.
  effect.play().catch(()=>effectCleanups.get(effect)?.());
}

function ensureAudioContext() {
  const AudioContext = globalThis.window?.AudioContext ?? globalThis.window?.webkitAudioContext;
  if (!AudioContext) return;
  if (!context) {
    context = new AudioContext();
    musicGain = context.createGain();
    musicGain.connect(context.destination);
    updateMusicGain();
  }
  if (context.state !== 'running') context.resume().catch(() => {});
  return context;
}

export function unlockSound() {
  if (!enabled) return;
  if(ensureAudioContext())syncTrack();
}

// Independent voice gain, using the same unlocked audio device but bypassing
// the music bus. The original R2 recording is never changed or re-encoded.
export function voiceGainContext(){
  try{const ctx=ensureAudioContext();return typeof ctx?.createMediaElementSource==='function'?ctx:null;}catch{return null;}
}

// Decode the finale during the rooftop farewell; no source is started here.
export function prepareEpilogueSoundtrack() {
  if(!context || !enabled || epilogueBuffer)return;
  const controller=new AbortController();epilogueController=controller;
  epilogueBuffer=boundedDecode(decodeTrack(finalLullaby,controller.signal),controller).catch(()=>null);

}
function stopScores(now) {
  fadingTrack?.source.stop(now);
  currentTrack?.source.stop(now);
  fadingTrack=undefined;
  currentTrack=undefined;
  epilogueStartAt=0;
}
function fadeToSilence(now, seconds) {
  fadingTrack?.source.stop(now);
  fadingTrack=undefined;
  if(!currentTrack)return now;
  const previous=currentTrack;
  const previousLevel=previous.level*Math.min(1,Math.max(0,(now-previous.startedAt)/fadeSeconds));
  previous.gain.gain.cancelScheduledValues(now);
  previous.gain.gain.setValueAtTime(previousLevel,now);
  previous.gain.gain.linearRampToValueAtTime(0,now+seconds);
  previous.source.stop(now+seconds);
  previous.fadeEndsAt=now+seconds;
  fadingTrack=previous;
  currentTrack=undefined;
  return now+seconds;
}
// The illustrated handoff is silent. Stop the departing loop before the next
// chapter begins, and never start a track just because artwork is displayed.
export function fadeCampaignSoundtrack(){
  desiredTrack=null;
  cancelPendingTrack();
  campaignFadeIn=true;
  if(!context)return 0;
  const now=context.currentTime;
  const remaining=enabled&&currentTrack?fadeSeconds:0;
  fadeToSilence(now,remaining);
  return remaining*1000;
}
export function selectSoundtrack(section) {
  const track = soundtrack.has(section) ? soundtrack.get(section) : buttonEyedGirl;
  if (track === desiredTrack) return;
  if(context){
    const now=context.currentTime;
    if(track===curtainCall){
      // A player can continue during the closing title fade on reduced motion.
      // Respect the existing scheduled stop instead of cutting it off.
      epilogueStartAt=!currentTrack&&fadingTrack?.fadeEndsAt>now?fadingTrack.fadeEndsAt:fadeToSilence(now,fadeSeconds);
    }else if(track===finalLullaby){
      // The departing score reaches zero and stops BEFORE the finale starts.
      epilogueStartAt=fadeToSilence(now,fadeSeconds);
    }else if(track===null){
      fadeToSilence(now,finalFadeSeconds);
      epilogueStartAt=0;
    }else if(track===hideSeekScore||desiredTrack===hideSeekScore||desiredTrack===curtainCall||desiredTrack===finalLullaby||desiredTrack===null||track===keepsLullaby||desiredTrack===keepsLullaby){
      // Preserve the existing clean castle boundary and stop a departing epilogue.
      stopScores(now);
    }
  }
  desiredTrack=track;
  cancelPendingTrack();
  if(section==='title'||section==='credits'||section==='credits-end'){epilogueController?.abort();epilogueController=undefined;epilogueBuffer=undefined;}
  syncTrack();
}

function cancelPendingTrack(){
  const old=pendingTrack;pendingTrack=undefined;old?.controller.abort();
}
function syncTrack() {
  if (!context || !enabled || !desiredTrack || pendingTrack || currentTrack?.url === desiredTrack) return;
  const request={url:desiredTrack,controller:new AbortController()};
  pendingTrack=request;
  loadTrack(request).finally(() => {
    // A stale request must never clear or delay its replacement.
    if(pendingTrack===request)pendingTrack=undefined;
  });
}

async function decodeTrack(url,signal) {
  const response=await fetch(url,{signal});
  if(!response.ok)throw new Error(`Soundtrack HTTP ${response.status}`);
  return context.decodeAudioData(await response.arrayBuffer());
}
// Cancel waiting immediately even if an audio decoder cannot be interrupted.
async function boundedDecode(decoded,controller){
  let timer,abort;
  try{return await Promise.race([decoded,new Promise((_,reject)=>{
    abort=()=>reject(new Error('Soundtrack load cancelled'));
    controller.signal.addEventListener('abort',abort,{once:true});
    if(controller.signal.aborted)abort();
    timer=setTimeout(()=>controller.abort(),20000);
  })]);}finally{clearTimeout(timer);controller.signal.removeEventListener('abort',abort);}
}
async function loadTrack(request) {
  const {url,controller}=request;
  try {
    const decoded=url===finalLullaby&&epilogueBuffer ? (async()=>await epilogueBuffer||await decodeTrack(url,controller.signal))() : decodeTrack(url,controller.signal);
    const buffer=await boundedDecode(decoded,controller);
    if (!enabled || url !== desiredTrack || pendingTrack!==request || controller.signal.aborted) return;
    if(url===finalLullaby){epilogueController=undefined;epilogueBuffer=undefined;}

    const source = context.createBufferSource();
    const gain = context.createGain();
    const now = context.currentTime;
    const level = url === toyFactoryWaltz || url === keepsLullaby ? toyFactoryLevel : 1;
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain).connect(musicGain);
    source.onended = () => {
      if (fadingTrack?.source === source) fadingTrack = undefined;
      source.disconnect();
      gain.disconnect();
    };

    if(url===finalLullaby||url===curtainCall){
      const start=Math.max(now,epilogueStartAt);
      gain.gain.setValueAtTime(0,now);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(level,start+fadeSeconds);
      source.start(start);
      currentTrack={url,source,gain,level,startedAt:start};
      return;
    }
    if (currentTrack) {
      fadingTrack?.source.stop(now);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(level, now + fadeSeconds);
      const previous = currentTrack;
      const previousLevel = previous.level * Math.min(1, (now - previous.startedAt) / fadeSeconds);
      previous.gain.gain.cancelScheduledValues(now);
      previous.gain.gain.setValueAtTime(previousLevel, now);
      previous.gain.gain.linearRampToValueAtTime(0, now + fadeSeconds);
      previous.source.stop(now + fadeSeconds);
      fadingTrack = previous;
    } else if(campaignFadeIn){
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(level,now+fadeSeconds);
    } else gain.gain.setValueAtTime(level, now);
    source.start(now);
    currentTrack = {url, source, gain, level, startedAt: currentTrack || campaignFadeIn ? now : now - fadeSeconds};
    campaignFadeIn=false;
  } catch (error) {
    if(pendingTrack===request)console.warn('My Beautiful Nightmares soundtrack could not load.', error);
  }
}


