import {locationScale} from './data/location-scale.mjs';
import {relatedRestoration} from './mall-routes.mjs';
import {items} from './data/items.mjs?v=pixel-prototype-1';
export const retiredRestorationJobs=new Set(['food-seating','pizza-glass']);
const scaledMaterials={
 garbage:{'garbage-bag':[1,2,4]},graffiti:{remover:[1,2,3]},sanitize:{cleaning:[1,2,4]},
 electrical:{'electrical-kit':[1,2,3]},plumbing:{pipe:[1,2,4],'plumbing-kit':[1,2,3]},
 walls:{'joint-compound':[1,2,4],'drywall-sheet':[1,2,4]},paint:{paint:[2,5,10]},
 ceiling:{'ceiling-tile':[4,8,16]},flooring:{flooring:[5,10,20]}
};
export const scaledRecipe=(id,key)=>Object.fromEntries(Object.entries(scaledMaterials[key]||{}).map(
 ([item,counts])=>[item,counts[{small:0,medium:1,large:2}[locationScale[id]]??0]]
));

const rows=[
 ['food-debris','food','Clear Food Court Debris','Clear a path through the broken furniture.',20,{},[],0,'debris-cleared'],
 ['food-tables','food','Clean Food Court Tables','Wash the grime from the tables.',15,scaledRecipe('food','sanitize'),[],0,'tables-clean'],
 ['food-graffiti','food','Remove Food Court Graffiti','Scrub graffiti from the food court walls.',15,scaledRecipe('food','graffiti'),[],0,'graffiti-removed'],
 ['food-paint','food','Repaint Food Court Walls','Give the walls a fresh coat of paint.',25,{},['brush'],scaledRecipe('food','paint').paint,'walls-painted'],
 ['pizza-graffiti','pizza','Remove Pizza Palace Graffiti','Remove graffiti from the restaurant walls.',15,scaledRecipe('pizza','graffiti'),[],0,'graffiti-removed'],
 ['pizza-paint','pizza','Repaint Pizza Palace Walls','Paint the restaurant walls in a color you choose.',25,{},['brush'],scaledRecipe('pizza','paint').paint,'walls-painted']
];
export const projects=Object.fromEntries(rows.map(([id,location,name,description,reward,materials,tools,paint,visual])=>[
 id,{id,location,name,description,reward,materials,tools,paint,visual,prerequisites:[],labor:null}
]));
export const colors=Object.values(items).filter(item=>item.color);
export const projectList=location=>Object.values(projects).filter(project=>project.location===location);
export const quantity=(state,id)=>state.inventory.find(entry=>entry?.id===id)?.quantity||0;
export function toolQuantity(state,id){
 const carried=state.inventory.reduce((total,entry)=>total+(entry?.id===id?entry.quantity:0),0);
 const total=Object.values(state.phase?.rooms||{}).reduce((sum,room)=>sum+(room.stock?.[id]||0),carried);
 return Math.max(0,total-(id==='work-gloves'?(state.phase?.projectCommitted?.[id]||0):0));
}
export const completed=(state,project)=>state.projects[project.id];
export function requirements(state,project,color){
 const materials=Object.entries(project.materials).map(([id,count])=>({
  id,count,have:quantity(state,id),name:items[id].name,consumed:true
 }));
 if(project.paint){
  materials.push({id:'paint',count:project.paint,have:quantity(state,'paint'),name:items.paint.name,consumed:true});
 }
 for(const id of project.tools)materials.push({id,count:1,have:toolQuantity(state,id),name:items[id].name,consumed:false});
 for(const id of project.prerequisites)materials.push({id,count:1,have:state.infrastructure?.[id]?1:0,name:id,consumed:false});
 return materials;
}
export const hasMaterials=(state,project,color)=>requirements(state,project,color).every(row=>row.have>=row.count);
export function locationAllowed(state,project){
 return state.era==='future'&&(state.location===project.location||relatedRestoration(state.location).includes(project.location))&&(project.location!=='pizza'||state.inside);
}
export function restore(state,id,color,{devtest=false}={}){
 const project=projects[id];
 if(!project||(!devtest&&!locationAllowed(state,project)))return 'This project is unavailable here.';
 if(completed(state,project))return 'This project is already complete.';
 const validColor=colors.some(item=>item.id===color);
 if(project.paint&&!validColor)return 'Select a paint color first.';
 if(!devtest&&!hasMaterials(state,project,color))return 'Required supplies, tools, or infrastructure are missing.';
 if(!devtest)for(const row of requirements(state,project,color)){
  if(!row.consumed)continue;
  const index=state.inventory.findIndex(entry=>entry?.id===row.id);
  state.inventory[index].quantity-=row.count;
  if(!state.inventory[index].quantity)state.inventory.splice(index,1);
 }
 state.projects[id]={visual:project.visual,color:project.paint?color:null};
 state.points+=project.reward;
 return project.name+' complete. +'+project.reward+' Restoration Points · Total '+state.points+' RP.';
}
