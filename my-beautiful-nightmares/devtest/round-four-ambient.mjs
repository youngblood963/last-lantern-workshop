// Owner-approved round-three refinements, development-only. No puzzle or save dependencies.
export const assetHref = name => new URL('./ambient-assets/'+name,import.meta.url).href;
export const roomLayers = Object.freeze({
 'living': [{file:'living-fire-corrected.webp',box:[815/15,360/8.44,195/15,188/8.44]}],
 'six-den-occupied': [{file:'six-den-occupied-fire-corrected.webp',box:[395/16.72,426/9.41,247/16.72,243/9.41]}],
 'six-den': [{file:'six-den-fire-corrected.webp',box:[395/16.72,426/9.41,247/16.72,243/9.41]}],
 'cornfield-road': [{file:'cornfield-road-windmill.webp',box:[1350/15,113/8.44,77/15,77/8.44]}],
 'farm-road-empty': [{file:'farm-road-empty-windmill.webp',box:[1354/15,19/8.44,119/15,119/8.44]}],
 'farm-barn': [{file:'farm-barn-windmill.webp',box:[1036/15,294/8.45,47/15,47/8.45]}],
 'five-wheel': [
  {file:'wheel-gondola-0.webp',box:[25.625,22.0715,7.9167,14.4266]},
  {file:'wheel-gondola-1.webp',box:[26.875,38.8409,8.75,15.783]},
  {file:'wheel-gondola-2.webp',box:[69.8611,23.4279,8.8194,14.9199]},
  {file:'wheel-gondola-3.webp',box:[69.0972,38.8409,8.75,15.9063]}],
 'cottage-interior': [{file:'cottage-fire-corrected.webp',box:[1396/16.7,447/9.41,107/16.7,108/9.41]}],
 'six-castle-garden': [{file:'fountain.webp',box:[735/9.6,193/5.4,115/9.6,97/5.4]}],
 'wolf-meadow': [
  {file:'fog-0.webp',box:[4,52,55,18],fog:0},
  {file:'fog-1.webp',box:[30,60,64,15],fog:1},
  {file:'fog-2.webp',box:[53,68,44,15],fog:2}],
 'burial-grounds': [
  {file:'fog-0.webp',box:[1,55,42,12],fog:0},
  {file:'fog-2.webp',box:[63,58,35,10],fog:2}],
 'cottage-rear': [
  {file:'fog-3.webp',box:[0,55,35,18],fog:0},
  {file:'fog-4.webp',box:[62,56,37,17],fog:1},
  {file:'fog-5.webp',box:[8,71,60,13],fog:2}],
 'backyard':[{file:'swing.webp',box:[650/9.6,37/5.4,85/9.6,281/5.4]}]
});
const resolved = name=>name==='meadow-cleared'?'wolf-meadow':name.startsWith('burial-grounds-')?'burial-grounds':name;
export const ambientLayers = name=>roomLayers[resolved(name)]??[];
export const leavesEnabled=name=>['street'].includes(name);
const leafPoints=[ [51.6,84.9],[209.3,72.2],[334.0,90.8],[451.5,88.3],[564.1,90.3] ];
let initialized=false,currentScene='',enteredAt=0;
export function resetAmbientClock(){currentScene='';enteredAt=0;}
function style(){
 if(initialized)return;initialized=true;
 const css=document.createElement('style');css.textContent=`
 .round-four-ambient{position:absolute;inset:0;pointer-events:none;overflow:hidden;contain:layout paint}
 .round-four-ambient img{position:absolute;display:block;pointer-events:none;user-select:none}
 .round-four-fog{animation:roundFourFog var(--period) ease-in-out infinite alternate;animation-delay:var(--delay)}
 @keyframes roundFourFog{0%{transform:translateX(-10%)}100%{transform:translateX(10%)}}
 .round-four-leaf{animation:roundFourBreeze var(--period) linear both;animation-delay:var(--delay)}
 @keyframes roundFourBreeze{
  0%{left:var(--x0);top:var(--y);transform:translate(-50%,-50%) rotate(var(--r0))}
  10.5%{left:var(--xhalf1);top:var(--lift1);transform:translate(-50%,-50%) rotate(calc(var(--r0) + 90deg))}
  21%,71%{left:var(--x1);top:var(--y);transform:translate(-50%,-50%) rotate(calc(var(--r0) + 180deg))}
  84.5%{left:var(--xhalf2);top:var(--lift2);transform:translate(-50%,-50%) rotate(calc(var(--r0) + 270deg))}
  98%,100%{left:var(--x2);top:var(--y);transform:translate(-50%,-50%) rotate(calc(var(--r0) + 360deg))}
 }
 .ambient-hidden .round-four-ambient img{animation-play-state:paused}
 .reduce .round-four-ambient{display:none}
 @media(prefers-reduced-motion:reduce){.round-four-ambient{display:none}}
 `;document.head.append(css);
}
export function mountRoundFour(stage,background,{reduced=false,tutorial=false,now=performance.now()}={}){
 if(currentScene!==background){currentScene=background;enteredAt=now;}
 if(reduced||tutorial||(!ambientLayers(background).length&&!leavesEnabled(background)))return null;
 style();const plane=document.createElement('div');plane.className='round-four-ambient';plane.setAttribute('aria-hidden','true');
 for(const {file,box,fog} of ambientLayers(background)){
  const im=new Image();im.alt='';im.src=assetHref(file);im.draggable=false;
  Object.assign(im.style,{left:box[0]+'%',top:box[1]+'%',width:box[2]+'%',height:box[3]+'%'});
  if(fog!==undefined){im.className='round-four-fog';im.style.setProperty('--period',[28.5,34.9,41.9][fog]+'s');im.style.setProperty('--delay',(-fog*4-(now-enteredAt)/1000)+'s');}
  plane.append(im);
 }
 if(leavesEnabled(background)&&background!=='street'){
  for(let k=0;k<5;k++){
   const im=new Image();im.alt='';im.src=assetHref('leaf-'+k+'.webp');im.className='round-four-leaf';im.draggable=false;
   const [x,y]=leafPoints[k],x0=x/9.6,y0=y,dx1=(75+k*14)/9.6,dx2=(97+k*12)/9.6,size=(6+k*1.25)*(background==='street'?1.65:1);
   im.style.width=(size/9.6)+'%';im.style.height='auto';
   const values={'--x0':x0+'%','--xhalf1':(x0+dx1/2)+'%','--x1':(x0+dx1)+'%','--xhalf2':(x0+dx1+dx2/2)+'%','--x2':(x0+dx1+dx2)+'%','--y':y0+'%','--lift1':(y0-(4+k*.8)/5.4)+'%','--lift2':(y0-(7+k)/5.4)+'%','--r0':k*30+'deg','--period':'10s','--delay':(.35+k*.29-(now-enteredAt)/1000)+'s'};
   for(const [p,v] of Object.entries(values))im.style.setProperty(p,v);plane.append(im);
  }
 }
 stage.append(plane);return plane;
}
export const roomSound=room=>['living','six-den','cottage-interior','under-bridge','six-kitchen'].includes(room)?{file:'fire.ogg',gain:.38}:room==='six-garden'?{file:'fountain.ogg',gain:.34}:null;
// Kept distinct from one-shot effects so a dialogue/interaction does not rewind a room loop.
export function createRoomAmbience(makeAudio=src=>new Audio(src),choose=roomSound){
 let current=null,clip=null;
 const stop=()=>{if(clip){clip.pause();clip=null;}current=null;};
 const sync=({room,enabled,volume,visible=true})=>{
  const choice=visible&&enabled?choose(room):null;
  if(!choice){stop();return;}
  const identity=room+'|'+choice.file;
  if(identity!==current){stop();current=identity;clip=makeAudio(assetHref(choice.file));clip.loop=true;clip.preload='auto';}
  clip.volume=Math.max(0,Math.min(1,choice.gain*volume));
  if(clip.paused)clip.play()?.catch(()=>{});
 };
 return {sync,stop};
}
// Ambient caws use the existing audio and the exact approved beak motion. Existing puzzle flight is untouched.
export function createBirdScheduler({setTimer=setTimeout,clearTimer=clearTimeout,random=Math.random}={}){
 let timer=null,restore=null,room=null,nodes=[],canPlay=()=>false,play=()=>{};
 function stop(){if(timer!==null)clearTimer(timer);if(restore!==null)clearTimer(restore);timer=restore=null;room=null;nodes=[];}
 function schedule(){if(timer!==null||!room||!nodes.length)return;timer=setTimer(()=>{
   timer=null;const birds=nodes.filter(n=>n.isConnected);
   if(birds.length&&canPlay()){const bird=birds[Math.floor(random()*birds.length)];const src=bird.src;bird.src=assetHref('crow-caw.webp');play();restore=setTimer(()=>{if(bird.isConnected)bird.src=src;restore=null;},660);}
   schedule();
 },8500+random()*10000);}
 function sync(nextRoom,nextNodes,allowed,playCaw){if(room!==nextRoom)stop();room=nextRoom;nodes=nextNodes;canPlay=allowed;play=playCaw;if(!nodes.length){stop();return;}schedule();}
 return {sync,stop};
}
