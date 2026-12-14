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
      prop('wooden-cogwheel',q.cogDropped ? [69,72,10,15] : bounds);
    } else if (id === 'cabinet') {
      sprite(q.cabinet ? `five-cabinet-${q.cabinet}` : art,bounds);
    } else if (art.startsWith('item-')) prop(art.slice(5),bounds);
    else sprite(art,bounds);
  }
  if (s.room === 'factory-front' && q.boards) {
    sprite('five-front-open',[48,44,13,24],'five-open-door');
    if (effect === 'five-rot') sprite('five-boards',[48,44,13,24],'five-board-fall');
  }
  if (s.room === 'factory-rear' && effect === 'five-clear-growth') sprite('five-overgrowth',[60,26,29,46],'five-growth-fall');
  if (s.room === 'factory-gate' && q.crossing) sprite(q.crossing === 'web' ? 'five-web' : 'five-overgrowth',[38,25,23,64]);
  if (s.room === 'factory-interior') {
    if (!q.cogDropped) sprite(effect === 'five-crow-startle' ? 'crow-down' : 'crow',[74,18,12,19]);
    else if (effect === 'five-cog-drop') sprite('crow-down',[69,32,13,21],'five-crow-drop');
    if (!q.brotherLeft) sprite('five-fisher',[53,40,17,50]);
    if (q.panel && !q.awake) {
      sprite('five-machine-panel',[25,48,11,15],'five-inactive');
      const positions = {'metal-cogwheel':[26,50,4,6],'drive-chain':[30,52,4,6],'winding-crank':[32,58,4,6]};
      for (const part of q.machineParts ?? []) sprite(`item-${part}`,positions[part],'five-inactive');
    }
  }
  if (s.room === 'funhouse' && !q.childrenGone) {
    sprite('five-brother',[34,37,15,55]);
    sprite('five-fisher',[50,39,15,53]);
    sprite('five-sister',[64,45,13,44]);
  }
  if (s.dialogue?.lines[s.dialogue.index ?? 0]?.[0] === 'Little Girl' && s.room !== 'funhouse' && (s.room !== 'factory-front' || q.companion)) sprite('five-sister',[65,44,15,49]);
  if (effect === 'five-slime-restore' && s.room !== 'factory-parking') sprite('five-slime',[28,52,35,38]);
}
