(() => {
  const theme = document.getElementById('storybook-theme');
  const control = document.getElementById('storybook-theme-control');
  const status = document.getElementById('storybook-audio-status');

  function updateControl() {
    control.textContent = theme.paused ? 'Play Button-Eyed Girl' : 'Pause Button-Eyed Girl';
  }

  control.addEventListener('click', async () => {
    status.hidden = true;
    if (!theme.paused) {
      theme.pause();
      return;
    }
    try {
      await theme.play();
    } catch (error) {
      if (error.name === 'AbortError') return;
      status.textContent = 'The theme couldn’t play. Try again in a moment.';
      status.hidden = false;
      updateControl();
    }
  });

  for (const event of ['play', 'pause', 'ended']) {
    theme.addEventListener(event, updateControl);
  }

  function pauseForGame(event) {
    if (event.target.closest('.storybook-play')) theme.pause();
  }

  document.addEventListener('click', pauseForGame);
  document.addEventListener('auxclick', pauseForGame);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) theme.pause();
  });
  window.addEventListener('pagehide', () => theme.pause());
  control.hidden = false;
})();
