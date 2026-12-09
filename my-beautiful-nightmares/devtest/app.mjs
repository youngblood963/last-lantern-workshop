import { rooms, items, bios, mainIds, localKey, restore, newGame, combine, advance, travel, inspect, visibleTarget, askNeighbor, hint } from './world.mjs';
import { showCollection } from './sanctuary.mjs';

const $ = id => document.getElementById(id);
const stage = $('stage');
const panel = $('panel');
const art = name => `./art/${name}.webp`;
const icon = name => `./art/item-${name}.webp`;
let state = restore(readSave(localKey));
let selection = null;
let feedback = '';
let collectionPage = 0;
let storageBlocked = false;

function readSave(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key) {
  try { localStorage.setItem(key,JSON.stringify(state)); } catch { storageBlocked = true; }
}
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function button(text, action, className) {
  const node = el('button',className,text);
  node.type = 'button';
  node.addEventListener('click',action);
  return node;
}
function image(src, className, alt = '') {
  const node = el('img',className);
  node.src = src;
  node.alt = alt;
  node.draggable = false;
  return node;
}
function pos(node,[x,y,w,h]) {
  Object.assign(node.style,{left:`${x}%`,top:`${y}%`,width:`${w}%`,height:`${h}%`});
  return node;
}
const actionSpots = {
  lottie: ['Talk to Lottie',35,28,24,65],
  book: ['Old book',75,24,9,23],
  couch: ['Beneath the couch',4,56,32,18],
  box: ['Storage box',20,51,14,26],
  shelf: ['Doll shelf',82,11,14,17],
  flashlight: ['Flashlight',46,43,12,12],
  bed: ['Under the bed',10,59,29,15],
  jar: ['Cookie jar',65,33,15,21],
  soil: ['Disturbed soil',67,72,21,17],
  knock: ['Knock on the door',40,34,19,47],
};
const pathSpots = {
  street: { yard:[7,30,18,24], porch:[76,28,18,27] },
  yard: { living:[43,40,13,35], backyard:[5,51,18,38] },
  living: { bedroom:[32,12,13,32], basement:[13,16,13,30], kitchen:[90,12,9,35] },
  backyard: { kitchen:[24,25,13,35], yard:[51,44,13,17] },
  kitchen: { backyard:[45,14,10,24] },
};
const shadowSpots = { street:[72,39,15,29], yard:[25,42,14,27], backyard:[46,45,15,29] };

function activate(target) {
  const used = target === 'elbow' ? null : selection;
  feedback = inspect(state,target,used);
  if (used && !feedback) selection = null;
  if (state.story.endingReady && !state.story.endingOffered && !state.finished) {
    state.story.endingOffered = true;
    finishPrompt();
  }
  render();
}
function go(room) {
  if (!travel(state,room)) return;
  feedback = '';
  render();
  $('room').focus();
}
function select(id,type) {
  if (state.dialogue || state.finished) return;
  if (type === 'item' && selection?.type === 'item' && selection.id !== id) {
    const result = combine(state,selection.id,id);
    if (result) {
      selection = null;
      feedback = `Combined into ${items[result]}.`;
    } else feedback = 'Those items don’t combine. Clear the selection to choose a different item.';
  } else {
    selection = selection?.id === id ? null : { id,type };
    feedback = selection ? 'Choose a target or clear the selection.' : '';
  }
  render();
  document.querySelector(`[data-choice="${selection?.id ?? id}"]`)?.focus();
}
function hotspot(label, bounds, onClick, target, secret = false) {
  const node = pos(button('',onClick,`hotspot${secret ? ' secret' : ''}`),bounds);
  node.setAttribute('aria-label',label);
  if (!secret) node.append(el('span',null,label));
  node.dataset.target = target;
  stage.append(node);
}
function sprite(name,bounds,style = '') {
  stage.append(pos(image(art(name),`sprite ${style}`),bounds));
}
function prop(name,bounds) {
  stage.append(pos(image(icon(name),'prop'),bounds));
}
function eyes(points, violet = false) {
  for (const [x,y] of points) {
    const dot = el('div',`glow ${violet ? 'violet' : ''}`);
    Object.assign(dot.style,{left:`${x}%`,top:`${y}%`});
    stage.append(dot);
  }
}
function finishDialogue() {
  advance(state);
  if (state.story.endingReady && !state.story.endingOffered) {
    state.story.endingOffered = true;
    finishPrompt();
  }
  render();
  if (!state.dialogue && !panel.open) $('room').focus();
}
function renderStage() {
  const room = state.room;
  const dialogue = state.dialogue;
  const line = dialogue?.index ?? 0;
  const pending = state.pending;
  const background = room === 'porch' && state.door ? 'door' : room;
  stage.replaceChildren(image(art(background),'scene',rooms[room][0]));
  stage.style.setProperty('--ratio',rooms[room][1]);
  if (room === 'street' && !state.intro) sprite('lottie',[36,28,22,64]);
  if (room === 'bedroom') {
    sprite(state.found.includes(mainIds.doll) || pending === mainIds.doll ? 'shelf-empty':'shelf',[83,14,12,10]);
    if (dialogue?.lines[line]?.[0] === 'Lottie' && !dialogue.hint) sprite('lottie',[68,31,15,61]);
    if (!state.acquired.includes('flashlight')) prop('flashlight',[50,46,4,4]);
    if (pending === mainIds.doll) sprite('doll',[69,44,14,50],line === 0 ? 'silhouette' : line === 1 ? 'reveal' : '');
    if (state.story.bedSeen && !state.found.includes(mainIds.bed)) {
      if (pending === mainIds.bed && line > 0) sprite('bed-monster',[14,55,36,35],line === 1 ? 'reveal' : '');
      else {
        sprite('bed-monster',[14,60,25,13],'silhouette under-bed');
        const skirt = image(art('bedroom'),'skirt');
        stage.append(skirt);
        eyes([[24.4,65.3],[27.4,65.3]]);
      }
    }
  }
  if (room === 'living' && !state.acquired.includes('battery')) prop('battery',[12,61,2.2,3]);
  if (room === 'backyard' && dialogue?.after === 'ending') sprite('lottie',[59,25,22,69]);
  if (visibleTarget(state,'shadow') || (room === 'backyard' && pending === mainIds.shadow)) {
    const box = shadowSpots[room];
    sprite('shadow',box,pending && line > 0 ? line === 1 ? 'reveal' : '' : 'silhouette');
    if (!pending || !line) eyes([[box[0]+box[2]*.70,box[1]+box[3]*.18]],true);
  }
  if (room === 'porch' && state.door) {
    const double = state.found.includes(mainIds.double) || (pending === mainIds.double && line > 0);
    sprite(double ? 'double' : 'neighbor',[42,29,21,55],
      pending === mainIds.double && line === 0 ? 'flicker' : pending === mainIds.double && line === 1 ? 'reveal' : '');
  }
  if (!dialogue && !state.finished) {
    for (const [destination,bounds] of Object.entries(pathSpots[room] ?? {})) {
      hotspot(`Go to ${rooms[destination][0]}`,bounds,() => go(destination),destination);
    }
    for (const [target,[label,...bounds]] of Object.entries(actionSpots)) {
      if (visibleTarget(state,target)) hotspot(label,bounds,() => activate(target),target);
    }
    if (visibleTarget(state,'shadow')) hotspot('Unusual shadow',shadowSpots[room],() => activate('shadow'),'shadow');
    if (state.story.ask && room === 'porch' && state.door) {
      stage.append(button(state.story.ask === 1 ? 'Ask for cookies' : 'Ask for flashlight',() => {
        askNeighbor(state);
        render();
      },'ask'));
    }
  }
  const canPinch = !state.finished && visibleTarget(state,'elbow');
  if (canPinch) hotspot('Neighbor', [47.7,42.8,9.7,9.2], () => {
    selection = null;
    activate('elbow');
  }, 'elbow', true);
  if (dialogue) {
    const [speaker,lineText] = dialogue.lines[line];
    const bubble = button('',finishDialogue,canPinch ? 'bubble neighbor-warning' : 'bubble');
    const anchors = { 'You':[52,2], 'Lottie':dialogue.hint ? [67,5] : room === 'backyard' ? [64,8] : [48,10],
      'Living Doll':[70,25], 'Monster Under the Bed':[32,17], 'Shadow Creature':[52,14],
      'Neighbor':[51,6], 'Doppelgänger':[51,6] };
    const [left,top] = anchors[speaker] ?? [50,8];
    bubble.style.setProperty('--left',`${left}%`);
    bubble.style.setProperty('--top',`${top}%`);
    bubble.append(el('strong',null,speaker),el('span',null,lineText),el('small',null,'Continue'));
    stage.append(bubble);
    if (!panel.open) bubble.focus({preventScroll:true});
  }
}

function slot(label,src,id,type) {
  const b = button(label,() => select(id,type));
  b.prepend(image(src));
  b.dataset.choice = id;
  b.disabled = Boolean(state.dialogue || state.finished);
  b.setAttribute('aria-pressed',String(selection?.id === id));
  return b;
}
function render() {
  save(localKey);
  document.documentElement.classList.toggle('reduce',state.reduceMotion);
  $('room').textContent = state.finished ? 'Chapter One Complete' : rooms[state.room][0];
  $('room').tabIndex = -1;
  $('guide').disabled = Boolean(state.dialogue || state.finished);
  renderStage();
  const routes = rooms[state.room][2].map(room => {
    const b = button(rooms[room][0],() => go(room));
    b.disabled = Boolean(state.dialogue || state.finished);
    return b;
  });
  if (state.story.endingReady && !state.finished && !state.dialogue) routes.push(button('Finish Chapter One',finishPrompt,'finish'));
  if (state.finished) routes.push(button('Chapter One Complete',complete));
  $('routes').replaceChildren(...routes);
  const bag = state.inventory.map(id => slot(items[id],icon(id),id,'item'));
  const abilities = state.found.filter(id => Object.hasOwn(bios,id)).map(id => slot(bios[id][2],art(bios[id][1]),id,'ability'));
  $('inventory').replaceChildren(...(bag.length ? bag : [el('p',null,'Empty')]));
  $('abilities').replaceChildren(...(abilities.length ? abilities : [el('p',null,'None discovered')]));
  const selectedName = selection?.type === 'item' ? items[selection.id] : bios[selection?.id]?.[2];
  $('status').textContent = storageBlocked ? 'Browser storage is unavailable.' : [selectedName && `Selected · ${selectedName}`,feedback].filter(Boolean).join(' — ');
  $('cancel').hidden = !selection;
}
function openPanel(title,...children) {
  const header = el('header');
  const heading = el('h2',null,title);
  heading.id = 'panel-title';
  header.append(heading,button('Close',() => panel.close()));
  panel.setAttribute('aria-labelledby',heading.id);
  panel.replaceChildren(header,...children);
  if (!panel.open) panel.showModal();
  header.querySelector('button').focus();
}
function sanctuary(page = collectionPage) {
  collectionPage = page;
  showCollection({state,page,el,button,image,art,openPanel,sanctuary});
}
function complete() {
  const list = el('ul');
  for (const id of state.found) list.append(el('li',null,bios[id]?.[0]));
  openPanel('Chapter One Complete',el('p',null,`Monsters discovered · ${state.found.length} of 4`),list,
    el('p',null,'The cemetery key is safe in your inventory.'),button('Open Sanctuary',() => sanctuary(0)));
}
function finishPrompt() {
  openPanel('The Cemetery Key',el('p',null,'You can keep exploring, or finish Chapter One and visit your friends in the Sanctuary.'),
    button('Keep exploring',() => panel.close()),
    button('Complete Chapter One',() => { state.finished = true; selection = null; render(); complete(); }));
}
function options() {
  const saveFeedback = el('p');
  saveFeedback.setAttribute('role','status');
  openPanel('Options',
    button('Save game',() => {
      save(`${localKey}-manual`);
      saveFeedback.textContent = storageBlocked ? 'Save unavailable.' : 'Saved.';
    }),
    button('Load game',() => {
      const raw = readSave(`${localKey}-manual`);
      if (!raw) { saveFeedback.textContent = 'No manual save yet.'; return; }
      state = restore(raw); selection = null; feedback = ''; panel.close(); render();
    }),
    button(state.reduceMotion ? 'Motion effects · Off' : 'Motion effects · On',() => {
      state.reduceMotion = !state.reduceMotion; render(); options();
    }),
    button('New game',() => openPanel('Start a new game?',el('p',null,'Your manual save is kept.'),
      button('Start over',() => { state = newGame(); selection = null; feedback = ''; panel.close(); render(); }),
      button('Back',options))),saveFeedback);
}
$('guide').addEventListener('click',() => { hint(state); render(); });
$('options').addEventListener('click',options);
$('sanctuary').addEventListener('click',() => sanctuary(0));
function clear() { selection = null; feedback = ''; render(); }
$('cancel').addEventListener('click',clear);
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && !panel.open && selection) clear();
});
panel.addEventListener('close',() => stage.querySelector('.bubble')?.focus({preventScroll:true}));
render();
