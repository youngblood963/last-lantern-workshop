import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,interaction,inspect,advance} from '../world.mjs';
import {interactionBounds,navigationBounds,interactionClip,interactionGeometryInventory} from '../interaction-geometry.mjs';
import {interactionHighlight,highlightMasks} from '../interaction-highlights.mjs';
import {castleTargetSpecs,castleSceneProps,castleExitAllowed} from '../chapter-six.mjs';
import {chapterTwoTargets,chapterTwoExitAllowed} from '../chapter-two.mjs';
import {workshopBounds,workshopTargetVisible} from '../chapter-five.mjs';
import {sceneryInventory,sceneryTargets} from '../environmental-interactions.mjs';
import {readFileSync} from 'node:fs';
const fixture=(room,chapter,story={})=>({...newGame(),room,chapter,intro:true,story});
const overlaps=(a,b)=>a[0]<b[0]+b[2]&&a[0]+a[2]>b[0]&&a[1]<b[1]+b[3]&&a[1]+a[3]>b[1];
test('basement storage box mask is contained within the trunk region, not neighboring crates',()=>{
 const s=fixture('basement',1);
 const [x,y,w,h]=interactionBounds(s,'box',[30.5,54,15,19]),[mx,my,mw,mh]=highlightMasks.box;
 assert(mx>=x&&my>=y&&mx+mw<=x+w&&my+mh<=y+h);
 assert(mx<41&&mw<11); assert.equal(interactionHighlight('basement','box').mask,'box');
});
test('meadow removes obsolete hedge but keeps unlocked navigation and ordinary arch',()=>{
 const s=fixture('meadow',2,{cemetery:{hedge:true}});
 assert.equal(interaction(s,'hedge','eye'),null);
 assert.equal(interaction(s,'hedge','hand',{type:'ability',id:'werewolf'}),null);
 assert(chapterTwoExitAllowed(s,'cathedral-exterior'));
 const arch=sceneryTargets(s,'eye').find(x=>x.name==='Cleared arch');
 assert(arch);assert(!overlaps(interactionBounds(s,arch.id,arch.bounds),navigationBounds(s,'cathedral-exterior',[75,28,20,40])));
 const locked=fixture('meadow',2,{cemetery:{hedge:false}});
 assert(interaction(locked,'hedge','eye'));assert(!chapterTwoExitAllowed(locked,'cathedral-exterior'));assert.equal(interactionHighlight('meadow','hedge').highlight,false);
});
test('opened gates and completed tower leave valid travel areas without bypassing locked requirements',()=>{
 const s=fixture('farm-woods',4,{farm:{womanGone:true}});
 assert(!overlaps(navigationBounds(s,'farm-tower',[62,10,22,48]),interactionBounds(s,'distant-tower',[62,10,22,48])));
 const tower=fixture('farm-tower',4,{farm:{towerAccess:true}});
 assert(!overlaps(navigationBounds(tower,'farm-study',[42,4,18,31]),interactionBounds(tower,'tower',[30,5,45,79])));
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8'); assert.match(app,/const doorExit = \(\(target === 'gate'/);
});
test('balustrade, parking rear path and funhouse exit are outside obstructing targets',()=>{
 let s=fixture('cathedral-rooftop',3);
 const rail=sceneryTargets(s,'eye').find(x=>x.name==='Stone balustrade');
 assert(rail);assert(!overlaps(interactionBounds(s,rail.id,rail.bounds),[32,49,28,48]));
 s=fixture('factory-parking',5,{workshop:{slime:{status:'moving',elapsed:0,visits:1,used:[1],hold:0}}});
 const arrow=navigationBounds(s,'factory-rear',[10,61,19,26]);
 for(let i=0;i<=48000;i+=250){s.story.workshop.slime.elapsed=i;assert(!overlaps(arrow,workshopBounds(s,'slime')),String(i));}
 s=fixture('funhouse',5);
 const exit=navigationBounds(s,'carnival-midway',[35,82,26,18]);
 for(const other of [[33,34,16,54],[50,38,16,54],[39,31,28,61]])assert(!overlaps(exit,other));
});
test('den pickup and caretaker button areas enlarge without moving sprite or leaking reveal',()=>{
 const s=fixture('six-den',6,{castle:{gameplayVersion:2}});
 for(const id of ['six-deflated-ball','six-bedroom-key']){
  const item=castleTargetSpecs(s).find(t=>t.id===id);
  const p=castleSceneProps(s).find(t=>t.art==='six-item-'+id.slice(4));
  assert.deepEqual(item.bounds,p.bounds);
  const actual=interactionBounds(s,id,item.bounds);
  assert(actual[2]>item.bounds[2]&&actual[3]>item.bounds[3]);s.acquired.push(id);assert(!castleTargetSpecs(s).some(t=>t.id===id));
 }
 const c=fixture('six-caretaker',6,{castle:{gameplayVersion:2}});
 assert(!castleTargetSpecs(c).some(t=>t.id==='stone-button'));
 c.story.castle.button=true;const button=castleTargetSpecs(c).find(t=>t.id==='stone-button');assert(button);assert(interactionBounds(c,button.id,button.bounds)[2]>button.bounds[2]);
 c.story.castle.tower=true;assert(!castleTargetSpecs(c).some(t=>t.id==='stone-button'));
});
test('boiler wall retains discovery gate, full region and separate patch and opened doorway',()=>{
 const s=fixture('six-boiler',6,{castle:{gameplayVersion:2}});s.found.push('ghost');
 const wall=castleTargetSpecs(s,{type:'ability',id:'ghost'}).at(-1);
 assert.equal(wall.id,'basement-wall');assert(!castleExitAllowed(s,'six-storage'));
 assert.equal(wall.bounds[3],74);assert.match(interactionClip(s,wall.id,wall.bounds),/^polygon\(evenodd,/);
 const patch=interactionBounds(s,'six-rubber-patch',[87,50,7,8]);
 assert(!overlaps(patch,navigationBounds(s,'six-storage',[88,23,11,48])));
 s.acquired.push('six-rubber-patch');assert.equal(interactionClip(s,wall.id,wall.bounds),null);
 s.story.castle.storageOpen=true;assert(!castleTargetSpecs(s).some(t=>t.id==='basement-wall'));assert(castleExitAllowed(s,'six-storage'));
});
test('selective cues protect hidden monsters, secrets and removed items; scenery IDs unchanged',()=>{
 assert.equal(sceneryInventory().targets,121);
 for(const [room,id] of [['factory-woods','wendigo'],['factory-parking','slime'],['ferris-wheel','wheel'],['bedroom','bed'],['farm-barn','silk'],['farm-woods','nest-mirror'],['sacristy','web']])assert.equal(interactionHighlight(room,id).highlight,false);
 for(const [room,id,art] of [['factory-interior','cog','item-wooden-cogwheel'],['factory-basement','glue','item-glue'],['farm-barn','gloves-box','item-gloves-box'],['factory-rear','empty-bottle','item-empty-bottle']])assert(interactionHighlight(room,id).art.includes(art));
 const s=fixture('factory-rear',5,{workshop:{}});assert(workshopTargetVisible(s,'empty-bottle'));s.acquired.push('empty-bottle');assert(!workshopTargetVisible(s,'empty-bottle'));
 assert(!interactionHighlight('farm-basement','cabinet').art.includes('farm-cabinet-broken'));
 for(const id of ['rocking-horse','rope-swing-seat','sacristy-books','farm-porch-lantern','castle-side-lantern'])assert(highlightMasks[id]);
 assert.deepEqual(interactionGeometryInventory(),{arrows:28,targets:84});
});

test('approved sprite placements stay within forgiving interaction areas and preserve visibility',async()=>{
 const {teddyBounds,teddyAtCottage}=await import('../chapter-two.mjs');
 const {renderWorkshop}=await import('../render-workshop.mjs');
 const contained=(outer,inner)=>inner[0]>=outer[0]&&inner[1]>=outer[1]&&inner[0]+inner[2]<=outer[0]+outer[2]&&inner[1]+inner[3]<=outer[1]+outer[3];
 const app=readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 const enlarged=([x,y,w,h])=>[x-w/8,y-h/8,w*1.25,h*1.25];
 for(const [room,id] of [['cemetery-entrance','toe'],['cottage-rear','rib']]){
  const s=fixture(room,2), source=app.match(new RegExp(id+':\\[([\\d.,]+)\\]'))[1].split(',').map(Number);
  assert(contained(interactionBounds(s,id,chapterTwoTargets(room)[id][1]),enlarged(source)),id);
  assert(interaction(s,id,'hand'));s.acquired.push(id);assert.equal(interaction(s,id,'hand'),null);
  assert(!interactionHighlight(room,id).highlight);
 }
 const cat=fixture('cottage-interior',2);
 assert(contained(interactionBounds(cat,'teddy',teddyBounds),teddyBounds));assert(teddyAtCottage(cat));cat.found.push('undertaker');assert(!teddyAtCottage(cat));
 const stage=fixture('marionette-stage',5);
 for(const id of ['stage-teddy','prop-chain','winding-crank']){
  const calls=[];renderWorkshop(stage,(art,bounds)=>calls.push({art,bounds}),false,null);
  const sprite=calls.find(p=>p.art==='item-'+id);assert(sprite);
  assert(contained(interactionBounds(stage,id,workshopBounds(stage,id)),sprite.bounds),id);
  if(id==='stage-teddy')assert(!interactionHighlight(stage.room,id).highlight);else assert(interactionHighlight(stage.room,id).art.includes(sprite.art));
  stage.acquired.push(id);assert(!workshopTargetVisible(stage,id));
 }
 const den=fixture('six-den',6,{castle:{gameplayVersion:2,retired:true}});
 const key=castleSceneProps(den).find(p=>p.art==='six-item-bedroom-key');
 assert(key.style.includes('castle-bedroom-key'));
 assert(contained(interactionBounds(den,'six-bedroom-key',key.bounds),key.bounds));
 den.acquired.push('six-bedroom-key');assert(!castleSceneProps(den).some(p=>p.art===key.art));
 const gate=fixture('factory-gate',5,{workshop:{crossing:'web'}}),calls=[];
 renderWorkshop(gate,(art,bounds)=>calls.push({art,bounds}),false,null);
 assert.deepEqual(calls.find(p=>p.art==='five-web').bounds,[35.5,20,28,68]);
 gate.story.workshop.crossing='vines';calls.length=0;renderWorkshop(gate,(art,bounds)=>calls.push({art,bounds}),false,null);
 assert.deepEqual(calls.find(p=>p.art==='five-overgrowth').bounds,[38,25,23,64]);
});
