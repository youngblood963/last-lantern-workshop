import {mall} from './data/mall.mjs?v=pixel-prototype-1';

export const concourseFacilities={
 west1:['department'],east1:['supermarket'],west2:['rink','arcade'],east2:['cinema']
};

const retired={
 west1:'west1-0',east1:'east1-0',west2:'west2-0',east2:'east2-0',
 westescalator:'eastescalator',restrooms2:'restrooms1'
};

export const powerControlLocation=id=>/^(?:east|west)[12]-[01]$/.test(id)?id.slice(0,-2):id;
export const activeLocation=(id,era)=>id==='fountain'&&era==='past'?'atrium':retired[id]??id;
export const destinationName=id=>({
 eastescalator:'Escalators',restrooms1:'Food Court Restrooms',
 westescalator:'Second Escalator',restrooms2:'Laundry Wing',
 west1:'West Concourse',east1:'East Concourse',west2:'West Concourse',east2:'East Concourse'
})[id]??mall[id]?.name;

export function adjacentLocations(id,era){
 switch(id){
  case 'atrium':return [era==='past'?'entrance':'fountain','food','service','eastescalator','west1-0','east1-0'];
  case 'fountain':return era==='future'?['atrium','entrance']:[];
  case 'entrance':return [era==='past'?'atrium':'fountain'];
  case 'balcony':return ['eastescalator','west2-0','east2-0','service2'];
  case 'eastescalator':return ['atrium','balcony'];
 }
 if(retired[id])return [];
 const bank=/^((?:east|west)[12])-([01])$/.exec(id);
 if(bank){
  const [,wing,index]=bank;
  return [...mall[id].links.filter(link=>mall[link].parent===id),wing+'-'+(1-Number(index)),
   wing.endsWith('1')?'atrium':'balcony',concourseFacilities[wing][0]];
 }
 const parent=mall[id]?.parent;
 if(parent&&concourseFacilities[parent]?.includes(id)){
  return [parent+'-0',parent+'-1',...(id==='rink'?['arcade']:id==='arcade'?['rink']:[])];
 }
 return mall[id]?.links??[];
}

export function returnLocation(state){
 const room=mall[state.location];
 const adjacent=adjacentLocations(room.id,state.era);
 const bank=concourseFacilities[room.parent];
 if(bank?.includes(room.id)){
  return state.history.findLast(id=>id===room.parent+'-0'||id===room.parent+'-1')??room.parent+'-0';
 }
 return room.parent??adjacent[0];
}

// Existing requirements remain attached to their original records so credit from
// old saves, assigned workers, partial lighting and earned rewards stay intact.
export function relatedRestoration(id){
 if(id==='eastescalator')return ['westescalator'];
 if(id==='restrooms1')return ['restrooms2'];
 if(/^(east|west)1-[01]$/.test(id))return [id.slice(0,-2)];
 return [];
}
