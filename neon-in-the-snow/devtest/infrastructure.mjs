import {mall} from './data/mall.mjs?v=10';

export const restrooms=id=>id==='restrooms1'||id==='restrooms2';
export const plumbing=id=>restrooms(id)||['burger','citrus','pizza','taco','kitchen','sandwich','109','117','118','supermarket'].includes(id);
export const restorable=id=>restrooms(id)||(mall[id]?.floor===1&&mall[id].store);
export const repairKeys=id=>restrooms(id)?['bulb','electrical','plumbing','heating']:['bulb','electrical','lock','paint',...(plumbing(id)?['plumbing']:[]),'heating'];
export const rewards={debris:5,garbage:5,graffiti:5,sanitize:5,bulb:5,electrical:10,lock:5,paint:5,plumbing:10,heating:10,bed:5,bunk:5,furnishing:5,cleaned:10,repaired:10,facility:15};
