import { farm, farmTargetBounds, meshBonnet, silkVisible, scarecrowPickupVisible } from './chapter-four.mjs?v=playtester-repairs-20261227';

export function farmBackground(state) {
  const q = farm(state);
  if (state.room === 'farm-road') return 'farm-road-empty';
  if (state.room === 'farm-interior' && state.acquired.includes('shawl')) return 'farm-interior-empty';
  if (state.room === 'farm-backyard' && q.cellarUnlocked) return 'farm-backyard-open';
  if (state.room === 'farm-study' && q.stew) return 'farm-stew';
  return state.room;
}

const animatedEncounters = new WeakSet();

export function renderFarm(state,sprite) {
  const {room,dialogue,acquired,found} = state;
  const q = farm(state);
  const line = dialogue?.index ?? 0;
  const after = dialogue?.after;
  const visual = dialogue?.sceneEffect;
  const motion = !state.reduceMotion && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animate = style => motion && line === 0 ? style : '';
  const animateOnce = style => {
    if (!motion || line !== 0 || animatedEncounters.has(dialogue)) return '';
    animatedEncounters.add(dialogue);
    return style;
  };
  const object = (id,art,style) => sprite(art ?? `farm-${id}`,farmTargetBounds(state,id),style);
  if (room === 'cornfield-road') {
    if (visual === 'farm-intro') {
      sprite('lottie',[25,33,15,59]);
      if (line < 2) sprite(line ? 'farm-gracie' : 'farm-gracie-bone',[50.7,59.8,21.6,23.2],motion ? line ? 'farm-dog-run' : 'farm-dog-wag' : '');
      if (line===1 && motion) sprite('cornfield-road',[0,0,100,100],'farm-run-foreground cornfield-run-foreground');
    }
    if (!acquired.includes('dog-bone') && (visual !== 'farm-intro' || line > 0)) object('dog-bone');
  }
  if (room === 'farm-road') {
    if(visual==='farm-crow-explanation')sprite('lottie',[37,40,13,49]);
    if(after==='living-scarecrow') sprite('farm-scarecrow',[36,27,19,54],animateOnce('farm-scarecrow-appear'));
    else if(!found.includes('living-scarecrow')) {
      sprite(q.scarecrowOutfit?.includes('work-gloves')?'farm-scarecrow-dormant-gloves':'farm-scarecrow-dormant',[7,26,27,53]);
      for(const [item,bounds] of Object.entries({bonnet:[15.9,28,9.2,11],'worn-shoes':[15.7,70,10.2,9]}))
        if(q.scarecrowOutfit?.includes(item))sprite('farm-'+item,bounds);
    }
  }
  if (room === 'farm-barn') {
    if (!acquired.includes('wheelbarrow')) object('wheelbarrow');
    if (scarecrowPickupVisible(state,'work-gloves') && !acquired.includes('gloves-box')) object('gloves-box','item-gloves-box','five-inactive');
    if (silkVisible(state) && after !== 'spider-creature') {
      sprite('farm-silk',[32,26,.83,12.65],'farm-silk');
    }
    if (after === 'spider-creature') sprite('farm-spider',[21,45,29,38],'reveal');
  }
  if (room === 'farm-porch') {
    if (!q.gracieGone || visual === 'farm-gracie-fetch' && motion && line === 0) {
      object('gracie','farm-gracie',visual === 'farm-gracie-fetch' && motion ? 'farm-dog-run' : animate('farm-dog-wag'));
      if(visual==='farm-gracie-fetch'&&motion&&line===0)sprite('farm-porch',[0,0,100,100],'farm-run-foreground porch-run-foreground');
    }
  }
  if (room === 'farm-backyard') {
    if (!acquired.includes('stick')) object('stick');
    if(visual==='farm-gargoyle-departure'){sprite('lottie',[42,41,12,49]);sprite('gargoyle',[55,32,25,57]);}
  }
  if (room === 'farm-basement') {
    if (scarecrowPickupVisible(state,'worn-shoes')) object('worn-shoes');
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
    if (!q.womanGone) {object('woman','farm-woman-stones',visual === 'farm-hypnosis' ? animate('farm-trance') : '');if(q.wheelbarrow)sprite('farm-wheelbarrow',[53,69,18,19]);}
    else {
      const perch = farmTargetBounds(state,'crow');
      sprite('farm-nest',[20.5,10.5,9,7.5]);
      if (!acquired.includes('mirror')) sprite('farm-mirror',[23.5,10.7,4,6],'farm-nest-mirror');
      if (['farm-crow-retrieve','farm-crow-sight'].includes(visual) && motion) {
        const flight = visual === 'farm-crow-sight' ? 'farm-crow-flight' : 'farm-crow-fetch';
        sprite('crow',perch,`${flight} farm-flight-wing-up`);
        sprite('crow-down',perch,`${flight} farm-flight-wing-down`);
      } else if (q.crowArrival && motion) {
        sprite('crow',perch,'farm-crow-arrival farm-flight-wing-up');
        sprite('crow-down',perch,'farm-crow-arrival farm-flight-wing-down');
        object('crow','farm-crow','farm-crow-landing');
      } else object('crow','farm-crow');
      delete q.crowArrival;
    }
  }
  if (room === 'farm-tower') {
    if(visual==='farm-tower-intro')sprite('lottie',[21,43,12,47]);
    if (q.web) sprite('farm-tower-web',[33,9,34,78]);
    if (q.towerAccess && !q.web) {
      sprite('farm-tower-vines-color',[42,18,16,69],visual === 'farm-climb' ? animateOnce('farm-vines-growing') : '');
    }
    if (visual === 'farm-climb' && q.web) sprite('lottie',[51,58,10,29],animate('farm-climbing-lottie'));
  }
  if (room === 'farm-study') {
    if (q.stew) {
      sprite('farm-lottie-stew',[20,49,18,42]);
      if (found.includes('witch')) sprite('farm-witch',[38,32,20,58]);
      if (found.includes('living-scarecrow')) sprite('farm-scarecrow',[67,39,15,50]);
      sprite('farm-stew-cauldron',[46,54,24,41]);
      if (found.includes('spider-creature')) sprite('farm-spider',[76,64,18,24]);
      if (found.includes('medusa')) sprite('farm-medusa',[2,50,24,42]);
    } else if (!found.includes('witch') || after === 'witch') object('witch','farm-witch',after === 'witch' ? 'reveal' : '');
  }
}
