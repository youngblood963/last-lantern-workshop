/* Cogs & Coin — approved clockwork animation, independent of trading state. */
(() => {
  'use strict';
  const button = document.getElementById('brand-replay');
  const video = document.getElementById('brand-motion');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let attempt = 0;
  window.CogsAudio?.registerEffect(video);
  function showStill() {
    button.classList.remove('is-playing');
  }
  async function replay(fromClick) {
    const current = ++attempt;
    showStill();
    video.pause();
    video.currentTime = 0;
    const settings=window.CogsAudio?.preferences;
    video.volume=(settings?.effects??60)/100;
    video.muted=!!settings&&(!settings.sound||settings.effectsEnabled===false||settings.effects===0);
    try {
      await video.play();
    } catch (error) {
      // A fresh navigation can be subject to browser autoplay sound restrictions.
      // Do not suppress user-initiated audio; fallback is only for initial load.
      if (current !== attempt || fromClick || error.name !== 'NotAllowedError') return;
      video.muted = true;
      try { await video.play(); } catch { return; }
    }
    if (current === attempt && !video.ended && !video.paused)
      button.classList.add('is-playing');
  }
  video.addEventListener('ended', showStill);
  video.addEventListener('error', showStill);
  button.addEventListener('click', () => { void replay(true); });
  // No looping. Reduced-motion visitors see the approved upright still unless
  // they deliberately choose to replay. Initial animation runs once per load.
  if (!reduceMotion.matches) void replay(false);
})();
