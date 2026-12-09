import { items, bios } from './world.mjs';

export const itemDescriptions = {
  'music-left': 'The left half of an old lullaby, torn down the middle.',
  'music-right': 'The right half of an old lullaby, torn down the middle.',
  music: 'The two halves fit together to reveal the complete lullaby.',
  flashlight: 'An old flashlight with an empty battery compartment.',
  battery: 'A single copper-top battery.',
  light: 'The flashlight casts a steady beam into dark corners.',
  cookie: 'A chocolate-chip cookie from the kitchen jar.',
  key: 'An antique key marked with the emblem of a cemetery gate.',
};

export const itemArt = id => `./art/item-${id}.webp?v=illustrated`;
export const abilityArt = id => `./art/ability-${id}.webp`;

export function loadoutEntries(state, type) {
  if (type === 'item') return state.inventory.filter(id => Object.hasOwn(items,id)).map(id => ({
    id, name: items[id], description: itemDescriptions[id], src: itemArt(id),
  }));
  return state.found.filter(id => Object.hasOwn(bios,id)).map(id => ({
    id, name: bios[id][2], description: bios[id][3], src: abilityArt(id),
  }));
}
