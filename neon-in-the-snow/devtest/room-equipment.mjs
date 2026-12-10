import {kitchenSite,plumbing} from './infrastructure.mjs?v=pixel-prototype-1';

export const utilityEquipment=['commercial-cookware-set','workbench','storage-shelving','shelves'];
export const anyStock=room=>Object.keys(room?.stock||{}).length>0;
export const gardenReady=room=>Boolean(room?.installed?.planter||room?.crop);
export const kitchenReady=(room,id)=>id==='food'||room?.facility==='kitchen'||Boolean(room?.installed?.['commercial-cookware-set']&&
 kitchenSite(id)&&(!plumbing(id)||room.done?.plumbing));
export const workshopReady=room=>room?.facility==='workshop'||Boolean(room?.installed?.workbench&&room.done?.electrical);
export const storageReady=room=>room?.facility==='storage'||anyStock(room)||Boolean(room?.installed?.['storage-shelving']||room?.installed?.shelves);
export const securityReady=room=>room?.facility==='security'||Boolean(room?.recreation?.['baseball-bat']);
