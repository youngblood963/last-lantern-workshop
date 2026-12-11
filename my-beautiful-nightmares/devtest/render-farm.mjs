import { farm, farmTargetBounds, meshBonnet, silkVisible } from './chapter-four.mjs?v=farm-1';

export function farmBackground(state) {
  const q = farm(state);
  if (state.room === 'farm-road' && (state.dialogue?.after === 'living-scarecrow' || state.found.includes('living-scarecrow'))) return 'farm-road-empty';
  if (state.room === 'farm-interior' && state.acquired.includes('shawl')) return 'farm-interior-empty';
  if (state.room === 'farm-backyard' && q.cellarUnlocked) return 'farm-backyard-open';
  if (state.room === 'farm-study' && q.stew) return 'farm-stew';
  return state.room;
}

export function renderFarm(state,sprite) {
  const {room,dialogue,acquired,found} = state;
  const q = farm(state);
  const line = dialogue?.index ?? 0;
  const after = dialogue?.after;
  const visual = dialogue?.sceneEffect;
  const motion = !state.reduceMotion && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animate = style => motion && line === 0 ? style : '';
  const object = (id,art,style) => sprite(art ?? `farm-${id}`,farmTargetBounds(state,id),style);
  if (room === 'cornfield-road') {
    if (visual === 'farm-intro') {
      sprite('lottie',[20,33,15,59]);
      if (line < 2) sprite(line ? 'farm-gracie' : 'farm-gracie-bone',[48,54,27,29],motion ? line ? 'farm-dog-run' : 'farm-dog-wag' : '');
    }
    if (!acquired.includes('dog-bone') && (visual !== 'farm-intro' || line > 0)) object('dog-bone');
  }
  if (room === 'farm-road' && after === 'living-scarecrow') {
    sprite('farm-scarecrow',[11,27,19,54], 'reveal');
  }
  if (room === 'farm-barn') {
    if (!acquired.includes('wheelbarrow')) object('wheelbarrow');
    if (silkVisible(q) && !found.includes('spider-creature') && after !== 'spider-creature') {
      sprite('farm-silk',[31,26,3,46],motion ? 'farm-silk-motion' : '');
    }
    if (after === 'spider-creature') sprite('farm-spider',[21,45,29,38],'reveal');
  }
  if (room === 'farm-porch') {
    if (!q.gracieGone || visual === 'farm-gracie-fetch' && motion && line === 0) {
      object('gracie','farm-gracie',visual === 'farm-gracie-fetch' ? 'farm-dog-run' : animate('farm-dog-wag'));
    }
  }
  if (room === 'farm-backyard') {
    if (!acquired.includes('stick')) object('stick');
  }
  if (room === 'farm-basement') {
    sprite(q.windowOpen ? 'farm-window-open' : 'farm-window-closed',[52.5,43.7,15.1,11.1],'farm-window-overlay');
    const transformed = after === 'medusa' || found.includes('medusa');
    const cabinet = q.cabinet ? `farm-cabinet-${q.cabinet === 'pried' ? 'open' : 'broken'}` : 'farm-cabinet';
    sprite(cabinet,[46,55,30,34],(visual === 'farm-medusa-breakout' || visual === 'farm-cabinet-open') ? animate('farm-metal-shake') : '');
    if (!transformed) {
      sprite(q.bonnetTaken || q.windowOpen ? 'farm-bust' : 'farm-bust-bonneted',[55,63,10,18]);
      if (q.windowOpen && !q.bonnetTaken) sprite('farm-bonnet',meshBonnet,visual === 'farm-window-gust' ? animate('farm-bonnet-gust') : '');
      if (!q.cabinet) sprite('farm-cabinet-mesh',[53,66,20.5,17],'farm-mesh-overlay');
    }
    if (after === 'medusa') sprite('farm-medusa',[55,36,39,57],'reveal');
    if (visual === 'farm-helping-hand') sprite('farm-helping-hand',[48,53,13,18],animate('farm-reaching-hand'));
  }
  if (room === 'farm-woods') {
    if (!q.womanGone) object('woman','farm-woman',visual === 'farm-hypnosis' ? animate('farm-trance') : '');
    else {
      if (!acquired.includes('mirror')) {
        sprite('farm-nest',[26,15,11,9]);
        sprite('farm-mirror',[29,11,5,10],motion ? 'farm-mirror-shimmer' : '');
      } else sprite('farm-nest',[26,15,11,9]);
      if (['farm-crow-retrieve','farm-crow-sight'].includes(visual) && motion) {
        const flight = visual === 'farm-crow-sight' ? 'farm-crow-flight' : 'farm-crow-fetch';
        sprite('crow',[19,17,9,12],`${flight} farm-flight-wing-up`);
        sprite('crow-down',[19,17,9,12],`${flight} farm-flight-wing-down`);
      } else if (q.crowArrival && motion) {
        sprite('crow',[19,17,9,12],'farm-crow-arrival farm-flight-wing-up');
        sprite('crow-down',[19,17,9,12],'farm-crow-arrival farm-flight-wing-down');
        object('crow','farm-crow','farm-crow-landing');
      } else object('crow','farm-crow');
      delete q.crowArrival;
    }
  }
  if (room === 'farm-tower') {
    if (q.web) sprite('farm-tower-web',[33,9,34,78]);
    if (visual === 'farm-climb') {
      sprite('lottie',[51,58,10,29],animate('farm-climbing-lottie'));
      if (!q.web) sprite('farm-regeneration',[47,58,20,35],animate('farm-climbing-lottie'));
    }
  }
  if (room === 'farm-study') {
    if (q.stew) {
      sprite('farm-lottie-stew',[20,49,18,42]);
      sprite('farm-witch',[38,32,20,58]);
      sprite('farm-scarecrow',[67,39,15,50]);
      sprite('farm-stew-cauldron',[46,54,24,41]);
      if (found.includes('spider-creature')) sprite('farm-spider',[76,64,18,24]);
      if (found.includes('medusa')) sprite('farm-medusa',[2,50,24,42]);
    } else if (!found.includes('witch') || after === 'witch') object('witch','farm-witch',after === 'witch' ? 'reveal' : '');
  }
}
