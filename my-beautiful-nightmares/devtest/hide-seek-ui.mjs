import {hideRooms,hideExitBounds} from './hide-seek-rooms.mjs';
import {hideTitle,hideRoomCount,hideTime,hideElapsed,beginHideRound,searchHideSpot,releaseHideReveal,navigateHideRound,recordHideResult} from './hide-seek.mjs';
const make=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
const action=(label,fn,cls)=>{const b=make('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
const img=(src,alt,cls)=>{const i=make('img',cls);i.src=src;i.alt=alt;i.draggable=false;return i;};

export function openHideSeek({root,roster,bios,art,profile,reduced,onExit,onResult}){
 let round=null,revealTimer=null,clockTimer=null,closed=false,result=null,header,board,nav,stats,results,foundOutput,timeOutput,bestOutput,roomLabel,roomOutput;
 const clearTimers=()=>{clearTimeout(revealTimer);clearInterval(clockTimer);revealTimer=clockTimer=null;};
 function exit(){if(closed)return;closed=true;clearTimers();root.replaceChildren();root.hidden=true;onExit();}
 function updateStats(){
  foundOutput.textContent='Monsters Found: '+round.found.size+'/25';
  const count=hideRoomCount(round);roomOutput.textContent=count.found===count.total?'Room Cleared! ('+count.found+'/'+count.total+')':'This Room: '+count.found+'/'+count.total;
  timeOutput.textContent='Time: '+hideTime(hideElapsed(round));
  bestOutput.textContent='Personal Best: '+hideTime(profile.best);
 }
 function title(){
  clearTimers();round=null;root.replaceChildren();root.hidden=false;
  const heading=make('h1','hide-title',hideTitle);
  const artFrame=make('figure','hide-title-art ornamented');
  artFrame.append(img(art('hide-title'),'Lottie playing in a magical cottage garden','hide-background'));
  const actions=make('nav','hide-actions');actions.append(action('Begin Round',begin,'start'),action('Return to Sanctuary',exit));
  root.append(heading,artFrame,actions);actions.firstElementChild.focus({preventScroll:true});
 }
 function begin(){
  clearTimers();result=null;round=beginHideRound(roster);
  root.replaceChildren();
  header=make('header','hide-header');roomLabel=make('h1','hide-room');
  stats=make('div','hide-stats');foundOutput=make('output','hide-counter');foundOutput.setAttribute('aria-live','polite');timeOutput=make('output');bestOutput=make('output');
  roomOutput=make('output','hide-room-counter');roomOutput.setAttribute('aria-live','polite');stats.append(foundOutput,roomOutput,timeOutput,bestOutput);
  header.append(roomLabel,stats,action('Exit',exit,'hide-exit'));
  board=make('div','hide-board ornamented');board.setAttribute('aria-label','Search the illustration');
  nav=make('nav','hide-navigation');nav.setAttribute('aria-label','Environmental navigation');
  results=make('section','hide-results');results.hidden=true;
  root.append(header,board,nav,results);updateStats();renderRoom();
  clockTimer=setInterval(updateStats,250);
  // Start the timer when the first interactive room is displayed. No assets are
  // awaited here; images are preloaded at title without altering the round.
 }
 function renderRoom(){
  const r=hideRooms[round.room];roomLabel.textContent=r.name;updateStats();
  board.replaceChildren(img(art(r.art),r.name,'hide-background'));
  board.dataset.room=round.room;
  nav.replaceChildren();
  // Identical buttons before and after discovery, regardless of assignment.
  if(round.ended===null){
   for(const [id,label,bounds] of r.spots){
    const b=action('',()=>reveal(round.room+':'+id),'hide-spot');
    b.setAttribute('aria-label',label);b.dataset.spot=id;
    const [x,y,w,h]=bounds;b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
    board.append(b);
   }
  }

  for(const [to,arrow] of r.exits){
   const b=action('',()=>{if(navigateHideRound(round,to))renderRoom();},'hide-spectral');
   const name=hideRooms[to].name;
   b.setAttribute('aria-label',name);b.dataset.destination=to;b.dataset.direction=({'←':'left','→':'right','↑':'up','↓':'down'})[arrow];
   const [x,y,w,h]=hideExitBounds[round.room][to];b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
   b.append(img(art(reduced()?'navigation-spectral-static':'navigation-spectral-animated'),name,'hide-arrow'),make('span','hide-arrow-label',name));board.append(b);
  }
 }
 function reveal(location){
  const id=searchHideSpot(round,location);if(!id)return;
  const active=round;
  updateStats();
  const layer=make('div','hide-reveal'+(reduced()?' hide-reveal-still':''));
  const [name,portrait]=bios[id];const monster=img(art(portrait),name,'hide-monster');layer.append(monster);
  board.append(layer);
  if(active.ended!==null){
   clearInterval(clockTimer);clockTimer=null;
   result=recordHideResult(active,undefined,profile);profile=result.profile;onResult(result);updateStats();
  }
  let started=false,finished=false;
  const finish=()=>{
   if(closed||round!==active||finished)return;
   finished=true;
   clearTimeout(revealTimer);layer.remove();releaseHideReveal(active);
   if(active.ended!==null)complete();
  };
  const play=()=>{
   if(closed||round!==active||started||finished)return;
   started=true;clearTimeout(revealTimer);layer.classList.add('playing');
   revealTimer=setTimeout(finish,reduced()?900:1600);
  };
  // Measure the display interval from successful loading, not the tap. A slow
  // connection must not cause the monster to fade before it can be seen.
  revealTimer=setTimeout(finish,6000);
  monster.addEventListener('load',play,{once:true});
  monster.addEventListener('error',finish,{once:true});
  if(monster.complete){if(monster.naturalWidth)play();else finish();}
 }
 function complete(){
  renderRoom();
  results.hidden=false;results.replaceChildren();
  const h=make('h2',null,'All 25 monsters found!');
  const copy=make('p',null,'Final time: '+hideTime(result.elapsed)+'  ·  Personal Best: '+hideTime(profile.best));
  results.append(h,copy);
  if(result.newBest)results.append(make('p','hide-best','New personal best!'));
  const actions=make('nav','hide-actions');actions.append(action('Play Again',begin,'start'),action('Return to Sanctuary',exit));results.append(actions);
  h.setAttribute('tabindex','-1');h.focus({preventScroll:true});
 }
 title();
 // Preload artwork exclusively for an eligible player opening the game.
 for(const r of Object.values(hideRooms)){const preload=new Image();preload.src=art(r.art);}
 for(const id of roster){const preload=new Image();preload.src=art(bios[id][1]);}
 return {exit};
}
