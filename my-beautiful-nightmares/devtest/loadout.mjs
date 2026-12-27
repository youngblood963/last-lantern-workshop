import { chapterSixItems, chapterSixBios } from './chapter-six.mjs?v=final-polish-review-1';
import { assetPath } from './asset-path.mjs';
import { chapterFiveItems } from './chapter-five.mjs?v=final-playtest-1';
import { chapterTwoItems } from './chapter-two.mjs?v=final-playtest-1';
import { chapterThreeItems } from './chapter-three.mjs?v=final-polish-review-1';
import { chapterFourItems } from './chapter-four.mjs?v=playtester-repairs-20261227';
import { items, bios } from './world.mjs?v=playtester-repairs-20261227';

export const itemDescriptions = {
  ...Object.fromEntries(Object.entries(chapterSixItems).map(([id,[,description]])=>[id,description])),
  ...Object.fromEntries(Object.entries({...chapterThreeItems,...chapterFourItems,...chapterFiveItems}).map(([id,[,description]]) => [id,description])),
  ...Object.fromEntries(Object.entries(chapterTwoItems).map(([id,[,description]]) => [id,description])),
  'chest-key': 'An antique key with a bow shaped like the lock on the study chest.',
  'broken-bell': 'Mumbles’ brass bell. It has nothing inside to make it ring.',
  clapper: 'The little brass tongue that makes a bell ring.',
  'repaired-bell': 'The repaired bell gives a clear, comforting ring.',
  'study-key': 'A long iron key that fits the study door.', 
  'music-left': 'The left half of an old lullaby, torn down the middle.',
  'music-right': 'The right half of an old lullaby, torn down the middle.',
  music: 'The two halves fit together to reveal the complete lullaby.',
  flashlight: 'An old flashlight with an empty battery compartment.',
  battery: 'A single copper-top battery.',
  light: 'The flashlight casts a steady beam into dark corners.',
  cookie: 'A chocolate-chip cookie from the kitchen jar.',
  key: 'An antique key marked with the emblem of a cemetery gate.',
};

export const itemArt = id => assetPath(id.startsWith('six-') ? `./art/six-item-${id.slice(4)}.webp` : `./art/item-${id === 'captured-slime' ? 'bottle-black-goo' : id}.webp?v=illustrated`);
const abilityIconIds = { 'living-scarecrow':'scarecrow', 'spider-creature':'spider', 'living-machine':'five-0', marionettist:'five-1', 'the-hollow-stag':'five-2', 'living-slime':'five-3' };
export const abilityArt = id => assetPath(Object.hasOwn(chapterSixBios,id)?`./art/six-ability-${id}.webp`:`./art/ability-${abilityIconIds[id] ?? id}.webp`);

export function loadoutEntries(state, type) {
  if (type === 'item') return [...new Set(state.inventory)].filter(id => Object.hasOwn(items,id)).map(id => ({
    id, name: id === 'worm' && state.inventory.filter(item => item === id).length > 1 ? 'Worm ×'+state.inventory.filter(item=>item===id).length : items[id], description: itemDescriptions[id], src: itemArt(id),
  }));
  return state.found.filter(id => Object.hasOwn(bios,id) && !(id==='gargoyle'&&state.story.farm?.flightAway&&state.chapter<6) && !(id === 'living-doll' && state.chapter === 5 && state.story.workshop?.dollCompany)).map(id => ({
    id, name: bios[id][2], description: bios[id][3], src: abilityArt(id),
  }));
}
