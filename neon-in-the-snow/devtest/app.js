import {lightingArtwork} from './lighting-art.mjs?v=pixel-prototype-1';
import {circuits,circuitFor,circuitPowered,centralPowerActive,operatingGenerators,powered,centralHeatingActive,fountainActive,powerCoverage} from './utilities.mjs?v=self-sufficiency-1';
import {availableSample,claimSample} from './samples.mjs?v=pixel-prototype-1';
import {recreationRequirements} from './recreation.mjs?v=pixel-prototype-1';
import {directory,inventoryCategory} from './directory-ui.mjs?v=pixel-prototype-1';
import {placements,placementBounds,positionOccupied,spriteCells} from './placement.mjs?v=pixel-prototype-1';
import {restrooms,needsEntry,retailPrototype,retailRestored} from './infrastructure.mjs?v=self-sufficiency-1';
import {projects,projectList,quantity} from './restoration.mjs?v=pixel-prototype-1';
import {items,salvage,buyers,retailers,purchaseClasses} from './data/items.mjs?v=self-sufficiency-1';
import {receive,money,itemName,scavenge,starterFinds,scavengeStarterLoot,eligible,stock,offer,purchasePrice,dailySpecial,previewHaggle,sell,purchase,resaleFurnishings,buyback,sellFurnishing} from './economy.mjs?v=pixel-prototype-1';
import {rules,phase,formatTime,take,arrivals,cleaned,communityResources} from './campaign.mjs?v=self-sufficiency-1';
import {advanceClock,timed,usableStore,recordLegacy,startWork,repairComplete,restorationAvailable,manageGenerator,useMerchandise,autoPlaceCommunityGoods} from './work.mjs?v=self-sufficiency-1';
import {panels,survivorPortraitSource} from './community-ui.mjs?v=self-sufficiency-1';
import {prepare,useArtwork} from './art.js?v=r2-direct-1';
import {mall,opening} from './data/mall.mjs?v=pixel-prototype-1';
import {completeMajorProjects,freeMovementUnlocked,locationCompleted,locationProjects,movementDuration} from './major-projects.mjs?v=self-sufficiency-1';
import {key,newCampaign,load,serialize,move,back,cross,advance,artwork,beginDay} from './state.mjs?v=pixel-prototype-1';
import {cloudSaves} from './cloud-save.mjs?v=pixel-prototype-1';
import {completedArtwork} from './repurposed-art.mjs?v=repurpose-3';
import {cloudPanel} from './cloud-panel.mjs?v=pixel-prototype-1';

const el=id=>document.getElementById(id);
let state=load(localStorage), artRevision=0, activeArt, feedback='', crossing=false;
const panel=el('panel');
const shownNotices=new Set();
const noticeQueue=[];
let noticeTimer;
recordLegacy(state);
autoPlaceCommunityGoods(state);
const cloudDateKey=key+'.saved-at';
const recoveryHash=location.hash.startsWith('#recover=')?location.hash.slice(9):null;
if(recoveryHash!==null)history.replaceState(history.state,'',location.pathname+location.search);
function storedState(){
 try{
  const raw=localStorage.getItem(key);
  return raw===null?null:JSON.parse(raw);
 }catch{return null;}
}
const cloud=cloudSaves({
 storage:localStorage,
 localState:storedState,
 status:label=>{el('save-status').textContent=label;},
 onConflict:()=>cloudUI.refresh(),
 replaceLocal(next,{expectedLocal,savedAt}){
  if(JSON.stringify(storedState())!==expectedLocal)throw Error('Local progress changed. Review both saves again.');
  const backup=localStorage.getItem(key);
  if(backup!==null)localStorage.setItem(key+'.recovery-backup',backup);
  localStorage.setItem(key,JSON.stringify(next));
  state=load(localStorage);
  autoPlaceCommunityGoods(state);
  try{localStorage.setItem(cloudDateKey,String(savedAt));}catch{}
 }
});
const cloudUI=cloudPanel({
 cloud,openPanel,text,button,localState:storedState,localSummary:()=>state,saveLocal:save,
 localDate:()=>{try{return Number(localStorage.getItem(cloudDateKey));}catch{return 0;}},
 returnOptions:()=>showPanel('Options'),
 returnGame:()=>{if(panel.open)panel.close();render();}
});
addEventListener('online',()=>cloud.resume());

const community=panels({
 getState:()=>state,text,button,openPanel,
 commit(action,returnTo){
  panel.close();
  update(()=>{
   const result=action==='endDay'?advanceClock(state,rules.end-phase(state).minute):action();
   if(typeof result==='string')feedback=result;
   else if(result===false)feedback='Action unavailable. Check the requirements and try again.';
  });
  if(returnTo&&!phase(state).results){
   returnTo();
   if(feedback){const status=text(el('panel-content'),feedback);status.className='panel-feedback';status.setAttribute('role','status');}
  }
 }
});
let closeMapViewer;
function clearMapViewer(){
 closeMapViewer?.();
 closeMapViewer=undefined;
 panel.classList.remove('map-enlarged');
}
panel.addEventListener('close',()=>{
 if(!panel.open){
  clearMapViewer();
  document.body.append(el('survivor-notice'));
 }
});
function openPanel(title){
 clearMapViewer();
 el('close').hidden=Boolean(phase(state).results);
 el('panel-title').textContent=title;
 const body=el('panel-content');body.replaceChildren();
 if(!panel.open)panel.showModal();
 return body;
}
function save(){
 try{
  const serialized=serialize(state);
  if(localStorage.getItem(key)===serialized)return true;
  localStorage.setItem(key,serialized);
  try{localStorage.setItem(cloudDateKey,String(Date.now()));}catch{}
  cloud.localSaved();
  return true;
 }catch{
  el('save-status').textContent='Local saving unavailable';
  return false;
 }
}
function update(action){
 if(crossing)return;
 const hadFreeMovement=freeMovementUnlocked(state);
 feedback='';
 const result=action();
 autoPlaceCommunityGoods(state);
 if(completeMajorProjects(state).length)arrivals(state);
 if(result===false&&!feedback)feedback='Action unavailable here. Check the current location and requirements.';
 if(!save())feedback='Local saving is unavailable in this browser.';
 render();
 if(feedback&&!phase(state).results&&!( !hadFreeMovement&&freeMovementUnlocked(state))){
  const failure=/^(Missing|Action unavailable|There is not|This |That |Go inside|Requires|Finish|Choose|Complete the required|Already|Enter this)| needs an available bed/i.test(feedback);
  notify(feedback,failure?'failure':/complete|joined|returned|installed|updated|purchased|sold/i.test(feedback)?'success':'info');
 }
}
function button(label,action,parent){
 const node=document.createElement('button');
 node.type='button';node.textContent=label;node.addEventListener('click',action);parent.append(node);return node;
}
function text(parent,content,tag='p'){
 const node=document.createElement(tag);node.textContent=content;parent.append(node);return node;
}
function showArt(source,next){
 if(source===activeArt)return;
 activeArt=source;
 const revision=++artRevision;
 useArtwork(source,next);
 const viewport=el('art-viewport');
 viewport.querySelector('img')?.remove();
 viewport.removeAttribute('data-ready');
 el('art-status').textContent=source?'Loading artwork…':'';
 prepare(source).then(image=>{
  if(revision!==artRevision)return;
  if(image){
   viewport.style.setProperty('--art-ratio',image.naturalWidth+'/'+image.naturalHeight);
   viewport.prepend(image);
   viewport.dataset.ready="true";
  }
  el('art-status').textContent=source&&!image?'Artwork unavailable':'';
  if(image&&next&&next!==source)prepare(next,'low');
 });
}
async function travelThroughPortal(intro){
 if(crossing||(!intro&&phase(state).results))return;
 crossing=true;
 const figure=el('scene');
 figure.classList.add('crossing');
 for(const action of el('actions').children)action.disabled=true;
 const destination=intro?opening[state.intro+1].art:mall.storage.eras[state.era==='past'?'future':'past'].art.exterior;
 useArtwork(activeArt,destination);
 await prepare(destination);
 const animated=state.settings.effects!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(animated)await new Promise(resolve=>setTimeout(resolve,250));
 crossing=false;
 update(()=>intro?advance(state):cross(state));
 requestAnimationFrame(()=>figure.classList.remove('crossing'));
}
// These views share the adjoining area's cleaning work without adding tasks or rewards.
const sharedCleaning={fountain:'atrium',maintenance:'service',west2:'balcony',east2:'balcony',
 'west2-0':'balcony','west2-1':'balcony','east2-0':'b