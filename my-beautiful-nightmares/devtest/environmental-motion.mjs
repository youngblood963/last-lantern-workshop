// Presentation only: all puzzle state is committed before these effects run.
// Foregrounds use exact pixels of the source illustration, positioned in scene space.
export const environmentalMotions = {
  'doll-shed': {scene:'gravedigger-shed',transition:true,duration:2800,actor:'doll-porch-layered.webp',start:[19,70,11,18],end:[37,68,6,10],mask:'polygon(34% 64%,47% 64%,47% 79%,34% 79%)'},
  'mumbles-shed': {scene:'gravedigger-shed',transition:true,duration:2800,actor:'mumbles-porch-layered.webp',start:[19,74,10,14],end:[37,70,5,7],mask:'polygon(34% 64%,47% 64%,47% 79%,34% 79%)'},
  'doll-porch': {scene:'cottage-front',duration:3200,actor:'doll-porch-layered.webp',start:[55,70,13,21],end:[58,64,8,11],mask:'polygon(22% 67%, 79% 67%, 80% 75%, 61% 76%, 61% 81%, 39% 81%, 39% 76%, 22% 75%)'},
  'mumbles-porch': {scene:'cottage-front',duration:3200,actor:'mumbles-porch-layered.webp',start:[55,74,12,16],end:[58,65,7,10],mask:'polygon(22% 67%, 79% 67%, 80% 75%, 61% 76%, 61% 81%, 39% 81%, 39% 76%, 22% 75%)'},
  'bucket-crawl': {scene:'cathedral-rooftop',duration:2800,actor:'doll-porch-layered.webp',start:[66,66,6,12],end:[74.1,72,2.6,4.2],prop:{art:'worm-bucket',bounds:[73,70,5,8],mask:'polygon(0 48%, 20% 54%, 50% 57%, 80% 53%, 100% 45%, 100% 100%, 0 100%)'}},
  'bucket-shrink': {scene:'cathedral-rooftop',duration:2800,actor:'mumbles-porch-layered.webp',start:[67,68,6,10],end:[74.1,72,2.6,4.2],prop:{art:'worm-bucket',bounds:[73,70,5,8],mask:'polygon(0 48%, 20% 54%, 50% 57%, 80% 53%, 100% 45%, 100% 100%, 0 100%)'}},
  'six-crawl': {scene:'six-castle-side-entrance',duration:3000,actor:'doll-porch-layered.webp',start:[74,59,8,15],end:[81.7,61,3.4,6.7],mask:'polygon(80.5% 60%,85.7% 60%,85.7% 69.8%,80.5% 69.8%)'},
  'six-shrink': {scene:'six-castle-side-entrance',duration:3000,actor:'mumbles-porch-layered.webp',start:[75,63,7,12],end:[81.7,62,3.4,5.9],mask:'polygon(80.5% 60%,85.7% 60%,85.7% 69.8%,80.5% 69.8%)'},
  'six-dog-entry': {scene:'six-upper-hallway-open',duration:2600,actor:'six-dog-run.webp',fallback:'six-dog-awake.webp',start:[61.5,44.95,29,42.05],end:[-8.05,33.1,13.05,31.9],mask:'polygon(0 0, 6.3% 0, 6.3% 26%, 5.8% 34%, 5.8% 67.5%, 0 74%)',run:true},
  'six-spiders': {scene:'six-upper-hallway',duration:2300,actor:'farm-spider.webp',start:[68,73,3.6,5.4],end:[73,60,1.8,3],mask:'polygon(70.3% 24%,78.8% 24%,80% 66.7%,69.3% 66.7%)',spiders:true},
  'six-phase-walk': {scene:'six-basement-boiler-room',duration:2600,actor:'six-ghost.webp',start:[54,31,25,50],end:[91,18,17,42],mask:'polygon(84% 0,100% 0,100% 73%,84% 68%)',phase:true},
};
export function phaseWalkEffect(before,after,target,ability){
  return target==='basement-wall'&&ability==='ghost'&&before?.room==='six-boiler'&&after.room==='six-storage'&&after.story.castle?.storageVisited?'six-phase-walk':null;
}
