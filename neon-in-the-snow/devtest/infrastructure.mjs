import {lighting} from './data/lighting.mjs?v=2';
import {mall} from './data/mall.mjs?v=pixel-prototype-1';

export const restrooms=id=>id==='restrooms1';
export const washroomFixtures=id=>restrooms(id)||id==='service';
export const foodCourtVendor=id=>['burger','citrus','pizza','taco','kitchen','sandwich'].includes(id);
export const plumbing=id=>washroomFixtures(id)||['atrium','118','supermarket'].includes(id);
export const kitchenSite=id=>plumbing(id)||foodCourtVendor(id);
export const concourse=id=>/^(?:east|west)[12](?:-[01])?$/.test(id||'');
export const downstairsConcourse=id=>concourse(id)&&mall[id]?.floor===1;
export const cleaningOnly=id=>['docks','balcony','service2','corridor2'].includes(id);
export const escalator=id=>id==='eastescalator';
export const escalatorRepair={minutes:720,materials:{hardware:4,'electrical-kit':2,'heavy-duty-wiring':2,lubricant:2,'drive-belt':1}};
export const publicStructure=id=>id==='entrance'||escalator(id);
export const openFloor=id=>id==='food'||id==='atrium';
export const needsEntry=id=>Boolean(mall[id]?.store||restrooms(id));
export const restroomFixtures={
 'drinking-fountains':{label:'Repair Drinking Fountains',water:2,minutes:180,rp:5},
 sinks:{label:'Replace Sink',hygiene:2,minutes:60,rp:5},
 toilets:{label:'Replace Toilet',hygiene:2,minutes:120,rp:5}
};
export const restorable=id=>id==='maintenance'||washroomFixtures(id)||openFloor(id)||cleaningOnly(id)||downstairsConcourse(id)||publicStructure(id)||Boolean(mall[id]?.store);
export const bulbRequirements=Object.fromEntries(Object.entries(lighting).map(([id,profile])=>
 [id,Object.values(profile.materials).reduce((sum,count)=>sum+count,0)]));
export const bulbTarget=id=>bulbRequirements[id]||0;
export const ballastTarget=id=>Math.ceil((lighting[id]?.materials.tube||0)/4);

// Installed units are credited in recipe order, including partial repairs from older saves.
export function lightingMaterials(id,installed,count){
 const materials={};
 let skip=installed,left=count;
 for(const [item,total] of Object.entries(lighting[id]?.materials||{})){
  const units=Math.min(left,Math.max(0,total-skip));
  if(units>0)materials[item]=units;
  skip=Math.max(0,skip-total);
  left-=units;
  if(left<=0)break;
 }
 return materials;
}
export const retailPrototype=id=>id==='211';
export const retailRepairs=['bulb','electrical','lock','walls'];
export const retailFinishes=['paint','ceiling','flooring'];
export function retailRestored(state,id){
 const done=state.phase.rooms[id]?.done;
 return retailPrototype(id)&&Boolean(done?.['clear-room'])&&retailRepairs.every(key=>done[key]);
}
// Enclosed storefronts and rooms with patchable walls. Open decks, escalators,
// storefront banks, shared concourses and the exterior dock apron have no wall job.
export const wallRepair=id=>Boolean(mall[id]?.store)||[
 'entrance','food','restrooms1','restrooms2','service','service2','corridor2','maintenance'
].includes(id);

export function repairKeys(id,{walls=true}={}){
 const keys=baseRepairKeys(id);
 return walls&&wallRepair(id)&&!keys.includes('walls')?[...keys,'walls']:keys;
}

function baseRepairKeys(id){
 if(retailPrototype(id))return [...retailRepairs,'clear-room'];
 if(id==='maintenance')return ['electrical'];
 if(cleaningOnly(id))return [];
 if(downstairsConcourse(id))return ['electrical','bulb'];
 if(id==='atrium')return ['electrical','bulb','plumbing'];
 if(id==='entrance')return ['electrical','bulb','entrance-doors','entrance-windows'];
 if(escalator(id))return ['electrical','bulb','escalator-repair'];
 if(washroomFixtures(id))return ['electrical','bulb','plumbing',...Object.keys(restroomFixtures).filter(key=>id!=='service'||key!=='toilets')];
 return ['bulb','electrical','lock',...(plumbing(id)?['plumbing']:[])];
}
export const rewards={walls:5,'clear-room':5,ceiling:5,flooring:5,'entrance-doors':10,'entrance-windows':10,'escalator-repair':10,debris:5,garbage:5,graffiti:5,sanitize:5,bulb:5,electrical:10,lock:5,paint:5,plumbing:10,fountain:10,bed:5,bunk:5,furnishing:5,cleaned:10,repaired:10,facility:15};
