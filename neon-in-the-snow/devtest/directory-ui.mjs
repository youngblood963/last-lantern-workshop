import {stageOnePresent,stageOneStores,stageOneAccess,stageOneBarrier} from './stage-one.mjs';
import {directoryLabelBox,syncDirectoryArtwork} from './map-directory-art.mjs';
import {activeLocation,adjacentLocations,destinationName} from './mall-routes.mjs';
import {mapViewer} from './map-viewer.mjs?v=1';
import {artworkSource} from './art.js';
import {mall} from './data/mall.mjs?v=pixel-prototype-1';
import {cleaned,phase} from './campaign.mjs?v=pixel-prototype-1';
import {repairComplete,usableStore} from './work.mjs?v=pixel-prototype-1';
import {retailPrototype,retailRestored} from './infrastructure.mjs?v=pixel-prototype-1';
import {locationCompleted,locationProjects} from './major-projects.mjs?v=self-sufficiency-1';

const rows={
 1:[
  [172,188,229,74,'west1-0'],[171,302,229,65,'west1-1'],
  [602,188,229,74,'east1-0'],[602,302,229,65,'east1-1']
 ],
 2:[
  [185,224,245,65,'west2-0'],[185,376,245,65,'west2-1'],
  [582,224,245,65,'east2-0'],[582,376,245,65,'east2-1']
 ]
};
const anchors={
 1:{department:[18,181,134,193],supermarket:[848,169,130,216],food:[643,392,201,44],
  service:[188,425,89,17],maintenance:[38,414,143,38],docks:[38,460,143,40],
  atrium:[447,242,110,139],entrance:[446,413,108,44],restrooms1:[903,440,71,54]},
 2:{rink:[28,213,134,145],arcade:[30,382,131,68],cinema:[844,221,118,120],
  balcony:[443,286,111,91],service2:[645,140,215,40]}
};

export function directory({state,body,text,button,visit,refresh},floor=mall[state.location].floor,chosen=null,enlarged=false){
 const tabs=text(body,'','div');tabs.className='map-tabs';
 for(const n of [1,2])button(n===1?'First Floor':'Second Floor',()=>refresh(n,null,enlarged),tabs).disabled=n===floor;
 let controls,viewport;
 if(enlarged){
  controls={
   in:button('Zoom In',()=>{},tabs),out:button('Zoom Out',()=>{},tabs),reset:button('Reset Zoom',()=>{},tabs),
   level:text(tabs,'100%','span')
  };
  viewport=text(body,'','div');
  viewport.className='map-viewport';
  viewport.tabIndex=0;
  viewport.setAttribute('role','region');
  viewport.setAttribute('aria-label','Mall floor plan. Drag or use the arrow keys to pan.');
 }else button('Enlarge Map',()=>refresh(floor,chosen,true),tabs);
 const stage=text(viewport||body,'','div');stage.className='mall-plan';
 const art=document.createElement('img');art.src=artworkSource('./assets/maps/'+(floor===1?'ground':'upper')+'-directory.webp');art.alt='Sunnyside Acres Mall floor plan';art.draggable=false;stage.append(art);
 syncDirectoryArtwork(stage,floor,art.src);
 const currentMarker=['corridor2','storage'].includes(state.location)?'service2':state.location;
 function marker(id,box,label){
  if(enlarged&&currentMarker!==id)return;
  const node=enlarged?text(stage,'','span'):button(label,()=>refresh(floor,id),stage);
  node.className='map-marker';
  node.title=destinationName(id);
  node.setAttribute('aria-label',destinationName(id)+(/^\d+$/.test(id)?' · Store '+id:''));
  const [x,y,width,height]=box;
  Object.assign(node.style,{left:x/10+'%',top:y/6.67+'%',width:width/10+'%',height:height/6.67+'%'});
  if(currentMarker===id)node.classList.add('here');
  if(chosen===id)node.classList.add('selected');
 }
 for(const [block,[x,y,width,height,section]] of rows[floor].entries()){
  for(let offset=0;offset<5;offset++){
   const id=String(floor*100+block*5+offset+1);
   marker(id,[x+offset*width/5,y,width/5,height],id);
  }
  marker(section,directoryLabelBox(floor,section),mall[section].name);
 }
 if(floor===1)for(const [index,id] of ['burger','citrus','pizza','taco','kitchen','sandwich'].entries()){
  marker(id,[623+index*45.5,445,44,36],mall[id].name);
 }
 marker('eastescalator',directoryLabelBox(floor,'eastescalator'),destinationName('eastescalator'));
 for(const [id,region] of Object.entries(anchors[floor])){
  marker(id,region,destinationName(id));
 }
 text(body,'You are here · '+destinationName(state.location));
 const restoreLocations=(stageOnePresent(state)?stageOneStores:Object.keys(mall)).filter(id=>activeLocation(id,state.era)===id&&(locationProjects[id]||usableStore(id)));
 const full=restoreLocations.filter(id=>locationProjects[id]?locationCompleted(state,id):retailPrototype(id)?retailRestored(state,id):cleaned(state,id)&&repairComplete(state,id));
 text(body,'Mall restoration · '+full.length+'/'+restoreLocations.length+' locations fully completed');
 if(enlarged)return mapViewer(viewport,stage,controls);
 const here=mall[state.location],destination=mall[chosen];
 if(destination){
  const active=stageOneAccess(state,chosen)&&adjacentLocations(here.id,state.era).includes(chosen)&&(!here.store||state.inside)&&!destination.eras[state.era].restricted;
  const label=destinationName(destination.id)+(/^\d+$/.test(chosen)?' · Store '+chosen:'');
  text(body,label,'h3');
  if(active)button('Travel · Free',()=>visit(chosen),body);
  else if(!stageOneAccess(state,chosen))text(body,stageOneBarrier(chosen));
  else if(chosen!==state.location)text(body,here.store&&!state.inside?'Enter the store or use Back to reach the concourse.':'Travel through adjacent locations to reach this destination.');
 }
 const common=text(body,'','details');
 text(common,'Concourse, transport and common areas','summary');
 for(const location of Object.values(mall).filter(r=>r.floor===floor&&!r.store&&(state.portal||r.id!=='storage')&&activeLocation(r.id,state.era)===r.id)){
  const row=text(common,'','div');row.className='directory-row';
  button(destinationName(location.id),()=>refresh(floor,location.id),row);
  if(locationCompleted(state,location.id))text(row,'Fully completed');
  text(row,adjacentLocations(location.id,state.era).filter(id=>id!=='storage'||state.portal).map(destinationName).join(' · '));
 }
 const list=text(body,'','details');list.open=true;
 text(list,'Current directory','summary');
 for(const r of Object.values(mall).filter(r=>r.floor===floor&&r.store&&!r.privateRoom)){
  const section=mall[r.parent]?.name||'';
  const local=phase(state).rooms[r.id];
  const status=locationCompleted(state,r.id)||retailRestored(state,r.id)?'Fully completed':retailPrototype(r.id)&&repairComplete(state,r.id)?'Finishes pending':local&&repairComplete(state,r.id)?'Repaired':cleaned(state,r.id)?'Cleaned':'Unrestored';
  const row=text(list,'','div');row.className='directory-row';
  button(r.name+(/^\d+$/.test(r.id)?' · Store '+r.id:''),()=>refresh(floor,r.id),row);
  if(r.category)text(row,r.category);
  text(row,(floor===1?'First':'Second')+' Floor · '+section+' · '+(!stageOneAccess(state,r.id)?'Temporarily blocked':status));
 }
}
export function inventoryCategory(entry,item){
 if(item?.resale)return 'Salvaged Valuables';
 if(item?.recreation||(item?.temporaryHappiness&&!item.meal)||item?.skill)return 'Recreation & Reading';
 if(item?.meal||['Food','Water','Hygiene'].includes(item?.category)||typeof entry==='string'||['ingredients','produce','seeds'].includes(item?.id))return 'Survival Supplies';
 if(['tools','brush','generator','extension'].includes(item?.id))return 'Tools & Equipment';
 if(['Furnishings','Bedding Supplies'].includes(item?.category)||['heater','planter','entertainment','bed','bunk'].includes(item?.id))return 'Furnishings';
 return 'Restoration Supplies';
}
