/* WO15 Solace checkpoint; WO14 presentation adapter. All actions go through the existing command handler.
 * No renderer calls migration, menu reconstruction, RNG, travel or reward handlers. */
// Resolve images beside this script, even when the host serves a nested URL.
const ROUTE127_ASSET_BASE=typeof document.currentScript?.src==='string'&&document.currentScript.src
 ? new URL('../devtest/',document.currentScript.src).href:null;
const OLD_HOUSE_ART='../playtest/assets/locations/abandoned_house_interior.png';
let oldHouseArtReady=false;
const ROUTE127_SURVIVOR_GUIDE=[["Getting Started","Use the navigation buttons to open your map, backpack, character record and journal. Choose an action from the available choices; opening a panel or reading a journal entry does not spend a turn. The display option can switch to Classic BBS."],["Daily Turns","The road grants 30 turns each day and can bank up to 150. Travel and some actions spend turns; reading menus and checking your records do not. Watch the turn counter before starting a long trip."],["World Map","Fog of War hides places you have not discovered. Use the local map and landmarks to understand where you are. Regions have different danger levels, so an unfamiliar road can be much harder than the route near Solace."],["Combat","Combat is resolved through the available attack and item choices. Your weapon, armor, health and healing supplies matter. You can retreat when an encounter offers that choice; check the wording because some escapes carry risk."],["Survival Isn't Always About Fighting","Many encounters offer ways to leave, distract, negotiate, sneak or investigate. Not every enemy is meant to be defeated right away. Quests, exploration and careful use of supplies are all valid ways forward."],["Health & Death","Use healing items when the game allows them and keep an eye on your HP. Death can cost progress and turns, so recover before taking on a dangerous fight. The consequences are shown when you fall."],["Inventory","The backpack separates equipment, supplies, materials and quest items. Select an item to inspect it and see the actions available for it. Quest components and key items do not use ordinary backpack slots."],["Equipment","Weapons affect damage; armor affects defense. Gear has rarity and level information, and equipment can be changed from the backpack. Accessories and companions have their own established slots and management controls."],["Crafting","Recipes list the materials and station needed. Check the recipe details before crafting; some recipes take time and consume materials. Reusable tools remain available when a recipe says they are reusable."],["Modifications","Equipment can be modified at supported workbenches using compatible materials. Review the displayed requirements and result before confirming. Modification choices apply to the item shown in the workbench."],["Quests","Talk to people and inspect relevant objects to discover leads. The journal tracks accepted and completed objectives. Some details appear only after you discover them, so keep exploring rather than expecting the journal to reveal everything at once."],["Trading","Vendors specialize in different goods. Bolts are used for purchases and wagers. Compare the item, price and quantity before confirming a transaction; the interface reports the result."],["Casinos","Available games include Dice, Rock-Paper-Scissors, Blackjack, Slots and Rat Racing where the corresponding table is offered. Dice asks you to pick a face; RPS uses the standard three-hand rules. In Blackjack, hit or stand to beat the dealer without going over 21; the table shows the wager rules. Slots pay only on three matching symbols, with returns shown at the table. Rat Racing asks you to choose a rat before the race. Wagers are in Bolts; read each game's prompt before placing one."],["Wanderers","Once settlement recruitment opens, ask an eligible wanderer to join and confirm the one-time hiring cost. Inspect a recruit to see their four aptitudes, then use the settlement service menu to assign or remove them. Unassigned recruits stay on the roster. Staff benefits use the relevant aptitude (1–5). A wanderer's encounter level is separate. Medics improve treatment and bandage prices, Traders improve eligible trade prices, Armorers discount local equipment, and Mechanics shorten crafting time at their workshop."],["Banking","Deposit Bolts to earn daily interest at the bank. The base rate is 1%, rising to 1.5%, 2%, 2.5% or 3% at Banker aptitudes 2 through 5. The active rate stays fixed for the current UTC period. New deposits become eligible at the next UTC midnight. Only the first 5,000 Bolts of principal earn interest. Daily payments round down, earned interest does not compound, and withdrawals use earned interest first."],["Companions","Owned companions can be reviewed and managed from the Character panel. Equip a companion to receive its established benefit. The panel shows your current companion and available management actions."],["Bounties & Bounty Hunters","Criminal actions can add Bolts to your outstanding bounty. Pursuers may be sent after a sufficiently large bounty, and killing a bounty hunter increases the bounty further. You can clear an outstanding bounty by paying the posted fine to an eligible town contact; an offered bribe is a separate risky choice. Public bounties do not expire on a timer. Player bounty-hunting contracts are not available in this build, so there are no contract rewards to claim yet."],["Encounter Choices","Inspect, read, watch or listen choices provide information and do not end an encounter. Other actions can consume Bolts, food or materials; check their prompt first. A food distraction works only when the encounter offers it and you have an eligible item."],["Additional Established Mechanics","Use the journal to review your current objectives, the map to revisit discovered places, and the character panel to check health, equipment and turns. Save and load from the interface when available. If a choice is unclear, inspect the scene or return to a nearby settlement for supplies."]];
function openRoute127SurvivorGuide(){
 if(document.getElementById('route127-survivor-guide'))return;
 const dialog=document.createElement('dialog');dialog.id='route127-survivor-guide';dialog.setAttribute('aria-labelledby','route127-guide-title');
 const header=document.createElement('header');header.className='r127-guide-header';
 const heading=document.createElement('div');const title=document.createElement('h2');title.id='route127-guide-title';title.textContent="SURVIVOR'S GUIDE";
 const sub=document.createElement('p');sub.textContent='A field reference for the road. Close this guide to return to the same scene.';heading.append(title,sub);
 const close=document.createElement('button');close.type='button';close.className='r127-guide-close';close.textContent='CLOSE';close.addEventListener('click',()=>dialog.close());header.append(heading,close);
 const body=document.createElement('div');body.className='r127-guide-sections';body.setAttribute('aria-label',"Survivor's Guide sections");
 ROUTE127_SURVIVOR_GUIDE.forEach(([name,copy],index)=>{const details=document.createElement('details');details.className='r127-guide-section';details.open=index===0;
  const summary=document.createElement('summary');summary.textContent=name;const p=document.createElement('p');p.textContent=copy;details.append(summary,p);body.appendChild(details);});
 dialog.append(header,body);document.body.appendChild(dialog);
 dialog.addEventListener('cancel',event=>{event.preventDefault();dialog.close();});
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
 dialog.addEventListener('close',()=>dialog.remove());
 dialog.showModal();close.focus();
}
const route127GuideStyle=document.createElement('style');route127GuideStyle.textContent=`
#route127-survivor-guide{box-sizing:border-box;width:min(58rem,calc(100vw - 1.25rem));max-width:none;max-height:88vh;margin:auto;padding:0;border:1px solid #a87e43;border-radius:12px;background:#101412;color:#eee4cf;box-shadow:0 20px 80px #000c;font:inherit}
#route127-survivor-guide::backdrop{background:#000b;backdrop-filter:blur(3px)}
#route127-survivor-guide .r127-guide-header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1rem 1.2rem;background:#171e1b;border-bottom:1px solid #725a36}
#route127-survivor-guide h2{margin:0;color:#e4bd75;letter-spacing:.08em}
#route127-survivor-guide .r127-guide-header p{margin:.35rem 0 0;color:#c5baa5}
#route127-survivor-guide .r127-guide-close{flex:none;border:1px solid #947345;border-radius:6px;padding:.65rem .85rem;background:#242923;color:#fff;font:inherit;cursor:pointer}
#route127-survivor-guide .r127-guide-sections{max-height:calc(88vh - 6rem);overflow:auto;padding:.55rem 1rem 1rem}
#route127-survivor-guide .r127-guide-section{border-bottom:1px solid #ffffff22}
#route127-survivor-guide summary{padding:.85rem .35rem;color:#edc779;font-weight:700;cursor:pointer}
#route127-survivor-guide .r127-guide-section p{margin:0;padding:0 .35rem 1rem;line-height:1.55;max-width:75ch;color:#eee4cf}
@media(max-width:640px){#route127-survivor-guide{width:calc(100vw - .75rem);max-height:92vh;border-radius:8px}#route127-survivor-guide .r127-guide-header{align-items:flex-start;padding:.8rem;gap:.5rem}#route127-survivor-guide h2{font-size:1.05rem}#route127-survivor-guide .r127-guide-header p{font-size:.88rem}#route127-survivor-guide .r127-guide-sections{max-height:calc(92vh - 6rem);padding:.4rem .65rem .8rem}}
`;
document.head.appendChild(route127GuideStyle);

const ROUTE127_ART={
 'house-interior':{title:'Old House',path:OLD_HOUSE_ART},
 'northern-ridge':{file:'grand_city_preview.png',title:'Grand City — Northern Ridge preview'},
 'solace':{file:'solace.png',title:'Solace'},'solace-gate':{url:'../playtest/assets/locations/solace_town_gate.png',title:'Solace — West Gate'},'seaport':{file:'seaport.png',title:'Seaport'},
 'factory-workshop':{file:'forge_workshop.png',title:"Forge's Workshop"},'factory':{file:'factory.png',title:'Factory'},'scrap-yard':{file:'scrapyard_dark.png',title:'Scrap Yard'},
 'ash-cemetery':{file:'riverdale_cemetery.png',title:'Ash Cemetery'},'station-nine':{file:'station_nine.png',title:'Station Nine'},
 'abandoned-motel':{file:'abandoned_motel.png',title:'Abandoned Motel'},'scavenger-camp':{file:'scavenger_camp.png',title:'Scavenger Camp'},
 'watchtower-ruins':{file:'watchtower_ruins.png',title:'Watchtower Ruins'},'fresh-mart':{file:'fresh_mart.png',title:'Fresh Mart'},
 'st-mercy-hospital':{file:'st_mercy_hospital.png',title:'St. Mercy Hospital'},'iron-pit-arena':{file:'iron_pit_arena.png',title:'Iron Pit Arena'},
 'broken-bridge':{file:'broken_bridge_preview.png',title:'Broken Bridge — exterior preview'},
 'rusty-anchor':{file:'rusty_anchor.png',title:'The Rusty Anchor'}
};
// WO24 shared image paths; dedicated art still wins in model().
function route127HouseScene(place,g){
 return !g?.currentEdgeId&&(!g||g.nodeId==='house')&&
  (['house','roadReady','houseStorage','houseDeposit','houseWithdraw'].includes(place)||
   (place==='r11Craft'&&player.flags.r11Bench==='home')||
   (place==='combat'&&combatState?.source==='houseBoss'));
}
function route127RegionalArt(g){return '../assets/regions/'+route127CurrentRegion(g).toLowerCase()+'.png';}
// Only current-frame dependencies participate in the artwork status.
function createSceneArtworkLoader(ui){
 const cache=new Map();
 const maxRequests=6;
 let used=null,active=new Set(),notice,timer;
 function request(url){
  const key=new URL(url,ROUTE127_ASSET_BASE||document.baseURI).href;
  let entry=cache.get(key);
  if(used){
   if(!entry)entry={key,state:'queued',since:Date.now()};
   cache.delete(key);
   cache.set(key,entry);
   used.add(entry);
  }
  return entry?.state==='ready';
 }
 function start(entry){
  const image=new Image();
  entry.image=image;
  entry.state='pending';
  const settle=state=>{
   if(entry.image!==image)return;
   image.onload=image.onerror=null;
   entry.image=null;
   entry.state=state;
   if(active.has(entry)){
    pump();
    status();
    ui.scheduleArtwork();
   }
  };
  image.onload=()=>settle('ready');
  const candidate=globalThis.Route127SceneArt?.preferred(entry.key)||entry.key;
  const fallback=globalThis.Route127SceneArt?.original?.(entry.key)||entry.key;
  image.onerror=()=>{
   if(candidate!==fallback&&image.src===candidate){
    Route127SceneArt.unavailable(entry.key);
    image.src=fallback;
   }else settle('failed');
  };
  image.fetchPriority='high';
  image.src=candidate;
 }
 function pump(){
  let pending=[...active].filter(entry=>entry.state==='pending').length;
  for(const entry of active){
   if(pending>=maxRequests)break;
   if(entry.state==='queued'){start(entry);pending++;}
  }
 }
 function status(){
  clearTimeout(timer);
  const e=ui.element;
  const pending=[...active].filter(entry=>entry.state==='pending'||entry.state==='queued');
  const delay=pending.length?400-(Date.now()-Math.min(...pending.map(entry=>entry.since))):Infinity;
  if(delay<=0&&e){
   if(!notice){
    notice=document.createElement('span');
    notice.setAttribute('role','status');
    notice.textContent='Loading scene artwork…';
    Object.assign(notice.style,{position:'absolute',top:'8px',right:'8px',zIndex:12,
     background:'#191510eb',color:'#fff5df',padding:'5px 8px',borderRadius:'4px',
     fontSize:'.8rem',pointerEvents:'none'});
   }
   if(notice.parentNode!==e.figure)e.figure.append(notice);
  }else notice?.remove();
  if(delay>0&&Number.isFinite(delay))timer=setTimeout(status,delay);
 }
 return {
  request,
  begin(){
   const frame=new Set();
   used=frame;
   // All synchronous presentation layers contribute to the same frame.
   Promise.resolve().then(()=>{
    if(used!==frame)return;
    const e=ui.element;
    const next=e&&!e.frame.hidden&&!e.figure.hidden?frame:new Set();
    used=null;
    for(const entry of active){
     if(next.has(entry)||!['queued','pending'].includes(entry.state))continue;
     const image=entry.image;
     entry.image=null;
     if(image){
      image.onload=image.onerror=null;
      image.removeAttribute?.('src');
     }
     cache.delete(entry.key);
    }
    // Retain successful loads across visits, but allow real failures to retry
    // when a player revisits the scene.
    for(const [key,entry] of cache){
     if(!next.has(entry)&&(entry.state!=='ready'||cache.size>32))cache.delete(key);
    }
    active=next;
    pump();
    status();
   });
  }
 };
}
const GraphicalUI={
 openSurvivorGuide:openRoute127SurvivorGuide,
 sceneArtworkReady(url){return sceneArtwork.request(url);},
 displaysArtwork(url){return this.element?.img.getAttribute('src')===new URL(url,ROUTE127_ASSET_BASE||document.baseURI).href;},
 element:null,home:null,lastPlace:'',preferred:null,modeKey:'route127-display-mode',optionsOpen:false,navOpen:false,rendering:false,
 preference(){if(this.preferred)return this.preferred;try{return localStorage.getItem(this.modeKey)==='classic'?'classic':'graphics';}catch{return 'graphics';}},
 eligible(){const g=typeof lanternState==='function'?lanternState():null;if(!g||['title','wake','wakeNamed','standing','handle','confirmHandle','hello','listen','savecoords','confirmNewSlot','selectNewOverwrite','confirmNewOverwrite'].includes(stage))return false;return !!(g.currentEdgeId||g.discoveredEdges?.length||g.nodeId!=='house'||player.flags.mercyDiscovered);},
 active(){return this.eligible()&&this.preference()==='graphics';},
 setMode(mode){if(!['classic','graphics'].includes(mode))return false;this.preferred=mode;try{localStorage.setItem(this.modeKey,mode);}catch{}this.optionsOpen=false;this.navOpen=false;this.sync();return true;},
 context(){const overlays=new Set(['inventory','inventoryItem','confirmDrop','quests','interfaceStatus','interfaceMap','interfaceSave','combatItems','r5Loot','r18HorseTravel','corvetteRescue']);let place=overlays.has(stage)?returnStage:stage;if(place==='port55Recruit'&&player.flags?.portHireOffer?.origin)place=player.flags.portHireOffer.origin;const g=typeof lanternState==='function'?lanternState():null,c=combatState;
  if(route127HouseScene(place,g))return 'house-interior';
  if(/^r18Ash/.test(place)||c?.source==='r18AshFight')return 'ash-cemetery';
  if(/^stationNine|^r18Station/.test(place)||['stationNineSecurity','r18StationFight'].includes(c?.source))return 'station-nine';
  if(place==='wo6FreshMart')return 'fresh-mart';if(place==='wo4Hospital'||c?.source==='wo4HospitalEntrance')return 'st-mercy-hospital';
  if(place==='port55Mia'||(place==='mercy'&&player.flags?.port55Casino))return 'rusty-anchor';
  if(place==='settlement'||mercyLocation==='gate'||c?.source==='gateGuards')return 'solace-gate';
  if(place==='mercy'||c?.source==='jenBoss')return 'solace';
  if(/^port|^seaport/.test(place)||/^seaport/.test(c?.source||''))return 'seaport';
  if(['factoryWorkshop','factoryTerminal','factoryForge','factoryBench'].includes(place))return 'factory-workshop';
   if(/^factory/.test(place)||c?.source==='factoryFight')return 'factory';
  if(place==='serviceRoad'&&serviceRoadDepth>=3||c?.source==='serviceBoss')return 'scrap-yard';
  if(g?.currentEdgeId)return null;
  return ROUTE127_ART[g?.nodeId]?g.nodeId:null;
 },
 choices(){const rows=[],used=new Set();for(const [key,value]of Object.entries(numberedChoices||{})){if(!value)continue;const command=String(value);rows.push({key,command,label:route127RoadChoiceLabel(command)});used.add(command);}
  for(const [key,value]of Object.entries(currentHotkeys||{})){const command=String(value);if(!command||used.has(command))continue;rows.push({key,command,label:route127RoadChoiceLabel(command)});used.add(command);}return rows;},
 layout(){if(combatState)return 'combat';if(stage==='port55Recruit')return player.flags?.portHireOffer?.origin==='wandererRoad'?'highway':'town';if(['inventory','inventoryItem','confirmDrop','r5Loot'].includes(stage))return 'inventory';if(stage==='interfaceMap')return 'map';if(stage==='interfaceStatus')return 'character';if(stage==='quests')return 'journal';if(/Craft|craft|Bench|Forge|Recipes/.test(stage))return 'crafting';if(stage==='mercy'&&mercyLocation!=='town'||/^r11Talk|^r18Fence|^port55Talk/.test(stage))return 'dialogue';if(stage==='mercy'||/^port|^seaport/.test(stage))return 'town';return 'highway';},
 model(){const id=this.context(),art=ROUTE127_ART[id],g=typeof lanternState==='function'?lanternState():null;return {active:this.active(),eligible:this.eligible(),layout:this.layout(),location:id,title:art?.title||(g?.currentEdgeId?(lanternEdge()?.name||'Route 127'):LG_NODES[g?.nodeId]?.name||'Route 127'),art:art?.url||(art?.path&&oldHouseArtReady?art.path:art?.file?'assets/locations/'+art.file:route127RegionalArt(g)),choices:this.choices(),hp:Number(player.hp)||0,maxHp:Number(player.maxHp)||1,level:Number(player.level)||1,xp:Number(player.xp)||0,nextXp:Number(player.nextXp)||1,bolts:Number(player.bolts)||0,turns:Number(player.turns)||0,maxTurns:Number(player.maxTurns)||150,pack:packSlotsUsed(),capacity:player.packMax,time:timePhase(),enemies:combatState?(combatState.enemies?.length?combatState.enemies:[combatState]).filter(e=>!combatState.r18TunnelRat||e.hp>0).map(e=>({name:e.name,hp:e.hp,maxHp:e.maxHp||e.hp})):[]};},
 preview(){const g=typeof lanternState==='function'?lanternState():null;if(!g||g.currentEdgeId)return '';if(g.nodeId==='northern-ridge')return 'Grand City rises above the northern approach: lamps glow behind repaired walls, and smoke curls from roofs where people are building a life again. The city interior remains beyond this preview.';if(g.nodeId==='broken-bridge')return 'The ruined span ends above the dark water. Weathered roads lead back into the wasteland; the territory across the broken crossing remains inaccessible.';return '';},
 statuses(){const c=combatState;if(!c)return [];const rows=[];for(const [key,label]of [['r18RatBleed','Bite bleeding'],['r18PowderBleed','Shrapnel bleeding'],['r18RatGuardBreak','Guard weakened']])if(c[key]>0)rows.push(label+': '+c[key]+' exchanges');if(c.wo3Cover)rows.push('Container cover ready');if(c.wo3LightShot)rows.push('Drone floodlight disabled');if(c.r18PowderGrenadePending)rows.push('Grenade readied');return rows;},
 nav(model){const result=[];if(player.flags.interfaceUnlocked){result.push(['map','Map','map'],['inventory','Backpack','pack'],['status','Character','person']);const craft=model.choices.find(c=>/^(crafting recipes|use workbench|crafting|recipes)$/.test(c.command));if(craft)result.push([craft.key,'Crafting','tool']);result.push(['quests','Journal','book']);}return result;},
 async dispatchNavigation(command){
  if(busy||commandProcessing)return false;
  this.navOpen=false;
  commandProcessing=true;
  try{await handleCommand(command);}
  finally{commandProcessing=false;this.sync();}
  return true;
 },
 async dispatch(choice){
  const current=this.choices().find(c=>c.key===choice?.key&&c.command===choice?.command);
  if(!current){this.sync();return false;}
  if(busy||commandProcessing)return false;
  const encounter=stage==='encounter'&&!!currentEncounter();
  // Roadside wanderers use the same textual action menu as road encounters.
  // Dispatch the selected command, not its transient number: other renderers
  // can rebuild numberedChoices while a wanderer portrait/menu is updating.
  const vendorSale=stage==='mercy'&&player.flags.v48Shop==='sell';
  const wanderer=!!v53WandererContext();
  this.navOpen=false;
  commandProcessing=true;
  this.sync();
  try{
   await handleCommand(wanderer||vendorSale||player.flags.v50Trade||encounter?current.command:current.key);
   await outputQueue;
  }finally{commandProcessing=false;this.sync();}
  return true;
 },
 node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;},
 icon(kind){const paths={map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16',pack:'M7 8V5a5 5 0 0110 0v3 M5 8h14l2 13H3z M8 12v5h8v-5z',person:'M8 6a4 4 0 108 0 4 4 0 00-8 0 M3 22v-5a9 9 0 0118 0v5',tool:'M14 3a6 6 0 00-6 8L2 18l4 4 7-7a6 6 0 008-7l-4 4-4-4 4-4z',book:'M12 5C8 1 3 3 2 4v17c4-2 7-2 10 0 3-2 6-2 10 0V4c-4-2-7-2-10 1z M12 5v16',gear:'M12 2v4 M12 18v4 M2 12h4 M18 12h4 M5 5l3 3 M16 16l3 3 M5 19l3-3 M16 8l3-3 M7 12a5 5 0 1010 0 5 5 0 00-10 0'};const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');p.setAttribute('d',paths[kind]||paths.gear);svg.appendChild(p);return svg;},
 button(label,fn,cls=''){const b=this.node('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;},
 mount(){if(this.element)return;if(!screen?.parentNode||!document.createElementNS)return;this.home=screen.parentNode;const shell=document.querySelector('.terminal-shell');if(!shell?.insertBefore)return;
  const frame=this.node('section','gfx-frame');frame.setAttribute('aria-label','Route 127 graphical interface');frame.hidden=true;
  const header=this.node('header','gfx-header metal');const brand=this.node('div','gfx-brand');brand.appendChild(this.node('strong','gfx-wordmark','ROUTE 127'));brand.appendChild(this.node('span','gfx-tagline','BOLTS • SURVIVE • EXPLORE • REBUILD'));header.appendChild(brand);header.appendChild(this.node('p','gfx-motto','SOME ROADS\nNEVER DIE'));const stats=this.node('div','gfx-stats');header.appendChild(stats);frame.appendChild(header);
  const bar=this.node('div','gfx-mobile-bar');const toggle=this.button('☰ MENU',()=>{this.navOpen=!this.navOpen;this.sync();},'gfx-menu-toggle');toggle.setAttribute('aria-controls','gfx-navigation');bar.appendChild(toggle);const where=this.node('span','gfx-current-location');bar.appendChild(where);frame.appendChild(bar);
  const layout=this.node('div','gfx-layout'),nav=this.node('nav','gfx-nav metal');nav.id='gfx-navigation';nav.setAttribute('aria-label','Player navigation');layout.appendChild(nav);const main=this.node('div','gfx-main');const figure=this.node('figure','gfx-art metal'),img=this.node('img','gfx-image');img.alt='';img.decoding='async';img.fetchPriority='high';img.addEventListener('load',()=>{if(!img.complete||!img.naturalWidth||img.currentSrc!==(img.getAttribute('srcset')||img.getAttribute('src')))return;img.style.visibility='';img.hidden=false;figure.classList.remove('gfx-neutral');figure.classList.remove('gfx-art-failed');figure.dataset.loadState='loaded';});img.addEventListener('error',()=>{if(!img.getAttribute('src')||!img.complete||img.naturalWidth)return;if(img.getAttribute('srcset')){globalThis.Route127SceneArt?.unavailable(img.dataset.artSource||img.src);img.removeAttribute('srcset');return;}img.style.visibility='';img.hidden=true;figure.classList.add('gfx-neutral');figure.classList.add('gfx-art-failed');figure.dataset.loadState='error';});const caption=this.node('figcaption','gfx-art-caption');figure.appendChild(img);figure.appendChild(caption);const artError=this.node('div','gfx-art-error','Location artwork could not be loaded. ');artError.appendChild(this.button('Retry artwork',()=>{if(!img.getAttribute('src'))return;img.hidden=false;img.style.visibility='hidden';figure.classList.remove('gfx-art-failed');figure.dataset.loadState='loading';const source=img.getAttribute('src');img.removeAttribute('src');img.src=source;},'gfx-art-retry'));figure.appendChild(artError);main.appendChild(figure);const enemies=this.node('section','gfx-combat metal');enemies.setAttribute('aria-label','Combat status');main.appendChild(enemies);const narrative=this.node('section','gfx-narrative metal');narrative.setAttribute('aria-label','Game narrative and dialogue');main.appendChild(narrative);const choices=this.node('div','gfx-choices');choices.setAttribute('aria-label','Available game actions');main.appendChild(choices);const settings=this.node('section','gfx-settings metal');settings.hidden=true;settings.setAttribute('aria-label','Display options');main.appendChild(settings);layout.appendChild(main);frame.appendChild(layout);shell.insertBefore(frame,this.home);
  const classic=this.button('FULL GRAPHICS',()=>this.setMode(this.preference()==='classic'?'graphics':'classic'),'gfx-classic-switch');classic.hidden=true;shell.appendChild(classic);
  this.element={frame,header,stats,nav,main,figure,img,caption,enemies,narrative,choices,settings,classic,where,toggle};this.sync();
 },
 meter(label,value,max,kind){const row=this.node('div','gfx-stat '+kind);row.appendChild(this.node('span','gfx-stat-label',label));const meter=this.node('span','gfx-meter');meter.setAttribute('role','meter');meter.setAttribute('aria-label',label);meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(max));meter.setAttribute('aria-valuenow',String(value));const fill=this.node('i');fill.style.width=Math.max(0,Math.min(100,value/Math.max(1,max)*100))+'%';meter.appendChild(fill);meter.appendChild(this.node('b','',value+' / '+max));row.appendChild(meter);return row;},
 sync(){if(!this.element||this.rendering)return;this.rendering=true;try{sceneArtwork.begin();const m=this.model(),e=this.element;
 if(m.active&&m.art&&/\/assets\/(?:scenarios|enemies)\//.test(new URL(m.art,ROUTE127_ASSET_BASE||document.baseURI).pathname)&&!this.sceneArtworkReady(m.art)){
  m.art=route127RegionalArt(lanternState());m.regionalSky=null;m.causewayBacking=false;
 }e.frame.hidden=!m.active;e.classic.hidden=m.active;e.classic.textContent=this.preference()==='classic'?'DISPLAY: CLASSIC BBS — SWITCH TO GRAPHICS':'DISPLAY: GRAPHICS — SWITCH TO CLASSIC BBS';document.body.classList.toggle('full-graphics',m.active);if(!m.active){if(screen.parentNode!==this.home)this.home.insertBefore(screen,this.home.firstChild);this.home.hidden=false;return;}if(screen.parentNode!==e.narrative)e.narrative.appendChild(screen);this.home.hidden=true;e.frame.dataset.layout=m.layout;e.frame.dataset.checkpoint=m.location==='solace'?'solace':'';e.frame.classList.toggle('nav-open',this.navOpen);e.toggle.setAttribute('aria-expanded',String(this.navOpen));e.where.textContent=m.title;e.caption.textContent=m.title;
  const source=m.art?(ROUTE127_ASSET_BASE?new URL(m.art,ROUTE127_ASSET_BASE).href:m.art):'';if((e.img.dataset.artSource||'')!==source){if(source){e.img.hidden=false;e.img.style.visibility='hidden';e.figure.dataset.loadState='loading';e.figure.classList.remove('gfx-art-failed');const fallback=globalThis.Route127SceneArt?.original?.(source)||source;const candidate=globalThis.Route127SceneArt?.preferred(source)||fallback;e.img.dataset.artSource=source;if(candidate===fallback)e.img.removeAttribute('srcset');else e.img.setAttribute('srcset',candidate);e.img.src=fallback;e.img.alt=m.title+' — approved environment artwork';}else{e.img.hidden=true;e.img.style.visibility='';e.img.removeAttribute('srcset');e.img.removeAttribute('src');delete e.img.dataset.artSource;e.img.alt='';e.figure.classList.remove('gfx-art-failed');e.figure.dataset.loadState='none';}}e.figure.classList.toggle('gfx-neutral',!m.art||e.img.hidden);e.figure.hidden=['map','inventory','character','journal'].includes(m.layout);
  const hud=[m.level,m.hp,m.maxHp,m.turns,m.maxTurns,m.xp,m.nextXp,m.bolts,m.pack,m.capacity,m.time];
  if(!e.hudValues||hud.some((value,index)=>value!==e.hudValues[index])){
   e.stats.replaceChildren(this.node('strong','gfx-level','LV '+m.level),this.meter('HP',m.hp,m.maxHp,'hp'),this.meter('TURNS',m.turns,m.maxTurns,'turns'),this.meter('XP',m.xp,m.nextXp,'xp'),this.node('span','gfx-economy',m.bolts+' BOLTS · PACK '+m.pack+'/'+m.capacity+' · '+m.time));
   e.hudValues=hud;
  }
  const effects=this.statuses();
  e.enemies.hidden=!effects.length;
  e.enemies.replaceChildren(...effects.map(status=>this.node('p','gfx-effect',status)));
  e.nav.replaceChildren();for(const [command,label,icon]of this.nav(m)){const b=this.button('',()=>this.dispatchNavigation(command),'gfx-nav-button');b.appendChild(this.icon(icon));b.appendChild(this.node('span','',label));e.nav.appendChild(b);}const opts=this.button('',()=>{this.optionsOpen=!this.optionsOpen;this.sync();},'gfx-nav-button');opts.setAttribute('aria-expanded',String(this.optionsOpen));opts.appendChild(this.icon('gear'));opts.appendChild(this.node('span','','Options'));e.nav.appendChild(opts);
  e.settings.hidden=!this.optionsOpen;e.settings.replaceChildren();if(this.optionsOpen){
    e.settings.appendChild(this.node('h2','','DISPLAY OPTIONS'));
    e.settings.appendChild(this.button("SURVIVOR'S GUIDE",openRoute127SurvivorGuide));
    e.settings.appendChild(this.button('CLASSIC BBS',()=>this.setMode('classic')));
    e.settings.appendChild(this.button('CLOSE OPTIONS',()=>{this.optionsOpen=false;this.sync();}));
  }
  // Keep the transient input lock distinct from restrictions on an action.
  const townPending=m.layout==='town'&&!/casino/i.test(stage)&&!player.flags.port55Casino&&
   (!!busy||commandProcessing);
  if(townPending)e.choices.setAttribute('data-town-pending','');
  else e.choices.removeAttribute('data-town-pending');
  this.renderChoices(m.choices,e.choices);
 }finally{this.rendering=false;}},
 renderChoices(choices,container){
  const context=v53WandererContext();
  const bindings=numberedChoices;
  const disabled=!!busy||commandProcessing;
  const previous=this.wandererButtons;
  if(context&&previous?.context===context&&previous.bindings===bindings&&
     previous.disabled===disabled&&previous.choices.length===choices.length&&
     choices.every((choice,i)=>['key','command','label'].every(k=>choice[k]===previous.choices[i][k])))return;
  this.wandererButtons=context?{context,bindings,disabled,choices}:null;
  container.replaceChildren();
  container.style.setProperty('--gfx-choice-rows',String(Math.max(1,Math.ceil(choices.length/2))));
  for(const choice of choices){
   const button=this.button('',()=>{
    const activeContext=v53WandererContext();
    if((context||activeContext)&&(!container.contains(button)||context!==activeContext||bindings!==numberedChoices))return;
    return this.dispatch(choice);
   },'gfx-choice');
   button.disabled=disabled;
   if(choice.command.startsWith('inspect survivor '))button.classList.add('r127-player-choice');
   if(choice.label!==choice.command){
    if(!choice.command.startsWith('inspect survivor '))button.classList.add('gfx-road-choice');
    button.setAttribute('title',choice.label);
    button.setAttribute('aria-label',choice.key+' '+choice.label);
   }
   button.appendChild(this.node('span','gfx-choice-key',choice.key.toUpperCase()));
   button.appendChild(this.node('span','gfx-choice-label',choice.label));
   button.appendChild(this.node('span','gfx-choice-arrow','›'));
   container.appendChild(button);
   globalThis.Route127ShopComparison?.bind(button,choice);
  }
 },
 scheduleArtwork(){
  if(this.artworkScheduled)return;
  this.artworkScheduled=true;
  Promise.resolve().then(()=>{this.artworkScheduled=false;this.sync();});
 },
 schedule(){
  if(this.element&&this.active()){
   const travel=lanternState();
   const key=[stage,travel?.nodeId,travel?.currentEdgeId,travel?.stepIndex,travel?.pending,combatState?.name].join('|');
   if(key!==this.scheduledScene){
    this.scheduledScene=key;
    this.scheduleArtwork();
   }
  }
  if(this.scheduled)return;
  this.scheduled=true;
  outputQueue=outputQueue.then(()=>{this.scheduled=false;this.sync();});
 }
};
const sceneArtwork=createSceneArtworkLoader(GraphicalUI);

// Decode the shared house backdrop before replacing the regional image.
if(typeof Image==='function'){
 const houseImage=new Image();
 houseImage.onload=()=>{
  const ready=()=>{oldHouseArtReady=true;GraphicalUI.schedule();};
  if(typeof houseImage.decode==='function')houseImage.decode().then(ready,()=>{});
  else ready();
 };
 const source=new URL(OLD_HOUSE_ART,ROUTE127_ASSET_BASE||document.baseURI).href;
 houseImage.onerror=()=>{
  const fallback=globalThis.Route127SceneArt?.original?.(source)||source;
  if(houseImage.src!==fallback){
   globalThis.Route127SceneArt?.unavailable(source);
   houseImage.src=fallback;
  }
 };
 houseImage.src=globalThis.Route127SceneArt?.preferred(source)||source;
}

// Hooks observe output and settled transitions; they never regenerate a gameplay menu.
// Graphical mode keeps action buttons; hide legacy typed-command echoes only.
function r127HideGraphicalEcho(line,text,cls){
 if(!line||!GraphicalUI.active()||!String(cls).split(/\s+/).includes('bright'))return;
 if(/^>\s*(?:\d+|[a-z])\s*$/i.test(String(text).trim()))line.classList.add('r127-graphical-command-echo');
}
// Graphical-only transcript cleanup. Preserve underlying BBS lines for Classic.
const r127EchoStyle=document.createElement('style');
r127EchoStyle.textContent=[
 'body.full-graphics #screen > .line.place,',
 'body.full-graphics #screen > .line.r127-graphical-redundant,',
 'body.full-graphics #screen > .line.r127-graphical-command-echo',
 '{display:none!important}'
].join(' ');
document.head.appendChild(r127EchoStyle);
function r127CleanGraphicalLine(line){
 if(!line?.classList?.contains('line'))return;
 const value=(line.textContent||'').trim();
 // Only single action acknowledgements, not dialogue or narrative.
 const command=/^>\s*(?:\d{1,2}|[a-z])\s*$/i.test(value);
 // Some towns emit the location plate as a generic system/bright line
 // instead of a "place" line. Exclude quest/reward/warning text explicitly.
 const location=/^(?:SEAPORT|SOLACE|FACTORY|INDUSTRIAL|CENTRAL|LOWLANDS|CAUSEWAY|NORTH|EAST|WEST|RUSTY LANTERN|RUSTY ANCHOR|SCRAP YARD|ROUTE 127)\s*[—–-]\s*[A-Z0-9][A-Z0-9 '&’()./-]{1,75}$/.test(value)
   &&!/\b(?:QUEST|REWARD|WARNING|BOUNTY|XP|BOLTS|DAMAGE|HP|WANDERER)\b/.test(value);
 line.classList.toggle('r127-graphical-command-echo',command);
 line.classList.toggle('r127-graphical-redundant',location);
}
const r127NarrativeObserver=new MutationObserver(records=>{
 const changed=new Set();
 for(const record of records){
  const parent=record.target.nodeType===1?record.target:record.target.parentElement;
  const line=parent?.closest?.('.line');if(line)changed.add(line);
  if(record.type==='childList')for(const node of record.addedNodes){
   if(node.nodeType!==1)continue;
   if(node.classList?.contains('line'))changed.add(node);
   else for(const nested of node.querySelectorAll?.('.line')||[])changed.add(nested);
  }
 }
 for(const line of changed)r127CleanGraphicalLine(line);
});
r127NarrativeObserver.observe(screen,{childList:true,subtree:true,characterData:true});
for(const line of screen.children)r127CleanGraphicalLine(line);

const wo14Add=add;add=function(text='',cls=''){if(String(cls).includes('place'))GraphicalUI.lastPlace=String(text);const result=wo14Add(text,cls);if(GraphicalUI.active()&&String(cls).split(/\s+/).includes('bright')&&/^>\s*(?:\d+|[a-z])\s*$/i.test(String(text).trim())){outputQueue=outputQueue.then(()=>{const line=screen.lastElementChild;if(line?.classList.contains('line'))line.classList.add('r127-graphical-command-echo');});}GraphicalUI.schedule();return result;};
const wo14Immediate=addImmediate;addImmediate=function(text='',cls=''){const result=wo14Immediate(text,choiceOutputClass(text,cls));r127HideGraphicalEcho(result,text,cls);GraphicalUI.schedule();return result;};
const wo14Hud=updateHud;updateHud=function(...args){const result=wo14Hud(...args);GraphicalUI.sync();return result;};
const wo14Command=handleCommand;handleCommand=async function(raw){const mode=String(raw).trim().toLowerCase();if(['classic bbs','full graphics'].includes(mode)){GraphicalUI.setMode(mode==='classic bbs'?'classic':'graphics');return;}try{return await wo14Command(raw);}finally{GraphicalUI.schedule();}};
const wo14Load=loadGame;loadGame=function(...args){const result=wo14Load(...args);GraphicalUI.schedule();return result;};
addEventListener('DOMContentLoaded',()=>{GraphicalUI.mount();GraphicalUI.schedule();});

// Exterior preview text only: no node, command, gate or travel mutation.
const wo14NodeMenu=lanternNodeMenu;lanternNodeMenu=function(...args){const result=wo14NodeMenu(...args),preview=GraphicalUI.preview();if(preview)add(preview,'system');return result;};

// Explicit menu producers which bypass renderNumberedChoices. Register their
// exact output at the source boundary; do not infer menus from arbitrary text.
const wo15DirectChoices=r5DirectChoices;
r5DirectChoices=function(options){options.forEach((label,i)=>registerChoiceOutput(`[${i+1}] ${route127RoadChoiceLabel(label)}`));return wo15DirectChoices(options);};
const wo15AppendChoices=lanternAppendChoices;
lanternAppendChoices=function(labels){
 outputQueue=outputQueue.then(()=>{let n=Object.keys(numberedChoices).length+1;for(const label of labels)registerChoiceOutput(`[${n++}] ${label}`);});
 return wo15AppendChoices(labels);
};
const wo15WagerMenu=casinoWagerMenu;
casinoWagerMenu=function(){for(const label of ['[10] 10 BOLTS','[20] 20 BOLTS','[50] 50 BOLTS','[C] CUSTOM','[A] ALL IN','[B] BACK'])registerChoiceOutput(label);return wo15WagerMenu();};

// WO16: presentation-only map overlay. No travel, menu, or save-state changes.
const Route127MapOverlay={
 dialog:null,previousFocus:null,
 open(){
  if(busy||!player.flags.interfaceUnlocked)return false;
  if(this.dialog?.open)return true;
  const g=lanternState();if(!g)return false;
  this.previousFocus=document.activeElement;
  const dialog=document.createElement('dialog');dialog.className='route127-map-overlay';
  dialog.setAttribute('aria-label','Lantern Highway world map');
  const header=document.createElement('header');
  const title=document.createElement('strong');title.textContent='LANTERN HIGHWAY — WORLD MAP';header.appendChild(title);
  const close=document.createElement('button');close.type='button';close.textContent='X';close.setAttribute('aria-label','Close map');close.addEventListener('click',()=>this.close());header.appendChild(close);dialog.appendChild(header);
  const body=document.createElement('div');body.className='route127-map-body';dialog.appendChild(body);
  const position=document.createElement('p');position.textContent=g.currentEdgeId?lanternProgressText():'YOU ARE HERE — '+LG_NODES[g.nodeId].name;body.appendChild(position);
  const v=LANTERN_MAP_VISUAL,W=v.width,H=v.height,figure=document.createElement('figure');figure.className='lantern-map';figure.setAttribute('aria-label','Approved Lantern Highway map with current position');const p=lanternMarker();const paths=LANTERN_WORLD_GRAPH.edges.filter(e=>e.id===g.currentEdgeId).map(e=>`<polyline data-active-road="${e.id}" points="${v.edges[e.id].map(q=>q.join(',')).join(' ')}" fill="none" stroke="${lanternAllowed(e)?'#37bdae':'#ef7777'}" stroke-width="2" ${v.approximateEdges[e.id]?'stroke-dasharray="5 6"':''} opacity=".65"><title>${LG_NODES[e.a].name} to ${LG_NODES[e.b].name}: ${e.distanceTurns} turns</title></polyline>`).join('');const dots=LANTERN_WORLD_GRAPH.nodes.map((n,index)=>{const q=v.nodes[n.id],number=index+1;return `<g class="canonical-map-node" data-map-node="${n.id}" data-node-number="${number}" role="img" aria-label="Node ${number}: ${n.name}"><circle cx="${q[0]}" cy="${q[1]}" r="16" fill="#10181f" stroke="#10181f" stroke-width="3"/><circle cx="${q[0]}" cy="${q[1]}" r="13" fill="#10181f" stroke="${g.discoveredNodes.includes(n.id)?'#ffd487':'#aebdc7'}" stroke-width="2"/><text x="${q[0]}" y="${q[1]+4}" text-anchor="middle" fill="#f6e8c7" font-size="12" font-family="monospace" font-weight="bold">${number}</text><title>Node ${number}: ${n.name}${n.futureInterior?' — exterior only':''}</title></g>`;}).join('');figure.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="You are here: ${g.currentEdgeId?lanternProgressText():LG_NODES[g.nodeId].name}"><image href="${v.image||LANTERN_WORLD_GRAPH.image}" width="${W}" height="${H}"/>${paths}${dots}${r18StationMapMarker()}${lanternVisualSiteMarker(player.flags.r18Ash,'ASH CEMETERY')}${globalThis.Route127OldManFinn?.mapMarker()||''}<circle id="lantern-player-marker" cx="${p[0]*W}" cy="${p[1]*H}" r="20" fill="none" stroke="#ffbd4a" stroke-width="3"/><text x="${p[0]*W+15}" y="${p[1]*H-16}" fill="#ffcf70" stroke="#10151c" stroke-width="5" paint-order="stroke" font-size="20" font-weight="bold">YOU ARE HERE</text></svg>`;body.appendChild(figure);
  const legend=document.createElement('p');legend.textContent='Amber: your position. Teal: current road. Close with X or Escape.';body.appendChild(legend);
  dialog.addEventListener('cancel',event=>{event.preventDefault();this.close();});
  document.body.appendChild(dialog);this.dialog=dialog;dialog.showModal();close.focus();return true;
 },
 close(){if(!this.dialog)return;this.dialog.close();this.dialog.remove();this.dialog=null;if(this.previousFocus?.isConnected)this.previousFocus.focus();}
};
const wo16OpenInterface=openInterface;
openInterface=function(which,...args){if(which==='map')return Route127MapOverlay.open();return wo16OpenInterface(which,...args);};
const wo16MapCommand=handleCommand;
handleCommand=async function(raw){
 const cmd=String(raw).trim().toLowerCase();
 if(Route127MapOverlay.dialog?.open){if(['x','escape','back','b','exit'].includes(cmd))Route127MapOverlay.close();return;}
 return wo16MapCommand(raw);
};
// Keep global gameplay shortcuts from firing while the modal has focus.
addEventListener('keydown',event=>{if(!Route127MapOverlay.dialog?.open)return;
 if(event.key==='Escape'||event.key.toLowerCase()==='x'){event.preventDefault();event.stopImmediatePropagation();Route127MapOverlay.close();}
 else if(event.key!=='Tab'&&event.key!=='Enter'&&event.key!==' '){event.stopImmediatePropagation();}
},true);

// Skip the story, but retain mandatory naming and local character identity.
skipIntroForTesting=function(){
 resetPlayer();
 player.flags.wo16SkipNaming=true;
 player.flags.interfaceUnlocked=false;
 activeSaveSlot=0;pendingHandle='';numberedChoices={};currentHotkeys={};
 screen.innerHTML='';stage='handle';signal.textContent='SIGNAL LOGGED';
 hud.classList.add('hidden');utilityPanel.classList.add('hidden');
 add('ROUTE 127 — CREATE YOUR TRAVELER','place');
 add('You stand on the highway outside the old house. Solace lies to the south.','system');
 add('Enter your name before starting. Up to 16 characters; type RANDOM for a suggestion.','system');
 input.placeholder='Enter your name';updateHud();GraphicalUI.schedule();
};
const wo16NamingCommand=handleCommand;
handleCommand=async function(raw){
 const cmd=String(raw).trim().toLowerCase();
 if(player.flags.wo16SkipNaming&&stage==='confirmHandle'&&!busy&&['','y','yes'].includes(cmd)){
  if(!pendingHandle){stage='handle';add('Enter your name before starting.','system');return;}
  player.handle=pendingHandle;
  try{if(!r7Identity())throw Error('Character identity was not created.');}
  catch(error){player.handle='';add('Unable to create your character ID. '+error.message,'danger');return;}
  pendingHandle='';delete player.flags.wo16SkipNaming;
  player.flags.interfaceUnlocked=true;numberedChoices={};currentHotkeys={};
  input.placeholder='Command';hud.classList.remove('hidden');utilityPanel.classList.remove('hidden');
  add('TRAVELER CONFIRMED — '+player.handle,'bright');
  add('The Solace coordinates are already logged.','system');
  lanternMigrate();
  GraphicalUI.setMode('graphics');
  lanternChoose('house--solace-upper-junction');
  updateHud();GraphicalUI.schedule();return;
 }
 return wo16NamingCommand(raw);
};
