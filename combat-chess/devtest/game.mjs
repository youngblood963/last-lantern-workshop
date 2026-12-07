import {Chess} from './vendor/chess.mjs';
import {pieces,roles,glyphs} from './pieces.mjs?v=2';
import {createCaptureDirector} from './capture.mjs?v=10';
import {createVictoryDirector} from './victory.mjs?v=1';
import {createBoardIdles} from './idle-clips.mjs?v=5';
import {repetitionKey,gameResult,canClaim,engineMove} from './rules.mjs';

const $ = id => document.getElementById(id);
const game = new Chess();
const board = $('board');
const capturePreference = 'llw-combat-chess-captures';
const captureSetting = $('capture-enabled');
captureSetting.checked = !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
try {
  const saved = localStorage.getItem(capturePreference);
  if (saved !== null) captureSetting.checked = saved === 'on';
} catch {}
captureSetting.onchange = () => {
  try { localStorage.setItem(capturePreference, captureSetting.checked ? 'on' : 'off'); } catch {}
};
function resolveArtwork(path) {
  const url = new URL(path, document.baseURI).href;
  return globalThis.LastLanternArtwork?.resolve(url, document.baseURI) ?? url;
}
const captures = createCaptureDirector($('capture'), imageURL, resolveArtwork);
const squares = new Map(), graphics = new Map();
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const victory = createVictoryDirector($('victory'), imageURL, resolveArtwork, motion);
const idles = createBoardIdles(() => !motion.matches && !document.hidden && !captures.playing && !document.querySelector('dialog[open]'));
function refreshIdleAvailability() {
  idles.pause();
  if (!motion.matches && !document.hidden && !captures.playing) idles.resume();
}
motion.addEventListener('change', refreshIdleAvailability);
document.addEventListener('visibilitychange', refreshIdleAvailability);
const placementKey = 'llw-combat-chess-devtest-placement-v1';
const placement = (()=>{try{return JSON.parse(localStorage.getItem(placementKey)) || {}}catch{return {}}})();
const artStatus = new Map();
const captureStyles = new Map(), repetitions = new Map(), captureVariations = new Map();
let mode='computer', difficulty=2, selection=null, legal=[], last=null, result='', notice='';
let worker, watchdog, request=0, computerPending=false, claimArmed=false;

function imageURL(file) {
  const url = new URL('./art/'+file,import.meta.url).href;
  if(file==='dog.webp'&&globalThis.LastLanternArtwork){
    const source=new URL('/route127/devtest/assets/enemies/feral_dog.png',document.baseURI).href;
    const hosted=globalThis.LastLanternArtwork.resolve(source,document.baseURI);
    if(hosted!==source)return hosted;
  }
  return url;
}
function createPiece(piece,square) {
  const key=piece.color+piece.type, spec=pieces[key], tune=placement[key] || {};
  const file=spec.file;
  const identity = [key, file, tune.scale, tune.x, tune.y].join(':');
  if(graphics.get(square)?.identity===identity)return graphics.get(square).elements;
  const graphic=document.createElement('span');
  graphic.className='piece '+(piece.color==='b'?'black':'white');
  graphic.style.setProperty('--scale',tune.scale??spec.scale);
  graphic.style.setProperty('--x',(tune.x??0)+'%');
  graphic.style.setProperty('--y',(tune.y??0)+'%');
  const fallback=document.createElement('span');
  fallback.className='glyph'; fallback.textContent=glyphs[piece.type];
  graphic.append(fallback);
  if(file&&artStatus.get(file)!==false){
    const image=document.createElement('img');
    image.alt='';image.src=imageURL(file);image.hidden=artStatus.get(file)!==true;
    fallback.hidden=!image.hidden;
    image.onload=()=>{artStatus.set(file,true);image.hidden=false;fallback.hidden=true};
    image.onerror=()=>{
      const local=new URL('./art/'+file,import.meta.url).href;
      if(image.src!==local){image.src=local;return;}
      artStatus.set(file,false);image.remove();fallback.hidden=false;
    };
    graphic.append(image);
  }
  const role=document.createElement('span');
  role.className='role '+(piece.color==='b'?'black':'white');role.textContent=piece.type.toUpperCase();
  idles.bind(square,graphic,file);
  const elements=[graphic,role];
  graphics.set(square,{identity,elements});
  return elements;
}
function render() {
  const current=game.turn()==='w'?'White':'Black';
  for (const [square,button] of squares) {
    const piece=game.get(square);
    button.classList.toggle('selected',selection===square);
    button.classList.toggle('legal',legal.some(move=>move.to===square));
    button.classList.toggle('last',square===last?.from||square===last?.to);
    button.classList.toggle('check',!!piece&&piece.type==='k'&&piece.color===game.turn()&&game.isCheck());
    button.setAttribute('aria-pressed',String(selection===square));
    button.setAttribute('aria-label',piece?square+' '+(piece.color==='w'?'White':'Black')+' '+roles[piece.type]+' · '+pieces[piece.color+piece.type].name:square);
    button.replaceChildren();
    if(square[0]==='a'||square[1]==='1'){
      const label=document.createElement('span');label.className='coordinate';
      label.textContent=square==='a1'?square:square[0]==='a'?square[1]:square[0];button.append(label);
    }
    if(piece)button.append(...createPiece(piece,square));
    else graphics.delete(square);
  }
  $('status').textContent=result||notice||(current+' to move'+(game.isCheck()?' · Check':'')+(computerPending?' · Computer thinking…':'')+(claimArmed?' · Select a move that allows a draw claim':''));
  $('draw').disabled=!!result||computerPending;
  $('match-result').hidden=!result;
}
function showMatchResult() {
  if (!result || captures.playing) return;
  const winner = game.isCheckmate() ? (game.turn() === 'b' ? 'w' : 'b') : null;
  idles.pause();
  victory.show(winner, winner ? 'Checkmate.' : result);
}
function finishDraw(reason) {
  result=reason;render();showMatchResult();
}
function record() {
  const history=$('history'), moves=game.history();
  history.replaceChildren();
  for(let i=0;i<moves.length;i+=2){
    const item=document.createElement('li');item.textContent=moves.slice(i,i+2).join('  ');history.append(item);
  }
  const captures=game.history({verbose:true}).filter(move=>move.captured);
  const captured=$('captured');
  captured.hidden=!captures.length;
  captured.textContent=['w','b'].map(color=>{
    const taken=captures.filter(move=>move.color===color).map(move=>glyphs[move.captured]).join(' ');
    return (color==='w'?'White':'Black')+' took '+(taken||'—');
  }).join(' · ');
  history.scrollTop=history.scrollHeight;
}
function captureActors(move, mate) {
  const enemy = move.color === 'w' ? 'b' : 'w';
  const takenSquare = move.isEnPassant() ? move.to[0] + move.from[1] : move.to;
  const identify = (color, type, square) => {
    const spec = pieces[color + type];
    return {...spec, captureStyle: captureStyles.get(square), glyph: glyphs[type]};
  };
  return [
    identify(move.color, move.piece, move.from),
    identify(enemy, move.captured || 'k', mate ? '' : takenSquare)
  ];
}
async function commit(move) {
  if(captures.playing)return;
  if(claimArmed){
    claimArmed=false; selection=null; legal=[];
    if(canClaim(game,repetitions,move))finishDraw('Draw claimed.');
    else {notice='That move does not allow a draw claim. Choose a move to continue.';render();}
    return;
  }
  const actual=game.move({from:move.from,to:move.to,promotion:move.promotion});
  idles.move(actual.from,actual.to);
  graphics.delete(actual.from);graphics.delete(actual.to);
  if(actual.isEnPassant())idles.remove(actual.to[0]+actual.from[1]);
  if(actual.isKingsideCastle()||actual.isQueensideCastle()){
    const rank=actual.to[1], short=actual.isKingsideCastle();
    idles.move((short?'h':'a')+rank,(short?'f':'d')+rank);
  }
  const mate=game.isCheckmate();
  const actors=(actual.captured||mate)&&captureSetting.checked?captureActors(actual,mate&&!actual.captured):null;
  const style=captureStyles.get(actual.from);
  captureStyles.delete(actual.from);captureStyles.delete(actual.to);
  if(actual.isEnPassant())captureStyles.delete(actual.to[0]+actual.from[1]);
  if(style)captureStyles.set(actual.to,style);
  const key=repetitionKey(game);
  repetitions.set(key,(repetitions.get(key)??0)+1);
  last=actual; selection=null; legal=[]; notice='';
  result=gameResult(game,repetitions);
  record();render();
  if(actors){
    const pair=actors.map(actor=>actor.file).join('/');
    const variation=captureVariations.get(pair)??0;
    captureVariations.set(pair,variation+1);
    idles.pause();
    await captures.play(...actors,{variation,mate,capture:!!actual.captured,result:mate?result:''});
    refreshIdleAvailability();
  }
  if(result)showMatchResult();
  else queueComputer();
}
function choose(square) {
  if(captures.playing||result||computerPending||mode==='computer'&&game.turn()==='b')return;
  notice='';
  const moves=legal.filter(move=>move.to===square);
  if(moves.length>1){
    $('promotions').replaceChildren(...moves.map(move=>{
      const button=document.createElement('button');button.textContent=roles[move.promotion];
      button.addEventListener('click',()=>{$('promotion').close();commit(move)});return button;
    }));
    $('promotion').showModal();return;
  }
  if(moves.length){commit(moves[0]);return;}
  selection=game.get(square)?.color===game.turn()&&selection!==square?square:null;
  legal=selection?game.moves({square:selection,verbose:true}):[];render();
}
function stopWorker() {
  clearTimeout(watchdog);worker?.terminate();worker=null;request++;computerPending=false;
}
function queueComputer() {
  if(result||mode!=='computer'||game.turn()!=='b')return;
  if(canClaim(game,repetitions)){finishDraw('Draw claimed by Black.');return;}
  const id=++request;
  computerPending=true; render();
  const finish=(proposed)=>{
    if(id!==request)return;
    stopWorker();
    const move=engineMove(game,proposed)||game.moves({verbose:true})[0];
    if(move)commit(move);
  };
  try{
    worker=new Worker(new URL('./opponent-worker.mjs',import.meta.url),{type:'module'});
    worker.onmessage=event=>{if(event.data.id===id)finish(event.data.result)};
    worker.onerror=()=>finish();
    watchdog=setTimeout(()=>finish(),6500);
    worker.postMessage({id,fen:game.fen(),level:difficulty});
  }catch{finish();}
}
function reset() {
  idles.clear(); graphics.clear();
  stopWorker(); game.reset(); mode=$('mode').value; difficulty=Number($('difficulty').value);
  captureVariations.clear();captureStyles.clear();captureStyles.set('f8','preacherPardon');
  repetitions.clear();repetitions.set(repetitionKey(game),1);
  selection=null;legal=[];last=null;result='';notice='';claimArmed=false;
  $('difficulty').disabled=mode==='local';record();render();
}
function confirm(title,message,callback,onCancel) {
  const dialog=$('confirm');
  $('confirm-title').textContent=title;$('confirm-text').textContent=message;
  dialog.returnValue='';
  dialog.onclose=()=>{if(dialog.returnValue==='accept')callback();else onCancel?.()};
  $('confirm-action').onclick=()=>dialog.close('accept');dialog.showModal();
}
for(let rank=8;rank>=1;rank--){
  for(let file=0;file<8;file++){
    const square='abcdefgh'[file]+rank,button=document.createElement('button');
    button.type='button';button.dataset.square=square;button.className='square'+((rank+file)%2?'':' dark');
    button.addEventListener('click',()=>choose(square));
    button.addEventListener('keydown',event=>{
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[event.key];
      if(delta){event.preventDefault();squares.get(('abcdefgh'[file+delta[0]]||'')+(rank+delta[1]))?.focus();}
    });
    squares.set(square,button); board.append(button);
  }
}
$('restart').onclick=()=>confirm('Start a new game?','This clears the current position and move history.',reset);
for(const [id,setting] of [['mode',()=>mode],['difficulty',()=>String(difficulty)]]){
  $(id).onchange=()=>{
    if(game.history().length)confirm('Start a new game?','Changing this setting clears the current position.',reset,()=>{$(id).value=setting()});
    else reset();
  };
}
$('draw').onclick=()=>{
  if(canClaim(game,repetitions)){
    confirm('Claim a draw?','This position meets the repetition or 50-move rule.',()=>finishDraw('Draw claimed.'));
  }else if(game.moves({verbose:true}).some(move=>canClaim(game,repetitions,move))){
    claimArmed=!claimArmed;selection=null;legal=[];render();
  }else if(mode==='local'){
    confirm('Agree to a draw?','Confirm only if both players agree.',()=>finishDraw('Draw by agreement.'));
  }else{
    notice='No draw can be claimed in this position.';render();
  }
};
$('match-result').onclick=showMatchResult;
$('victory').addEventListener('close',refreshIdleAvailability);
$('play-again').onclick=()=>{$('victory').close();reset();};
$('return-menu').onclick=()=>{$('victory').close();$('main-menu').showModal();};
$('main-menu').addEventListener('close',refreshIdleAvailability);
for(const button of document.querySelectorAll('[data-start-mode]')){
  button.onclick=()=>{$('mode').value=button.dataset.startMode;$('main-menu').close();reset();};
}
for(const button of document.querySelectorAll('[data-open]'))button.onclick=()=>$(button.dataset.open).showModal();
for(const button of document.querySelectorAll('[data-close]'))button.onclick=()=>button.closest('dialog').close();
for(const [role,name] of Object.entries(roles)){
  const row=$('roster-rows').insertRow();
  for(const text of [name,pieces['w'+role].name,pieces['b'+role].name])row.insertCell().textContent=text;
}
const pick=$('placement-piece');
for(const [key,value] of Object.entries(pieces))pick.add(new Option((key[0]==='w'?'White ':'Black ')+roles[key[1]]+' · '+value.name,key));
function storePlacement(){try{localStorage.setItem(placementKey,JSON.stringify(placement))}catch{}render();}
function placementControls() {
  const key=pick.value, tune=placement[key]||{};
  $('placement-controls').replaceChildren(...[['scale','Scale',.55,1.6,.01,pieces[key].scale],['x','Horizontal',-25,25,1,0],['y','Vertical',-25,25,1,0]].map(([prop,name,min,max,step,base])=>{
    const label=document.createElement('label'),input=document.createElement('input');
    label.append(name);input.type='range';input.min=min;input.max=max;input.step=step;input.value=tune[prop]??base;
    input.oninput=()=>{(placement[key]??={})[prop]=Number(input.value);storePlacement()};
    label.append(input);return label;
  }));
}
pick.onchange=placementControls;$('placement-reset').onclick=()=>{delete placement[pick.value];storePlacement();placementControls()};
placementControls();reset();
