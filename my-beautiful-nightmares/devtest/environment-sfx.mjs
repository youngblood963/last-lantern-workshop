import { playEffect, soundEnabled } from './audio.mjs?v=final-audio-audit-1';

const assets = {
  'cemetery-gate':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/fcedc21e3c3804c3c8f2bb834143beab442c604ab8130d2d552795895a62d6cf/cemetery-gate.mp3',
  'doll-crawl':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/525236ad52e5e81ce97a1629af85732e16e91acb941cf782418fdd92504bc8bf/doll-crawl.mp3',
  'dig-earth':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/27846bc7828084d07ef2acc27d922f9e12ca7410d87409455205bcc0fdf04ea5/dig-earth.mp3',
  'chest-open':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/8ea0f32631f23abcc64f7cc948b8dc17f88032fcf939c08d766020e162b83537/chest-open.mp3',
  'basement-window':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/27e44f23c4d6be5076b68cb673e755772bd2a60c4fb5ca4e1ceb843fb2fa5515/basement-window.mp3',
  'key-turn':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/66a06f7de831f1877deff491c52679a8fd025752922a392c42a9dfaca1fbfa7c/key-turn.mp3?v=late-environment-sfx-1',
  'ratchet':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/1baa0a841af1ffde40a419efbfdf1a370f3505695b9f46012b15e3c02b56cf2b/ratchet.mp3?v=late-environment-sfx-1',
  'mechanism':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/7343c135cde34f9ef4932e86e1b9fcd4f7d3a647d495c2eb9bc7401a91c966a4/mechanism.mp3?v=late-environment-sfx-1',
  'cloth-tear':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/278469c3582e73dc24c5a0674f3de82051134e62c10e54943d61c884ef58c5dd/cloth-tear.mp3?v=late-environment-sfx-1',
  'branches':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/eea2e48f1a53737204b82bb705464cc9fdce636fd3f952b0043d1e0c45704dfe/branches.mp3?v=late-environment-sfx-1',
  'glass-shatter':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/b2cdee93e6d2767b695faee0a5335794129d4529116f149f175661af24dfbe5a/glass-shatter.mp3?v=late-environment-sfx-1',
  'door-close':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/db9ed86b5661e9f81995012ce272f2a6944ad5770f6475259eecd04cdc915f1d/door-close.mp3?v=late-environment-sfx-1',
  'masonry':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/a4b0a74ac6b8af2a1bb018f43626d292905ac9601dc55a2aa6ed510f3520f831/masonry.mp3?v=late-environment-sfx-1',
  'stone-slide':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/229e4ecfcf2ece23ff4a32657033ffd11e84c859f308a01a2695ea5b5db37474/stone-slide.mp3?v=late-environment-sfx-1',
};
// Existing cues retain Forge's gain. New short one-shots sit comfortably below voices.
const lateGains = {'key-turn':.47,ratchet:.48,mechanism:.43,'cloth-tear':.42,branches:.65,'glass-shatter':.39,'door-close':.43,masonry:.40,'stone-slide':.36};
const clips = new Map();
let current;

export function stopEnvironmentalEffect() {
  current?.pause();
  current = undefined;
}

export function playEnvironmentalEffect(name) {
  if (!soundEnabled()) return;
  if (!Object.hasOwn(assets,name)) return;
  stopEnvironmentalEffect();
  // A new one-shot element for late-game cues avoids stale pause events when installing parts rapidly.
  let clip = Object.hasOwn(lateGains,name) ? undefined : clips.get(name);
  if (!clip) {
    clip = new Audio(assets[name]);
    clip.volume = lateGains[name] ?? 0.65;
    if (!Object.hasOwn(lateGains,name)) clips.set(name,clip);
  }
  current = clip;
  playEffect(clip);
}


// Only read puzzle state: the interaction itself owns every progression change.
export function lateCueSnapshot(s,target) {
  if (s.chapter===5) {
    const q=s.story.workshop??{};
    if(target==='machine')return q.awake?'awake':q.machineParts?.includes('winding-crank')?'crank':q.panel?'panel':'closed';
  }
  if(s.chapter===6) {
    const q=s.story.castle??{};
    if(target==='front-door')return !!q.front;
    if(target==='garden-gate')return !!q.garden;
    if(target==='caretaker-door')return !!q.caretakerOpen;
  }
  return null;
}
const fiveEffects={'five-awakening':'mechanism','five-clear-growth':'branches','five-rot':'branches','five-glass':'glass-shatter','five-cabinet-open':'ratchet'};
const sixEffects={'six-mechanical':'mechanism','six-stone':'stone-slide','six-door-close':'door-close','six-dig':'dig-earth','six-crawl':'doll-crawl','six-shrink':'ratchet','six-boiler':'ratchet','six-masonry':'masonry','six-tear':'cloth-tear'};
// Invoked solely after a live successful Hand dispatch, never from rendering or loading.
export function lateInteractionCue(s,target,before,selection) {
  if(s.chapter!==5&&s.chapter!==6)return null;
  const effect=s.dialogue?.sceneEffect;
  const effects=s.chapter===5?fiveEffects:sixEffects;
  if(Object.hasOwn(effects,effect))return effects[effect];
  const after=lateCueSnapshot(s,target);
  if(before===after)return null;
  if(s.chapter===5&&target==='machine'&&['panel','crank'].includes(after))return 'ratchet';
  if(s.chapter===6&&after===true){
    if(target==='garden-gate')return 'key-turn';
    if(target==='caretaker-door'&&selection?.id==='six-bedroom-key')return 'key-turn';
    if(target==='front-door')return 'ratchet';
  }
  return null;
}
