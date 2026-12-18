// Final environmental polish review branch. All positions are relative to actual game artwork.
// No changes to progression: this module only reads state and mounts pointer-transparent layers.
import {effectVolume,soundEnabled} from './audio.mjs?v=final-audio-audit-1';
import {mountLocalizedPolish} from './localized-polish.mjs?v=final-playtest-1';
import {approvedAmbientScenes} from './approved-ambient.mjs?v=round3-private';
export const wetFarmRooms=['cornfield-road','farm-road','farm-porch','farm-backyard','farm-woods','farm-tower'];
export const shelteredFarmRooms=['farm-interior','farm-basement','farm-barn','farm-study'];
export const postRainRooms=['factory-woods','factory-gate','factory-front','factory-rear','factory-interior','factory-parking','carnival-midway','ferris-wheel','carousel-rear','marionette-stage'];
// x,y and spread in %; mapped to reflective patches of the original illustrations.
export const puddles={
 'cornfield-road':[[71,76,10],[49,89,8]],'farm-road':[[68,66,7],[75,86,10]],
 'farm-porch':[[41,92,4]],'farm-backyard':[[70,89,4]],'farm-woods':[[62,91,5]],
 'farm-tower':[], 'factory-woods':[[61,91,9],[54,81,6]],'factory-gate':[[66,89,10]],
 'factory-front':[[28,76,7]],'factory-rear':[[44,90,8]],'factory-interior':[[82,84,8],[56,66,5]],
 'factory-parking':[[36,89,8],[28,76,7]],'carnival-midway':[[56,88,9],[46,73,6]],
 'ferris-wheel':[[54,91,8],[37,87,7]],'carousel-rear':[[48,83,6],[78,94,7]],'marionette-stage':[[62,86,7],[42,92,8]],
};
// Representative lamp/flame highlights, measured against each rendered background.
export const flamePoints={
 living:[[49,31,2.3],[67,31,2.4]],
 'cottage-interior':[[18,56,3.5],[54,14,3.5],[62,32,2.7]],
 'cottage-rear':[[64.5,48,2.5]],
 mausoleum:[[8,62,3.2],[37,34,2.1],[79,34,2.1],[94,58,2.8]],
 'moonlit-dock':[[17.5,43,4.8]],'cathedral-interior':[[34.8,55.8,1.4],[35.5,56,1.4]],
 sacristy:[[37,42,3],[77,52,2.8]],'under-bridge':[[33.7,47,2.2],[79,58,6]],
 'farm-interior':[[9.2,39,3.5],[49.5,7.3,3.4]],'farm-barn':[[5.5,72,3.5],[87,48,2.7]],
 'six-bridge':[[21,57,3.5],[94,65,3],[40,57,1.8],[74,57,1.8]],
 'six-entrance':[[49,56,1.7],[63.5,54,1.7],[79,57,2.3]],
 'six-side':[[64.5,42,2.3],[93,41,2.3],[31,62,1.7]],
 'six-kitchen':[[1.5,26,2],[18,33,2.5],[36,10,3.8],[65,17,3],[36,51,5]],
 'six-den':[[20,33,2.5],[37,28,2],[52,10,4],[62,52,2.2],[85,46,1.6]],
 'six-tapestry':[[3.5,33,2.6],[17.5,40,2.6],[37.5,52,2.2],[57,52,2.2],[77,47,2.3],[96,32,2.6],[49,10,3.6]],
 'six-grand-hall':[[37,35,2.3],[63,35,2.1],[39,49,2.3],[63,49,2.3],[48.5,9,4]],
 'six-boiler':[[38,43,2.2],[56,47,2.3],[52,10,3.8],[38,54,4.8],[78,26,2.3],[87,42,2.3]],
 'six-upper':[[16.5,35,2.1],[42,10,3],[67,34,2.2]],
 'six-caretaker':[[6,29,2.4],[50,12,3],[65,33,2.2]],
 'six-housekeeper':[[52,10,3]],
 'six-bathroom':[[53,12,3],[55.8,34,2.4],[70,35,2.3]],
 'six-study':[[17,35,2.4],[41.5,11,3],[84,38,2.2]],
 'six-observatory':[[21,38,2.3],[49.6,11,3]],
 'six-tower':[[8,62,2.8],[17,68,2.5],[90,24,2.5]],
 'six-rooftop':[[4.5,57,2.1],[19,53,2],[38,56,2],[62,56,2],[81,53,2],[96,58,2.1]],
 // Storage intentionally dark; the garden's previously approved fountain scene remains unchanged.
};
const clouds={
 'wolf-meadow':[[36,7,20,9]],'meadow-cleared':[[36,7,20,9]],
 'cathedral-exterior':[[54,16,15,9],[75,21,18,7]],
 'moonlit-dock':[[63,19,20,10]],'cathedral-rooftop':[[76,18,19,9]],
 'cornfield-road':[[44,8,25,12]],'farm-tower':[[5,22,17,8]],
 'five-parking':[[51,11,23,11]],'six-stone-bridge':[[2,17,20,9],[73,9,23,9]],
 'six-rooftop':[[5,22,25,10],[52,13,28,10]],
};
const bulbs={bedroom:[[80,33,2]],'ferris-wheel':[[11.2,43,.95],[19.9,43,.95],[34,21,.85],[59.5,24,.85],[70.9,37,.85],[48.4,40,.85]],'carousel-rear':[[13.1,30,1.05],[29,34,1.05],[54.7,26.5,.9],[70.1,21.6,.9]]};
const faults={'farm-barn':[[63.4,13,6]],'factory-basement':[[66,12,5],[70.5,27,4]],'carousel-rear':[[81,38,3]]};
const steam={'cottage-front':[[65.5,4,10,14]],'cottage-rear':[[36.5,0,12,14]],'six-kitchen':[[39,39,7,8]],'farm-study':[[56,46,8,10]]};
const rnd=(seed)=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
const box=(node,[x,y,w,h])=>Object.assign(node.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
function element(name,kind){const n=document.createElement(name);n.className=kind;return n;}
function pulse(plane,p,random,kind='polish-flame'){
 const [x,y,w]=p,n=element('span',kind);box(n,[x-w/2,y-w*.75,w,w*1.5]);
 n.style.setProperty('--time',(3+random()*5)+'s');n.style.setProperty('--delay',(-random()*9)+'s');plane.append(n);
}
// One-shot audio is tied to the visual node; never leaks after navigation, hidden tab or mute.
function playPolishCue(node,file,gain,random){
 if(!node.isConnected||document.hidden||!soundEnabled()||node.closest('.ambient-hidden'))return;
 const clip=new Audio(new URL('./ambient-assets/'+file,import.meta.url));clip.volume=effectVolume()*gain*(.85+random()*.15);clip.playbackRate=.92+random()*.16;
 let stopped=false,frame=0;
 const stop=()=>{if(stopped)return;stopped=true;cancelAnimationFrame(frame);clip.pause();document.removeEventListener('visibilitychange',check);};
 const check=()=>{if(stopped)return;if(!node.isConnected||document.hidden||!soundEnabled()||node.closest('.ambient-hidden'))stop();else frame=requestAnimationFrame(check);};
 clip.addEventListener('ended',stop,{once:true});clip.addEventListener('error',stop,{once:true});document.addEventListener('visibilitychange',check);
 clip.play()?.catch(stop);frame=requestAnimationFrame(check);
}
export function mountFinalPolish(stage,background,state,{reduced=false}={}){
 if(reduced||state.tutorial||state.room==='six-storage'||state.room==='six-garden'||state.room==='street')return null;
 const room=state.room,random=rnd([...room].reduce((s,c)=>s+c.charCodeAt(0)*7,73));
 const plane=element('div','final-polish-ambient');plane.setAttribute('aria-hidden','true');
 mountLocalizedPolish(plane,stage.querySelector('.scene')?.src,background,random);
 for(const p of flamePoints[room]??[])pulse(plane,p,random);
 for(const p of bulbs[room]??[])pulse(plane,p,random,'polish-bulb');
 for(const [x,y,w] of faults[room]??[]){
  const n=element('span','polish-fault');box(n,[x-w/2,y-w*.75,w,w*1.5]);n.style.setProperty('--time',(14+random()*13)+'s');n.style.setProperty('--delay',(-random()*12)+'s');
  n.addEventListener('animationiteration',()=>playPolishCue(n,'polish-buzz.ogg',.19,random));plane.append(n);
 }
 if(room==='ferris-wheel'){
  const creak=element('i','wheel-creak-timer');creak.style.animation='wheelCreakTimer '+(19+random()*13)+'s linear infinite';creak.style.animationDelay='-5s';creak.addEventListener('animationiteration',()=>playPolishCue(creak,'wheel-creak.ogg',.35,random));plane.append(creak);
 }
 if(room==='yard'){
  for(let i=0;i<3;i++){const leaf=element('img','polish-yard-leaf');leaf.src=new URL('./ambient-assets/leaf-'+i+'.webp',import.meta.url).href;leaf.alt='';box(leaf,[15+i*6,78+i*3,1.1,.9]);leaf.style.setProperty('--time',(19+random()*8)+'s');leaf.style.setProperty('--delay',(-random()*18)+'s');plane.append(leaf);}
 }
 if(room==='farm-barn'){
  const outdoor=element('div','polish-barn-rain');box(outdoor,[65.7,35.2,5.7,28.8]);
  for(let i=0;i<9;i++){const n=element('i','polish-rain');box(n,[random()*100,random()*100,1.1,9]);n.style.setProperty('--time',(.75+random()*.65)+'s');n.style.setProperty('--delay',(-random()*2)+'s');outdoor.append(n);}plane.append(outdoor);
 }

 const cloudSpecs=clouds[background]??clouds[room]??[];
 for(const [i,b] of cloudSpecs.entries()){
  const n=element('img','polish-cloud');n.src=approvedAmbientScenes.street[i%2].src;n.alt='';box(n,b);n.style.setProperty('--time',(32+random()*18)+'s');n.style.setProperty('--delay',(-random()*32)+'s');plane.append(n);
 }
 for(const b of steam[room]??[]){if(room==='farm-study'&&!state.story.farm?.stew)continue;const n=element('span','polish-steam');box(n,b);n.style.setProperty('--time',(7+random()*7)+'s');plane.append(n);}
 if(wetFarmRooms.includes(room)){
  for(let i=0;i<34;i++){const n=element('i','polish-rain');box(n,[random()*104-2,random()*100,.08+random()*.12,2+random()*2]);n.style.setProperty('--time',(.65+random()*.65)+'s');n.style.setProperty('--delay',(-random()*2)+'s');plane.append(n);}
 }
 for(const [i,[x,y,w]] of (puddles[room]??[]).entries()){
  const n=element('span','polish-ripple');box(n,[x-w/2,y-w*.16,w,w*.32]);n.style.setProperty('--time',(wetFarmRooms.includes(room)?1.4+random()*2:6+random()*8)+'s');n.style.setProperty('--delay',(-random()*9)+'s');if(postRainRooms.includes(room)){
    n.classList.add('polish-post-ring');
    const drop=element('i','polish-post-drop');const height=room==='factory-interior'?36:16;
    box(drop,[x,y-2,.13,2]);drop.style.setProperty('--travel',(-height/2*100)+'%');drop.style.setProperty('--time',n.style.getPropertyValue('--time'));drop.style.setProperty('--delay',n.style.getPropertyValue('--delay'));plane.append(drop);
    n.addEventListener('animationiteration',()=>playPolishCue(n,'polish-drop.ogg',room==='factory-interior'?.24:.13,random));
  }
  plane.append(n);
 }
 if(room==='cathedral-exterior'||room==='moonlit-dock'){
  // Low lake mist, confined to the distant water and away from architecture.
  const n=element('span','polish-lake-mist');box(n,room==='cathedral-exterior'?[67,62,32,8]:[49,50,50,8]);plane.append(n);
 }
 if(!plane.childElementCount)return null;
 stage.append(plane);return plane;
}
export function finalAmbientChoice(s){
 const r=s.room,q=s.story?.castle??{},effect=s.dialogue?.sceneEffect;
 if(s.chapter===6){
  if(r==='six-upper'&&q.retired&&!q.bathDone&&!['six-boiler','six-spiders'].includes(effect))return {file:'polish-shower.ogg',gain:.15};
  if(r==='six-caretaker'&&q.retired&&!(effect==='six-stone'&&s.dialogue?.index===0))return {file:'polish-snore.ogg',gain:.48};
  if(r==='six-kitchen')return {file:'polish-simmer.ogg',gain:.88};
  if(r==='six-boiler')return {file:'polish-furnace.ogg',gain:.37};
  if(r==='six-rooftop')return {file:'street-wind.ogg',gain:.33};
  if(r==='six-bridge')return {file:'street-wind.ogg',gain:.10};
 }
 if(s.chapter===4){if(wetFarmRooms.includes(r))return {file:'polish-rain.ogg',gain:.27};if(shelteredFarmRooms.includes(r))return {file:'polish-rain-muted.ogg',gain:.15};}
 if(s.chapter===5&&postRainRooms.includes(r)&&r!=='factory-interior')return {file:'street-wind.ogg',gain:.065};
 if(s.chapter===1&&r==='yard')return {file:'street-wind.ogg',gain:.10};
 if(s.chapter===2&&r==='meadow')return {file:'street-wind.ogg',gain:.09};
 return null;
}
