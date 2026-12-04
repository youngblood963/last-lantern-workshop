import {mall} from './data/mall.mjs?v=17';

export const restrooms=id=>id==='restrooms1'||id==='restrooms2';
export const plumbing=id=>restrooms(id)||['atrium','burger','citrus','pizza','taco','kitchen','sandwich','118','supermarket'].includes(id);
export const concourse=id=>/^(?:east|west)[12](?:-[01])?$/.test(id||'');
export const downstairsConcourse=id=>concourse(id)&&mall[id]?.floor===1;
export const cleaningOnly=id=>['docks','service','balcony','service2','corridor2'].includes(id);
export const escalator=id=>id==='westescalator'||id==='eastescalator';
export const publicStructure=id=>id==='entrance'||escalator(id);
export const openFloor=id=>id==='food'||id==='atrium';
export const needsEntry=id=>Boolean(mall[id]?.store||restrooms(id));
export const residentialLimit=id=>{
 if(['food','atrium','kitchen','department','supermarket','rink','cinema'].includes(id))return 6;
 return mall[id]?.store&&!['burger','citrus','pizza','taco','sandwich'].includes(id)?4:0;
};
export const restroomFixtures={
 'drinking-fountains':{label:'Repair Drinking Fountains',water:2,minutes:30,rp:5},
 sinks:{label:'Repair Sinks',hygiene:2,minutes:30,rp:5},
 toilets:{label:'Repair Toilets',hygiene:2,minutes:30,rp:5}
};
export const restorable=id=>restrooms(id)||openFloor(id)||cleaningOnly(id)||downstairsConcourse(id)||publicStructure(id)||Boolean(mall[id]?.store);
// Counts follow the clearly visible ceiling fixtures and fixed wall lights.
export const bulbRequirements={
 atrium:8,west1:6,east1:6,'west1-0':4,'west1-1':4,'east1-0':4,'east1-1':4,food:7,docks:6,restrooms1:3,restrooms2:6,entrance:4,eastescalator:4,westescalator:4,rink:12,cinema:8,arcade:6,department:17,supermarket:10,
 burger:4,citrus:2,pizza:2,taco:2,kitchen:2,sandwich:5,
 101:6,102:13,103:5,104:9,105:6,106:7,107:7,108:8,109:4,110:7,
 111:7,112:5,113:4,114:4,115:5,116:8,117:4,118:3,119:12,120:6
};
export const bulbTarget=id=>bulbRequirements[id]||1;
export function repairKeys(id){
 if(cleaningOnly(id))return [];
 if(downstairsConcourse(id))return ['electrical','bulb','paint'];
 if(id==='atrium')return ['electrical','bulb','plumbing','fountain'];
 if(id==='entrance')return ['electrical','bulb','entrance-doors','entrance-windows'];
 if(escalator(id))return ['electrical','bulb','escalator-repair'];
 if(restrooms(id))return ['electrical','bulb','plumbing',...Object.keys(restroomFixtures)];
 return ['bulb','electrical','lock','paint',...(plumbing(id)?['plumbing']:[]),'heating'];
}
export const rewards={'entrance-doors':10,'entrance-windows':10,'escalator-repair':10,debris:5,garbage:5,graffiti:5,sanitize:5,bulb:5,electrical:10,lock:5,paint:5,plumbing:10,fountain:10,heating:10,bed:5,bunk:5,furnishing:5,cleaned:10,repaired:10,facility:15};
