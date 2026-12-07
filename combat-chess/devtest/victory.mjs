import {pieces} from './pieces.mjs?v=2';
import {cinematicClips, playClip} from './idle-clips.mjs?v=5';

const sceneArt = '/route127/runtime/scene-art/';
const factions = {
  w: {
    name: 'THE TOMORROW PROJECT',
    background: sceneArt + 'causeway-272600e1.webp',
    lineup: [
      ['wr', 'corvette'], ['wb', 'steveScratch'], ['wq', 'lunaSip'],
      ['wk', 'synKnuckles'], ['wn', 'jinxHorsePats'], ['wp', 'floraWarDance']
    ]
  },
  b: {
    name: 'THE NEW DOMINION',
    background: sceneArt + 'industrial-239842ba.webp',
    lineup: [
      ['br', 'taxiIdle'], ['bb', 'preacherSermon'], ['bk', 'foremanLaugh'],
      ['bq', 'shadowGlitch'], ['bn', 'outriderRev'], ['bp', 'dogHowl']
    ]
  }
};

export function createVictoryDirector(dialog, imageURL, resolveArtwork, motion) {
  const stage = dialog.querySelector('.faction-stage');
  const title = dialog.querySelector('#victory-title');
  const summary = dialog.querySelector('#victory-summary');
  const timers = [];
  const clips = [];

  function stopAnimations() {
    timers.splice(0).forEach(clearTimeout);
    clips.splice(0).forEach(stop => stop());
  }
  dialog.addEventListener('close', () => {
    if (!dialog.open) stopAnimations();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) stopAnimations();
  });

  function show(winner, reason) {
    if (dialog.open) return;
    stopAnimations();
    const faction = factions[winner];
    title.textContent = faction ? faction.name + ' WINS!' : 'DRAW';
    summary.textContent = reason;
    stage.hidden = !faction;
    stage.replaceChildren();
    if (faction) {
      const background = new Image();
      background.alt = '';
      background.className = 'capture-background';
      background.src = resolveArtwork(faction.background);
      background.addEventListener('error', () => background.remove(), {once: true});
      stage.append(background);
      faction.lineup.forEach(([key, clip], index) => {
        const spec = pieces[key];
        const member = document.createElement('div');
        member.className = 'faction-member';
        member.dataset.piece = spec.file.replace('.webp', '');
        const image = new Image();
        image.alt = spec.name;
        image.src = imageURL(spec.file);
        member.append(image);
        stage.append(member);
        if (!motion.matches) {
          timers.push(setTimeout(() => {
            if (!dialog.open) return;
            const stop = playClip(member, cinematicClips[clip]);
            if (stop) clips.push(stop);
          }, [800, 1550, 420, 1080, 1960, 2350][index]));
        }
      });
    }
    dialog.showModal();
  }

  return {show};
}
