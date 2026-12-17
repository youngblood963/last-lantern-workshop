// Review-only scene-local texture animation. Regions are percentages of the illustrated scene.
// No whole-background transforms. Static original artwork remains the fallback.
export const localRegions = Object.freeze({
 yard:[{kind:'foliage',box:[4,0,36,23]}],
 'wolf-meadow':[{kind:'foliage',box:[10,0,43,15]}],
 'meadow-cleared':[{kind:'foliage',box:[10,0,43,15]}],
 'farm-tower':[{kind:'foliage',box:[74,0,26,25]}],
 'cornfield-road':[{kind:'corn',box:[1,28,17,42]},{kind:'corn',box:[84,35,15,40]}],
 'farm-road-empty':[{kind:'corn',box:[0,25,17,39]},{kind:'corn',box:[85,37,15,35]}],
 'cottage-interior':[{kind:'fire',box:[84.5,48,5.6,11]}],
 'aerial-lake':[{kind:'fire',box:[56,63,4.2,5]},{kind:'water',box:[27,79,43,20]},{kind:'water',box:[65,30,18,7]}],
 'under-bridge':[{kind:'fire',box:[77,49,10,17]},{kind:'water',box:[67,43,13,6]}],
 'sacristy':[{kind:'web',box:[88,0,12,15]}],
 'six-kitchen':[{kind:'fire',box:[33.8,46,4.4,9]}],
 'six-basement-boiler-room':[{kind:'fire',box:[34,51,6,7]}],
 'six-basement-open':[{kind:'fire',box:[34,51,6,7]}],
 'six-den-occupied':[{kind:'fire',box:[26.5,48,6.8,18]}],
});
export function mountLocalizedPolish(plane,source,background,random) {
 if(!source)return;
 for(const {kind,box:[x,y,w,h]} of localRegions[background]??[]){
  const patch=document.createElement('div');patch.className='polish-local-patch polish-local-'+kind;
  Object.assign(patch.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
  const texture=document.createElement('img');texture.src=source;texture.alt='';texture.draggable=false;
  Object.assign(texture.style,{width:10000/w+'%',height:10000/h+'%',left:-100*x/w+'%',top:-100*y/h+'%'});
  patch.style.setProperty('--time',(kind==='fire'?1.8+random()*1.5:kind==='water'?5+random()*4:8+random()*7)+'s');
  patch.style.setProperty('--delay',(-random()*7)+'s');
  patch.append(texture);plane.append(patch);
 }
}
