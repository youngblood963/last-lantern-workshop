import {receive} from './economy.mjs?v=pixel-prototype-1';

export const samples={
 pizza:['Pizza','food'],
 burger:['Burger','food'],
 citrus:['Orange drink','water'],
 taco:['Taco','food'],
 kitchen:['Hot food','food'],
 sandwich:['Sandwich','food'],
 supermarket:['Food','food'],
 218:['Candy','food']
};

export function availableSample(state){
 if(state.era!=='past'||!state.inside||state.phase.sampleDays?.[state.location]===state.day)return null;
 return Object.hasOwn(samples,state.location)?samples[state.location]:null;
}

export function claimSample(state){
 const sample=availableSample(state);
 if(!sample)return false;
 const [name,resource]=sample;
 receive(state,resource);
 (state.phase.sampleDays??={})[state.location]=state.day;
 return name+' sample collected. +1 '+(resource==='food'?'Food':'Water')+'.';
}
