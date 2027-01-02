const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}


group('six establishments, independent simulated accounts, only one closing cycle, exact market share',()=>{
 reset(809);r("s.cash=20000;ensureEmpire();while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}");
 assert.equal(r('valid(s)'),true);assert.equal(r('Object.keys(s.empire.businesses).length'),6);assert.equal(r('s.empire.gazette.length'),1);
 assert.ok(r('s.empire.gazette[0].rows.every(row=>!row.total||row.stores.reduce((n,x)=>n+x.share,0)===100)'));
 assert.ok(r('businessDefs.filter(d=>!d.primary).every(d=>{const b=s.empire.businesses[d.id];return b.visits>0&&b.expenses===shopConfig(d.tier).rent&&b.cash===b.openingCapital+b.revenue-b.cost-b.expenses})'));
 const before=state();no('settleDistrictDay(s.served,null)');assert.deepEqual(state(),before);({context,els}=load());assert.deepEqual(state(),before);
});
group('rival closes from actual unpaid rent, acquisition no duplicate inventory, switch and preserve original identity',()=>{
 reset(123);r("s.cash=80000;ensureEmpire();const b=s.empire.businesses['iron-exchange'];b.cash=0;b.withdrawn=b.openingCapital;while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}");
 assert.equal(r("s.empire.businesses['iron-exchange'].status"),'closed');assert.ok(r('acquisitionQuote("iron-exchange")'));assert.equal(r('valid(s)'),true);const before=state();const price=r('acquisitionQuote("iron-exchange").total');
 yes('acquireBusiness("iron-exchange")');no('acquireBusiness("iron-exchange")');assert.equal(state().cash,before.cash-price);assert.equal(r('valid(s)'),true);
 yes('queueBusiness("iron-exchange")');yes('closeDay()');assert.equal(r('currentBusinessName()'),'The Iron Exchange');assert.equal(r('s.shop'),'rusty-cog');assert.equal(r('valid(s)'),true);assert.equal(els.get('shelf-items').children.length,6);({context,els}=load());assert.equal(r('currentBusinessName()'),'The Iron Exchange');
});
group('home protects exact UIDs and employee capital transfers reconcile',()=>{
 reset(144);r("s.cash=20000;ensureEmpire();s.stock=[makeInstance(lookup('watch'))];s.stock[0].paid=400;s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;settleDistrictDay(s.served,null);render()");
 const uid=r('s.stock[0].uid');yes('moveHome('+JSON.stringify(uid)+')');assert.equal(r('s.empire.home.collection[0].uid'),uid);assert.equal(r('s.stock.length'),0);assert.equal(r('valid(s)'),true);
 r("s.cash=10;liquidate()");assert.equal(r('s.empire.home.collection[0].uid'),uid);r('s.cash=20000');
 yes('returnHome('+JSON.stringify(uid)+')');assert.equal(r('s.backroom[0].uid'),uid);yes('moveHome('+JSON.stringify(uid)+')');
 r("s.empire.businesses['shop-2'].owner='player'");const start=state().cash;yes('allocateBusiness("shop-2",3000)');assert.equal(state().cash,start-3000);yes('hireBusiness("shop-2","apprentice")');yes('closeDay()');
 r("while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}");assert.equal(r('valid(s)'),true);assert.ok(r("s.empire.businesses['shop-2'].expenses>=530"));assert.ok(r("s.empire.businesses['shop-2'].cash>=0"));assert.equal(r('s.empire.home.collection[0].uid'),uid);yes('dismissBusiness("shop-2")');const available=r("s.empire.businesses['shop-2'].cash");if(available)yes('withdrawBusiness("shop-2",'+available+')');assert.equal(r('valid(s)'),true);
});
group('rival full layout capacities exactly 6, 12, 20 plus four portfolio positions',()=>{
 reset(519);r('ensureEmpire()');for(const [id,shop,count] of [['iron-exchange','rusty-cog',6],['brass-emporium','shop-2',12],['imperial-cabinet','shop-3',20]]){
 r(`s.empire.businesses[s.empire.active].status='idle';s.empire.active='${id}';s.empire.businesses['${id}'].owner='player';s.empire.businesses['${id}'].status='managed';s.shop='${shop}';s.stock=Array.from({length:${count}},(_,i)=>makeInstance(catalog[i]));if(s.shop==='shop-3')s.stock.push(...grandCatalog.slice(0,4).map(makeInstance));Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render()`);
 assert.equal(els.get('shelf-items').children.length,count);assert.equal(r('valid(s)'),true);if(shop==='shop-3'){r("$('crown-portfolio').onclick()");assert.equal(els.get('dialog-body').children[0].children.flatMap(page=>page.children.map(card=>card.children[0])).filter(x=>x.className.includes('grand-photo occupied')).length,4);}
 }
});
group('Sovereign rival winning lot pays actual cash and receives exact goods once',()=>{
 reset(771);r("s.shop='shop-3';s.cash=100000;s.xp=270;s.day=4;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render()");
 yes('chooseAuctionInvitation("attend")');assert.ok(r('auctionToday().lots.some(l=>l.rivalStore==="imperial-cabinet")'));assert.equal(r('valid(s)'),true);
 while(!r('currentLot()?.rivalStore'))yes('withdrawLot(currentLot().id,currentLot().bid)');
 const before=state(),lot=r('currentLot().id'),bid=r('currentLot().bid');yes('withdrawLot('+lot+','+bid+')');const after=state(),award=after.auctions[0].lots[lot-1].rivalAward;
 assert.equal(award.paid,bid);assert.equal(after.empire.businesses['imperial-cabinet'].cash,before.empire.businesses['imperial-cabinet'].cash-bid);assert.equal(after.cash,before.cash);assert.ok(award.received.every(uid=>after.empire.businesses['imperial-cabinet'].backroom.some(x=>x.uid===uid)));no('withdrawLot('+lot+','+bid+')');assert.equal(r('valid(s)'),true);({context,els}=load());assert.deepEqual(state(),after);
});
group('custom bid settles with one debit, bounded by player reserve',()=>{
 reset(172);r("s.shop='shop-3';s.cash=100000;s.day=4;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render()");yes('chooseAuctionInvitation("attend")');const before=state();
 no('bidLot(currentLot().id,currentLot().bid,s.cash,true)');assert.deepEqual(state(),before);
 no('bidLot(currentLot().id,currentLot().bid,20000,true)');assert.deepEqual(state(),before);r('currentLot().ceiling=currentLot().opening');yes('bidLot(currentLot().id,currentLot().bid,20000)');const a=state(),lot=a.auctions[0].lots[0];assert.equal(lot.status,'won');assert.equal(a.cash,before.cash-lot.paid);assert.equal(a.backroom.length,1);assert.equal(r('valid(s)'),true);
});

group('residential progression unlocks exact 4/12/24 protected capacity and each room displays its mounts',()=>{
 reset(942);r("s.shop='shop-3';s.cash=150000;s.xp=270;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();ensureEmpire();s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;render()");
 assert.deepEqual(j('residenceDefs.map(residenceCapacity)'),[4,12,24]);assert.deepEqual(j('residenceDefs.map(residenceCollectionCapacity)'),[4,14,33]);
 yes('buyResidence("townhouse")');yes('buyResidence("mansion")');no('buyResidence("mansion")');assert.equal(r('s.cash'),60000);r("s.empire.home.collection=Array.from({length:24},(_,i)=>makeInstance(i<20?catalog[i]:grandCatalog[i-20]));homeDialog(2)");assert.equal(r('valid(s)'),true);assert.equal(r('s.empire.home.collection.length'),24);
});
group('mansion uses independent visible estate pools, exact routes and safe transfers',()=>{
 reset(1974);r("s.shop='shop-3';s.cash=150000;s.xp=300;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();ensureEmpire();s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;render()");yes('buyResidence("mansion")');
 assert.deepEqual(j('estateDestinations.map(q=>q.capacity)'),[4,2,1,1,1]);
 assert.deepEqual(j('grandCatalog.map(g=>[g.id,estateDestination({id:g.id}).key])'),[['grand_motorcar','garage'],['grand_motorcycle','garage'],['grand_organ','gallery'],['grand_carriage','railway'],['grand_yacht','harbor'],['grand_flyer','hangar'],['grand_dirigible','hangar'],['grand_airship','hangar'],['grand_state_coach','garage'],['grand_landaulette','garage'],['grand_electric_carriage','garage'],['grand_steam_railcar','railway'],['grand_express_locomotive','railway'],['grand_steam_launch','harbor'],['grand_paddle_steamer','harbor'],['grand_aetherwing','hangar'],['grand_dragon_airship','hangar'],['grand_orchestrion','gallery']]);
 assert.equal(r("estateDestination({id:'locomotive'})"),null);
 r("var put=id=>{const x=makeInstance(lookup(id));s.backroom.push(x);return x.uid}");
 for(const id of ['grand_motorcar','grand_motorcycle','grand_carriage','grand_yacht','grand_flyer','grand_organ','automaton','clockworkdragon','gilded_harp'])yes('moveHome(put('+JSON.stringify(id)+'))');
 assert.equal(r('estateItems("gallery").length'),4);assert.equal(r('estateItems("garage").length'),2);assert.equal(r('mansionPending().length'),0);
 for(const id of ['grand_motorcar','grand_carriage','grand_yacht','grand_airship','imperial_elephant']){
  const uid=r('put('+JSON.stringify(id)+')'),before=state();assert.ok(r('homeTransferReason(s.backroom.find(x=>x.uid==='+JSON.stringify(uid)+')).includes("full")'));no('moveHome('+JSON.stringify(uid)+')');assert.deepEqual(state(),before);
 }
 r("s.backroom=[];for(let i=0;i<24;i++){const uid=put('watch');if(!moveHome(uid))throw Error('ordinary mount '+i)}");
 assert.equal(r('s.empire.home.collection.length'),33);assert.equal(r('homeRooms().flat().length'),24);assert.equal(r('valid(s)'),true);r('homeEstateDialog(0,"garage")');assert.equal(els.get('dialog-body').children[1].children.filter(x=>String(x.className).includes('estate-sprite')).length,2);
 r('homeEstateDialog(0,"gallery")');assert.equal(els.get('dialog-body').children[1].children.filter(x=>String(x.className).includes('oversized-object')||String(x.className).includes('estate-sprite')).length,4);
 const flyer=r('estateItems("hangar")[0].uid');r('s.backroom=Array.from({length:backroomCapacity()},()=>makeInstance(catalog[0]))');const before=state();no('returnHome('+JSON.stringify(flyer)+')');assert.deepEqual(state(),before);r('s.backroom.pop()');yes('returnHome('+JSON.stringify(flyer)+')');yes('moveHome(put("grand_airship"))');assert.equal(r('estateItems("hangar")[0].id'),'grand_airship');assert.equal(r('valid(s)'),true);
 r('render()');const save=state();({context,els}=load());assert.deepEqual(state(),save);
});
group('legacy mansion conflicts and townhouse upgrade preserve protected items and require explicit resolution',()=>{
 reset(1975);r("s.shop='shop-3';s.cash=150000;s.xp=300;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();ensureEmpire();s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;render()");
 yes('buyResidence("townhouse")');r("var put2=id=>{const x=makeInstance(lookup(id));s.backroom.push(x);return x.uid}");
 for(const id of ['grand_flyer','grand_dirigible','grand_airship','gilded_harp','automaton','clockworkdragon','imperial_elephant','grand_organ','watch'])yes('moveHome(put2('+JSON.stringify(id)+'))');
 const prior=j('s.empire.home.collection');yes('buyResidence("mansion")');assert.deepEqual(j('s.empire.home.collection'),prior);assert.equal(r('mansionPending().length'),3);assert.equal(r('valid(s)'),true);
 r('render()');const migrated=state();({context,els}=load());assert.deepEqual(state(),migrated);assert.equal(r('mansionPending().length'),3);
 r("mansionResolutionDialog()");assert.equal(els.get('dialog-title').textContent,'Resolve estate placements');
 r("s.backroom.push(makeInstance(lookup('watch')))");const blocked=state();no('moveHome(s.backroom.at(-1).uid)');assert.deepEqual(state(),blocked);
 const pending=j('mansionPending()');for(const x of pending)yes('returnHome('+JSON.stringify(x.uid)+')');assert.equal(r('mansionPending().length'),0);
 for(const x of prior){const copy=j('[...s.empire.home.collection,...s.backroom].find(x=>x.uid==='+JSON.stringify(x.uid)+')');assert.deepEqual(copy,x)}
 assert.equal(r('valid(s)'),true);yes('moveHome(s.backroom.find(x=>x.id==="watch").uid)');no('buyResidence("mansion")');
});
group('contextual referral consumes rival daily allowance and preserves save',()=>{
 reset(941);r("ensureEmpire();s.empire.seed=0;openVisit();render()");
 assert.equal(r('s.empire.diversions.length'),0);
 r("s.visit.kind='buy';s.phase='buy';s.visit.item=makeInstance(lookup('watch'));s.visit.ask=500;s.visit.min=250;s.visit.attempts=0;s.visit.counter=null;const oldBR=businessRng;businessRng=()=>0.1");
 assert.ok(r("!!routeDistrictCustomer(person(),'capacity',{kind:'buy',item:s.visit.item})"));
 assert.equal(r("s.empire.businesses['iron-exchange'].trafficUsed"),1);
 assert.equal(r("s.empire.businesses['iron-exchange'].visits"),1);
 assert.equal(r("routeDistrictCustomer(person(),'capacity',{kind:'buy',item:s.visit.item})"),null);
 r("businessRng=oldBR;advance();render()");const before=state();({context,els}=load());assert.deepEqual(state(),before);assert.equal(r('valid(s)'),true);
});

group('completed restorations transfer to chosen rooms, survive reload, and return safely',()=>{
 reset(712);r("s.shop='shop-3';s.cash=150000;s.xp=300;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();for(const q of restorationProjects.slice(0,6)){for(const id of q.parts)acquirePart(newPart(lookup(id)),lookup(id).lo);if(!restoreCollectible(q.id))throw Error('restore failed')}");const items=j('Object.values(s.restoration.completed).map(c=>c.item)');
 yes('authorizeRestored(restorationProjects[0].id,true)');no('moveHome(restorationProjects[0].id,0)');
 r("while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}");yes('buyResidence("mansion")');
 const cash=r('s.cash'),xp=r('s.xp');
 for(const x of items)yes('moveHome('+JSON.stringify(x.uid)+',2)');
 assert.equal(r('homeRooms()[2].length'),2);assert.equal(r('s.empire.home.collection.filter(isOversized).length'),4);assert.equal(r('homeRooms()[0].length'),0);assert.equal(r('availableRestored().length'),0);
 for(const x of items){const id=JSON.stringify(x.id),uid=JSON.stringify(x.uid);assert.deepEqual(j('s.empire.home.collection.find(x=>x.uid==='+uid+')'),x);assert.equal(r('s.restoration.completed['+id+'].item'),null);no('authorizeRestored('+id+',true)');no('restoreCollectible('+id+')')}
 assert.equal(r('s.cash'),cash);assert.equal(r('s.xp'),xp);assert.equal(r('valid(s)'),true);r('render()');const before=state();({context,els}=load());assert.deepEqual(state(),before);
 const x=items.find(x=>x.id==='rest_nightingale'),uid=JSON.stringify(x.uid),id=JSON.stringify(x.id);yes('moveHomeToRoom('+uid+',3)');assert.equal(r('homeRoomIndex('+uid+')'),3);
 r('s.backroom=Array.from({length:backroomCapacity()},()=>makeInstance(catalog[0]))');yes('returnHome('+uid+')');assert.deepEqual(j('s.restoration.completed['+id+'].item'),x);assert.equal(r('s.restoration.completed['+id+'].offered'),false);assert.equal(r('valid(s)'),true);
 yes('moveHome('+uid+',2)');assert.equal(r('valid(s)'),true);
 r('const bad=JSON.parse(JSON.stringify(s));bad.restoration.completed['+id+'].item=bad.empire.home.collection.find(x=>x.uid==='+uid+')');no('valid(bad)');
});

group('bank transfers reconcile, compound exactly once per business day and cover rent',()=>{
 reset(713);assert.equal(r('level()'),1);r('s.xp=49');assert.equal(r('level()'),1);r('s.xp=50');assert.equal(r('level()'),2);
 no('bankDeposit(2001)');no('bankDeposit(0)');no('bankDeposit(1.5)');yes('bankDeposit(1000)');assert.equal(r('s.cash'),1000);assert.equal(r('s.bank.balance'),1000);
 no('bankWithdraw(1001)');yes('bankWithdraw(100)');yes('bankDeposit(100)');assert.equal(r('s.bank.balance'),1000);
 r("while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}");yes('closeDay()');assert.equal(r('s.bank.balance'),1030);assert.equal(r('s.bank.interest'),30);assert.equal(r('s.bank.lastInterestDay'),1);const saved=state();({context,els}=load());assert.deepEqual(state(),saved);
 // Closing another day compounds once; refresh and repeated rendering have no effect.
 r("while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}");yes('closeDay()');assert.equal(r('s.bank.balance'),1060);assert.equal(r('s.bank.remainder'),180);assert.equal(r('s.bank.interest'),60);
 if(r('auctionInvitationPending()'))yes('chooseAuctionInvitation("skip")');r("while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}s.cash=0");yes('closeDay()');assert.notEqual(r('s.phase'),'end');assert.equal(r('s.bank.withdrawals'),250);assert.equal(r('valid(s)'),true);
});
group('rate change preserves already credited interest and legacy fractional carry',()=>{
 reset(714);r("s.day=2;s.bank={...newBank(2),balance:1035,deposits:1000,interest:35,remainder:45,lastInterestDay:1};save()");
 ({context,els}=load());assert.equal(r('s.bank.balance'),1035);assert.equal(r('s.bank.interest'),35);assert.equal(r('s.bank.remainder'),45);
 assert.equal(r('creditBankInterest()'),31);assert.equal(r('s.bank.balance'),1066);assert.equal(r('s.bank.interest'),66);assert.equal(r('s.bank.remainder'),55);
 assert.equal(r('creditBankInterest()'),0);assert.equal(r('validBank(s)'),true);
});
group('staffed shops deposit only positive net surplus without transferring capital or rival funds',()=>{
 reset(719);r("ensureEmpire();s.cash=20000;s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;s.empire.businesses['shop-2'].owner='player'");yes('allocateBusiness("shop-2",3000)');yes('hireBusiness("shop-2","apprentice")');
 r("var b=s.empire.businesses['shop-2'];b.cash+=1200;b.revenue+=1200");assert.equal(r('bankShopSurplus(b,700)'),700);assert.equal(r('b.cash'),3500);assert.equal(r('b.workingCapital'),3000);assert.equal(r('s.bank.balance'),700);assert.equal(r('s.bank.shopDeposits'),700);assert.equal(r('b.withdrawn'),700);
 assert.equal(r('bankShopSurplus(b,-10)'),0);r('b.expenses+=3100;b.cash-=3100');assert.equal(r('bankShopSurplus(b,200)'),0);assert.equal(r('b.cash'),400);r('b.cash+=2500;b.revenue+=2500');assert.equal(r('bankShopSurplus(b,2500)'),0);assert.equal(r('b.cash'),2900);r('b.cash+=300;b.revenue+=300');assert.equal(r('bankShopSurplus(b,300)'),200);assert.equal(r('b.cash'),3000);assert.equal(r('valid(s)'),true);
 // Real simulated settlement is once-only, and transfers equal actual positive day cash surplus after reserved expenses.
 reset(712);r("ensureEmpire();s.cash=20000;var b=s.empire.businesses['shop-2'];b.owner='player';b.status='operating';b.employee={kind:'experienced',xp:0};b.cash=5000;b.allocated=5000;s.empire.allocated=5000;for(let i=0;i<12;i++){const x=makeInstance(lookup('watch'));x.auth=2;x.condition=3;x.value=800;x.paid=100;b.stock.push(x)}b.cost=1200;b.cash-=1200");
 const before=r('b.cash');r('settleDistrictDay(14,null)');const net=r("s.empire.gazette[0].rows[1].stores.find(x=>x.id==='shop-2').net");
 const expected=Math.min(Math.max(0,net),Math.max(0,before+net-Math.max(before,610)));assert.equal(r('s.bank.shopDeposits'),expected);assert.equal(r('b.cash'),before+net-expected);assert.equal(r('valid(s)'),true);const snapshot=state();no('settleDistrictDay(14,null)');assert.deepEqual(state(),snapshot);
});
group('legacy knowledge and bank migration preserves attained level and partial XP exactly once',()=>{
 reset(777);const old=state();old.xp=97;delete old.knowledgeScale;delete old.bank;storage.set('llw.brassbroker.phase1.v2',JSON.stringify(old));({context,els}=load());assert.equal(r('s.xp'),157);assert.equal(r('level()'),4);assert.equal(r('s.bank.balance'),0);assert.equal(r('s.knowledgeScale'),50);assert.equal(r('s.cash'),old.cash);assert.deepEqual(state().visit,old.visit);const prior=state();({context,els}=load());assert.deepEqual(state(),prior);no('valid({...s,bank:{...s.bank,balance:100}})');
});


group('oversized presentation is independent of value, capacity and favorite ownership',()=>{
 reset(944);
 assert.equal(r("merchandiseDisplay(lookup('gilded_harp'))"),'oversized');
 assert.equal(r("merchandiseDisplay(lookup('automaton'))"),'oversized');
 for(const id of ["telescope","aether","rest_rose_window","royal_singing_fountain","gilt_mirror","pneumatic_painting"])assert.equal(r('merchandiseDisplay(lookup('+JSON.stringify(id)+'))'),'oversized');
 assert.equal(r("oversizedWallMount.has('gilt_mirror')&&oversizedWallMount.has('pneumatic_painting')"),true);
 for(const id of ['ceremonial_shield', 'etched_copper_relief', 'imperial_gem_mosaic', 'marble_bust', 'mechanical_fish_tank', 'rose_medallion', 'part_rose_roundel', 'part_rose_stand', 'part_throne_linkage']){
  const g='lookup('+JSON.stringify(id)+')';
  assert.equal(r('merchandiseDisplay('+g+')'),'oversized');
  assert.equal(r('glassCaseEligible('+g+')'),false);
  assert.equal(r('photographedStock({id:'+JSON.stringify(id)+'})'),true);
 }
 for(const id of ['ceremonial_shield', 'etched_copper_relief', 'imperial_gem_mosaic', 'rose_medallion'])assert.equal(r('oversizedWallMount.has('+JSON.stringify(id)+')'),true);
 for(const id of ['marble_bust','mechanical_fish_tank','part_rose_roundel','part_rose_stand','part_throne_linkage'])assert.equal(r('oversizedWallMount.has('+JSON.stringify(id)+')'),false);
 for(const id of ['part_rose_roundel','part_rose_stand','part_throne_linkage'])assert.ok(r('lookup('+JSON.stringify(id)+').component'));
 for(const id of ['clockworkdragon', 'imperial_elephant', 'rest_orrery', 'automated_puppet_stage', 'bronze_stallion', 'marble_urn', 'silver_candelabrum', 'jeweled_reliquary', 'voss_batik_panel']){
  const g='lookup('+JSON.stringify(id)+')';
  assert.equal(r('merchandiseDisplay('+g+')'),'oversized');
  assert.equal(r('glassCaseEligible('+g+')'),false);
  assert.equal(r('photographedStock({id:'+JSON.stringify(id)+'})'),true);
 }
 assert.equal(r('oversizedMerchandise.size'),62);
 for(const id of ['clockworkdragon','imperial_elephant','bronze_stallion','marble_urn','jeweled_reliquary','marble_bust','voss_batik_panel']){
  const scene='oversizedScene(lookup('+JSON.stringify(id)+'))';
  assert.equal(r(scene+'.children[0].className'),'display-pedestal');
  assert.equal(r(scene+'.children[0].src'),'./rooms/display-pedestal.webp');
  assert.equal(r(scene+'.children[1].className'),'oversized-object pedestal-mounted');
 }
 for(const id of ['locomotive','printing_press','steam_fire_pump','ivory_folding_screen','drawbridge_model','rest_ballet','part_ballet_stage','part_orrery_base'])assert.equal(r('merchandiseDisplay(lookup('+JSON.stringify(id)+'))'),'ordinary');
 assert.equal(r("merchandiseDisplay(lookup('part_throne_base'))"),'oversized');
 assert.equal(r("merchandiseDisplay(lookup('locomotive'))"),'ordinary');
 assert.equal(r("merchandiseDisplay(lookup('grand_yacht'))"),'estate');
 for(const id of ['ring','watch','silver','cameo_necklace'])assert.equal(r('glassCaseEligible(lookup('+JSON.stringify(id)+'))'),true);
 for(const id of ['cane','umbrella','rest_clock','gilded_harp','grand_yacht','automaton'])assert.equal(r('glassCaseEligible(lookup('+JSON.stringify(id)+'))'),false);
 assert.ok(r("physicalScale(lookup('ring'))<physicalScale(lookup('cane'))"));
 r("s.stock=[makeInstance(lookup('cane'))];keep(s.stock[0].uid,0)");const favorite=state().prize;
 assert.ok(favorite);assert.equal(favorite.id,'cane');assert.equal(els.get('prize-art').className,'prize-art empty');
 r("inventoryDialog();render()");assert.deepEqual(state().prize,favorite);
 assert.equal(els.get('crown-portfolio').hidden,false);
 r("s.stock=[makeInstance(lookup('watch')),makeInstance(lookup('gilded_harp'))];shelves()");
 assert.equal(els.get('shelf-items').children[1].className,'shelf-slot empty');
 const snapshot=state();r('portfolioDialog()');assert.deepEqual(state(),snapshot);
});
require('./empire-management.cjs');


group('short on funds leaves counteroffer and final attempt intact',()=>{
 reset(42);setter('watch');r("s.cash=899;s.visit.ask=1579;s.visit.min=764;s.visit.attempts=1;s.visit.counter=890;render()");
 assert.equal(r('purchaseOfferError(900)'), 'Short on Funds');
 const before=state();no('offer(900)');assert.deepEqual(state(),before);
 assert.equal(r('purchaseOfferError(890)'),null);
 yes('offer(890)');assert.equal(r('s.cash'),9);assert.equal(r('s.served'),1);assert.equal(r('s.stock[0].paid'),890);
});

group('commission returns limited to one per business day; ready stock then oldest reminder',()=>{
 reset(42);r("s.day=4;Object.assign(s,newDaySchedule(s.shop,s.rep));s.served=0;s.minute=start;s.stock=[];s.backroom=[];var used=new Set();s.commissions=commissionPool(s.shop).slice(0,4).map((p,i)=>{const g=commissionRequests(p).find(x=>!used.has(x.id));used.add(g.id);return {customer:p.id,itemId:g.id,premium:175,createdDay:1,lastVisitDay:i===1?2:1,completedDay:null,paid:null}});openVisit()");
 // Reset the test appointment clock if opening happened to choose a returning customer.
 r("for(const [i,c] of s.commissions.entries())c.lastVisitDay=i===1?2:1;s.visit=makeSeller(allPeople.find(p=>p.id===s.order[0]));s.phase='buy';s.intents[0]='buy'");
 assert.equal(r('dueCommissions().length'),1);assert.equal(r('dueCommissions()[0].customer'),r('s.commissions[0].customer'));
 r("var ready=s.commissions[1];var piece=makeInstance(lookup(ready.itemId));piece.auth=2;piece.value=resaleValue(piece.base,piece.condition,2);s.backroom=[piece]");
 assert.equal(r('dueCommissions()[0].customer'),r('ready.customer'));
 r('beginCommissionVisit(dueCommissions()[0],true);render()');assert.equal(r('dueCommissions().length'),0);
 yes('keepCommissionOpen()');assert.equal(r('dueCommissions().length'),0);
 assert.equal(r('dueCommissions({...s,day:s.day+1})[0].customer'),r('ready.customer'));
 r('s.backroom=[]');assert.equal(r('dueCommissions({...s,day:s.day+1})[0].customer'),r('s.commissions[0].customer'));
 // A completed/cancelled return still consumes today's allowance.
 r('ready.cancelledDay=s.day');assert.equal(r('dueCommissions().length'),0);
 assert.equal(r('valid(s)'),true);
});
group('Elias £100 sourcing: next weekly visit, guaranteed genuine market price, persistence and cancellations',()=>{
 reset(42);r("s.day=7;s.cash=10000;Object.assign(s,newDaySchedule(s.shop,s.rep));s.served=0;s.minute=start;s.stock=[];s.backroom=[];s.commissions=commissionPool(s.shop).slice(0,3).map(p=>({customer:p.id,itemId:commissionRequests(p)[0].id,premium:175,createdDay:5,lastVisitDay:6,completedDay:null,paid:null}));openVisit();s.merchant={day:7,status:'visiting',stock:[],selected:null};save()");
 const first='s.commissions[0]',second='s.commissions[1]',third='s.commissions[2]';const cash=r('s.cash'),expense=r('s.expenses');
 yes('requestCommissionSource('+first+')');assert.equal(r('s.cash'),cash-100);assert.equal(r('s.expenses'),expense+100);no('requestCommissionSource('+first+')');
 no('collectCommissionSource('+first+')');assert.equal(r('valid(s)'),true);
 const order=j(first+'.sourceOrder');r('save()');({context,els}=load());assert.deepEqual(j(first+'.sourceOrder'),order);
 r('s.cash=99');const poor=state();no('requestCommissionSource('+second+')');assert.deepEqual(state(),poor);r('s.cash=10000');
 yes('requestCommissionSource('+second+')');const afterFee=r('s.cash');yes('cancelCommissionSource('+second+')');assert.equal(r('s.cash'),afterFee);assert.equal(r(second+'.sourceOrder'),undefined);
 yes('requestCommissionSource('+third+')');yes('cancelCommission('+third+'.customer,'+third+'.createdDay)');assert.equal(r(third+'.sourceOrder'),undefined);
 r("s.day=14;s.merchant={day:14,status:'visiting',stock:[],selected:null};Object.assign(s,newDaySchedule(s.shop,s.rep));s.served=0;s.minute=start;openVisit();refreshCommissionVisit();save()");
 const price=r('commissionSourcePrice('+first+')');assert.ok(price>0);r('s.cash='+(price-1));const short=state();no('collectCommissionSource('+first+')');assert.deepEqual(state(),short);r('s.cash='+(price+1000));
 r("s.stock=Array.from({length:shopConfig().capacity},()=>makeInstance(lookup('watch')));s.backroom=Array.from({length:backroomCapacity()},()=>makeInstance(lookup('watch')))");const full=state();no('collectCommissionSource('+first+')');assert.deepEqual(state(),full);r('s.stock=[];s.backroom=[];refreshCommissionVisit()');
 const before=r('s.cash'),cost=r('s.cost'),uid=r('s.nextId');yes('collectCommissionSource('+first+')');assert.equal(r('s.cash'),before-price);assert.equal(r('s.cost'),cost+price);assert.equal(r(first+'.sourceOrder'),undefined);no('collectCommissionSource('+first+')');
 assert.equal(r('[...s.stock,...s.backroom].find(x=>x.uid==="item-"+'+uid+').auth'),2);assert.equal(r('[...s.stock,...s.backroom].find(x=>x.uid==="item-"+'+uid+').paid'),price);assert.equal(r('valid(s)'),true);
});
