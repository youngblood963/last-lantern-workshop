import {powered} from './utilities.mjs?v=pixel-prototype-1';
import {items} from './data/items.mjs?v=pixel-prototype-1';

function missingRequirements(item,installed,power,occupied=false){
 const has=id=>installed[id]>0;
 const powered=power?[]:['Regional generator and repaired wiring'];
 switch(item.requirement){
  case 'occupied':return [];
  case 'battery-media':return [...(has('battery-pack')?[]:['Batteries']),...(has('cassettes')?[]:['Cassette Collection'])];
  case 'powered-media':return [...powered,...(has('cassettes')||has('vinyl-records')?[]:['Cassette or Vinyl Record Collection'])];
  case 'power':return powered;
  case 'battery':return has('battery-pack')?[]:['Batteries'];
  case 'cassette':{
   if((has('home-stereo')||has('deluxe-stereo'))&&power)return [];
   if((has('cassette-player')||has('boombox'))&&has('battery-pack'))return [];
   return ['Operational cassette playback equipment'];
  }
  case 'record':return [...powered,...(has('record-player')||has('home-stereo')||has('deluxe-stereo')?[]:['Record Player or Stereo System'])];
  case 'tv':{
   const source=has('vcr')&&has('vhs-movies');
   return [...powered,...(source?[]:['VCR and VHS movies'])];
  }
  case 'console':return [...powered,...(has('color-tv')?[]:['Color Television']),...(has('game-cartridge')?[]:['Video Game Cartridge'])];
  case 'computer':return [...powered,...(has('computer-software')?[]:['Computer Software Collection'])];
  case 'software':return [...powered,...(has('home-computer')?[]:['Home Computer'])];
  default:return [];
 }
}
export const recreationRequirements=item=>missingRequirements(item,{},false);
export function roomRecreation(state,id){
 const room=state.phase.rooms[id],installed=room?.recreation||{};
 return Object.keys(installed).filter(key=>items[key]?.recreation&&installed[key]>0).map(key=>{
  const item=items[key];
  const missing=missingRequirements(item,installed,powered(state,id));
  return {item,missing,points:missing.length?0:item.happiness};
 });
}
export function recreationCapacity(state){
 const contributing=new Set();
 for(const entry of state.inventory||[]){
  const item=items[entry?.id];
  if(item?.recreation&&item.happiness>0&&!item.requirement&&entry.quantity>0)contributing.add(item.id);
 }
 for(const id of Object.keys(state.phase.rooms)){
  for(const {item,points} of roomRecreation(state,id))if(points>0)contributing.add(item.id);
 }
 return [...contributing].reduce((sum,id)=>sum+items[id].happiness,0);
}
