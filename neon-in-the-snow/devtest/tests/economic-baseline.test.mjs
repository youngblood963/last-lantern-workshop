import test from 'node:test';
import assert from 'node:assert/strict';
import {items,buyers,salvageDistribution,restaurantMenus,specialRestaurants} from '../data/items.mjs';
import {scouted} from '../campaign.mjs';
import {fresh,load,serialize} from '../state.mjs';
import {bulkSaleQuote,dailySpecial,eligible,money,offer,previewHaggle,purchase,purchasePrice,receive,sell,sellQuantity,salvageListings} from '../economy.mjs';

test('all retail prices, bundles, and restaurant specials settle on half-dollar increments',()=>{
 for(const item of Object.values(items))assert.equal((item.price||0)%50,0,item.id);
 for(const [id,total] of [['food-bundle',450],['water-bundle',400],['tube-pack',3050]]){
  const item=items[id];
  assert.equal(item.price,total);
  assert.ok(item.price<items[item.product].price*item.size);
  const state={...fresh(),era:'past',inside:true,location:item.shop,cash:5007};
  assert.match(purchase(state,id,1),/^Purchased/);
  assert.equal(state.cash,5007-total);
  assert.equal(state.inventory[0].quantity,item.size);
 }
 for(const shop of specialRestaurants)for(let day=1;day<=6;day++){
  const state={...fresh(),location:shop,day};
  const special=items[dailySpecial(state)];
  const quoted=purchasePrice(state,special);
  assert.equal(quoted%50,0);
  assert.ok(quoted>0&&quoted<special.price);
 }
 for(const shop of Object.keys(restaurantMenus)){
  const [main,sidePair,drinkPair,combo,drink]=Array.from({length:5},(_,index)=>items[shop+'-meal-'+index].price);
  assert.ok(drinkPair<main+drink,shop);
  assert.ok(combo<sidePair+drink,shop);
 }
 assert.ok(items['popcorn-combo'].price<items.popcorn.price+items['burger-meal-4'].price);
});

test('pawn valuation and every deterministic salvage bucket preserve the intended separate catalogs',()=>{
 const values={wristwatch:500,'pocket-watch':900,bracelet:800,camera:1800,record:700,coins:1600,
  'wedding-band':2000,guitar:3000,'baseball-cards':1200,necklace:4500,'diamond-ring':6500,
  'rare-instrument':12000,'salvaged-comic':900};
 for(const [id,value] of Object.entries(values))assert.equal(items[id].resale,value);
 assert.equal(salvageDistribution.flatMap(tier=>tier.items).length,39);
 const state={...fresh(),era:'past',inside:true,location:'107'};
 const counts={};
 for(let bucket=0;bucket<1000;bucket++){
  const known=Object.values(state.phase.dockStorage||{}).reduce((n,q)=>n+q,0);
  const description=scouted(state,()=>(bucket+.5)/1000);
  const tier=salvageDistribution.find(tier=>tier.items.some(item=>description.startsWith('returned from scavenging with '+item.name+' ×')));
  counts[tier.rarity]=(counts[tier.rarity]||0)+1;
  assert.equal(Object.values(state.phase.dockStorage).reduce((n,q)=>n+q,0),known+1);
 }
 assert.deepEqual(counts,{Common:500,Uncommon:300,Rare:150,Exceptional:50});
 for(const id of Object.keys(values)){
  receive(state,id);
  const entry=state.inventory.at(-1);
  for(const roll of [.149,.15,.65])assert.equal(previewHaggle(state,entry.uid,()=>roll).value%50,0);
  for(const location of Object.keys(buyers)){
   const specialist={...state,location};
   if(location!=='107'&&eligible(specialist,entry))assert.equal(offer(entry,specialist)%50,0);
  }
 }
 assert.equal(bulkSaleQuote(state).total,36400);
 receive(state,'blanket');
 assert.equal(salvageListings(state).some(row=>row.item.id==='blanket'),false);
 assert.match(sellQuantity(state,'blanket',1),/unavailable|no longer available/);

});

test('legacy cash and stored offer cents survive reload while new settlement uses half-dollars',()=>{
 const state={...fresh(),era:'past',inside:true,location:'107',cash:1237};
 receive(state,'camera');
 state.inventory[0].offer=5625;
 const reloaded=load({getItem:()=>serialize(state)});
 assert.equal(reloaded.cash,1237);
 assert.equal(reloaded.inventory[0].offer,5625);
 assert.equal(previewHaggle(reloaded,reloaded.inventory[0].uid),null);
 assert.equal(offer(reloaded.inventory[0],reloaded),5650);
 assert.match(sell(reloaded,reloaded.inventory[0].uid),/\$56\.50/);
 assert.equal(money(reloaded.cash),'$68.87');
});

test('each permanent janitorial tool provides one Hygiene per day across reloads',async()=>{
 const {assessment,nextDay}=await import('../campaign.mjs');
 let state=fresh();
 receive(state,'broom-dustpan',2);
 receive(state,'mop-bucket');
 receive(state,'scrub-brush');
 assert.equal(assessment(state).stock.hygiene,3);
 state=load({getItem:()=>serialize(state)});
 assert.equal(assessment(state).stock.hygiene,3);
 state.phase.minute=1320;
 const {resolveDay}=await import('../campaign.mjs');
 resolveDay(state);
 assert.equal(nextDay(state),true);
 assert.equal(assessment(state).stock.hygiene,3);
});
