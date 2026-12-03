/* One attempt per roadside occurrence. Practice uses the same dive engine in memory. */
const SunkenChapel=(()=>{
 'use strict';
 const size=TireMazeHazards.settings.size;
 const bubbleAir=5000;
 const collapseDelay=[4500,7000];
 const collapseWarning=1000;
 const moveBy={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]};
 const direction=key=>Route127MinigameTesting.directions[key]||Route127MinigameTesting.directions[key.toLowerCase()];
 const here=document.currentScript?.src;
 const art=name=>new URL('../assets/locations/sunken_chapel_'+name+'.png',here).href;
 const outcomes={
  recovered:'You carry the collection box up through the gloom. Pale daylight finds you at the mouth of the chapel.',
  empty:'You find the surface again. The collection box remains in the chapel.',
  rope:'You pull yourself up the secured rope. The collection box stays beneath the water.',
  depleted:'Your air runs out. You abandon the collection box and fight your way back toward daylight.'
 };

 function neighbors(index,width){
  const x=index%width,y=Math.floor(index/width);
  return [x>0?index-1:-1,x<width-1?index+1:-1,y>0?index-width:-1,y<width-1?index+width:-1];
 }
 function distances(board,start,width=size){
  const seen=new Map([[start,0]]),queue=[start];
  for(const cell of queue)for(const next of neighbors(cell,width)){
   if(board[next]!=='.'||seen.has(next))continue;
   seen.set(next,seen.get(cell)+1);
   queue.push(next);
  }
  return seen;
 }
 function choose(items,random){return items[Math.floor(random()*items.length)];}
 function makeDive({pump=false,rope=false}={},random=Math.random){
  let board,entrance,paths,box;
  for(let attempt=0;attempt<48;attempt++){
   const {grid,start:[x,y]}=TireMazeHazards.generate(random);
   const candidate=grid.flat().map(tile=>tile==='#'?'#':'.');
   const start=y*size+x,dist=distances(candidate,start);
   const targets=[...dist].filter(([,steps])=>steps>=20&&steps<=25);
   if(!board||targets.length){
    board=candidate;entrance=start;paths=dist;
    box=targets.length?choose(targets,random)[0]:[...dist].at(-1)[0];
   }
   if(targets.length)break;
  }
  const count=TireMazeHazards.randomBetween([4,6],random);
  const furthest=Math.max(...paths.values());
  const candidates=[...paths].filter(([cell,steps])=>cell!==box&&steps>=4);
  const bubbles=[];
  for(let i=0;i<count;i++){
   const min=4+(furthest-4)*i/count,max=4+(furthest-4)*(i+1)/count;
   const available=candidates.filter(([cell])=>!bubbles.includes(cell));
   const band=available.filter(([,steps])=>steps>=min&&steps<=max);
   bubbles.push(choose(band.length?band:available,random)[0]);
  }
  return {phase:'intro',underwater:true,air:pump?30:20,rope,board,bubbles,
   entrance,box,position:entrance,visited:[entrance],picked:false};
 }

 function proposeCollapse(q,random=Math.random){
  const grid=Array.from({length:size},(_,y)=>q.board.slice(y*size,(y+1)*size));
  for(const [cell,marker] of [[q.entrance,'S'],[q.box,'G'],...q.bubbles.map(cell=>[cell,'B'])]){
   grid[Math.floor(cell/size)][cell%size]=marker;
  }
  const shifted=TireMazeHazards.shift(grid,[q.position%size,Math.floor(q.position/size)],random);
  if(!shifted)return null;
  const board=shifted.flat().map(tile=>tile==='#'?'#':'.');
  const changed=board.flatMap((tile,i)=>tile===q.board[i]?[]:[i]);
  const closure=changed.find(i=>board[i]==='#');
  if(closure===undefined||!safeCollapse(q,board))return null;
  return {board,changed,closure};
 }
 function safeCollapse(q,board){
  if(board[q.position]!=='.')return false;
  const reachable=distances(board,q.entrance);
  return reachable.size===board.filter(tile=>tile==='.').length&&
   reachable.has(q.position)&&reachable.has(q.box)&&q.bubbles.every(cell=>reachable.has(cell));
 }

 function scene(){
  const flags=player.flags,key=RoadLifecycle.occurrence();
  let q=flags.r18ChapelScene;
  if(q?.diveVersion===1&&q.scene===key)return q;
  const submerged=!!q?.underwater&&q.diveVersion!==1;
  q={scene:key,diveVersion:1,phase:'surface',underwater:false,pump:!!flags.r18ChapelPumpRepaired};
  if(submerged)Object.assign(q,makeDive(q),{r18ChapelBoxClaimed:!!flags.r18ChapelBoxClaimed});
  return flags.r18ChapelScene=q;
 }
 function choices(){
  const q=scene();
  if(q.phase==='surface')return [...(q.pump?[]:['REPAIR THE PUMP']),'DIVE WITH ROPE','DIVE WITHOUT ROPE','LEAVE CHAPEL'];
  if(q.phase==='intro')return ['BEGIN EXPLORATION'];
  if(q.phase==='maze')return ['EXPLORE THE CHAPEL'];
  if(q.phase==='outcome')return ['RESURFACE'];
  return ['LEAVE CHAPEL'];
 }
 function checkpoint(){v49Autosave();GraphicalUI.schedule();}
 function resolve(command){
  const cmd=command.toLowerCase(),q=scene();
  if(q.phase==='resolved'||q.phase==='surface'&&cmd==='leave chapel')return cmd==='leave chapel';
  if(q.phase!=='surface')return false;
  if(cmd==='repair the pump'){
   if(q.pump)return false;
   if(!hasItem('Wire')||!hasItem('Scrap Metal')){
    add('The pump needs one Wire and one Scrap Metal.','system');
    return false;
   }
   removeItem('Wire');
   removeItem('Scrap Metal');
   q.pump=player.flags.r18ChapelPumpRepaired=true;
   add('The pump starts with a shudder. Its air line gives you 30 seconds below the surface.','bright');
  }else if(cmd==='dive with rope'||cmd==='dive without rope'){
   const rope=cmd==='dive with rope';
   if(rope&&!hasItem('Rope')){
    add('You need Rope for a secured descent.','system');
    return false;
   }
   Object.assign(q,makeDive({pump:q.pump,rope}));
  }else return false;
  checkpoint();
  return true;
 }

 function engine(get,save,damage,award){
  let lastMove=-Infinity;
  function hazards(q,now){
   if(!q.bubbles||!q.nextCollapse||now<q.nextCollapse)return;
   if(!q.collapse){
    const proposal=proposeCollapse(q);
    if(proposal)q.collapse={...proposal,at:now+collapseWarning};
    else q.nextCollapse=now+1500;
    save();
    return;
   }
   if(now<q.collapse.at)return;
   const {board,changed}=q.collapse;
   if(safeCollapse(q,board)){
    q.board=board;
    q.visited=q.visited.filter(cell=>!changed.includes(cell));
    q.collapseNotice=now+1700;
   }
   delete q.collapse;
   q.nextCollapse=now+TireMazeHazards.randomBetween(collapseDelay);
   save();
  }
  const remaining=q=>Math.max(0,q.deadline-Date.now());
  function finish(q,outcome){
   q.phase='outcome';
   q.outcome=outcome;
   if(outcome==='depleted'){
    addOutcome(q);
    damage();
   }
   save();
  }
  function addOutcome(q){
   if(q===player.flags.r18ChapelScene)add(outcomes[q.outcome],'danger');
  }
  function expired(q){
   if(q.phase!=='maze'||remaining(q)>0)return false;
   finish(q,'depleted');
   return true;
  }
  return {
   remaining,tick(){const q=get();if(q?.phase==='maze'&&!expired(q))hazards(q,Date.now());},
   begin(){
    const q=get();
    if(q?.phase!=='intro')return;
    q.phase='maze';
    lastMove=-Infinity;
    const now=Date.now();
    q.deadline=now+q.air*1000;
    if(q.bubbles)q.nextCollapse=now+TireMazeHazards.randomBetween(collapseDelay);
    save();
   },
   move(dir){
    const q=get();
    if(q?.phase!=='maze'||expired(q)||!moveBy[dir])return;
    const time=performance.now();
    if(time-lastMove<120)return;
    lastMove=time;
    const size=Math.sqrt(q.board.length);
    const [dx,dy]=moveBy[dir],x=q.position%size+dx,y=Math.floor(q.position/size)+dy;
    const next=y*size+x;
    if(x<0||x>=size||y<0||y>=size||q.board[next]!=='.')return;
    q.position=next;
    if(q.bubbles?.includes(next)){
     q.bubbles=q.bubbles.filter(cell=>cell!==next);
     const now=Date.now();
     q.deadline=Math.min(q.deadline+bubbleAir,now+(q.air*1000)+bubbleAir);
     q.bubbleNotice=now+1300;
    }
    if(!q.visited.includes(next))q.visited.push(next);
    if(next===q.box)q.picked=true;
    if(next===q.entrance)finish(q,q.picked?'recovered':'empty');
    else save();
   },
   escape(){
    const q=get();
    if(q?.phase==='maze'&&!expired(q)&&q.rope)finish(q,'rope');
   },
   resurface(){
    const q=get();
    if(q?.phase!=='outcome')return;
    q.phase='resolved';
    q.underwater=false;
    if(q.outcome==='recovered')award(q);
    save();
   }
  };
 }

 function node(tag,className,text){
  const item=document.createElement(tag);
  if(className)item.className=className;
  if(text)item.textContent=text;
  return item;
 }
 function button(label,act){
  const item=node('button','',label);
  item.type='button';
  item.addEventListener('click',act);
  return item;
 }
 function picture(name){
  const img=node('img','chapel-cinematic');
  img.src=art(name);
  img.alt=name==='interior'?'The submerged chapel':'The chapel above the reservoir';
  return img;
 }
 function renderView(host,get,actions,exit,setPracticeKey){
  let key,tiles,seconds,meter,board,goal,next,last;
  const heading=node('h2','','The Sunken Chapel');
  const content=node('div','chapel-content');
  host.replaceChildren(heading,content);
  const keyboard=host.closest('dialog')||host;
  function listen(active){
   if(setPracticeKey)setPracticeKey(active?handleDirection:null);
   else if(active)keyboard.addEventListener('keydown',keydown,true);
   else keyboard.removeEventListener('keydown',keydown,true);
  }
  function update(){
   actions.tick();
   const q=get();
   if(!q)return;
   const signature=q.phase+'|'+q.outcome;
   if(signature!==key||q!==last){
    key=signature;last=q;
    listen(q.phase==='maze');
    content.replaceChildren();
    if(q.phase==='intro'){
     const intro=node('p','','Broken pews fill the flooded chapel. Recover the collection box and swim back to the entrance. Air pockets restore up to five seconds. Drifting sediment warns that a passage is about to collapse.');
     next=button('Begin Exploration',()=>{if(!next.disabled){actions.begin();update();}});
     const img=picture('interior');
     next.disabled=true;
     const ready=()=>{next.disabled=false;};
     // Preload the board texture before starting the timed phase.
     const floor=new Image();
     floor.onload=ready;
     floor.onerror=ready;
     const artworkSource=new URL('../assets/minigames/sunken_chapel_floor.webp',here).href;
     floor.src=globalThis.LastLanternArtwork?.resolve(artworkSource,here)??artworkSource;
     content.append(img,intro,node('p','',q.air+' seconds of oxygen · '+(q.rope?'Emergency rope available':'No emergency rope')+'. Move with arrows, WASD, or the direction buttons.'),next);
    }else if(q.phase==='maze'){
     goal=node('p','chapel-goal');
     goal.setAttribute('aria-live','polite');
     seconds=node('span','chapel-seconds');
     meter=node('progress','chapel-air');
     meter.max=(q.air+(q.bubbles?5:0))*1000;
     meter.setAttribute('aria-label','Oxygen remaining');
     board=node('div','chapel-board');
     board.setAttribute('aria-label','Underwater chapel maze');
     board.style.setProperty('--chapel-grid',Math.sqrt(q.board.length));
     tiles=q.board.map((tile,i)=>{
      const square=node('div','chapel-tile');
      if(tile==='#')square.dataset.wall=i%4;
      board.append(square);
      return square;
     });
     const controls=node('div','chapel-directions');
     for(const [name,symbol] of [['up','↑'],['left','←'],['down','↓'],['right','→']]){
      const control=button(symbol,()=>{actions.move(name);update();});
      control.setAttribute('aria-label','Swim '+name);
      controls.append(control);
     }
     const status=node('div','chapel-status');
     status.append(seconds,meter,goal);
     content.append(status,board,controls);
     if(q.rope)content.append(button('Emergency Rope Escape',()=>{actions.escape();update();}));
     controls.firstElementChild.focus({preventScroll:true});
    }else if(q.phase==='outcome'){
     content.append(picture('interior'),node('p','',outcomes[q.outcome]+(q.outcome==='depleted'?' You lose 25% of your maximum HP.':'')),button('Resurface',()=>{actions.resurface();update();}));
    }else if(q.phase==='resolved'){
     const result=q.outcome==='recovered'?(q.r18ChapelBoxClaimed?'You open the recovered collection box.':'You bring the box ashore. Its contents could not be recovered.'):
      q.outcome==='depleted'?'You reach shore after the emergency ascent.':'You reach shore safely.';
     content.append(picture('exterior'),node('p','',result));
     if(q.rewardReceipt?.length){
      const receipt=node('ul','chapel-reward-receipt');
      for(const line of q.rewardReceipt)receipt.append(node('li','',narrativeGearName(line)));
      content.append(receipt);
     }
     content.append(button(exit.label,exit.run));
    }
   }
   if(q.phase!=='maze')return;
   const left=actions.remaining(q),ratio=left/(q.air*1000);
   const warning=ratio<=.10?' · CRITICAL':ratio<=.25?' · LOW':'';
   const label=Math.ceil(left/1000)+'s oxygen'+warning;
   if(seconds.textContent!==label)seconds.textContent=label;
   seconds.dataset.warning=ratio<=.25?'low':'';
   meter.value=left;
   const now=Date.now();
   const alert=q.collapse?'Sediment falling · a passage is shifting':q.bubbleNotice>now?'Air pocket collected':q.collapseNotice>now?'The chapel has shifted':'';
   const objective=alert||(q.picked?'Collection box secured · Return to the surface':'Find the collection box · ↑ marks the entrance');
   if(goal.textContent!==objective)goal.textContent=objective;
   const size=Math.sqrt(q.board.length);
   const radius=ratio>.75?3:ratio>.50?2.6:ratio>.25?2.2:1.6;
   const visible=new Set([q.position]);
   // Light follows nearby passages. A wall can be lit without revealing what is behind it.
   const queue=[[q.position,0]];
   for(const [cell,depth] of queue){
    if(depth>=Math.floor(radius))continue;
    for(const next of neighbors(cell,size)){
     if(next<0||visible.has(next))continue;
     visible.add(next);
     if(q.board[next]==='.')queue.push([next,depth+1]);
    }
   }
   tiles.forEach((tile,i)=>{
    const light=visible.has(i)?'lit':q.visited.includes(i)?'seen':'dark';
    if(tile.dataset.light!==light)tile.dataset.light=light;
    if(q.board[i]==='#')tile.dataset.wall=i%4;
    else delete tile.dataset.wall;
    const bubble=light==='lit'&&q.bubbles?.includes(i);
    const symbol=i===q.position?'●':i===q.entrance&&light!=='dark'?'↑':light==='lit'&&i===q.box&&!q.picked?'▣':bubble?'◌':'';
    if(tile.textContent!==symbol)tile.textContent=symbol;
    tile.classList.toggle('chapel-diver',i===q.position);
    tile.classList.toggle('chapel-bubble',!!bubble);
    tile.classList.toggle('chapel-collapse',light==='lit'&&!!q.collapse?.changed.includes(i));
   });
  }
  function handleDirection(event){
   const dir=direction(event.key);
   if(!dir||get()?.phase!=='maze')return false;
   if(!event.repeat){actions.move(dir);update();}
   return true;
  }
  function keydown(event){
   if(!direction(event.key)||event.altKey||event.ctrlKey||event.metaKey)return;
   event.preventDefault();
   event.stopPropagation();
   if(!event.repeat)handleDirection(event);
  }
  handleDirection.suppressRepeatScroll=true;
  update();
  const timer=setInterval(update,100);
  return ()=>{clearInterval(timer);listen(false);};
 }

 const roadResolve=resolveEncounter;
 resolveEncounter=function(cmd,...args){
  if(current()&&scene().phase!=='surface'&&scene().phase!=='resolved'){
   GraphicalUI.schedule();
   return false;
  }
  return roadResolve.call(this,cmd,...args);
 };

 let dialog,dispose,shown;
 function current(){
  return stage==='encounter'&&currentEncounter()?.title==='THE SUNKEN CHAPEL'?scene():null;
 }
 const live=engine(current,checkpoint,()=>hurt(RaniAccessories.reduce(Math.max(1,Math.round(player.maxHp*.25)),'environmentDamage')),q=>{
  const results=globalThis.Route127ScenarioResults;
  if(!results)return r18ChapelReward(q);
  q.rewardReceipt=results.captureRewards(()=>r18ChapelReward(q));
  results.showMinigameRewards('The Sunken Chapel',q.rewardReceipt);
 });
 function sync(){
  if(typeof HTMLDialogElement==='undefined')return;
  const q=current();
  if(!q||q.phase==='surface'){
   dispose?.();
   dispose=null;
   dialog?.remove();
   dialog=null;
   shown=null;
   return;
  }
  if(q===shown)return;
  dispose?.();
  dialog?.remove();
  shown=q;
  dialog=node('dialog','r127-chapel');
  dialog.setAttribute('aria-label','Sunken Chapel exploration');
  dialog.addEventListener('cancel',event=>event.preventDefault());
  document.body.append(dialog);
  renderRoadDialog();
 }
 function renderRoadDialog(){
  dispose=renderView(dialog,current,live,{label:'Leave Chapel',run(){
   completeRoadTurn();
   checkpoint();
   sync();
  }});
  dialog.showModal();
 }
 const syncGraphics=GraphicalUI.sync;
 GraphicalUI.sync=function(...args){
  const result=syncGraphics.apply(this,args);
  sync();
  return result;
 };
 document.addEventListener('visibilitychange',()=>live.tick());

 function practice(host,setPracticeKey){
  let q,roundCleanup;
  const menu=node('div','chapel-practice');
  const pane=node('div','chapel-practice');
  function launch(option){
   roundCleanup?.();
   q=makeDive({pump:['pump','treasure','success'].includes(option),rope:option==='rope'});
   if(option==='full'){
    q.phase='surface';
    pane.replaceChildren(picture('exterior'),node('p','','Practice resources are supplied for this encounter.'),button('Repair pump · 1 Wire and 1 Scrap Metal',event=>{
     q.pump=true;event.currentTarget.disabled=true;
    }),button('Dive With Rope',()=>startFull(true)),button('Dive Without Rope',()=>startFull(false)),button('Leave Chapel',menuOnly));
    return;
   }
   if(['maze','treasure','depletion','success'].includes(option)){
    actions.begin();
    if(option==='treasure'){q.position=q.box;q.picked=true;q.visited.push(q.box);}
    if(option==='depletion')q.deadline=Date.now();
    if(option==='success'){
     q.picked=true;
     const [dir]=Object.entries(moveBy).find(([, [x,y]])=>q.board[q.entrance-y*size-x]==='.');
     const [x,y]=moveBy[dir];
     q.position=q.entrance-y*size-x;
     actions.move(dir);
    }
   }
   mount();
  }
  function startFull(rope){q=makeDive({pump:q.pump,rope});mount();}
  function mount(){roundCleanup=renderView(pane,()=>q,actions,{label:'Return to Practice Options',run:menuOnly},setPracticeKey);}
  function menuOnly(){roundCleanup?.();pane.replaceChildren();menu.hidden=false;}
  const actions=engine(()=>q,()=>{},()=>{
   pane.dataset.practiceHp='75';
  },state=>{state.r18ChapelBoxClaimed=true;});
  const options=[
   ['full','Full Sunken Chapel Encounter'],['unassisted','Unassisted Dive · 20s'],
   ['pump','Repaired Pump Dive · 30s'],['rope','Rope-Assisted Dive'],
   ['maze','Direct Underwater Maze'],['treasure','Treasure Recovered'],
   ['depletion','Oxygen Depletion'],['success','Successful Recovery']
  ];
  options.forEach(([mode,label])=>menu.append(button(label,()=>{menu.hidden=true;launch(mode);})));
  host.replaceChildren(menu,pane,button('Restart Chapel Practice',menuOnly));
  return ()=>roundCleanup?.();
 }
 return {choices,resolve,makeDive,proposeCollapse,practice};
})();
