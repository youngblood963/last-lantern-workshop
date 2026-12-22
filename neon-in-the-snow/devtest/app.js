import {project,rows,missing,progress,stages,startRestoration,deliver,deliverAll,tickRestoration,accessible} from './timed-restoration.mjs';
import {stageOnePresent,stageOneAccess,stageOneRestore,stageOneBarrier,normalizeStageOnePosition} from './stage-one.mjs';
import {ensureAllocation} from './labor-allocation.mjs';
import {fountainInspectionArtwork} from './fountain-inspection.mjs';
import {activeLocation,adjacentLocations,concourseFacilities,destinationName,powerControlLocation,relatedRestoration,returnLocation} from './mall-routes.mjs';
import {merchandiseCategories} from './merchandise.mjs';
import {lightingArtwork} from './lighting-art.mjs?v=pixel-prototype-1';
import {circuits,circuitFor,circuitPowered,centralPowerActive,operatingGenerators,powered,centralHeatingActive,fountainActive,powerCoverage} from './utilities.mjs?v=pixel-prototype-1';
import {availableSample,claimSample} from './samples.mjs?v=pixel-prototype-1';
import {recreationRequirements} from './recreation.mjs?v=pixel-prototype-1';
import {directory,inventoryCategory} from './directory-ui.mjs?v=pixel-prototype-1';
import {placements,placementBounds,positionOccupied,spriteCells} from './placement.mjs?v=pixel-prototype-1';
import {restrooms,needsEntry,retailPrototype,retailRestored} from './infrastructure.mjs?v=pixel-prototype-1';
import {projects,projectList,quantity,toolQuantity} from './restoration.mjs?v=pixel-prototype-1';
import {items,salvage,buyers,retailers,purchaseClasses} from './data/items.mjs?v=pixel-prototype-1';
import {receive,money,itemName,scavenge,starterFinds,scavengeStarterLoot,stock,purchasePrice,dailySpecial,sell,bulkSaleQuote,sellBulk,purchase,salvageListings,sellQuantity,alreadyOwned,uniqueRecreation} from './economy.mjs?v=pixel-prototype-1';
import {rules,phase,formatTime,take,arrivals,cleaned,communityResources,memberNames} from './campaign.mjs?v=pixel-prototype-1';
import {advanceClock,timed,usableStore,recordLegacy,startWork,repairComplete,restorationAvailable,manageGenerator,useMerchandise,autoPlaceCommunityGoods} from './work.mjs?v=pixel-prototype-1';
import {panels,survivorArtId,survivorSpriteSource} from './community-ui.mjs?v=pixel-prototype-1';
import {artworkSource,prepare,useArtwork} from './art.js?v=r2-direct-1';
import {mall,opening} from './data/mall.mjs?v=pixel-prototype-1';
import {locationCompleted,completedRepurposeArtwork,locationProjects} from './major-projects.mjs?v=self-sufficiency-1';
import {key,newCampaign,load,serialize,move,back,cross,advance,artwork,beginDay} from './state.mjs?v=pixel-prototype-1';
import {cloudSaves} from './cloud-save.mjs?v=pixel-prototype-1';
import {completedArtwork} from './repurposed-art.mjs?v=repurpose-2';
import {sceneNavigation, navigationPreference, storeNavigationPreference} from './navigation.mjs';
import {cloudPanel} from './cloud-panel.mjs?v=pixel-prototype-1';

const restroomSigns={
 past:new URL('./assets/mall/food-court/restroom-sign-1986.webp',import.meta.url).href,
 future:new URL('./assets/mall/food-court/restroom-sign-abandoned.webp',import.meta.url).href
};

const el=id=>document.getElementById(id);
let state=load(localStorage), artRevision=0, activeArt, feedback='', crossing=false;
const panel=el('panel');
let navigationMode=navigationPreference(localStorage);
const shownNotices=new Set();
const noticeQueue=[];
let noticeTimer;
recordLegacy(state);
ensureAllocation(state);autoPlaceCommunityGoods(state);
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
  ensureAllocation(state);autoPlaceCommunityGoods(state);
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
 getState:()=>state,text,button,openPanel,timedRoom:openTimedRestoration,
 newCampaign:control=>{void startNewCampaign('abandonment',control);},
 mainMenu:()=>location.assign('../'),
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
 tickRestoration(state);
 const locationBonus=phase(state).locationBonusRp;
 feedback='';
 const result=action();
 tickRestoration(state);
 ensureAllocation(state);autoPlaceCommunityGoods(state);
 if(result===false&&!feedback)feedback='Action unavailable here. Check the current location and requirements.';
 if(!save())feedback='Local saving is unavailable in this browser.';
 render();
 if(feedback&&!phase(state).results&&locationBonus===phase(state).locationBonusRp){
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
 for(const action of document.querySelectorAll('#actions > button, #scene-navigation button, #offscreen-exits button'))action.disabled=true;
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
const sharedCleaning={maintenance:'service',west2:'balcony',east2:'balcony',
 'west2-0':'balcony','west2-1':'balcony','east2-0':'balcony','east2-1':'balcony'};
function visualState(s,id){
 if(id==='atrium'&&fountainActive(s))return 'fountain';
 const room=phase(s).rooms[id],art=mall[id].eras.future.art.restoration;
 const shared=sharedCleaning[id];
 if(!cleaned(s,id)&&!(shared&&cleaned(s,shared)))return null;
 const facility=room?.facility;
 if(facility&&art?.[facility])return facility;
 return art?.repaired&&(repairComplete(s,id)||(id==='109'&&room?.done.electrical))?'repaired':'cleaned';
}
function placeSprite(layer,item,x,y,action){
 const sprite=document.createElement(action?'button':'span');
 if(action){sprite.type='button';sprite.setAttribute('aria-label',action.label);sprite.title=action.label;sprite.addEventListener('click',action.open);}
 sprite.className='room-prop'+(['resident','campfire','storage-box','generator'].includes(item)?' '+item:'');
 sprite.style.setProperty('--left',(x*100)+'%');
 sprite.style.setProperty('--bottom',((1-y)*100)+'%');
 sprite.style.setProperty('--width',((({resident:18,campfire:9,'storage-box':18})[item]||22)*(.65+.35*y))+'%');
 if(item==='waterbed')sprite.classList.add('waterbed');
 else if(items[item]?.furnishing||item==='blanket'){
  sprite.classList.add('furnishing-marker');
  sprite.textContent=items[item].name;
 }
 if(action?.residentId)sprite.dataset.residentId=action.residentId;
 if(action?.image)sprite.style.backgroundImage='url("'+action.image+'")';
 sprite.style.zIndex=String(Math.round(y*100));
 if(spriteCells[item]){
  sprite.style.setProperty('--sprite-x',spriteCells[item][0]+'%');
  sprite.style.setProperty('--sprite-y',spriteCells[item][1]+'%');
 }
 layer.append(sprite);
}
function showRoomProps(id,enabled){
 const layer=el('room-props');layer.replaceChildren();
 const room=phase(state).rooms[id];
 if(!stageOnePresent(state)&&state.era==='future'&&id==='docks'&&phase(state).majorProjects?.['central-generator']?.completed){
  placeSprite(layer,'generator',.71,.91,{label:'Central Generator',open:()=>community.locationFunction('docks')});
 }else if(!stageOnePresent(state)&&state.era==='future'&&circuits[powerControlLocation(id)]&&phase(state).generators?.[powerControlLocation(id)]){
  placeSprite(layer,'generator',.71,.91,{label:'Regional generator',open:()=>generatorPanel(powerControlLocation(id))});
 }
 if(!enabled)return;
 if(id==='food')placeSprite(layer,'campfire',.697,.874);
 
 const list=room?placements(state,id):[];
 list.forEach(({item,x,y})=>{
  const sprite=item==='planter'&&room?.crop?'crop':item;
  if(spriteCells[sprite]||items[sprite]?.furnishing||sprite==='blanket')placeSprite(layer,sprite,x,y);
 });
 const residentRooms=Object.keys(mall).filter(roomId=>state.era==='future'&&!mall[roomId].eras.future.restricted&&(cleaned(state,roomId)||locationCompleted(state,roomId)));
 const names=Object.values(phase(state).workers).flatMap(memberNames);
 const residents=residentRooms.length?names.map(name=>({name,id:survivorArtId(name)})).sort((a,b)=>a.id.localeCompare(b.id)).filter(resident=>{
  let hash=state.day*31;
  for(const char of resident.id)hash=(hash*33+char.charCodeAt(0))>>>0;
  return residentRooms[hash%residentRooms.length]===id;
 }):[];
 const [left,right,top]=placementBounds(id);
 const spots=[left,right,(left+right)/2].map(x=>({x,y:top})).filter(point=>!positionOccupied(list,point));
 residents.slice(0,spots.length).forEach(({name,id},i)=>{
  const {x,y}=spots[i];
  placeSprite(layer,'resident',x,y,{
   label:name,residentId:id,open:()=>community.community('Residents'),image:survivorSpriteSource(name)
  });
 });
}
function notify(message,kind='info',queue=false){
 if(queue&&noticeTimer){
  if(kind==='major-project'&&el('survivor-notice').dataset.kind!=='major-project'){
   clearTimeout(noticeTimer);noticeTimer=null;
   notify(message,kind);
  }else noticeQueue.push({message,kind});
  return;
 }
 const toast=el('survivor-notice');
 toast.textContent=message;toast.dataset.kind=kind;
 toast.classList.remove('visible');
 requestAnimationFrame(()=>{
  (panel.open?panel:document.body).append(toast);
  toast.classList.add('visible');
 });
 clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>{
  noticeTimer=null;
  const next=noticeQueue.shift();
  if(next)notify(next.message,next.kind);
 },4000);
}
function showNotices(){
 const current=phase(state);
 const count=current.notices.length;
 for(const notice of current.notices){
  const id=state.day+':'+notice.id;
  if(shownNotices.has(id))continue;
  shownNotices.add(id);
  const kind=(notice.id.startsWith('major-project:')||notice.id.startsWith('location-completion:'))?'major-project':/needs|Clean the Loading Dock/.test(notice.message)?'warning':'info';
  notify(notice.message,kind,true);
 }
 current.notices=current.notices.filter(notice=>!notice.id.startsWith('job-')&&!(notice.id.startsWith('major-project:')||notice.id.startsWith('location-completion:')));
 if(current.notices.length!==count)save();
}
function perform(minutes,action){const message=timed(state,minutes,action);feedback=feedback||message;}
const tutorialTopics=[
 ['Mall navigation','Explore both mall floors and travel through the portal without spending time. Use scene hotspots or the navigation menu to move.'],
 ['Restoration requirements','Deliver the materials for the first stage and bring reusable tools. Start Restore Location, then explore or shop while it progresses. Missing supplies pause the timer at the next stage.'],
 ['The portal and 1986 merchants','Reach the Hidden Room through the upper employee service area. Use the portal to shop in 1986 and return to the present to restore the mall.'],
 ['Buying materials and tools','Use quantities and packs to buy the materials on your shopping list. A reusable tool serves the whole community. One pair of Heavy-Duty Work Gloves is required for janitorial work.'],
 ['Inventory and salvage','Recovered supplies and purchases go directly to personal inventory. You can sell salvage in bulk at the pawn shop in 1986.'],
 ['Community needs','Open Resources to check coverage. A Broom & Dustpan, Mop & Bucket and Scrub Brush each add 1 renewable Hygiene per day. Hygiene shortages reduce available Happiness. Happiness starts at 1 per resident per day and rises by 1 every six days to 5.'],
 ['Recruitment','Open Community to review survivor offers, their deadlines and who can work. Check your supply coverage before accepting.'],
 ['Independent workforce','Use the workforce panel to allocate available workers. Jobs still need eligible workers, materials and tools.'],
 ['Location priorities','Prepare materials at multiple storefronts, but only one restoration can be underway at a time.'],
 ['Restoration and RP','Storefront completion awards Restoration Points. Major projects and further mall sections are reserved for a later stage.'],
 ['Daily progression and departures','Labor, expeditions and waiting advance the clock after Day 1 starts. Check coverage before closing. A need short for two consecutive days triggers an urgent warning. On the third, affected residents and their families can leave.']
];
function tutorialHelp(step=null,intro=false){
 const body=openPanel(intro?'Day 0 Tutorial':'Tutorial & Help');
 if(step===null){
  tutorialTopics.forEach(([topic],index)=>button(topic,()=>tutorialHelp(index),body));
  button('Back to Options',()=>showPanel('Options'),body);
  return;
 }
 const [topic,description]=tutorialTopics[step];
 text(body,topic,'h3');
 text(body,description);
 if(step>0)button('Previous',()=>tutorialHelp(step-1,intro),body);
 if(step<tutorialTopics.length-1)button('Next',()=>tutorialHelp(step+1,intro),body);
 button(intro?(step===tutorialTopics.length-1?'Finish Tutorial':'Exit Tutorial'):'All Topics',()=>intro?confirmBeginDay():tutorialHelp(),body);
}
function confirmBeginDay(){
 const body=openPanel('Day 0 · Preparation');
 text(body,'Explore, shop and inspect requirements before the 30-day campaign begins. Restoration and expeditions unlock on Day 1.');
 button('Start Day 1',()=>{
  panel.close();
  update(()=>{feedback=beginDay(state);});
 },body);
 button('Prepare',()=>panel.close(),body).focus();
 button('Tutorial',()=>tutorialHelp(0,true),body);
}
function passTime(){
 const body=openPanel('Pass Time');
 for(const [label,minutes] of [['Wait 30 minutes',30],['Wait 1 hour',60],['Wait 2 hours',120]]){
  const wait=button(label,()=>{
   panel.close();
   update(()=>perform(minutes,()=>{}));
  },body);
  wait.disabled=phase(state).minute+minutes>rules.end;
 }
 button('Cancel',()=>showPanel('Options'),body);
}
function openRestoration(id){if(!stageOneRestore(state,id)||state.era!=='future')return;return community.room(id);}
function clockLabel(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
function restorationStatus(id){
 const p=progress(state,id);
 return p.complete?'Location restored':p.active?(p.running?'Restoring · ':'Paused for supplies · ')+clockLabel(p.remaining)+' remaining':clockLabel(p.remaining)+' active restoration time';
}
function refreshRestorationClock(){
 const id=state.timedRestoration?.active,global=el('restoration-status');
 global.hidden=!id;
 if(id)global.textContent=mall[id].name+' · '+restorationStatus(id);
 const marker=el('timed-restoration-progress');
 if(panel.open&&marker){
  const shop=marker.dataset.shop,p=progress(state,shop);
  marker.value=p.percent;
  el('timed-restoration-label').textContent=restorationStatus(shop);
 }
}
function openTimedRestoration(id){
 if(!accessible(state,id))return;
 tickRestoration(state);const p=project(state,id),b=state.timedRestoration;
 const body=openPanel(mall[id].name+' · Restore Location');
 const label=text(body,restorationStatus(id),'h3');label.id='timed-restoration-label';
 const bar=document.createElement('progress');bar.id='timed-restoration-progress';bar.dataset.shop=id;bar.max=100;bar.value=progress(state,id).percent;bar.setAttribute('aria-label','Restoration progress');body.append(bar);
 if(p.complete){text(body,'All five stages complete. Further mall expansion is reserved for a later stage.');return;}
 text(body,'Deliver supplies from personal inventory. Reusable tools stay with you; materials are reserved here until their stage begins.');
 if(b.active&&b.active!==id)text(body,'Currently restoring '+mall[b.active].name+'. You can prepare this storefront now.');
 if(b.active===id&&!p.startedStage)text(body,'Waiting for '+missing(state,p).map(r=>items[r.item].name+' ×'+r.count).join(', ')+'.');
 const act=fn=>{update(()=>{const result=fn();if(typeof result==='string')feedback=result;});if(!phase(state).results)openTimedRestoration(id);};
 button('Deliver All Available Materials',()=>act(()=>{const n=deliverAll(state,id);return n?'Delivered '+n+' materials.':'No additional materials available.';}),body);
 if(!b.active){const start=button('Start Restoration',()=>act(()=>startRestoration(state,id)),body);start.disabled=Boolean(state.setupActive||missing(state,p).length);if(state.setupActive)text(body,'Begin Day 1 to start restoration.');}
 for(const [i,stage] of p.plan.entries()){
  const section=document.createElement('section');section.className='timed-restoration-stage';body.append(section);
  text(section,(i+1)+'. '+stage.label+' · '+(i<p.stage?'Complete':b.active===id&&i===p.stage?(p.startedStage?'In progress':'Waiting'):'60 seconds'),'h3');
  if(stage.tools.length)text(section,'Reusable tools: '+stage.tools.map(k=>items[k].name+' ('+quantity(state,k)+' carried)').join(', '));
  if(!Object.keys(stage.materials).length)text(section,'No consumable materials needed.');
  else{
   const table=document.createElement('table');table.className='timed-materials';section.append(table);
   const head=document.createElement('tr');for(const h of ['Material','Required','Delivered','Needed','Carried','Deliver'])text(head,h,'th');table.append(head);
   for(const row of rows(state,id,i)){
    const tr=document.createElement('tr');table.append(tr);
    for(const [col,cell] of ['Material','Required','Delivered','Needed','Carried'].map((col,i)=>[col,[items[row.item].name,row.total,row.delivered,row.needed,row.available][i]])){const cellNode=text(tr,String(cell),'td');cellNode.dataset.label=col;}
    const td=document.createElement('td');tr.append(td);
    const amount=Math.min(row.needed,row.available);
    const one=button('+1',()=>act(()=>deliver(state,id,i,row.item,1)),td);one.disabled=!amount;
    if(amount>1)button('All ('+amount+')',()=>act(()=>deliver(state,id,i,row.item,amount)),td);
   }
  }
 }
 refreshRestorationClock();
}
function restorationHeartbeat(){
 const changed=tickRestoration(state);
 if(changed){save();if(!crossing){const shop=panel.open&&el('timed-restoration-progress')?.dataset.shop;render();if(shop&&accessible(state,shop))openTimedRestoration(shop);}}
 refreshRestorationClock();
}

function inspectFountain(){
 const body=openPanel('Grand Fountain');
 const picture=document.createElement('img');
 picture.className='fountain-inspection';
 picture.alt='A close-up view of the Grand Fountain';
 picture.src=artworkSource(fountainInspectionArtwork(state));
 body.append(picture);
}

function render(){
 refreshRestorationClock();
 const room=mall[state.location], atOpening=state.intro<opening.length;
 const scene=atOpening?(state.intro===6&&state.openingBeat===1?{...opening[state.intro],title:'The Abandoned ATM',description:'As you leave the food court, you spot an abandoned ATM with its cash cassette still inside.',action:'Pry Open Abandoned ATM',extra:null,response:null}:opening[state.intro]):null;
 const futureInterior=state.era==='future'&&(!needsEntry(room.id)||state.inside);
 const sidebar=el('sidebar'),main=document.querySelector('main');
 if(sidebar.parentElement!==main)main.prepend(sidebar);
 document.body.dataset.era=state.era;
 document.body.dataset.intro=String(atOpening);
 document.body.dataset.effects=state.settings.effects||'full';
 const viewport=el('art-viewport');
 const upperLanding=state.history.at(-1)==='balcony'&&Boolean(room.eras[state.era].art.upper);
 const completedProject=locationProjects[room.id];
 const completed=!atOpening&&futureInterior&&Boolean(completedProject)&&(locationCompleted(state,room.id)||completedRepurposeArtwork(state,room.id));
 const auditorium=completed&&room.id==='cinema';
 const lights=!auditorium&&!atOpening&&futureInterior&&cleaned(state,room.id)&&powered(state,room.id)&&phase(state).rooms[room.id]?.done.bulb;
 const localDone=phase(state).rooms[room.id]?.done;
 const pixel=!atOpening&&futureInterior&&retailPrototype(room.id);
 const cleared=pixel&&localDone?.['clear-room'];
 lightingArtwork(viewport,lights?room.id:null,upperLanding,cleared);
 viewport.dataset.navigationIndicators=String(state.settings.navigationIndicators!==false);
 viewport.toggleAttribute('data-pixel-cleared',Boolean(cleared));
 const treatment=el('retail-finishes');
 treatment.hidden=!cleared;
 treatment.dataset.floor=cleared&&localDone.flooring||'';
 treatment.toggleAttribute('data-ceiling',Boolean(cleared&&localDone.ceiling));
 const paint=items[localDone?.paint||state.projects[room.id+'-paint']?.color];
 treatment.toggleAttribute('data-paint',Boolean(cleared&&paint?.color));
 if(cleared&&paint?.color)treatment.style.setProperty('--pixel-paint',paint.color);
 else treatment.style.removeProperty('--pixel-paint');
 if(!pixel&&!atOpening&&futureInterior&&paint?.color)viewport.style.setProperty('--room-paint',paint.color);
 else viewport.style.removeProperty('--room-paint');
 el('art-viewport').dataset.preset=scene?.effects||(room.id==='storage'&&state.era==='future'?'portal':'none');
 el('status').textContent=(atOpening?(state.setupActive?'Day 0 · Preparation':'DEVTEST'):(state.setupActive?'Day 0 · Preparation':(state.era==='future'?'After the Fall':'1986')+' · Day '+String(state.day).padStart(2,'0')+' / '+rules.days+' — '+formatTime(phase(state).minute)))+' · '+money(state.cash)+' · '+state.points+' RP · DEVTEST';
 el('location').textContent=atOpening?scene.title:destinationName(room.id)+(state.inside?' · Interior':'');
 delete el('description').dataset.storefrontPreview;
 el('description').textContent=atOpening?scene.description:state.inside?room.eras[state.era].interior:room.eras[state.era].description;
 const circuit=circuitFor(room.id);
 if(!atOpening&&state.era==='future'&&circuit&&!stageOnePresent(state)){
  const operating=circuitPowered(state,circuit);
  const {supplied,total}=powerCoverage(state);
  el('description').textContent+=' · '+circuits[circuit].label+': '+(operating?'Region powered':'Region unpowered')+' · Power: '+supplied+'/'+total+' — '+(supplied===total?'MET':'SHORT');
 }
 el('message').hidden=true;
 if(stageOnePresent(state)){const barriers=adjacentLocations(room.id,state.era).filter(id=>!stageOneAccess(state,id));if(barriers.length)el('description').textContent+=' '+[...new Set(barriers.map(stageOneBarrier))].join(' ');}
 const transformed=completed?completedArtwork[room.id]:null;
 if(transformed)viewport.dataset.transformation=room.id;
 else delete viewport.dataset.transformation;
 viewport.dataset.projectPower=String(Boolean(transformed&&powered(state,room.id)));
 const restoration=(futureInterior?visualState(state,room.id):null)||state.restoration[room.id];
 const source=scene?.art||transformed||(cleared?room.eras.future.art.restoration.cleared.interior:null)||artwork(room,state.era,state.inside,restoration,upperLanding);
 showArt(source,atOpening?opening[state.intro+1]?.art:null);
 showRoomProps(room.id,!atOpening&&futureInterior);
 const resource=el('resource-status');
 if(!atOpening&&state.era==='future'&&room.id==='maintenance'){
  el('description').textContent+=' · Central HVAC: '+(centralHeatingActive(state)?'Operational · +50 Warmth':'Waiting for central power');
 }
 if(!atOpening&&!state.setupActive){
  const {supplied,total}=powerCoverage(state);
  const {shortage,gaps,style}=community.resourceStatus();
  resource.textContent=shortage?'Resources · Short '+shortage:'Resources · Met';
  resource.dataset.kind=style;
  resource.title=(shortage?'Projected shortfalls · '+gaps.map(([need,count])=>need+': '+count).join(', '):'All projected community needs are met.')+' Power: '+supplied+'/'+total+' — '+(supplied===total?'MET':'SHORT')+'.';
 }else if(!atOpening){
  resource.textContent='Setup · Needs paused';
  resource.dataset.kind='info';
  resource.title='Daily survival requirements begin when Day 1 starts.';
 }
 const restorationShortcut=el('restoration-shortcut');
 el('major-projects-shortcut').hidden=stageOnePresent(state);
 restorationShortcut.hidden=atOpening||state.era!=='future'||(stageOnePresent(state)&&!accessible(state,state.location))||!([state.location,...relatedRestoration(state.location)].some(id=>restorationAvailable(state,id)))||(pixel&&!state.inside);
 const actions=el('actions');actions.replaceChildren();
 const navigate=sceneNavigation({
  layer:el('scene-navigation'),fallback:el('offscreen-exits'),
  source,classic:navigationMode==='classic'||(atOpening&&scene.stage!=='crossing'),actions,button
 });
 const travel=(id,label,cost,action,{destination=label,classicAction=action}={})=>{
  const duration=rules.duration[cost];
  const detail=duration===0?'Free':duration+'m';
  return navigate(id,label+' · '+detail,()=>update(()=>perform(duration,navigationMode==='classic'?classicAction:action)),{
   label:destination,detail,sign:!atOpening&&room.id==='food'&&id==='restrooms1'?artworkSource(restroomSigns[state.era]):undefined
  });
 };
 const add=(label,action)=>button(label,()=>update(action),actions);
 const spend=(label,key,action)=>{
  const duration=rules.duration[key];
  return add(label+(duration===0?' · Free':' · '+duration+'m'),()=>perform(duration,action));
 };
 if(!atOpening){
  showNotices();
  if(state.settings.tutorialHints!==false&&state.day<=3){
   const topic=state.location==='eastescalator'?9:state.location==='docks'?4:state.era==='past'?3:state.location==='storage'?2:0;
   const hint=button('Help: '+tutorialTopics[topic][0],()=>tutorialHelp(topic,state.setupActive),actions);
   hint.title=tutorialTopics[topic][1];
  }
 }
 if(!atOpening&&phase(state).results){community.results();return;}
 if(atOpening){
  if(scene.extra)add(scene.extra,()=>{feedback=scene.response;});
  if(scene.stage==='crossing')navigate('portal',scene.action,()=>travelThroughPortal(true));
  else add(scene.action,()=>{
   const sample=advance(state);
   if(sample)feedback=sample;
  });
  return;
 }
 const finishActions=()=>{
  if(state.era==='future'&&(!restrooms(room.id)||state.inside)){
   for(const id of relatedRestoration(room.id)){
    if(/^(east|west)1$/.test(id)&&restorationAvailable(state,id))button('Concourse Restoration',()=>community.room(id),actions);
   }
  }
  if(state.setupActive){
   button('Begin Day 1',confirmBeginDay,actions);

  }
 };
 if(restrooms(room.id)){
  if(!state.inside){
   travel('enter','Enter Bathroom','entry',()=>{state.inside=true;});
   travel('back','Back','travel',()=>state.history.at(-1)===room.links[0]?back(state):move(state,room.links[0]),
    {destination:mall[room.links[0]].name});
  }else{
   if(state.era==='future')button('Food Court Restroom Restoration',()=>openRestoration(room.id),actions);
   if(completed)button(completedProject.title,()=>community.locationFunction(room.id),actions);
   else add('Inspect Bathroom',()=>{feedback=state.era==='future'?'You inspect the sinks, stalls and plumbing.':'The bathroom is open and in use.';});
   travel('exit','Exit Bathroom','entry',()=>{state.inside=false;});
  }
  finishActions();
  return;
 }

 if(!state.setupActive&&room.id==='docks'&&state.era==='future'&&!state.salvaged.docks)spend('Salvage Fuel','salvage',()=>scavenge(state));

 if(!state.setupActive&&completed&&!stageOnePresent(state)){
  button(completedProject.title,()=>community.locationFunction(room.id),actions);
 }
 if(state.era==='future'&&futureInterior&&stageOneRestore(state,room.id)){
  if(stageOnePresent(state)){if(restorationAvailable(state,room.id))button('Restore Location',()=>openRestoration(room.id),actions);}
  else if(retailRestored(state,room.id))button('Furnishings',()=>community.furnishingMenu(room.id),actions);
  else if(restorationAvailable(state,room.id)){
   const label=pixel?(!cleaned(state,room.id)?'Clean':cleared?'Restore':'Repair'):'Restore Location';
   button(label,()=>openRestoration(room.id),actions);
  }
 }
 if(room.store){
  if(!state.inside){
   travel('enter','Enter Store','entry',()=>{state.inside=true;},{destination:'Enter '+room.name});
   travel('back','Back','travel',()=>back(state),{destination:destinationName(returnLocation(state))});
   if(room.id==='rink'||room.id==='arcade'){
    const id=room.id==='rink'?'arcade':'rink';
    travel(id,destinationName(id),'travel',()=>move(state,id,{fromExterior:true}));
   }
   finishActions();
   return;
  }
  if(state.era==='past'&&buyers[room.id]){
   const introductions={
    '107':'Bring me something old with a little character.',
    '201':'I buy salvaged instruments with a little history.',
    '204':'Bring in portable audio equipment you found. I’ll take a look.',
    '206':'Bring me collectible cards and memorabilia.',
    '209':'I buy collectible back issues.',
    '220':'I buy salvaged wristwatches and pocket watches.'
   };
   add('Talk to '+buyers[room.id],()=>{feedback=introductions[room.id]||'I can appraise jewelry, coins, and precious metals.';});
   button('Sell Valuables',()=>commerce('sell'),actions);
  }else if(state.era==='past'&&retailers[room.id]){
   add(state.location==='205'?'Talk to Outfitter':'Talk to Clerk',()=>{feedback=room.id==='106'?'Doing a little remodeling?':state.location==='205'?'Camping or outdoor survival? We can get you outfitted.':'Let me know if you’re looking for something.';});
   button('Browse Merchandise',()=>commerce('buy'),actions);
  }else add('Inspect Store',()=>{feedback=state.era==='future'?'You look over the dark interior and its empty shelves.':'You take a closer look around the shop.';});
  if(state.era==='past'&&buyers[room.id]&&retailers[room.id])button('Browse Merchandise',()=>commerce('buy'),actions);
  const sample=availableSample(state);
  if(sample)add('Free Sample · '+sample[0]+' (+1 '+(sample[1]==='food'?'Food':'Water')+')',()=>{feedback=claimSample(state)||'Today’s sample has already been collected.';});
  if(starterFinds(state).length){
   const search=()=>scavengeStarterLoot(state);
   if(state.setupActive)add('Search for Supplies · Free',()=>{feedback=search();});
   else spend('Search for Supplies','salvage',search);
  }
  if(!state.setupActive&&state.era==='future'&&salvage[room.id]&&!state.salvaged[room.id])spend('Scavenge Store','salvage',()=>scavenge(state));
  if(/^\d+$/.test(room.id)||concourseFacilities[room.parent]?.includes(room.id)){
   travel('exit','Exit Store','entry',()=>back(state),{destination:destinationName(returnLocation(state))});
  }else{
   travel('exit','Exit Store','entry',()=>{state.inside=false;});
  }
  finishActions();
  return;
 }
 if(room.id==='atrium'&&state.era==='future'&&!state.setupActive)button('Grand Fountain Waterworks',()=>community.waterworks(),actions);
 if(room.id==='atrium')navigate('inspect-fountain','Inspect Grand Fountain',inspectFountain);
 const interactions=[...actions.children];
 actions.replaceChildren();
 for(const id of adjacentLocations(room.id,state.era)){
  // Keep the concealed portal route hidden until the scripted discovery.
  if(id==='storage'&&!state.portal)continue;
  if(!stageOneAccess(state,id)){
   const barrier=navigate(id,'Blocked · '+destinationName(id),()=>update(()=>{feedback=stageOneBarrier(id);}),{label:'Blocked · '+destinationName(id),detail:'Temporarily inaccessible'});
   barrier.classList.add('stage-one-barrier');
   barrier.title=stageOneBarrier(id);
   continue;
  }
  if(mall[id].eras[state.era].restricted){
   if(navigationMode!=='classic')navigate(id,mall[id].name,()=>update(()=>{feedback='This entrance is currently inaccessible.';}));
   continue;
  }
  const target=mall[id];
  const numbered=/^\d+$/.test(id);
  const label=numbered?id+' · '+target.name:destinationName(id);
  const navigation=travel(id,label,'travel',()=>{
   if(!move(state,id))return false;
   if(numbered)state.inside=true;
   return true;
  },{destination:destinationName(id)});
  const stores=target.links.filter(link=>/^\d+$/.test(link)).map(link=>mall[link])
   .filter(store=>store.store&&store.parent===id&&!store.eras[state.era].restricted&&stageOneAccess(state,store.id));
  if(stores.length){
   const names=stores.map(store=>store.name).join(' • ');
   const description=el('description');
   navigation.addEventListener('mouseenter',()=>{description.dataset.storefrontPreview=names;});
   navigation.addEventListener('mouseleave',()=>{delete description.dataset.storefrontPreview;});
  }
 }
 if(room.id==='storage'&&state.portal)navigate('portal','Enter Portal',()=>travelThroughPortal(false),
  {label:state.era==='future'?'Portal to 1986':'Portal to the Future'});
 actions.append(...interactions);
 if(!stageOnePresent(state)&&state.era==='future'&&!state.setupActive&&circuits[powerControlLocation(room.id)])button('Regional Power',()=>generatorPanel(powerControlLocation(room.id)),actions);
 finishActions();
 if(actions.children.length>9){
  const choices=[...actions.children],pageSize=7;
  const show=page=>{
   actions.replaceChildren(...choices.slice(page*pageSize,(page+1)*pageSize));
   if(page>0)button('Previous choices',()=>show(page-1),actions);
   if((page+1)*pageSize<choices.length)button('More choices',()=>show(page+1),actions);
  };
  show(0);
 }
}
function commerce(mode,id,page=0,transaction='',categories=new Set()){
 if(crossing||phase(state).results)return;
 const selling=mode==='sell';
 const body=openPanel(selling?'Sell Valuables':'Browse Merchandise');
 const change=()=>commerce(mode,undefined,page,'',categories);
 let committed=false;
 const finish=message=>{
  if(committed||!panel.open)return;
  committed=true;panel.close();update(()=>{
   const before=state.cash;
   const result=message();
   if(selling)transaction=result;
   else feedback=result;
   const delta=state.cash-before;
   if(delta)phase(state).dayLog[delta>0?'earned':'spent']+=Math.abs(delta);
  });
  if(selling&&!phase(state).results){commerce(mode,undefined,page,transaction);return;}
  if(!selling&&/^Purchased /.test(feedback)){
   commerce(mode,stock(state).some(item=>item.id===id)?id:undefined,page,'',categories);
   const receipt=text(el('panel-content'),feedback);
   receipt.className='panel-feedback';
   receipt.setAttribute('role','status');
  }
 };
 if(selling){
  if(transaction){const receipt=text(body,transaction);receipt.setAttribute('role','status');}
  const listings=salvageListings(state);
  const quote=bulkSaleQuote(state);
  if(quote.units.length)button(state.location==='107'?'Sell All Salvage':'Sell All Accepted Salvage',()=>{
   openPanel('Confirm Salvage Sale');
   text(body,'Sell '+quote.units.length+' '+(quote.units.length===1?'valuable':'valuables')+' for '+money(quote.total)+'?');
   button('Confirm Sale',()=>finish(()=>sellBulk(state,quote)),body);
   button('Cancel',()=>commerce(mode,undefined,page,transaction),body).focus();
  },body);
  if(!listings.length)text(body,'You have nothing this shop can buy.');
  for(const {item,entries,unitValue} of listings){
   const row=text(body,'','section');
   text(row,item.name+' ×'+entries.length,'h3');
   text(row,item.rarity+' · '+money(unitValue)+' each · '+money(unitValue*entries.length)+' total');
   button('Sell One',()=>finish(()=>sellQuantity(state,item.id,1)),row);
   if(entries.length>1){
    const label=text(row,'Quantity','label');
    const quantity=document.createElement('input');
    quantity.type='number';quantity.min=1;quantity.max=entries.length;quantity.step=1;quantity.value=1;
    label.append(quantity);
    const sellSelected=button('Sell Quantity',()=>{
     if(quantity.reportValidity())finish(()=>sellQuantity(state,item.id,Number(quantity.value)));
    },row);
    quantity.required=true;
    const update=()=>{
     const valid=quantity.validity.valid;
     sellSelected.disabled=!valid;
     sellSelected.textContent='Sell Quantity'+(valid?' — '+money(unitValue*Number(quantity.value)):'');
    };
    quantity.addEventListener('input',update);update();
   }
   if(state.location==='107'){
    const entry=entries.find(entry=>entry.offer===undefined);
    if(entry)button('Haggle',()=>finish(()=>sell(state,entry.uid,true)),row);
    const negotiated=entries.find(entry=>entry.offer!==undefined);
    if(negotiated)button('Accept Saved Offer',()=>finish(()=>sell(state,negotiated.uid)),row);
   }
  }
  return;
 }
 if(!selling){
  button('Major Projects',()=>community.majorProjects(()=>commerce(mode,id,page,'',categories)),body);
  if(id===undefined){
   const available=stock(state,{includeOwned:true});
   const select=(parent,item)=>button(item.name+' — '+money(purchasePrice(state,item))+
    (item.size?' · '+item.size+' units':'')+
    (alreadyOwned(state,item)?' · Already owned':'')+
    (item.meal&&dailySpecial(state)===item.id?' · Daily special':''),
    ()=>commerce(mode,item.id,0,'',categories),parent);
   if(!available.length)text(body,'Nothing is in stock today.');
   for(const [name,entries] of merchandiseCategories(available)){
    const disclosure=text(body,'','details');
    disclosure.open=categories.has(name);
    text(disclosure,name+' · '+entries.length,'summary');
    for(const item of entries)select(disclosure,item);
    disclosure.addEventListener('toggle',()=>disclosure.open?categories.add(name):categories.delete(name));
   }
   return;
  }
 }
  const item=stock(state,{includeOwned:true}).find(value=>value.id===id);
  if(!item){change();return;}
  const price=purchasePrice(state,item);
  describeMerchandise(body,item,price);
  showMerchantOwnership(body,item);
  if(item.purchaseClass==="permanent"||uniqueRecreation(item)){
   text(body,'Reusable equipment · One-time purchase');
   const owned=alreadyOwned(state,item);
   if(owned||price>state.cash)text(body,owned?'Already owned.':'Insufficient funds.');
   button('Purchase — '+money(price),()=>finish(()=>purchase(state,id,1)),body).disabled=owned||price>state.cash;
   button('Back',change,body);
   return;
  }
  const label=text(body,'Quantity','label');
  const quantity=document.createElement('input');
  quantity.type='number';quantity.min=1;quantity.step=1;quantity.value=1;label.append(quantity);
  const total=text(body,'');
  const buy=button('Purchase',()=>{
   if(quantity.reportValidity()&&quantity.value!=='')finish(()=>purchase(state,id,Number(quantity.value)));
  },body);
  function totalPrice(){
   const count=Number(quantity.value),valid=Number.isSafeInteger(count)&&count>0&&Number.isSafeInteger(count*price);
   total.textContent=valid?'Total '+money(count*price)+(count*price>state.cash?' · Insufficient funds':''):'Enter a valid quantity.';
   buy.disabled=!valid||count*price>state.cash;
  }
  quantity.addEventListener('input',totalPrice);totalPrice();
 button('Back',change,body);
}

function showMerchantOwnership(body,item){
 const id=item.product||item.id;
 const matches=[
  ['food','Food',id==='food'||item.meal?.food],
  ['water','Water',id==='water'||item.meal?.water],
  ['shelter','Bedding',item.capacity],
  ['warmth','Warmth',item.warmth||item.poweredWarmth],
  ['security','Security',item.security],
  ['happiness','Happiness',item.happiness||item.temporaryHappiness||item.id==='entertainment'],
  ['hygiene','Hygiene',id==='hygiene']
 ].filter(([, ,applies])=>applies);

 const totals=communityResources(state);
 const labels=matches.map(([key,name])=>name+': '+totals[key]);
 const owned=items[id]?.purchaseClass==='permanent'?toolQuantity(state,id):quantity(state,id);
 const holdings='You own '+owned+(labels.length?' · '+labels.join(' · '):'');
 text(body,holdings+' · Available funds '+money(state.cash));
}
function describeMerchandise(body,item,price=item.price){
 text(body,item.name,'h3');text(body,item.description);
 if(item.purchaseClass)text(body,(item.purchaseClass==='consumable'?'Consumable':'Reusable')+' · '+purchaseClasses[item.purchaseClass]);
 if(price>0)text(body,'Unit price '+money(price)+(price<item.price?(item.meal?' · Daily special':' · Specialty price'):''));
 const benefits=[
  ['Bedding',item.capacity],['Warmth',item.warmth],['Warmth when powered',item.poweredWarmth],['Security',item.security],['Happiness when active',item.happiness],
  ['Food on purchase',item.meal?.food],['Water on purchase',item.meal?.water],['Happiness today',item.temporaryHappiness],
  ['Hygiene on purchase',item.product==='hygiene'?item.size:0]
 ].filter(([,count])=>count>0);
 if(benefits.length)text(body,benefits.map(([name,count])=>'+'+count+' '+name).join(' · '));
 if(item.requirement)text(body,'Requires '+recreationRequirements(item).join(' · '));
 if(item.skill)text(body,'Reusable survivor reading assignment · 90 min · 25% less applicable work time.');
 if(item.future)text(body,'Gameplay reserved for future development.'+(item.plannedHappiness?' Planned: +'+item.plannedHappiness+' Happiness when completed.':''));
}
function inspectOwned(id,back){
 const item=items[id],body=openPanel('Inspect merchandise');
 describeMerchandise(body,item);
 if(item.meal||item.temporaryHappiness)button(item.meal?'Use · 5 min':'Use · No time',()=>{panel.close();update(()=>{feedback=useMerchandise(state,id);});},body);
 button('Back',back,body);
}
function showInventory(body,chosen,page=0){
 text(body,'Cash: '+money(state.cash));
 const categories=new Map();
 for(const entry of state.inventory){
  const category=inventoryCategory(entry,items[entry?.id]);
  const group=categories.get(category)||new Map(),key=entry?.id||itemName(entry);
  group.set(key,(group.get(key)||0)+(entry?.quantity||1));
  categories.set(category,group);
 }
 if(!categories.size)text(body,'Your inventory is empty.');
 const open=(category,next=0)=>showInventory(openPanel(category),category,next);
 if(!chosen){
  for(const [category,group] of categories)button(category+' · '+group.size+' types',()=>open(category),body);
  return;
 }
 const entries=[...(categories.get(chosen)||[])];
 for(const [id,count] of entries.slice(page*6,(page+1)*6)){
  if(items[id])button(items[id].name+' ×'+count,()=>inspectOwned(id,()=>open(chosen,page)),body);
  else text(body,id+' ×'+count);
 }
 if(page>0)button('Previous',()=>open(chosen,page-1),body);
 if((page+1)*6<entries.length)button('More',()=>open(chosen,page+1),body);
 button('Back',()=>showPanel('Inventory'),body);
}
function generatorPanel(id){
 const body=openPanel('Regional Power'),gen=phase(state).generators?.[id],active=operatingGenerators(state).includes(id);
 const {supplied,total}=powerCoverage(state);
 text(body,'Power: '+supplied+'/'+total+' — '+(supplied===total?'MET':'SHORT'));
 if(centralPowerActive(state)){
  text(body,'Powered by the Central Generator. Regional units use no Fuel while central power is online.');
  return;
 }
 text(body,circuits[id].label+' · '+(active?'Powered':gen?.enabled?'Unpowered · Waiting for Fuel':gen?'Switched off':'No generator installed'));
 text(body,'One operating generator uses 1 Fuel per day. Central power covers the entire mall. Rooms still need repaired wiring and installed lights.');
 button(gen?(gen.enabled?'Switch off':'Switch on'):'Install Portable Generator · '+rules.duration.generator+' min',()=>{
  panel.close();update(()=>{feedback=manageGenerator(state,id);});
 },body);
}
function showDirectory(floor,id,enlarged=false){
 const body=openPanel('Sunnyside Acres Mall');
 panel.classList.toggle('map-enlarged',enlarged);
 closeMapViewer=directory({state,body,text,button,visit(target){panel.close();update(()=>perform(rules.duration.travel,()=>move(state,target)));},refresh:showDirectory},floor,id,enlarged);
}
const devtoolSections=['Navigation & Timeline','Time & Campaign','Inventory & Economy','Restoration & Repairs','Survivor Testing','Advanced Reset Tools'];
function devtools(body,section){
 if(!section){
  text(body,'Choose a focused test area. Restart Opening replays the introduction; test resets affect only the selected system; Reset DEVTEST Save starts a fresh campaign.');
  const menu=text(body,'','div');menu.className='panel-actions';
  for(const name of devtoolSections)button(name,()=>showPanel('DEVTOOLS · '+name),menu);
  return;
 }
 const [category,toolName]=section.split(' · ');
 const actions=text(body,'','div');actions.className='panel-actions';
 const tool=(label,action)=>button(label,()=>{update(action);if(!phase(state).results)showPanel('DEVTOOLS · '+section);},actions);
 const openTool=label=>button(label,()=>showPanel('DEVTOOLS · '+category+' · '+label),actions);
 const back=()=>button('Back to DEVTOOLS',()=>showPanel('DEVTOOLS'),actions);
 const backToCategory=()=>button('Back to '+category,()=>showPanel('DEVTOOLS · '+category),actions);
 const select=(label,entries,value)=>{
  const field=document.createElement('select');field.setAttribute('aria-label',label);
  for(const [name,id] of entries)field.add(new Option(name,id));
  if(value!==undefined)field.value=value;
  body.append(field);return field;
 };
 if(category==='Navigation & Timeline'){
  if(toolName==='Jump to Location'){
   const location=select('Location',Object.values(mall).filter(room=>activeLocation(room.id,state.era)===room.id).map(room=>[destinationName(room.id)+' ('+room.id+')',room.id]),state.location);
   tool('Jump to Location',()=>{state.intro=opening.length;state.startingCashEligible=false;state.openingBeat=0;move(state,location.value,{jump:true});});backToCategory();return;
  }
  openTool('Jump to Location');
  tool('Switch Timeline',()=>{state.era=state.era==='future'?'past':'future';state.location=activeLocation(state.location,state.era);normalizeStageOnePosition(state);});
  tool('Unlock Portal',()=>{state.portal=true;});
  tool('Complete Opening',()=>{state.intro=opening.length;state.openingBeat=0;state.startingCashEligible=false;state.portal=true;normalizeStageOnePosition(state);});
  tool('Restart Opening',()=>{Object.assign(state,{intro:0,openingBeat:0,location:'entrance',era:'future',portal:false,inside:false,history:[]});});
  back();
  text(body,'Restart Opening preserves campaign resources and does not repeat an already claimed ATM reward.');
  return;
 }
 if(category==='Time & Campaign'){
  if(toolName==='Set Day'){
   const day=document.createElement('input');day.type='number';day.min='1';day.max=String(rules.days);day.value=state.day;day.setAttribute('aria-label','Campaign day');body.append(day);
   tool('Set Day',()=>{state.day=Math.min(rules.days,Math.max(1,Math.trunc(Number(day.value)||1)));phase(state).results=null;phase(state).minute=rules.start;});backToCategory();return;
  }
  if(toolName==='Set Clock'){
   const clock=document.createElement('input');clock.type='number';clock.min=String(rules.start);clock.max=String(rules.end);clock.value=phase(state).minute;clock.setAttribute('aria-label','Minute of day');body.append(clock);
   tool('Set Clock',()=>{phase(state).minute=Math.min(rules.end-1,Math.max(rules.start,Math.trunc(Number(clock.value)||rules.start)));});backToCategory();return;
  }
  openTool('Set Day');openTool('Set Clock');
  tool('Advance 30 Minutes',()=>advanceClock(state,30));
  tool('Resolve Test Day',()=>advanceClock(state,rules.end-phase(state).minute));
  back();return;
 }
 if(category==='Inventory & Economy'){
  if(toolName==='Add Test Item'||toolName==='Remove Test Item'){
   const item=select('Test item',Object.values(items).filter(entry=>!entry.product).map(entry=>[entry.name,entry.id]));
   tool(toolName,()=>toolName==='Add Test Item'?receive(state,item.value):take(state,item.value,1));backToCategory();return;
  }
  if(toolName==='Reset Selected Salvage'){
   const salvageLocation=select('Salvage location',Object.keys(salvage).map(id=>[mall[id].name,id]));
   tool('Reset Selected Salvage',()=>{delete state.salvaged[salvageLocation.value];});backToCategory();return;
  }
  openTool('Add Test Item');openTool('Remove Test Item');openTool('Reset Selected Salvage');
  tool('Add $100 Test Cash',()=>{state.cash+=10000;});
  tool('Reset Economy Test State',()=>{
   if(confirm('Reset only this campaign’s test inventory, cash, salvage and projects?')){
    state.inventory=state.inventory.filter(entry=>typeof entry==='string');
    Object.assign(state,{cash:0,salvaged:{},points:0,projects:{},nextItem:1});
   }
  });
  back();return;
 }
 if(category==='Restoration & Repairs'){
  if(toolName==='Complete Test Project'||toolName==='Reset Test Project'){
   const project=select('Test project',Object.values(projects).map(entry=>[entry.name,entry.id]));
   if(toolName==='Complete Test Project')tool(toolName,()=>{feedback=startWork(state,projects[project.value].location,project.value,{color:'paint-white',devtest:true});});
   else tool(toolName,()=>{if(state.projects[project.value]){state.points-=projects[project.value].reward;delete state.projects[project.value];}});
   backToCategory();return;
  }
  if(toolName==='Complete Test Cleaning'||toolName==='Complete Community Test Task'||toolName==='Set Test Crop Ready'){
   const location=select('Location',Object.values(mall).map(room=>[room.name+' ('+room.id+')',room.id]),state.location);
   if(toolName==='Complete Test Cleaning')tool(toolName,()=>{for(const key of ['debris','garbage','graffiti','sanitize'])startWork(state,location.value,key,{devtest:true});});
   if(toolName==='Complete Community Test Task'){
    const task=select('Community test task',['electrical','plumbing','lock','paint','bed','bunk','install:double-bag','install:heater','install:planter','plant','harvest','cook'].map(key=>[key,key]));
    tool(toolName,()=>{feedback=startWork(state,location.value,task.value,{color:'paint-white',devtest:true});});
   }
   if(toolName==='Set Test Crop Ready')tool(toolName,()=>{const crop=phase(state).rooms[location.value]?.crop;if(crop)crop.ready=state.day;});
   backToCategory();return;
  }
  openTool('Complete Test Project');openTool('Complete Test Cleaning');openTool('Complete Community Test Task');openTool('Reset Test Project');openTool('Set Test Crop Ready');
  back();return;
 }
 if(category==='Survivor Testing'){
  tool('Trigger Next Arrival',()=>{
   state.points=Math.max(state.points,(phase(state).recruitment.cursor+1)*rules.arrivalStep+(phase(state).locationBonusRp||0));
   arrivals(state);
  });
  text(body,'Adds the next eligible survivor arrival for interface and assignment testing.');
  back();return;
 }
 if(category==='Advanced Reset Tools'){
  text(body,'Reset DEVTEST Save replaces the active local campaign with a new campaign at the beginning of the opening. Any linked cloud save is preserved under Previous Cloud Saves.');
  button('Reset DEVTEST Save',event=>{void startNewCampaign('devtools',event.currentTarget);},actions);
  back();
  const snapshot=document.createElement('details');
  const summary=document.createElement('summary');summary.textContent='State snapshot';snapshot.append(summary);
  const pre=document.createElement('pre');pre.textContent=JSON.stringify(state,null,2);snapshot.append(pre);body.append(snapshot);
 }
}

async function startNewCampaign(source,control){
 const cloudLinked=Boolean(cloud.credential());
 const prompt=source==='devtools'
  ?'Reset the DEVTEST save and start a completely fresh campaign? This replaces the active campaign progress in this browser.'
  :'Start a new campaign? This replaces the active campaign progress in this browser.';
 const cloudNote=cloudLinked?' Your linked cloud save will be preserved under Cloud Saves → Previous Cloud Saves and will not be overwritten.':'';
 if(!confirm(prompt+cloudNote))return;
 if(control)control.disabled=true;
 const previous=state;
 try{
  await cloud.prepareNewCampaign();
  state=newCampaign();
  shownNotices.clear();noticeQueue.length=0;
  if(!save()){
   state=previous;feedback='A new campaign could not be saved locally. The current campaign remains active.';
   if(control)control.disabled=false;
   render();notify(feedback,'failure');return;
  }
  if(panel.open)panel.close();
  feedback='New campaign started. Complete the opening, receive the ATM cash, then choose Begin Day 1.';
  render();
  notify(feedback,'info');
 }catch(error){
  state=previous;feedback='The new campaign was not started because the previous cloud save could not be preserved. '+error.message;
  if(control)control.disabled=false;
  render();
  notify(feedback,'failure');
 }
}
function showPanel(name){
 if(crossing||phase(state).results)return;
 el('panel-title').textContent=name;
 const body=el('panel-content');body.replaceChildren();

 if(name==='Inventory')showInventory(body);

 if(name==='Options'){
  button('Tutorial & Help',()=>tutorialHelp(),body);
  for(const [key,label] of [['tutorialHints','Tutorial Hints'],['navigationIndicators','Navigation Indicators']]){
   const toggle=button('',()=>update(()=>{
    state.settings[key]=state.settings[key]===false;
    refreshToggle();
   }),body);
   function refreshToggle(){
    const enabled=state.settings[key]!==false;
    toggle.textContent=label+': '+(enabled?'ON':'OFF');
    toggle.setAttribute('aria-pressed',String(enabled));
   }
   refreshToggle();
  }
  const navigationLabel=text(body,'Navigation','label');
  const navigationSelect=document.createElement('select');
  navigationSelect.add(new Option('Point-and-Click Navigation','point'));
  navigationSelect.add(new Option('Classic Menu Navigation','classic'));
  navigationSelect.value=navigationMode;
  navigationSelect.id='navigation-preference';
  navigationLabel.htmlFor=navigationSelect.id;
  body.append(navigationSelect);
  navigationSelect.addEventListener('change',()=>{
   navigationMode=navigationSelect.value;
   if(!storeNavigationPreference(localStorage,navigationMode))notify('Navigation preference could not be saved.','failure');
   render();
  });
  const label=text(body,'Environmental effects','label');
  const settings=document.createElement('select');
  for(const [value,title] of [['full','Full Effects'],['reduced','Reduced Effects'],['off','Effects Off']]){
   settings.add(new Option(title,value));
  }
  settings.value=state.settings.effects||'full';
  settings.addEventListener('change',()=>update(()=>{state.settings.effects=settings.value;}));
  label.append(settings);
  const actions=text(body,'','div');actions.className='panel-actions';
  button('Save Progress',()=>{feedback=save()?'Progress saved.':'Local saving is unavailable.';panel.close();render();},actions);
  button('Reload Save',()=>{state=load(localStorage);recordLegacy(state);ensureAllocation(state);autoPlaceCommunityGoods(state);feedback='Local progress loaded.';panel.close();render();},actions);
  button('Cloud Saves',cloudUI.menu,actions);
  button('New Game',event=>{void startNewCampaign('options',event.currentTarget);},actions);
  const endDay=button('End Day Early',community.confirmEnd,actions);
  endDay.disabled=state.setupActive;
  if(state.setupActive)endDay.title='Begin Day 1 before ending the day.';
  if(!state.setupActive&&!phase(state).results&&state.intro>=opening.length)button('Pass Time',passTime,actions);
  button('DEVTOOLS',()=>showPanel('DEVTOOLS'),actions);
 }
 if(name==='DEVTOOLS')devtools(body);
 if(name.startsWith('DEVTOOLS · '))devtools(body,name.slice('DEVTOOLS · '.length));
 if(!panel.open)panel.showModal();
}
const sidebarActions={Map:()=>showDirectory(),Inventory:()=>showPanel('Inventory'),Restoration:()=>openRestoration(state.location),'Major Projects':()=>community.majorProjects(),Community:()=>community.community(),Resources:()=>community.resources(),'Community Log':()=>community.communityLog(),Options:()=>showPanel('Options')};
for(const [name,action] of Object.entries(sidebarActions)){
 const node=button(name,()=>{if(!crossing&&!phase(state).results)action();},el('sidebar'));
 if(name==='Resources')node.id='resource-status';
 if(name==='Restoration')node.id='restoration-shortcut';
 if(name==='Major Projects')node.id='major-projects-shortcut';
}
el('close').addEventListener('click',()=>{if(!phase(state).results)panel.close();});
panel.addEventListener('cancel',event=>{if(phase(state).results)event.preventDefault();});
document.addEventListener('keydown',event=>{
 if(crossing||panel.open||event.altKey||event.ctrlKey||event.metaKey||event.repeat||['SELECT','INPUT','TEXTAREA'].includes(event.target.tagName))return;
 if(/^[1-9]$/.test(event.key))el('actions').children[Number(event.key)-1]?.click();
});
restorationHeartbeat();
render();
setInterval(restorationHeartbeat,1000);
addEventListener('pageshow',restorationHeartbeat);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)restorationHeartbeat();});
cloud.resume();
if(recoveryHash!==null)cloudUI.entry(recoveryHash);
