import {lighting} from './data/lighting.mjs?v=3';

// The existing image supplies the geometry and surface texture. The layer adds
// fixture emission, localized spill and soft floor reflections in the same frame.
function fixtureLight(fixtures){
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
export function lightingArtwork(viewport,id,upperLanding=false,cleared=false){
 const profile=lighting[id];
 const upper=upperLanding&&profile?.upperFixtures;
 const pixel=cleared&&id==='211';
 const artId=pixel?id+'-cleared':upper?id+'-upper':id;
 if(viewport.dataset.lighting===artId)return;
 if(!profile){
  delete viewport.dataset.lighting;
  viewport.style.removeProperty('--fixture-light');
  return;
 }
 viewport.dataset.lighting=artId;
 viewport.style.setProperty('--fixture-light',fixtureLight(pixel?[[43,6,7],[63,6,7],[45,29,4],[53,29,4]]:upper||profile.fixtures));
}
