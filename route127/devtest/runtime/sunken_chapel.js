/* One attempt per roadside occurrence. Practice uses the same dive engine in memory. */
const SunkenChapel=(()=>{
 'use strict';
 const size=9;
 const surface=67;
 const template=[
  '#########',
  '#..#....#',
  '#..#.##.#',
  '#......##',
  '###.#...#',
  '#...#.#.#',
  '#.......#',
  '#.#...#.#',
  '#########'
 ];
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

 function makeDive({pump=false,rope=false}={},random=Math.random){
  const mirror=random()<.5;
  const flip=index=>mirror?Math.floor(index/size)*size+size-1-index%size:index;
  const board=template.flatMap(row=>[...(mirror?[...row].reverse().join(''):row)]);
  for(const tile of [11,16,33,46,52,61])if(random()<.5&&board[flip(tile)]==='.'){
   // These alcoves are off the direct route to the collection box.
   board[flip(tile)]='#';
  }
  return {phase:'intro',underwater:true,air:pump?30:20,rope,board,
   entrance:surface,box:flip(32),position:surface,visited:[surface],picked:false};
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
   remaining,tick(){const q=get();if(q)expired(q);},
   begin(){
    const q=get();
    if(q?.phase!=='intro')return;
    q.phase='maze';
    q.deadline=Date.now()+q.air*1000;
    save();
   },
   move(dir){
    const q=get();
    if(q?.phase!=='maze'||expired(q)||!moveBy[dir])return;
    const [dx,dy]=moveBy[dir],x=q.position%size+dx,y=Math.floor(q.position/size)+dy;
    const next=y*size+x;
    if(x<0||x>=size||y<0||y>=size||q.board[next]!=='.')return;
    q.position=next;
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
 function renderView(host,get,actions,exit){
  let key,tiles,seconds,meter,board,goal,next,last;
  const heading=node('h2','','The Sunken Chapel');
  const content=node('div','chapel-content');
  host.replaceChildren(heading,content);
  function update(){
   actions.tick();
   const q=get();
   if(!q)return;
   const signature=q.phase+'|'+q.outcome;
   if(signature!==key||q!==last){
    key=signature;last=q;
    content.replaceChildren();
    if(q.phase==='intro'){
     const intro=node('p','','Broken pews fill the flooded chapel. Follow the passages to the collection box, then swim back to the entrance.');
     next=button('Begin Exploration',()=>{if(!next.disabled){actions.begin();update();}});
     const img=picture('interior');
     next.disabled=true;
     const ready=()=>{next.disabled=false;};
     // Preload the board texture before starting the timed phase.
     const floor=new Image();
     floor.onload=ready;
     floor.onerror=ready;
     floor.src=new URL('../assets/minigames/sunken_chapel_floor.webp',here).href;
     content.append(img,intro,node('p','',q.air+' seconds of oxygen · '+(q.rope?'Emergency rope available':'No emergency rope')+'. Move with arrows, WASD, or the direction buttons.'),next);
    }else if(q.phase==='maze'){
     goal=node('p','chapel-goal');
     goal.setAttribute('aria-live','polite');
     seconds=node('span','chapel-seconds');
     meter=node('progress','chapel-air');
     meter.max=q.air*1000;
     meter.setAttribute('aria-label','Oxygen remaining');
     board=node('div','chapel-board');
     board.setAttribute('aria-label','Underwater chapel maze');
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
     controls.firstElementChild.focus();
    }else if(q.phase==='outcome'){
     content.append(picture('interior'),node('p','',outcomes[q.outcome]+(q.outcome==='depleted'?' You lose 10% of your maximum HP.':'')),button('Resurface',()=>{actions.resurface();update();}));
    }else if(q.phase==='resolved'){
     const result=q.outcome==='recovered'?(q.r18ChapelBoxClaimed?'You open the recovered collection box.':'You bring the box ashore. Its contents could not be recovered.'):
      q.outcome==='depleted'?'You reach shore after the emergency ascent.':'You reach shore safely.';
     content.append(picture('exterior'),node('p','',result),button(exit.label,exit.run));
    }
   }
   if(q.phase!=='maze')return;
   const left=actions.remaining(q),ratio=left/(q.air*1000);
   const warning=ratio<=.10?' · CRITICAL':ratio<=.25?' · LOW':'';
   const label=Math.ceil(left/1000)+'s oxygen'+warning;
   if(seconds.textContent!==label)seconds.textContent=label;
   seconds.dataset.warning=ratio<=.25?'low':'';
   meter.value=left;
   const objective=q.picked?'Collection box secured · Return to the surface':'Find the collection box · ↑ marks the entrance';
   if(goal.textContent!==objective)goal.textContent=objective;
   const radius=ratio>.75?3:ratio>.50?2.6:ratio>.25?2.2:1.7;
   tiles.forEach((tile,i)=>{
    const distance=Math.hypot(i%size-q.position%size,Math.floor(i/size)-Math.floor(q.position/size));
    const light=distance<=radius?'lit':q.visited.includes(i)?'seen':'dark';
    if(tile.dataset.light!==light)tile.dataset.light=light;
    const symbol=i===q.position?'●':i===q.entrance?'↑':i===q.box&&!q.picked?'▣':'';
    if(tile.textContent!==symbol)tile.textContent=symbol;
    tile.classList.toggle('chapel-diver',i===q.position);
   });
  }
  function keydown(event){
   const dir=direction(event.key);
   if(!dir||get()?.phase!=='maze'||event.altKey||event.ctrlKey||event.metaKey)return;
   event.preventDefault();
   event.stopPropagation();
   if(!event.repeat){actions.move(dir);update();}
  }
  // The same keyboard handling works in the roadside dialog and in Minigame Testing.
  const keyboard=host.closest('dialog')||host;
  keyboard.addEventListener('keydown',keydown,true);
  update();
  const timer=setInterval(update,100);
  return ()=>{clearInterval(timer);keyboard.removeEventListener('keydown',keydown,true);};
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
 const live=engine(current,checkpoint,()=>hurt(Math.max(1,Math.round(player.maxHp*.10))),r18ChapelReward);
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

 function practice(host){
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
    if(option==='success'){q.picked=true;q.position=q.entrance-1;actions.move('right');}
   }
   mount();
  }
  function startFull(rope){q=makeDive({pump:q.pump,rope});mount();}
  function mount(){roundCleanup=renderView(pane,()=>q,actions,{label:'Return to Practice Options',run:menuOnly});}
  function menuOnly(){roundCleanup?.();pane.replaceChildren();menu.hidden=false;}
  const actions=engine(()=>q,()=>{},()=>{
   pane.dataset.practiceHp='90';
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
 return {choices,resolve,makeDive,practice};
})();
