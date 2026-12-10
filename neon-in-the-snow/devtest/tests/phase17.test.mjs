import assert from 'node:assert/strict';
import test from 'node:test';
import {fresh,load,serialize} from '../state.mjs';
import {validateCloudState} from '../cloud-state.mjs';
import {items} from '../data/items.mjs?v=pixel-prototype-1';
import {stock,purchase,receive,eligible,offer,previewHaggle,purchasePrice,dailySpecial} from '../economy.mjs';
import {rules,cleanKeys,roomState,capacity,assessment,resolveDay,nextDay,arrivals,recruit,population} from '../campaign.mjs';
import {changeRecreation,useMerchandise,startWork,removeFurnishing} from '../work.mjs';
import {placePosition} from '../placement.mjs';
import {quantity} from '../restoration.mjs';
import {roomRecreation} from '../recreation.mjs';
import {claimSample} from '../samples.mjs';

const reload=s=>load({getItem:()=>validateCloudState(JSON.parse(serialize(s)))});
const clean=(s,id)=>Object.assign(roomState(s,id).done,Object.fromEntries(cleanKeys.map(key=>[key,true])));
const shop=(location)=>({...fresh(),era:'past',inside:true,location,cash:100000});

test('shared stock, ice cream rotation and watch specialist prices',()=>{
 const prices={
  211:{'game-console':15000,'game-cartridge':3000},
  202:{'color-tv':20000},
  212:{baseball:300,'baseball-bat':1100,'baseball-set':2000},
  207:{baseball:300,'baseball-bat':1100,'baseball-set':2000,basketball:1200,football:1000},
  213:{'model-car':700,'model-airplane':1000,'model-train':6000,'model-ship':1700,'miniature-building':2000,glue:250,sandpaper:150,'craft-knife':400,'model-tools':1000},
  214:{'sewing-kit':600,fabric:400,yarn:250,'craft-kit':1300,easel:2500,glue:250,'craft-knife':400,'knitting-kit':900},
  215:{blanket:1000,'stuffed-animal':500,'childrens-storybook':300},
  216:{'home-computer':25000,'computer-software':2500,'computer-desk':5000,'dot-matrix-printer':15000,'floppy-disks':1000},
  217:{waterbed:15000},
  219:{'greeting-card':150,'gift-basket':900,'stuffed-animal':500,'decorative-figurine':1000,'snow-globe':1000,'novelty-lamp':1900}
 };
 for(const [location,expected] of Object.entries(prices)){
  const listed=stock(shop(location));
  for(const [id,price] of Object.entries(expected)){
   assert.ok(listed.includes(items[id]),location+' '+id);
   assert.equal(items[id].price,price);
  }
 }
 const ice=shop('218');
 assert.deepEqual(stock(ice).map(i=>i.price),[100,150,150,150,250,350]);
 const special=dailySpecial(ice);
 const quote=purchasePrice(ice,items[special]);
 assert.ok(quote<items[special].price);
 assert.equal(quote%50,0);
 const treat=items[special];
 assert.match(purchase(ice,special,3),/^Purchased/);
 assert.equal(ice.cash,100000-3*quote);
 assert.equal(quantity(ice,special),0);
 assert.equal(ice.phase.dailyHappiness,(treat.temporaryHappiness||0)*3);
 assert.equal(quantity(ice,'food'),(treat.meal?.food||0)*3);
 assert.equal(quantity(ice,'water'),(treat.meal?.water||0)*3);
 assert.equal(dailySpecial(reload(ice)),special);
 assert.match(claimSample(ice),/sample collected/);
 assert.equal(claimSample(ice),false);
 const watches=shop('220');
 assert.deepEqual(stock(watches),[]);
 for(const [id,paid] of [['wristwatch',650],['pocket-watch',1150]]){
  receive(watches,id);
  const entry=watches.inventory.at(-1);
  assert.equal(eligible(watches,entry),true);
  assert.equal(offer(entry,watches),paid);
  assert.equal(previewHaggle(watches,entry.uid),null);
 }
});

test('all recreational consumables use one item and zero minutes, including recovered placements',()=>{
 let s=fresh();
 roomState(s,'food').recreation={'model-car':1,'craft-kit':1};
 s=reload(s);
 assert.equal(quantity(s,'model-car'),1);
 for(const item of Object.values(items).filter(i=>i.temporaryHappiness&&!i.meal)){
  if(!quantity(s,item.id))receive(s,item.id);
  const before=s.phase.dailyHappiness||0;
  const time=s.phase.minute;
  assert.match(useMerchandise(s,item.id),/Happiness today/);
  assert.equal(s.phase.minute,time);
  assert.equal(quantity(s,item.id),0);
  assert.equal(useMerchandise(s,item.id),false);
  assert.equal(s.phase.dailyHappiness,before+item.temporaryHappiness);
  s=reload(s);
  assert.equal(quantity(s,item.id),0);
 }
 s.phase.workers.Frank={name:'Frank',profession:'Electrician',shortages:{}};
 receive(s,'plumbing-guide');
 assert.match(startWork(s,'food','study:plumbing-guide',{name:'Frank'}),/assigned/);
 assert.equal(s.phase.workers.Frank.job.left,90);
 s.phase.minute=rules.end;
 resolveDay(s);
 nextDay(s);
 assert.equal(s.phase.dailyHappiness,0);
});

test('waterbed installs in the arcade, survives recovery, and never refunds Water',()=>{
 let s={...shop('217'),cash:30000};
 assert.match(purchase(s,'waterbed',1),/^Purchased/);
 Object.assign(s,{era:'future',location:'arcade'});
 clean(s,'arcade');
 receive(s,'water',9);
 assert.match(startWork(s,'arcade','install:waterbed'),/Missing 1 water/);
 assert.equal(quantity(s,'waterbed'),1);
 assert.equal(quantity(s,'water'),9);
 receive(s,'water',1);
 assert.match(startWork(s,'arcade','install:waterbed',{position:{x:.4,y:.85}}),/Install Waterbed complete/);
 assert.equal(quantity(s,'water'),0);
 assert.equal(capacity(s,'arcade').shelter,2);
 assert.equal(capacity(s,'arcade').happiness,3);
 assert.equal(capacity(s,'arcade').warmth,0);
 assert.equal(placePosition(s,'arcade',0,{x:.6,y:.85}),true);
 s=reload(s);
 assert.equal(roomState(s,'arcade').placements[0].x,.6);
 assert.equal(capacity(s,'arcade').shelter,2);
 assert.equal(quantity(s,'waterbed'),0);
 assert.equal(removeFurnishing(s,'arcade','waterbed',0),true);
 assert.equal(removeFurnishing(s,'arcade','waterbed',0),false);
 assert.equal(capacity(s,'arcade').shelter,0);
 assert.equal(quantity(s,'waterbed'),1);
 assert.equal(quantity(s,'water'),0);
 s.location='101';
 clean(s,'101');
 assert.match(startWork(s,'101','install:waterbed'),/Missing 10 water/);
 receive(s,'water',10);
 assert.match(startWork(s,'101','install:waterbed'),/Install Waterbed complete/);
 assert.equal(capacity(s,'101').shelter,2);
 assert.equal(capacity(s,'arcade').shelter,0);
 assert.equal(quantity(s,'water'),0);
});

test('family recruitment and standard community Bedding survive recovery without room assignments',()=>{
 let s={...fresh(),location:'101',inside:true,points:550};
 arrivals(s);
 assert.equal(recruit(s,'Theo',true),false);
 assert.equal(recruit(s,'Mia',false),true);
 assert.equal(recruit(s,'Margaret',true),true);
 assert.equal(population(s),2);
 assert.equal(startWork(s,'101','scout',{name:'Lucy'}),'That worker is unavailable.');
 clean(s,'101');
 receive(s,'double-bag');
 startWork(s,'101','install:double-bag');
 s=reload(s);
 assert.equal(s.phase.workers.Margaret.child,'Lucy');
 assert.equal(s.phase.workers.Margaret.childAge,15);
 assert.equal(s.phase.workers.Margaret.room,undefined);
 assert.equal(assessment(s).provided.shelter,2);
 receive(s,'food',3);
 receive(s,'water',3);
 s.phase.minute=rules.end;
 resolveDay(s);
 assert.equal(quantity(s,'food'),1);
 assert.equal(quantity(s,'water'),1);
});

test('power, media and room placement gate new ongoing recreation and powered bedding',()=>{
 const s={...fresh(),location:'101',inside:true};
 clean(s,'101');
 clean(s,'102');
 const put=id=>{receive(s,id);assert.match(changeRecreation(s,s.location,id,true),/Placement complete/);};
 const points=id=>roomRecreation(s,'101').find(e=>e.item.id===id)?.points;
 for(const id of ['home-computer','model-train','novelty-lamp'])put(id);
 receive(s,'waterbed');
 receive(s,'water',10);
 startWork(s,'101','install:waterbed');
 assert.equal(capacity(s,'101').warmth,0);
 assert.equal(points('model-train'),0);
 assert.equal(points('novelty-lamp'),0);
 roomState(s,'101').done.electrical=true;
 receive(s,'fuel');
 s.phase.generators={west1:{enabled:true}};
 assert.equal(capacity(s,'101').warmth,1);
 assert.equal(points('model-train'),4);
 assert.equal(points('novelty-lamp'),2);
 assert.equal(points('home-computer'),0);
 s.location='102';put('computer-software');
 assert.equal(points('home-computer'),0);
 s.location='101';put('computer-software');
 assert.equal(points('home-computer'),5);
 assert.equal(points('computer-software'),1);
 changeRecreation(s,'101','home-computer',false);
 assert.equal(points('computer-software'),0);
});

test('all 32 survivors are still recruitable and Lucy uses the seven shared resources',()=>{
 const s={...fresh(),location:'101',inside:true,points:10000};
 arrivals(s);
 const names=s.phase.offers.slice(0,30).flatMap(({name,child})=>child?[name,child]:[name]);
 assert.equal(names.length,32);
 assert.equal(new Set(names).size,32);
 const offer=s.phase.offers.find(({name})=>name==='Margaret');
 assert.deepEqual([offer.child,offer.childStage,offer.childAge],['Lucy','teen',15]);
 assert.match(offer.description,/daughter Lucy, 15/);
 assert.equal(recruit(s,'Margaret',true),true);
 clean(s,'101');
 receive(s,'double-bag');
 assert.match(startWork(s,'101','install:double-bag'),/Install Double Sleeping Bag complete/);
 const result=assessment(s);
 assert.equal(result.provided.shelter,2);
 assert.deepEqual(Object.keys(result.provided).sort(),['food','happiness','hygiene','security','shelter','warmth','water']);
 assert.equal(result.people.find(person=>person.name==='Lucy').reasons.shelter,undefined);
 assert.equal(Object.hasOwn(items,'crib'),false);
 assert.equal(Object.hasOwn(items,'baby-blanket'),false);
 assert.equal(stock(shop('215')).some(item=>item.id==='crib'||item.id==='baby-blanket'),false);
});
