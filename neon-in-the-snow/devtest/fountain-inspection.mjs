import {cleaned} from './campaign.mjs?v=pixel-prototype-1';
import {fountainActive} from './utilities.mjs?v=pixel-prototype-1';

const artwork={
 past:new URL('./assets/mall/fountain/fountain_1986_exterior.webp',import.meta.url).href,
 abandoned:new URL('./assets/mall/fountain/fountain_future_exterior.webp',import.meta.url).href,
 cleaned:new URL('./assets/mall/cleaned-common/fountain.webp',import.meta.url).href,
 running:new URL('./assets/mall/repurposed/fountain.webp',import.meta.url).href
};

export function fountainInspectionArtwork(state){
 if(state.era==='past')return artwork.past;
 if(fountainActive(state))return artwork.running;
 return cleaned(state,'atrium')?artwork.cleaned:artwork.abandoned;
}
