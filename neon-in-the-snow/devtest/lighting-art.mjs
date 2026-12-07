import {lighting} from './data/lighting.mjs?v=2';

// The existing image supplies the geometry and surface texture. The layer adds
// fixture emission, localized spill and soft floor reflections in the same frame.
function fixtureLight({fixtures}){
 const cores=[],spill=[],reflections=[];
 for(const [x,y,width] of fixtures){
  const tone=width?'226 239 255':'255 219 161';
  const core=width?width/2:1.2;
  cores.push(`radial-gradient(ellipse ${core}% ${width ? .9 : 1.5}% at ${x}% ${y}%,rgb(255 251 233 / .96),rgb(${tone} / .54) 48%,transparent 100%)`);
  spill.push(`radial-gradient(ellipse ${width?19:15}% 34% at ${x}% ${Math.min(y+10,62)}%,rgb(${tone} / .2),rgb(${tone} / .08) 53%,transparent 100%)`);
  reflections.push(`radial-gradient(ellipse ${width?10:6}% 13% at ${x}% ${79+y/7}%,rgb(${tone} / .13),transparent 100%)`);
 }
 return [...cores,...spill,...reflections].join(',');
}
export function lightingArtwork(viewport,id){
 if(viewport.dataset.lighting===id)return;
 if(!lighting[id]){
  delete viewport.dataset.lighting;
  viewport.style.removeProperty('--fixture-light');
  return;
 }
 viewport.dataset.lighting=id;
 viewport.style.setProperty('--fixture-light',fixtureLight(lighting[id]));
}
