import {mall} from './data/mall.mjs?v=restoration-audit-1';
import {quantity} from './restoration.mjs?v=teen-1';

// Each room belongs to one circuit. Storefront blocks inherit their concourse circuit.
export const circuits={
 atrium:{label:'Central Atrium & Services',rooms:['atrium','fountain','entrance','service','maintenance','docks','westescalator','eastescalator']},
 west1:{label:'First-floor West',rooms:['department']},
 east1:{label:'First-floor East',rooms:['supermarket']},
 food:{label:'Food Court',rooms:['food','burger','citrus','pizza','taco','kitchen','sandwich','restrooms1']},
 west2:{label:'Second-floor West',rooms:['rink']},
 east2:{label:'Second-floor East',rooms:['cinema','arcade']},
 balcony:{label:'Upper Atrium & Services',rooms:['balcony','restrooms2','service2','corridor2','storage']}
};
export function circuitFor(id){
 if(!id)return undefined;
 return Object.keys(circuits).find(p=>id===p||circuits[p].rooms.includes(id)||id.startsWith(p+'-')||mall[id]?.parent?.startsWith(p+'-'));
}
export function operatingGenerators(state){
 const fuel=quantity(state,'fuel');
 return Object.keys(circuits).filter(id=>state.phase.generators?.[id]?.enabled).slice(0,fuel);
}
export const powered=(state,id)=>Boolean(state.phase.rooms[id]?.done.electrical&&operatingGenerators(state).includes(circuitFor(id)));
export const fountainActive=state=>Boolean(state.phase.rooms.atrium?.done.plumbing&&state.phase.rooms.atrium?.done.fountain&&powered(state,'atrium'));
