import { workshop, workshopBounds, workshopTargets, workshopTargetVisible } from './chapter-five.mjs';

export function renderWorkshop(s,sprite,prop,transitioning) {
  const q = workshop(s);
  const effect = s.dialogue?.sceneEffect;
  for (const [id,{art}] of Object.entries(workshopTargets[s.room] ?? {})) {
    if (!art || !workshopTargetVisible(s,id)) continue;
    const bounds = workshopBounds(s,id);
    if (id === 'machine') {
      if (!q.brotherLeft) continue;
      sprite(art,bounds,q.awake && !transitioning ? effect === 'five-awakening' ? 'five-awakening' : ''
        : transitioning ? 'five-inactive five-winding' : 'five-inactive');
    } else if (id === 'slime') {
      if (q.slime.status === 'stone') sprite('five-slime-stone',bounds,'five-stone');
      else sprite(art,bounds,'five-ooze');
    } else if (id === 'wendigo') {
      sprite(art,bounds,q.wendigoRevealed ? '' : 'five-hidden-wendigo');
      if (s.dialogue?.after === 'the-hollow-stag') sprite('item-stage-teddy',[34,67,9,14]);
    } else if (id === 'marionettist') {
      sprite(art,bounds);
      if (q.dollCompany) sprite('doll',[65,58,10,31]);
    } else if (id === 'cog') {
      prop('wooden-cogwheel',bounds);
    } else if (id === 'cabinet') {
      sprite(q.cabinet ? `five-cabinet-${q.cabinet}` : art,bounds,'five-natural');
    } else if (art.startsWith('item-')) prop(art.slice(5),bounds);
    else sprite(art,bounds,id === 'overgrowth' ? 'five-natural' : '');
  }
  if (s.room === 'factory-front' && q.boards) {
    sprite('five-front-open',[48,44,13,24],'five-open-door');
    if (effect === 'five-rot') sprite('five-boards',[48,44,13,24],'five-board-fall');
  }
  if (s.room === 'factory-rear' && effect === 'five-clear-growth') sprite('five-overgrowth',[60,26,29,46],'five-growth-fall five-natural');
  if (s.room === 'factory-gate' && q.crossing) sprite(q.crossing === 'web' ? 'five-web' : 'five-overgrowth',[38,25,23,64]);
  if (s.room === 'factory-interior') {
    const flight = effect === 'five-crow-startle' ? 'five-crow-startle' : effect === 'five-cog-drop' ? 'five-crow-drop' : '';
    const moving = flight && !s.reduceMotion && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (moving) {
      const perch = effect === 'five-crow-startle' ? [61,27,8,13] : [70,28,8,13];
      sprite('crow',perch,`${flight} five-wing-up`);
      sprite('crow-down',perch,`${flight} five-wing-down`);
    } else if (!q.cogDropped) {
      sprite('farm-crow',q.brotherLeft ? [77,28,5,9] : [67,29,5,9]);
    }
    if (!q.brotherLeft) sprite('five-fisher',[55,41,14,45]);
  }
  if (s.room === 'factory-basement') {
    if (q.panel && !q.awake) {
      sprite('five-machine-panel',[76,48,11,15],'five-inactive');
      const positions = {'metal-cogwheel':[77,50,4,6],'drive-chain':[81,52,4,6],'winding-crank':[83,58,4,6]};
      for (const part of q.machineParts ?? []) sprite(`item-${part}`,positions[part],'five-inactive');
    }
  }
  if (s.room === 'funhouse' && !q.childrenGone) {
    sprite('five-brother',[34,37,15,55]);
    sprite('five-fisher',[50,39,15,53]);
    sprite('five-sister',[64,45,13,44]);
  }
  if (s.dialogue?.lines[s.dialogue.index ?? 0]?.[0] === 'Little Girl' && s.room !== 'funhouse' && (s.room !== 'factory-front' || q.companion)) sprite('five-sister',s.room === 'factory-basement' ? [43,45,14,48] : [65,44,15,49]);
  if (effect === 'five-slime-restore' && s.room !== 'factory-parking') sprite('five-slime',[28,52,35,38]);
}
