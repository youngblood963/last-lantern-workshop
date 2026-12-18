/* Route 127 soundtrack: one player per page, independent of game/save state. */
(() => {
  'use strict';
  if (typeof TravelerPanels === 'undefined' || globalThis.Route127Music) return;
  const key = 'route127-music-preferences-v1';
  const tracks = {
    default: { title: "The Devil's Mile", url: new URL('../assets/music/the-devils-mile.mp3', document.currentScript.src).href }
  };
  let prefs = { enabled: true, volume: 30 };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (typeof saved?.enabled === 'boolean') prefs.enabled = saved.enabled;
    if (typeof saved?.volume === 'number' && Number.isFinite(saved.volume))
      prefs.volume = Math.max(0, Math.min(100, saved.volume));
  } catch {}
  let audio, context, gain, playing, selected = 'default';
  const persist = () => { try { localStorage.setItem(key, JSON.stringify(prefs)); } catch {} };
  function applyVolume() {
    if (!audio) return;
    const level = prefs.enabled ? prefs.volume / 100 : 0;
    // iOS does not reliably honor HTMLMediaElement.volume. Use Web Audio gain
    // when available, while retaining the native media loop and streaming.
    if (gain) gain.gain.value = level;
    else audio.volume = level;
    audio.muted = !prefs.enabled || prefs.volume === 0;
  }
  function start() {
    if (!prefs.enabled || typeof Audio === 'undefined') return;
    if (!audio) {
      audio = new Audio(tracks[selected].url);
      audio.loop = true;
      audio.preload = 'auto';
      try {
        const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (Context) {
          context = new Context();
          const node = context.createMediaElementSource(audio);
          gain = context.createGain();
          node.connect(gain);
          gain.connect(context.destination);
        }
      } catch { gain = null; }
    }
    applyVolume();
    if (context?.state === 'suspended') context.resume().catch(() => {});
    if (!audio.paused || playing) return;
    // A single in-flight play request, retried on later user gestures if blocked.
    try {
      playing = Promise.resolve(audio.play()).catch(() => {}).finally(() => {
        playing = null;
        if (!prefs.enabled) audio.pause();
      });
    } catch { playing = null; }
  }
  function setEnabled(enabled) {
    prefs.enabled = Boolean(enabled);
    persist();
    applyVolume();
    if (prefs.enabled) start();
    else if (audio) audio.pause();
  }
  function setVolume(volume) {
    if (!Number.isFinite(Number(volume))) return;
    prefs.volume = Math.max(0, Math.min(100, Math.round(Number(volume))));
    persist();
    applyVolume();
  }
  function selectTrack(id) {
    if (!Object.hasOwn(tracks, id) || id === selected) return;
    selected = id;
    if (audio) {
      audio.pause();
      audio.src = tracks[id].url;
      playing = null;
    }
    start();
  }
  const api = { setEnabled, setVolume, selectTrack, getPreferences: () => ({ ...prefs }) };
  globalThis.Route127Music = api;
  // Autoplay restrictions: start or resume from a trusted mouse/touch/key gesture.
  document.addEventListener('click', start, true);
  document.addEventListener('keydown', start, true);
  document.addEventListener('touchend', start, true);
  const previous = TravelerPanels.options;
  TravelerPanels.options = function (...args) {
    const result = previous.apply(this, args);
    if (this.which !== 'options' || !this.body) return result;
    const panel = this.body.querySelector('.traveler-detail') || this.body.children[0];
    if (!panel) return result;
    const group = this.node('fieldset', 'route127-music-options');
    group.style.cssText = 'margin:12px 0 0;padding:12px;min-width:0;flex:none;border:1px solid #776952;display:grid;gap:10px';
    group.appendChild(this.node('legend', '', 'AUDIO'));
    const toggle = this.button('Music: ' + (prefs.enabled ? 'ON' : 'OFF'), () => {
      setEnabled(!prefs.enabled);
      toggle.textContent = 'Music: ' + (prefs.enabled ? 'ON' : 'OFF');
      toggle.setAttribute('aria-pressed', String(prefs.enabled));
    });
    toggle.setAttribute('aria-pressed', String(prefs.enabled));
    group.appendChild(toggle);
    const label = this.node('label', '', 'Music Volume: ' + prefs.volume + '%');
    label.setAttribute('for', 'route127-music-volume');
    const slider = this.node('input');
    slider.id = 'route127-music-volume';
    slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.step = '1';
    slider.value = String(prefs.volume);
    slider.style.cssText = 'width:100%;min-height:36px;accent-color:#c0a16e;touch-action:pan-y';
    slider.addEventListener('input', () => {
      setVolume(slider.value);
      label.textContent = 'Music Volume: ' + prefs.volume + '%';
    });
    group.appendChild(label);
    group.appendChild(slider);
    panel.appendChild(group);
    return result;
  };
})();
