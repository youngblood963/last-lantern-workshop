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
 const sources=projectSources[id];
 return !sources||sources.some(([,project])=>{
  const projects=state.phase.majorProjects;
  if(projects?.[project.id]?.completed)return true;
  const site=project.location==='maintenance'?'service':project.location;
  return cleaned(state,site)&&project.prerequisites.every(required=>
   required.startsWith('restored:')||projects?.[required]?.completed);
 });
}

const restorationCategories={
 Janitorial:['cleaning','remover','garbage-bag','broom-dustpan','mop-bucket','scrub-brush'],
 Electrical:['bulb','colored-bulb','tube','wire','electrical-kit','ballast','extension'],
 Plumbing:['pipe','plumbing-kit','plumbing-tools','replacement-toilet','wax-ring','replacement-sink','waterproof-sealant'],
 'General Maintenance':['joint-compound','drywall-sheet','lumber','hardware','lockset','glass'],
 Mechanical:['lubricant','drive-belt','engine-oil','oil-filter','fuel-filter','coolant','blower-drive-belt','duct-sealant'],
 Painting:['paint','brush','paint-roller-kit'],
 'Ceiling & Flooring':['ceiling-tile','flooring','flooring-tools'],
 'Tools & Equipment':['tools','power-drill','circular-saw','bench-grinder','tool-cabinet','socket-wrench-set','hand-truck','work-gloves'],
 'Industrial & Commercial Equipment':['commercial-dishwasher','prep-table','popcorn-machine','security-camera','security-monitor','projector-lamp']
};
const categoryByItem=Object.fromEntries(Object.entries(restorationCategories).flatMap(
 ([category,ids])=>ids.map(id=>[id,category])));
function category(item){
 if(item.id==='heavy-duty-wiring')return 'Electrical Supplies';
 if(categoryByItem[item.id])return categoryByItem[item.id];
 if(['generator','fuel','fuel-can'].includes(item.id))return 'Generators & Accessories';
 if(item.category==='Project Equipment')return 'Industrial & Commercial Equipment';
 return item.category||'Miscellaneous';
}

export function merchandiseCategories(stock){
 const groups=Object.groupBy(stock,item=>category(items[item.product]||item));
 return Object.entries(groups).map(([name,entries])=>[name,entries.sort((a,b)=>{
  const baseA=items[a.product]||a,baseB=items[b.product]||b;
  return baseA.name.localeCompare(baseB.name)||Number(Boolean(a.product))-Number(Boolean(b.product));
 })]);
}
