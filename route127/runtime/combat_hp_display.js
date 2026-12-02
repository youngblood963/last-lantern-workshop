/* Coordinate enemy counters after the scene-specific artwork has rendered. */
(()=>{
'use strict';
const unitCounters=[
 '.r127-final-hp','.r127-finish-hp','.r127-bone-hp','.r127-silo-hp',
 '.r127-human-hp','.r127-bat-hp','.r127-raccoon-label','.r127-npc-label',
 '.r127-road-hp','.r127-wanderer-combat-hp','.r127-arena-hp',
 '.r127-daniel-hp-unit'
].join(',');
const sceneCounters='.r127-factory-boss-hp,.r127-red-fight-hp,.r127-pickens-hp,.r127-county-hp';
const owned='data-r127-counter-owned',suppressed='data-r127-counter-suppressed';
const css=document.createElement('style');
css.textContent=`
 .gfx-art [${suppressed}]{display:none!important}
 /* The two right-hand bats overlap at desktop scale. Clear the rear wing
    with the counter alone, keeping the authored sprite positions and order. */
 @media(min-width:601px){
  .gfx-frame.r127-route-scene .r127-bat-unit[data-bat-index="1"]>.r127-bat-hp{margin-right:90px}
 }
 .gfx-art .r127-scene-hp-list{position:absolute;inset:auto 6px 36px;z-index:12;
  display:flex;justify-content:center;flex-wrap:wrap;gap:4px;pointer-events:none}
 .gfx-art .r127-scene-hp-list[data-partial]{inset:8px 6px auto}
 .gfx-art .r127-scene-hp-list>.r127-factory-boss-hp{position:static;transform:none;
  flex:1 1 100px;max-width:220px;min-width:0;width:auto;padding:3px 5px}
 .gfx-art .r127-scene-hp-list .r127-factory-boss-track{height:7px;margin-top:2px}
 .gfx-art .r127-scene-hp-list .r127-factory-boss-name{overflow-wrap:anywhere}
 .gfx-art .r127-scene-hp-list .r127-factory-boss-count{margin-top:1px}
 .gfx-art .r127-attached-enemy-hp{position:absolute;left:var(--hp-left);top:var(--hp-top);
  transform:translateX(-50%);z-index:12;white-space:nowrap;pointer-events:none;
  color:#ffaaa4;background:#32100e;border:1px solid #aa413b;border-radius:4px;
  padding:3px 6px;font:700 clamp(10px,1.5vw,18px)/1.15 sans-serif}
`;
document.head.append(css);

function unitIndex(counter){
 const unit=counter.matches('.r127-daniel-hp-unit')?counter:counter.parentElement;
 const data=unit.dataset;
 const explicit=data.combatIndex??data.humanIndex??data.batIndex??data.raccoonIndex??
  data.crewSlot??data.enemy??data.index;
 if(explicit!==undefined)return Number(explicit);
 return unit.matches('.r127-road-unit')?Array.from(unit.parentElement.children).indexOf(unit):0;
}

function visible(counter,figure){
 for(let node=counter;node&&node!==figure;node=node.parentElement)
  if(node.hidden)return false;
 const sprite=counter.parentElement.querySelector('img');
 return !sprite||(!sprite.hidden&&(!sprite.complete||sprite.naturalWidth>0));
}

function sceneCounter(enemy){
 const counter=document.createElement('div');
 counter.className='r127-factory-boss-hp';
 const name=document.createElement('strong');
 name.className='r127-factory-boss-name';
 name.textContent=enemy.name;
 const track=document.createElement('div');
 track.className='r127-factory-boss-track';
 track.setAttribute('aria-label',enemy.name+' HP');
 track.setAttribute('role','progressbar');
 track.setAttribute('aria-valuemin','0');
 track.setAttribute('aria-valuenow',String(enemy.hp));
 track.setAttribute('aria-valuemax',String(enemy.maxHp));
 const fill=document.createElement('div');
 fill.className='r127-factory-boss-fill';
 fill.style.width=Math.min(100,enemy.hp/enemy.maxHp*100)+'%';
 track.append(fill);
 const count=document.createElement('span');
 count.className='r127-factory-boss-count';
 count.textContent=enemy.hp+' / '+enemy.maxHp+' HP';
 counter.append(name,track,count);
 return counter;
}

function attachCounter(figure,sprite,enemy){
 if(!sprite||sprite.hidden||!sprite.complete||!sprite.naturalWidth)return false;
 const bounds=figure.getBoundingClientRect(),art=sprite.getBoundingClientRect();
 if(!bounds.width||!bounds.height||!art.width||!art.height)return false;
 const counter=document.createElement('span');
 counter.className='r127-attached-enemy-hp';
 counter.setAttribute(owned,'');
 counter.setAttribute('aria-label',enemy.name+' HP');
 counter.textContent=enemy.hp+' / '+enemy.maxHp+' HP';
 const left=Math.max(12,Math.min(88,(art.left+art.width/2-bounds.left)/bounds.width*100));
 counter.style.setProperty('--hp-left',left+'%');
 counter.style.setProperty('--hp-top',Math.max(0,Math.min(bounds.height-24,art.bottom-bounds.top))+'px');
 figure.append(counter);
 return true;
}

function render(view){
 const {figure,frame}=view||{};
 if(!figure)return;
 for(const node of figure.querySelectorAll('['+owned+']'))node.remove();
 const active=!frame.hidden&&!figure.hidden&&['combat','combatItems'].includes(stage)&&combatState;
 const fighters=active?(combatState.enemies?.length?combatState.enemies:[combatState]):[];
 const represented=new Set();
 for(const counter of figure.querySelectorAll(unitCounters+','+sceneCounters)){
  const scene=counter.matches(sceneCounters);
  const index=scene?(fighters.length===1?0:-1):unitIndex(counter);
  if(!fighters[index]||fighters[index].hp<=0||represented.has(index)||!visible(counter,figure)){
   counter.setAttribute(suppressed,'');
   continue;
  }
  counter.removeAttribute(suppressed);
  represented.add(index);
 }
 let list;
 fighters.forEach((fighter,index)=>{
  if(fighter.hp<=0||represented.has(index))return;
  const enemy={name:fighter.name,hp:fighter.hp,maxHp:Math.max(1,fighter.maxHp||fighter.hp)};
  const sprite=combatState.r18CraneBirds?figure.querySelectorAll('.r127-layout-attachments > img')[index]:
   fighters.length===1?figure.querySelector('img.gfx-image.r127-layout-unit:not(.r127-layout-background)'):null;
  if(attachCounter(figure,sprite,enemy))return;
  if(!list){
   list=document.createElement('div');
   list.className='r127-scene-hp-list';
   list.setAttribute(owned,'');
   if(represented.size)list.setAttribute('data-partial','');
   figure.append(list);
  }
  list.append(sceneCounter(enemy));
 });
}

const sync=GraphicalUI.sync;
GraphicalUI.sync=function(...args){
 const result=sync.apply(this,args);
 render(this.element);
 return result;
};
// A late load/error can change which renderer owns the counter.
function imageChanged(event){
 if(event.target?.tagName==='IMG'&&GraphicalUI.element?.figure?.contains(event.target))GraphicalUI.schedule();
}
document.addEventListener('load',imageChanged,true);
document.addEventListener('error',imageChanged,true);
window.addEventListener('resize',()=>GraphicalUI.schedule());
})();
