/* Settlement artwork presentation. Scene adapters continue to select the art. */
(()=>{
'use strict';
const illustrations=new Set([
 'solace_amii_bank.png','solace_johnny_shop.png','solace_mara_armory.png',
 'solace_murphy_garage.png','solace_post_office.png','solace_relay_station.png',
 'solace_tim.png','solace_wayne_clinic.png','rusty_lantern_bar.png',
 'forge_workshop.png','factory_chemical_processing.png','factory_loading_receiving.png',
 'factory_production_assembly.png','factory_restricted_basement.png',
 'rusty_anchor.png','rusty_anchor_red.png','seaport_armory.png','seaport_bank.png',
 'seaport_clinic.png','seaport_crafting_shop.png','seaport_general_store.png',
 'seaport_nessa_pet_shop.png','seaport_post_office.png','seaport_workshop.png','sheriff_kaiden.png',
 'motel_accessories.webp','motel_arena.png','motel_armory.png','motel_bank.png','motel_clinic.png',
 'motel_general_store.png','motel_lounge.png','motel_post_office.png','motel_rear.png',
 'motel_security.png','motel_workshop.png'
]);
let image,figure,observer;
function update(){
 if(!image||!figure)return;
 const model=GraphicalUI.model();
 const file=image.getAttribute('src')?.split('?')[0].split('/').at(-1);
 const managed=model.active&&!figure.hidden&&!image.hidden&&!combatState&&
  !['casino','scenario','regional'].includes(model.artworkCategory)&&illustrations.has(file)&&
  GraphicalUI.displaysArtwork(model.art);
 figure.classList.toggle('r127-town-art',managed);
 if(!managed){
  figure.style.removeProperty('--r127-town-backing');
  return;
 }
 const {width,height}=image.getBoundingClientRect();
 const ratio=image.naturalWidth/image.naturalHeight;
 const needsBacking=width>0&&height>0&&ratio>0&&
  Math.max(width-height*ratio,height-width/ratio)>1;
 if(needsBacking)figure.style.setProperty('--r127-town-backing',
  'linear-gradient(#100c09b8,#100c09b8),url('+JSON.stringify(image.currentSrc||image.src)+')');
 else figure.style.removeProperty('--r127-town-backing');
}
const sync=GraphicalUI.sync;
GraphicalUI.sync=function(...args){
 const result=sync.apply(this,args),e=this.element;
 if(e?.img&&e.img!==image){
  image?.removeEventListener('load',update);
  observer?.disconnect();
  image=e.img;figure=e.figure;
  image.addEventListener('load',update);
  if(typeof ResizeObserver==='function'){
   observer=new ResizeObserver(update);observer.observe(image);
  }
 }
 update();
 return result;
};
})();
