import {items} from './data/items.mjs?v=7';

function missingRequirements(item,installed,power){
 const has=id=>installed[id]>0;
 const powered=power?[]:['Repaired electrical wiring'];
 switch(item.requirement){
  case 'power':return powered;
  case 'battery':return power||has('battery-pack')?[]:['Battery Pack or repaired electrical wiring'];
  case 'cassette':return !has('cassette-player')?['Portable Cassette Player']:
   power||has('battery-pack')?[]:['Battery Pack or repaired electrical wiring'];
  case 'record':return [...powered,...(has('record-player')?[]:['Record Player'])];
  case 'tv':{
   const source=(has('vcr')&&has('vhs-movies'))||(has('game-console')&&has('game-cartridge'));
   return [...powered,...(source?[]:['VCR and VHS movies, or console and game cartridge'])];
  }
  case 'console':return [...powered,...(has('color-tv')?[]:['Color Television']),...(has('game-cartridge')?[]:['Video Game Cartridge'])];
  default:return [];
 }
}
export const recreationRequirements=item=>missingRequirements(item,{},false);
export function roomRecreation(state,id){
 const room=state.phase.rooms[id],installed=room?.recreation||{};
 return Object.keys(installed).filter(key=>items[key]?.recreation&&installed[key]>0).map(key=>{
  const item=items[key];
  const missing=missingRequirements(item,installed,Boolean(room?.done.electrical));
  return {item,missing,points:missing.length?0:item.happiness};
 });
}
export function recreationCapacity(state){
 return Object.keys(state.phase.rooms).reduce((total,id)=>total+roomRecreation(state,id).reduce((sum,entry)=>sum+entry.points,0),0);
}
