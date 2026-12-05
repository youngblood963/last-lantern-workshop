import {powered} from './utilities.mjs?v=2';
import {items} from './data/items.mjs?v=12';

function missingRequirements(item,installed,power,occupied=false){
 const has=id=>installed[id]>0;
 const powered=power?[]:['Regional generator and repaired wiring'];
 switch(item.requirement){
  case 'occupied':return occupied?[]:['An occupied room'];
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
 const occupied=(state.phase.playerRoom||'food')===id||Object.values(state.phase.workers).some(w=>w.room===id);
 return Object.keys(installed).filter(key=>items[key]?.recreation&&installed[key]>0).map(key=>{
  const item=items[key];
  const missing=missingRequirements(item,installed,powered(state,id),occupied);
  return {item,missing,points:missing.length?0:item.happiness};
 });
}
export function recreationCapacity(state){
 // Reusable recreational goods contribute while the community owns them. Items
 // moved into a room leave inventory and are counted from the room record, so
 // moving them never creates or removes a benefit.
 const owned={};
 for(const entry of state.inventory||[]){
  const item=items[entry?.id];
  if(item?.recreation&&item.happiness>0&&!item.temporaryHappiness)owned[item.id]=(owned[item.id]||0)+(entry.quantity||1);
 }
 for(const room of Object.values(state.phase.rooms||{}))for(const [id,count] of Object.entries(room.recreation||{})){
  if(items[id]?.recreation&&items[id].happiness>0&&!items[id].temporaryHappiness)owned[id]=(owned[id]||0)+count;
 }
 return Object.entries(owned).reduce((sum,[id,count])=>sum+items[id].happiness*count,0);
}
