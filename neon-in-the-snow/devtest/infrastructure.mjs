import {mall} from './data/mall.mjs?v=16';

export const restrooms=id=>id==='restrooms1'||id==='restrooms2';
export const plumbing=id=>restrooms(id)||['atrium','burger','citrus','pizza','taco','kitchen','sandwich','118','supermarket'].includes(id);
export const restorable=id=>restrooms(id)||['food','docks','atrium'].includes(id)||(mall[id]?.floor===1&&mall[id].store);
// Counts follow the clearly visible ceiling fixtures and fixed wall lights.
export const bulbRequirements={
 atrium:8,food:7,docks:6,restrooms1:3,restrooms2:6,department:17,supermarket:10,
 burger:4,citrus:2,pizza:2,taco:2,kitchen:2,sandwich:5,
 101:6,102:13,103:5,104:9,105:6,106:7,107:7,108:8,109:4,110:7,
 111:7,112:5,113:4,114:4,115:5,116:8,117:4,118:3,119:12,120:6
};
export const bulbTarget=id=>bulbRequirements[id]||1;
export const repairKeys=id=>id==='atrium'?['electrical','bulb','plumbing','fountain']:id==='docks'?['electrical','bulb']:restrooms(id)?['bulb','electrical','plumbing','heating']:['bulb','electrical','lock','paint',...(plumbing(id)?['plumbing']:[]),'heating'];
export const rewards={debris:5,garbage:5,graffiti:5,sanitize:5,bulb:5,electrical:10,lock:5,paint:5,plumbing:10,fountain:10,heating:10,bed:5,bunk:5,furnishing:5,cleaned:10,repaired:10,facility:15};
