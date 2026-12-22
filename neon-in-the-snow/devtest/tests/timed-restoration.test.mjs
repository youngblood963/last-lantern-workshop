import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,newCampaign,serialize,load,key,move,cross} from '../state.mjs?v=pixel-prototype-1';
import {mall,opening} from '../data/mall.mjs?v=pixel-prototype-1';
import {receive,purchase,stock as merchantStock} from '../economy.mjs?v=pixel-prototype-1';
import {quantity} from '../restoration.mjs?v=pixel-prototype-1';
import {phase,cleaned,depositScavengedSupplies} from '../campaign.mjs?v=pixel-prototype-1';
import {powered} from '../utilities.mjs?v=pixel-prototype-1';
import {repairComplete,startWork} from '../work.mjs?v=pixel-prototype-1';
import {stageOneStores} from '../stage-one.mjs';
import {project,rows,missing,progress,deliver,deliverAll,startRestoration,tickRestoration,accessible} from '../timed-restoration.mjs';
const fixture=(id='201')=>({...fresh(),intro:opening.length,era:'future',location:id,inside:true,portal:true,cash:100000});
const reload=s=>load({getItem:k=>k===key?serialize(s):null});
function stock(s,id){for(const stage of project(s,id).plan){for(const [item,n] of Object.entries(stage.materials))receive(s,item,n);for(const item of stage.tools)if(!quantity(s,item))receive(s,item);}}
test('all five stores use existing recipes, five minutes, and artwork with power gated',()=>{
 for(const id of stageOneStores){
  const s=fixture(id);stock(s,id);const p=project(s,id);assert.equal(p.plan.length,5);
  const art=mall[id].eras.future.art;assert.ok(art.interior&&art.restoration.cleaned.interior&&art.restoration.repaired.interior);
  const n=deliverAll(s,id,1000);assert.ok(n>0);assert.equal(deliverAll(s,id,1000),0);
  assert.equal(startRestoration(s,id,1000),'Restoration started.');
  tickRestoration(s,61000);assert.equal(cleaned(s,id),false);
  tickRestoration(s,121000);assert.equal(cleaned(s,id),true);assert.equal(repairComplete(s,id),false);
  tickRestoration(s,300999);assert.equal(progress(s,id,300999).complete,false);
  tickRestoration(s,301000);assert.equal(progress(s,id,301000).complete,true);
  assert.ok(repairComplete(s,id));assert.equal(powered(s,id),false);
  assert.equal(s.timedRestoration.active,null);assert.equal(deliverAll(s,id,301000),0);
  const points=s.points;tickRestoration(s,901000);assert.equal(s.points,points);
 }
});
test('partial delivery pauses at boundary, persists, and resumes without time credit or double spending',()=>{
 let s=fixture();receive(s,'work-gloves');receive(s,'garbage-bag',2);
 assert.equal(deliver(s,'201',0,'garbage-bag',2,1000),false);
 assert.equal(deliver(s,'201',0,'garbage-bag',1,1000),true);
 assert.equal(quantity(s,'garbage-bag'),1);
 assert.equal(startRestoration(s,'201',1000),'Restoration started.');
 tickRestoration(s,31000);s=reload(s);
 tickRestoration(s,121000);assert.equal(progress(s,'201',121000).remaining,240);
 assert.equal(progress(s,'201',121000).running,false);
 assert.deepEqual(missing(s,project(s,'201')).map(r=>r.item),['remover','cleaning']);
 receive(s,'remover');assert.equal(deliverAll(s,'201',130000),1);
 assert.equal(progress(s,'201',200000).running,false);
 receive(s,'cleaning');assert.ok(deliver(s,'201',1,'cleaning',1,200000));
 assert.equal(progress(s,'201',200000).running,true);
 tickRestoration(s,259999);assert.equal(cleaned(s,'201'),false);
 tickRestoration(s,260000);assert.equal(cleaned(s,'201'),true);
 assert.equal(quantity(s,'remover'),0);assert.equal(quantity(s,'cleaning'),0);assert.equal(rows(s,'201',1)[0].delivered,1);
});
test('one active storefront; another can prepare materials; purchases enter inventory and timer runs in 1986',()=>{
 let s=fixture();stock(s,'201');deliverAll(s,'201',1000);startRestoration(s,'201',1000);
 s.location='202';stock(s,'202');assert.ok(deliverAll(s,'202',2000));assert.match(startRestoration(s,'202',2000),/current restoration/);
 s.location='storage';s.inside=false;assert.ok(cross(s));assert.equal(s.era,'past');
 s.location='supermarket';s.inside=true;const before=quantity(s,'garbage-bag');assert.match(purchase(s,'garbage-bag-pack',1),/Purchased/);assert.ok(quantity(s,'garbage-bag')>before);
 depositScavengedSupplies(s,'fuel',2);assert.equal(quantity(s,'fuel'),2);assert.equal(s.phase.dockStorage,undefined);
 s=reload(s);tickRestoration(s,301000);assert.ok(progress(s,'201',301000).complete);
 s.location='storage';assert.ok(cross(s));assert.equal(s.era,'future');s.location='202';s.inside=true;assert.equal(startRestoration(s,'202',301000),'Restoration started.');
});
test('invalid destinations, repeated requests and manual work cannot bypass restoration',()=>{
 const s=fixture('201');assert.equal(accessible(s,'206'),false);assert.equal(deliver(s,'206',0,'garbage-bag',1),false);
 assert.match(startWork(s,'201','debris'),/later restoration stage/);assert.match(startRestoration(s,'201',1000),/first stage/);
 stock(s,'201');deliverAll(s,'201',1000);startRestoration(s,'201',1000);
 tickRestoration(s,31000);tickRestoration(s,1000);assert.equal(progress(s,'201',31000).remaining,270);
 const saved=reload(s);tickRestoration(saved,61000);assert.equal(project(saved,'201').stage,1);
 assert.equal(deliver(saved,'201',0,'garbage-bag',1,61000),false);
});

test('every required material and reusable tool is purchasable in a fresh campaign',()=>{
 const s=newCampaign();s.intro=opening.length;s.era='past';s.inside=true;
 const required=new Set(stageOneStores.flatMap(id=>project(s,id).plan.flatMap(stage=>[...Object.keys(stage.materials),...stage.tools])));
 const available=new Set(Object.keys(mall).flatMap(id=>{s.location=id;return merchantStock(s).map(item=>item.product||item.id);}));
 for(const id of required)assert.ok(available.has(id),id);
});
