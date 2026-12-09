import { rooms, items, bios, mainIds, localKey, readProgress, newGame, combine, advance, travel, inspect, interaction, visibleTarget, porchOpen, hint } from './world.mjs?v=shelf-touch';
import { showCollection } from './sanctuary.mjs';
import { itemArt, loadoutEntries } from './loadout.mjs';
import { actions, dollShelf, exits, shadows } from './scene-layout.mjs?v=directional-arrows';

const $ = id => document.getElementById(id);
const stage = $('stage');
const panel = $('panel');
const art = name => `./art/${name}.webp`;
const manualKey = `${localKey}-manual`;
let state = newGame();
let mode = 'hand';
let selection = null;
let feedback = '';
let collectionPage = 0;
let storageBlocked = false;

function readSave(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function saved(key) {
  return readProgress(readSave(key));
}
function save(key) {
  try {
    localStorage.setItem(key,JSON.stringify(state));
    storageBlocked = false;
    return true;
  } catch {
    storageBlocked = true;
    return false;
  }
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
function activate(target) {
  if (!interaction(state,target,mode,selection)) return;
  feedback = inspect(state,target,mode,selection);
  if (selection && !feedback) selection = null;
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
  let focusId = id;
  if (type === 'item' && selection?.type === 'item' && selection.id !== id) {
    const result = combine(state,selection.id,id);
    if (result) {
      selection = null;
      feedback = `Combined into ${items[result]}.`;
      focusId = result;
    } else feedback = 'Those items don’t combine. Clear the selection to choose a different item.';
  } else {
    selection = selection?.id === id ? null : { id,type };
    feedback = selection ? 'Choose a target or clear the selection.' : '';
  }
  if (selection) mode = 'hand';
  render();
  openLoadout(type,focusId);
}
function hotspot(label, bounds, onClick, target, cursor) {
  const node = pos(button('',onClick,'hotspot'),bounds);
  node.setAttribute('aria-label',label);
  node.dataset.target = target;
  node.dataset.cursor = cursor;
  const show = () => {
    const [x,y,w,h] = bounds;
    const tip = $('scene-tooltip');
    tip.textContent = label;
    tip.hidden = false;
    const stageWidth = stage.clientWidth;
    const preferred = (x + w / 2) * stageWidth / 100;
    const half = tip.offsetWidth / 2 + 6;
    tip.style.left = `${Math.max(half,Math.min(stageWidth-half,preferred))}px`;
    tip.style.top = y < 20 ? `${y+h+2}%` : `${y}%`;
    tip.classList.toggle('below',y < 20);
  };
  const hide = () => { $('scene-tooltip').hidden = true; };
  node.addEventListener('focus',() => { if (node.matches(':focus-visible')) show(); });
  node.addEventListener('blur',hide);
  node.addEventListener('pointerenter',event => { if (event.pointerType !== 'touch') show(); });
  node.addEventListener('pointerleave',hide);
  stage.append(node);
}
function navigationArrow(destination, bounds, index, count) {
  const [x,y,w,h] = bounds;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const distances = [
    ['left',cx], ['right',100-cx], ['up',cy], ['down',100-cy],
  ].sort((a,b) => a[1] - b[1]);
  const direction = distances[0][0];
  const glyph = { left:'←', right:'→', up:'↑', down:'↓' }[direction];
  const node = button('',() => go(destination),'exit-arrow');
  node.dataset.direction = direction;
  node.setAttribute('aria-label',`Go to ${rooms[destination][0]}`);
  node.title = rooms[destination][0];
  node.append(el('span','exit-arrow-glyph',glyph));
  const along = direction === 'left' || direction === 'right' ? cy : cx;
  const spread = (index - (count - 1) / 2) * 12;
  const position = Math.max(17,Math.min(83,along + spread));
  if (direction === 'left' || direction === 'right') {
    node.style.top = `${position}%`;
    node.style[direction] = '1.2%';
  } else {
    node.style.left = `${position}%`;
    node.style[direction === 'up' ? 'top' : 'bottom'] = '1.2%';
  }
  stage.append(node);
}
function sprite(name,bounds,style = '') {
  stage.append(pos(image(art(name),`sprite ${style}`),bounds));
}
function prop(name,bounds) {
  stage.append(pos(image(itemArt(name),'prop'),bounds));
}
function eyes(points) {
  for (const [x,y] of points) {
    const dot = el('div','glow');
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
  const background = room === 'porch' && porchOpen(state) ? 'door' : room;
  const tooltip = el('div','scene-tooltip');
  tooltip.id = 'scene-tooltip';
  tooltip.hidden = true;
  tooltip.setAttribute('aria-hidden','true');
  stage.replaceChildren(image(art(background),'scene',rooms[room][0]),tooltip);
  stage.dataset.cursor = mode;
  $('scene-layout').style.setProperty('--ratio',rooms[room][1]);
  if (room === 'street' && !state.intro) sprite('lottie',[36,28,22,64]);
  if (room === 'bedroom') {
    sprite(state.found.includes(mainIds.doll) || pending === mainIds.doll ? 'shelf-empty':'shelf',dollShelf.sprite,'shelf-dolls');
    if (dialogue?.lines[line]?.[0] === 'Lottie' && !dialogue.hint) sprite('lottie',[68,31,15,61]);
    if (!state.acquired.includes('flashlight')) prop('flashlight',[51,46,5,5]);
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
  if (room === 'living' && !state.acquired.includes('battery')) prop('battery',[16,77,2.5,3]);
  if (room === 'backyard' && dialogue?.after === 'ending') sprite('lottie',[59,25,22,69]);
  if (room === 'backyard' && pending === mainIds.shadow) {
    sprite('shadow',[43,31,23,63],line === 0 ? 'shadow-appear' : '');
  } else if (visibleTarget(state,'shadow')) {
    stage.append(pos(el('div','concealed-shadow'),shadows[room]));
  }
  if (room === 'porch' && porchOpen(state)) {
    const double = state.found.includes(mainIds.double) || (pending === mainIds.double && line > 0);
    sprite(double ? 'double' : 'neighbor',[42,29,21,55],
      pending === mainIds.double && line === 0 ? 'flicker' : pending === mainIds.double && line === 1 ? 'reveal' : '');
  }
  if (!dialogue && !state.finished) {
    const availableExits = Object.entries(exits[room]);
    availableExits.forEach(([destination,bounds],index) => {
      navigationArrow(destination,bounds,index,availableExits.length);
      hotspot(`Go to ${rooms[destination][0]}`,bounds,() => go(destination),destination,'hand');
    });
  }
  for (const [target,bounds] of Object.entries({...actions,shadow:shadows[room]})) {
    const action = interaction(state,target,mode,selection);
    if (action) hotspot(action.label,bounds,() => activate(target),target,mode);
  }
  const canPinch = visibleTarget(state,'elbow');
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

function openLoadout(type, focusId) {
  const title = type === 'item' ? 'Inventory' : 'Abilities';
  const entries = loadoutEntries(state,type);
  const grid = el('div','loadout-grid');
  const details = el('p','loadout-details');
  details.id = 'loadout-details';
  const describe = entry => {
    details.replaceChildren(el('strong',null,entry.name),document.createTextNode(entry.description));
  };
  const selected = entries.find(entry => entry.id === selection?.id);
  if (selected) describe(selected);
  else details.textContent = type === 'item' ? 'Examine an item here, or select it to use in the scene.' : 'Select an ability to use it in the scene.';

  for (const entry of entries) {
    const card = button(entry.name,() => select(entry.id,type),'loadout-slot');
    card.prepend(image(entry.src));
    card.dataset.choice = entry.id;
    card.disabled = Boolean(state.dialogue || state.finished);
    card.setAttribute('aria-pressed',String(selection?.id === entry.id));
    card.setAttribute('aria-describedby',details.id);
    card.addEventListener('pointerenter',() => describe(entry));
    card.addEventListener('focus',() => describe(entry));
    grid.append(card);
  }
  if (!entries.length) {
    grid.append(el('p','loadout-empty',type === 'item' ? 'Your inventory is empty.' : 'No abilities discovered.'));
    details.hidden = true;
  }
  const message = el('p','loadout-message',feedback);
  message.setAttribute('role','status');
  const foot = el('div','loadout-actions');
  if (selection) foot.append(button('Clear selection',() => { clear(); openLoadout(type); }));
  foot.append(button('Return to Scene',() => panel.close()));
  openPanel(title,grid,details,message,foot);
  panel.classList.add('loadout');
  if (focusId) grid.querySelector(`[data-choice="${focusId}"]`)?.focus({preventScroll:true});
}
function render() {
  save(localKey);
  document.documentElement.classList.toggle('reduce',state.reduceMotion);
  $('room').textContent = state.finished ? 'Chapter One Complete' : rooms[state.room][0];
  $('room').tabIndex = -1;
  $('guide').disabled = mode !== 'talk' || Boolean(state.dialogue || state.finished);
  $('guide').title = mode === 'talk' ? 'Ask Lottie for a hint' : 'Select Talk to ask Lottie for a hint';
  renderStage();
  const chapter = $('chapter-action');
  chapter.replaceChildren();
  if (state.finished) chapter.append(button('Chapter One Complete',complete));
  else if (state.story.endingReady && !state.dialogue) chapter.append(button('Finish Chapter One',finishPrompt));
  for (const control of $('cursors').querySelectorAll('button')) {
    control.disabled = Boolean(state.dialogue || state.finished);
    control.setAttribute('aria-pressed',String(control.dataset.mode === mode));
  }
  const selectedName = selection?.type === 'item' ? items[selection.id] : bios[selection?.id]?.[2];
  $('status').textContent = storageBlocked ? 'Browser storage is unavailable.' : [selectedName && `Selected · ${selectedName}`,feedback].filter(Boolean).join(' — ');
  $('cancel').hidden = !selection;
}
function openPanel(title,...children) {
  panel.classList.remove('loadout');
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
  const signoff = el('div','demo-signoff');
  const line = (text, emphasis) => {
    const paragraph = el('p',null,emphasis ? null : text);
    if (emphasis) paragraph.append(el(emphasis,null,text));
    return paragraph;
  };
  signoff.append(
    line('This concludes the My Beautiful Nightmares demo.','em'),
    line("Lottie's story has only just begun...",'em'),
    line('More nightmares await.','strong'),
    line('Thank you for playing!'),
    line('Last Lantern Workshop™','strong'),
  );
  openPanel('CHAPTER ONE COMPLETE',signoff,
    el('p',null,`Monsters discovered · ${state.found.length} of 4`),list,
    el('p',null,'The cemetery key is safe in your inventory.'),button('Open Sanctuary',() => sanctuary(0)));
}
function finishPrompt() {
  openPanel('The Cemetery Key',el('p',null,'You can keep exploring, or finish Chapter One and visit your friends in the Sanctuary.'),
    button('Keep exploring',() => panel.close()),
    button('Complete Chapter One',() => { state.finished = true; selection = null; render(); complete(); }));
}
function launch(progress) {
  state = progress;
  selection = null;
  feedback = '';
  mode = 'hand';
  $('title-screen').hidden = true;
  $('game').hidden = false;
  if (panel.open) panel.close();
  render();
  if (!state.dialogue) $('room').focus({preventScroll:true});
}
function continueGame() {
  const progress = saved(localKey) ?? saved(manualKey);
  if (progress) launch(progress);
}
function titleScreen() {
  if (panel.open) panel.close();
  $('game').hidden = true;
  $('title-screen').hidden = false;
  $('continue').hidden = !(saved(localKey) || saved(manualKey));
  $('start').focus({preventScroll:true});
}
function startNewGame() {
  if (!saved(localKey) && !saved(manualKey)) {
    launch(newGame());
    return;
  }
  openPanel('Start a new game?',el('p',null,'This replaces your autosaved progress. Any manual save is kept.'),
    button('Start over',() => launch(newGame())),button('Cancel',() => panel.close()));
}
function options(message = '') {
  const saveFeedback = el('p',null,message);
  saveFeedback.setAttribute('role','status');
  const saveGame = () => options(save(manualKey) ? 'Game saved in this browser.' : 'Save unavailable.');
  openPanel('Options',
    button('Save Game',() => {
      if (!saved(manualKey)) { saveGame(); return; }
      openPanel('Replace manual save?',el('p',null,'Your current progress will replace the previous manual save.'),
        button('Replace Save',saveGame),button('Cancel',() => options()));
    }),
    button('Load Game',() => {
      const progress = saved(manualKey);
      if (!progress) { saveFeedback.textContent = 'No manual save yet.'; return; }
      openPanel('Load manual save?',el('p',null,'Loading this chapter will replace your current autosaved progress.'),
        button('Load Save',() => launch(progress)),button('Cancel',() => options()));
    }),
    button(state.reduceMotion ? 'Motion effects · Off' : 'Motion effects · On',() => {
      state.reduceMotion = !state.reduceMotion; render(); options();
    }),
    button('Title Screen',titleScreen),saveFeedback);
}
$('start').addEventListener('click',() => $('continue').hidden ? startNewGame() : continueGame());
$('continue').addEventListener('click',continueGame);
$('new-game').addEventListener('click',startNewGame);
$('cursors').addEventListener('click',event => {
  const control = event.target.closest('button[data-mode]');
  if (!control || control.disabled) return;
  mode = control.dataset.mode;
  selection = null;
  feedback = '';
  render();
});
$('guide').addEventListener('click',() => { hint(state,mode); render(); });
$('options').addEventListener('click',() => options());
$('sanctuary').addEventListener('click',() => sanctuary(0));
$('inventory-button').addEventListener('click',() => openLoadout('item'));
$('abilities-button').addEventListener('click',() => openLoadout('ability'));
function clear() { selection = null; feedback = ''; render(); }
$('cancel').addEventListener('click',clear);
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && !panel.open && selection) clear();
});
panel.addEventListener('close',() => stage.querySelector('.bubble')?.focus({preventScroll:true}));
titleScreen();
