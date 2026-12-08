(() => {
  const poster = document.querySelector('.nightmares-poster');
  if (!poster) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;

  function reset() {
    clearTimeout(timer);
    poster.classList.remove('is-monochrome', 'keep-magic', 'is-restoring');
  }

  function start() {
    reset();
    if (reduceMotion.matches || document.hidden) return;
    timer = setTimeout(() => {
      if (reduceMotion.matches || document.hidden) return reset();
      poster.classList.toggle('keep-magic', Math.random() < 0.35);
      poster.classList.add('is-monochrome');
      timer = setTimeout(() => {
        if (reduceMotion.matches || document.hidden) return reset();
        poster.classList.remove('is-monochrome', 'keep-magic');
        poster.classList.add('is-restoring');
        timer = setTimeout(start, 950);
      }, 1550);
    }, 20000 + Math.random() * 20000);
  }

  reduceMotion.addEventListener('change', start);
  document.addEventListener('visibilitychange', start);
  window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', start);
})();
