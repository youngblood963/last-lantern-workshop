import {relatedRestoration} from './mall-routes.mjs';
import {items} from './data/items.mjs?v=pixel-prototype-1';
const rows=[
 ['food-debris','food','Clear Food Court Debris','Clear a path through the broken furniture.',20,{},[],0,'debris-cleared'],
 ['food-tables','food','Clean Food Court Tables','Wash the grime from the tables.',15,{cleaning:1},[],0,'tables-clean'],
 ['food-graffiti','food','Remove Food Court Graffiti','Scrub graffiti from the food court walls.',15,{remover:1},[],0,'graffiti-removed'],
 ['food-paint','food','Repaint Food Court Walls','Give the walls a fresh coat of paint.',25,{brush:1},[],2,'walls-painted'],
 ['food-seating','food','Repair Food Court Seating','Rebuild broken benches and tighten their fittings.',30,{lumber:2,hardware:1},['tools'],0,'seating-repaired'],
 ['pizza-glass','pizza','Repair Pizza Palace Storefront Glass','Replace the broken storefront panes.',40,{glass:2},['tools'],0,'glass-repaired'],
 ['pizza-graffiti','pizza','Remove Pizza Palace Graffiti','Remove graffiti from the restaurant walls.',15,{remover:1},[],0,'graffiti-removed'],
 ['pizza-paint','pizza','Repaint Pizza Palace Walls','Paint the restaurant walls in a color you choose.',25,{brush:1},[],1,'walls-painted']
];
export const projects=Object.fromEntries(rows.map(([id,location,name,description,reward,materials,tools,paint,visual])=>[
 id,{id,location,name,description,reward,materials,tools,paint,visual,prerequisites:[],labor:null}
]));
export const colors=Object.values(items).filter(item=>item.color);
export const projectList=location=>Object.values(projects).filter(project=>project.location===location);
export const quantity=(state,id)=>state.inventory.find(entry=>entry?.id===id)?.quantity||0;
export function toolQuantity(state,id){
 const carried=state.inventory.reduce((total,entry)=>total+(entry?.id===id?entry.quantity:0),0);
 return Object.values(state.phase?.rooms||{}).reduce((total,room)=>total+(room.stock?.[id]||0),carried);
}
export const completed=(state,project)=>state.projects[project.id];
export function requirements(state,project,color){
 const materials=Object.entries(project.materials).map(([id,count])=>({
  id,count,have:quantity(state,id),name:items[id].name,consumed:true
 }));
 if(project.paint){
  const chosen=colors.find(item=>item.id===color);
  materials.push({id:chosen?.id,count:project.paint,have:chosen?quantity(state,color):Math.max(...colors.map(item=>quantity(state,item.id))),name:chosen?.name||'Paint (one color)',consumed:true});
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
