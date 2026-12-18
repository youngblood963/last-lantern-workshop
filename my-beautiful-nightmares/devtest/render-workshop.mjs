import { workshop, workshopBounds, workshopTargets, workshopTargetVisible } from './chapter-five.mjs?v=final-playtest-1';

export function renderWorkshop(s,sprite,transitioning,foliagePhase) {
  const q = workshop(s);
  const effect = s.dialogue?.sceneEffect;
  if(s.room==='factory-woods'&&effect==='five-intro')sprite('lottie',[37,43,12,48]);
  if(effect==='five-gargoyle-return'){sprite('lottie',[26,42,13,47]);sprite('gargoyle',[58,32,24,56]);}
  for (const [id,{art}] of Object.entries(workshopTargets[s.room] ?? {})) {
    if (!art || !workshopTargetVisible(s,id)) continue;
    const bounds = workshopBounds(s,id);
    if (id === 'machine') {
      if (!q.brotherLeft) continue;
      sprite(art,bounds,q.awake && !transitioning ? effect === 'five-awakening' ? 'five-awakening' : ''
        : transitioning ? 'five-inactive five-winding' : 'five-inactive');
    } else if (id === 'slime') {
      if (q.slime.status === 'restoring') continue;
      const appearance = q.slime.status === 'stone' ? 'five-ooze-stone' : q.slime.status === 'moving' ? 'five-ooze' : '';
      sprite(null,bounds,`five-ooze-pool ${appearance}`);
    } else if (id === 'wendigo') {
      sprite(s.dialogue?.after === 'the-hollow-stag' ? 'five-wendigo-cuddle' : art,bounds,q.wendigoRevealed ? '' : 'five-hidden-wendigo');
    } else if (id === 'marionettist') {
      const reuniting = s.dialogue?.after === 'five-doll-return';
      const reunited = s.dialogue?.after === 'marionettist';
      const appearance = reuniting ? 'five-marionettist-reunion' : reunited ? '' : 'five-marionettist-grieving';
      sprite(reuniting || reunited ? 'five-marionettist-boy' : 'five-marionettist-grief',bounds,appearance);
      if (q.dollCompany && s.dialogue?.after !== 'marionettist') sprite('doll',[65,58,10,31],'five-doll-mirror');
    } else if (id === 'cog') {
      const cog = q.cogDropped ? bounds : [72,35,3,5];
      if (effect === 'five-cog-drop') sprite('item-wooden-cogwheel',[72,35,3,5],'five-natural five-cog-drop');
      else sprite('item-wooden-cogwheel',cog,'five-natural');
    } else if (id === 'cabinet') {
      sprite(q.cabinet ? `five-cabinet-${q.cabinet}` : art,bounds,'five-natural');
    } else if (id === 'friend') sprite('five-sister-ribbon-worried',bounds);
    else if (id === 'puppet') sprite(art,bounds,'five-natural');
    else if (art.startsWith('item-')) {
      const placement = {
        'empty-bottle':[30,76,7,12],toolbox:[66,70,12,14],'stage-teddy':[89.5,67,4,8],
        'prop-chain':[33,59,5,4],'winding-crank':[47,59.5,4,4],glue:[56,45,2.5,5],
      };
      sprite(art,placement[id] ?? bounds,'five-natural');
    }
    else sprite(art,bounds,id === 'overgrowth' ? 'five-natural' : '');
  }
  if(s.room==='carousel-rear'&&q.youngerLeft&&!s.acquired.includes('broken-marionette')&&!workshopTargetVisible(s,'puppet'))sprite('item-broken-marionette',workshopBounds(s,'puppet'),'five-natural');
  if (s.room === 'factory-front' && q.boards) {
    sprite('five-front-open',[48,44,13,24],'five-open-door');
    if (effect === 'five-rot') sprite('five-boards',[48,44,13,24],'five-board-fall');
  }
  if (s.room === 'factory-rear' && effect === 'five-clear-growth') {
    if (foliagePhase) {
      sprite('five-overgrowth',[60,26,29,46],foliagePhase === 'falling' ? 'five-growth-fall five-natural' : 'five-natural');
    }
    if (!foliagePhase && s.dialogue.lines[0]?.[0] === 'Werewolf') sprite('werewolf-well',[45,48,17,38]);
  }
  if (s.room === 'factory-gate' && q.crossing) sprite(q.crossing === 'web' ? 'five-web' : 'five-overgrowth',q.crossing === 'web' ? [35.5,20,28,68] : [38,25,23,64]);
  if (s.room === 'factory-interior') {
    const flight = effect === 'five-crow-startle' && s.dialogue.index===0 ? 'five-crow-startle' : effect === 'five-cog-drop' ? 'five-crow-drop' : '';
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
  if (s.room === 'factory-basement' && !q.awake) {
    if (q.machineParts?.includes('winding-crank')) sprite('item-winding-crank',[84,57,5,8],'five-inactive');
  }
  if (s.room === 'funhouse' && !q.funhouseReentered) {
    if(q.youngerLeft||q.childrenGone)sprite('five-brother',[20,37,15,51]);
    if(q.brotherLeft||q.childrenGone)sprite('five-fisher',[68,39,15,49],'five-fisher-facing');
    if(q.childrenGone||workshopTargetVisible(s,'sister'))sprite('five-sister-ribbon-worried',[46,43,13,49]);
  }
  if(effect==='five-crow-startle')sprite('five-sister-ribbon-pointing',[65,44,15,49],'five-fisher-facing');
  if (s.dialogue?.lines[s.dialogue.index ?? 0]?.[0] === 'Little Girl') {
    if (effect === 'five-awakening') sprite('five-sister-ribbon-surprised',[43,45,14,48]);
  }
}
