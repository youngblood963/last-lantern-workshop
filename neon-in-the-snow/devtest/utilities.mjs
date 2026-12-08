import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {quantity} from './restoration.mjs?v=pixel-prototype-1';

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
 const generators=state.phase.generators;
 if(fuel>0&&generators?.loadingDocks?.enabled&&state.phase.majorProjects?.['central-generator']?.completed)return ['central'];
 return Object.keys(circuits).filter(id=>generators?.[id]?.enabled).slice(0,fuel);
}
export const centralPowerActive=state=>operatingGenerators(state).includes('central');
export function circuitPowered(state,circuit){
 const running=operatingGenerators(state);
 return Boolean(circuit&&(running.includes('central')||running.includes(circuit)));
}
export const powered=(state,id)=>Boolean(state.phase.rooms[id]?.done.electrical&&circuitPowered(state,circuitFor(id)));
export const fountainActive=state=>Boolean(state.phase.majorProjects?.['grand-fountain']?.completed&&centralPowerActive(state)&&powered(state,'atrium'));

export const centralHeatingActive=state=>Boolean(state.phase.majorProjects?.['central-hvac']?.completed&&centralPowerActive(state)&&powered(state,'maintenance'));
export function powerCoverage(state){
 const total=Object.keys(circuits).length;
 const running=operatingGenerators(state);
 const supplied=running.includes('central')?total:running.length;
 return {supplied,total};
}
