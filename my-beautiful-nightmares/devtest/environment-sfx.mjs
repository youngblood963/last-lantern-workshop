import { playEffect, soundEnabled } from './audio.mjs?v=home-before-midnight-1';

const assets = {
  'cemetery-gate':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/fcedc21e3c3804c3c8f2bb834143beab442c604ab8130d2d552795895a62d6cf/cemetery-gate.mp3',
  'doll-crawl':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/525236ad52e5e81ce97a1629af85732e16e91acb941cf782418fdd92504bc8bf/doll-crawl.mp3',
  'dig-earth':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/27846bc7828084d07ef2acc27d922f9e12ca7410d87409455205bcc0fdf04ea5/dig-earth.mp3',
  'chest-open':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/8ea0f32631f23abcc64f7cc948b8dc17f88032fcf939c08d766020e162b83537/chest-open.mp3',
  'basement-window':'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/sfx/27e44f23c4d6be5076b68cb673e755772bd2a60c4fb5ca4e1ceb843fb2fa5515/basement-window.mp3',
};
const clips = new Map();
let current;

export function stopEnvironmentalEffect() {
  current?.pause();
  current = undefined;
}

export function playEnvironmentalEffect(name) {
  if (!soundEnabled()) return;
  stopEnvironmentalEffect();
  let clip = clips.get(name);
  if (!clip) {
    clip = new Audio(assets[name]);
    clip.volume = 0.65;
    clips.set(name,clip);
  }
  current = clip;
  playEffect(clip);
}

