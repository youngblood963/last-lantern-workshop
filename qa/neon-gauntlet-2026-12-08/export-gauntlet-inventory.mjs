import fs from 'node:fs';
import {mall} from './data/mall.mjs';
import {load,key} from './state.mjs';
import {cleaned,cleaningKeys} from './campaign.mjs';
import {restorable,repairKeys,retailPrototype,retailFinishes,retailRestored} from './infrastructure.mjs';
import {completedRepurposeArtwork,locationRestored,projectDefinitions,majorProjectProgress,projectMaterialProgress} from './major-projects.mjs';
const output='gauntlet-output';
const final=JSON.parse(fs.readFileSync(output+'/day-30.json','utf8'));
const s=load({getItem:id=>id===key?JSON.stringify(final.save):null});
const observed=new Set(final.benchmark.locations.visited);
const out=Object.values(mall).map(m=>{
 const id=m.id;
 const eligible=restorable(id);
 const room=s.phase.rooms[id]||{};
 const done=(id,k)=>Boolean(s.phase.rooms[id]?.done[k]||s.projects[id+'-'+k]||id==='food'&&(k==='debris'&&s.projects['food-debris']||k==='sanitize'&&s.projects['food-tables']));
 const cleanId=id==='maintenance'?'service':id;
 const clean=eligible?cleaned(s,cleanId):null;
 const repairs=eligible?repairKeys(id).filter(k=>!done(id,k)):[];
 const remaining=eligible?[...cleaningKeys(cleanId).filter(k=>!done(cleanId,k)),...repairs,...(retailPrototype(id)?retailFinishes.filter(k=>!done(id,k)):[])]:[];
 const project=projectDefinitions.find(p=>p.location===id&&p.id!=='mall-accessibility');
 const restored=eligible&&(retailPrototype(id)?retailRestored(s,id):locationRestored(s,id));
 return {
  id,name:m.name,floor:m.floor,type:/^\d+$/.test(id)?'Numbered storefront':m.store?'Other commercial venue':eligible?'Common/infrastructure':'Navigation or special view',
  visited:observed.has(id),cleaned:clean,repaired:eligible&&clean?repairs.length===0:null,restored:eligible?restored:null,
  installed:room.installed||{},repurposed:completedRepurposeArtwork(s,id),unfinishedTasks:remaining,
  pendingProject:project&&!s.phase.majorProjects?.[project.id]?.completed?{id:project.id,prerequisites:majorProjectProgress(s,project).filter(r=>!r.complete),materials:projectMaterialProgress(s,project).filter(r=>r.have<r.count)}:null,
  artworkStages:Object.keys(m.eras.future.art.restoration||{})
 };
});
fs.writeFileSync(output+'/locations.json',JSON.stringify(out,null,2));
