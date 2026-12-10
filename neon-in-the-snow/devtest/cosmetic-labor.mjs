import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {locationScale} from './data/location-scale.mjs';
import {wallRepair} from './infrastructure.mjs?v=pixel-prototype-1';

export const cosmeticStandards={
 paint:{small:[480,2],medium:[720,3],large:[840,4]},
 ceiling:{small:[240,2],medium:[480,2],large:[840,3]},
 flooring:{small:[840,2],medium:[1680,3],large:[2520,4]}
};

export function cosmeticKeys(id){
 if(id==='restrooms2')return []; // Legacy alias for the first-floor service corridor.
 const size=locationScale[id],store=mall[id]?.store,keys=[];
 if(wallRepair(id)||['east1','west1'].includes(id))keys.push('paint');
 if((store&&size==='small')||['restrooms1','department','supermarket','arcade'].includes(id))keys.push('ceiling');
 if((store&&size==='small')||['restrooms1','service','service2','corridor2','entrance','food','department','supermarket','cinema','arcade'].includes(id))keys.push('flooring');
 return keys;
}
