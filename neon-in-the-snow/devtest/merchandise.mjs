import {items} from './data/items.mjs?v=pixel-prototype-1';
import {majorEquipment} from './data/major-equipment.mjs';
import {projectDefinitions} from './data/major-projects.mjs';
import {cleaned} from './campaign.mjs?v=pixel-prototype-1';

const projectSources=Object.groupBy(projectDefinitions.flatMap(project=>
 project.materials.filter(row=>Object.hasOwn(majorEquipment,row.id)).map(row=>[row.id,project])),([id])=>id);

export function merchandiseUnlocked(state,item){
 // Older saves were created with every catalog unlocked.
 if(!state.progressiveMerchandise||!item)return true;
 const id=item.product||item.id;
 if(id==='ceiling-tile'||id==='flooring')return Boolean(state.phase.rooms['211']?.done?.['clear-room']);
 const sources=projectSources[id];
 return !sources||sources.some(([,project])=>{
  const projects=state.phase.majorProjects;
  if(projects?.[project.id]?.completed)return true;
  const site=project.location==='maintenance'?'service':project.location;
  return cleaned(state,site)&&project.prerequisites.every(required=>
   required.startsWith('restored:')||projects?.[required]?.completed);
 });
}

function category(item){
 if(['paint','brush'].includes(item.id))return 'Painting Supplies';
 if(['tools','lockset','hardware'].includes(item.id))return 'Tools & Hardware';
 if(item.category==='Construction Supplies')return 'Building Materials';
 if(['bulb','colored-bulb','tube'].includes(item.id))return 'Lighting';
 if(['generator','fuel','extension'].includes(item.id))return 'Generators & Accessories';
 if(item.category==='Project Equipment'&&item.shop==='110')return 'Industrial Equipment';
 return item.category||'Miscellaneous';
}

export function merchandiseCategories(stock){
 const groups=Object.groupBy(stock,item=>category(items[item.product]||item));
 return Object.entries(groups).map(([name,entries])=>[name,entries.sort((a,b)=>{
  const baseA=items[a.product]||a,baseB=items[b.product]||b;
  return baseA.name.localeCompare(baseB.name)||Number(Boolean(a.product))-Number(Boolean(b.product));
 })]);
}
