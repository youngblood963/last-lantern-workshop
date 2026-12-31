const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}

group('Crown relocation preserves old invitation, inventory and exact settlement',()=>{
 reset(49);r("s.shop='shop-2';s.cash=25450;s.xp=450;s.shopInvitation={day:1,choice:'accepted'};Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();s.stock=[makeInstance(lookup('watch'))];s.prize=makeInstance(lookup('vase'));s.prize2=makeInstance(lookup('ring'));s.backroom=[makeInstance(lookup('compass'))];s.auctionInvitation={day:5,choice:'skip'};delete s.auctionInvitation;s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;render()");
 const old=state();assert.equal(r('canRelocate()'),true);assert.equal(old.shopInvitation.target,'shop-3');assert.equal(r('valid(s)'),true);
 yes('decideRelocation("accept")');const moved=state();assert.equal(moved.shop,'shop-3');assert.equal(moved.cash,17500);assert.equal(moved.expenses,7950);assert.deepEqual(moved.stock,old.stock);assert.deepEqual(moved.backroom,old.backroom);assert.deepEqual(moved.prize,old.prize);assert.deepEqual(moved.prize2,old.prize2);assert.equal(r('valid(s)'),true);({context,els}=load());assert.deepEqual(state(),moved);
});
group('24 distinct occupied targets, independent caps, shared storage and protected UID',()=>{
 r("s.stock=Array.from({length:20},(_,i)=>makeInstance(catalog[i])).concat(grandCatalog.slice(0,4).map(makeInstance));s.backroom=[makeInstance(lookup('grand_airship')),makeInstance(lookup('watch'))];s.phase='market';s.visit=makeBuyer(person());render()");
 assert.equal(els.get('shelf-items').children.length,20);
 for(let i=0;i<20;i++){const slot=els.get('shelf-items').children[i],point=j('crownPositions['+i+']'),pad=r('bottomPad[lookup(s.stock['+i+'].id).art]');assert.equal(slot.style.transform,'translate(-50%,-100%)');assert.ok(Math.abs(parseFloat(slot.style.top)-point.h*pad-point.y)<1e-8);assert.ok(Math.abs(parseFloat(slot.style.height)/parseFloat(slot.style.width)-1672/941)<1e-8)}
 {r("$('crown-portfolio').onclick()");assert.equal(els.get('dialog-body').children[0].children.flatMap(page=>page.children.map(card=>card.children[0])).filter(x=>x.className.includes('grand-photo occupied')).length,4);}assert.equal(r('valid(s)'),true);
 no('moveToShelf(s.backroom[0].uid)');no('moveToShelf(s.backroom[1].uid)');
 yes('moveToBackroom(s.stock[0].uid)');no('moveToShelf(s.backroom[0].uid)');yes('moveToShelf(s.backroom[1].uid)');
 const uid=r('s.stock.find(isGrand).uid');yes('keep('+JSON.stringify(uid)+',2)');assert.equal(state().prize3.uid,uid);yes('moveToShelf(s.backroom[0].uid)');no('returnPrize(2)');yes('returnPrize(2,"backroom")');
 assert.equal(r('valid(s)'),true);assert.equal(r('s.stock.filter(isGrand).length'),4);assert.equal(r('s.stock.filter(x=>!isGrand(x)).length'),20);assert.equal(r('journalPages().length'),51);r('journalDialog(25)');
});
group('Physical Tier III display case opens protected collection without changing saved UIDs',()=>{
 reset(91);r("s.shop='shop-3';s.cash=40000;s.xp=450;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();s.stock=[makeInstance(lookup('watch'))];render()");
 let display=els.get('crown-favorites').children[0];assert.equal(display.className,'crown-favorites-open');assert.equal(display.children.length,0);let old=state();display.onclick();assert.equal(els.get('dialog-title').textContent,'Personal collection');assert.deepEqual(state(),old);
 r("s.prize=makeInstance(lookup('vase'));s.prize2=makeInstance(lookup('ring'));s.prize3=makeInstance(lookup('grand_airship'));render()");
 display=els.get('crown-favorites').children[0];assert.equal(display.children.length,1);assert.equal(display.children[0].className,'crown-favorite occupied');old=state();display.onclick();assert.equal(els.get('dialog-title').textContent,'Personal collection');assert.equal(els.get('dialog-body').children[1].children.length,3);els.get('dialog-body').children[1].children[2].onclick();assert.match(els.get('dialog-body').children[2].textContent,/Protected:/);assert.deepEqual(state(),old);assert.equal(r('valid(s)'),true);
});
group('Tier III auctions persist one sealed acquisition per lot, exact debit, no repeat receipt',()=>{
 reset(201);r("s.shop='shop-3';s.cash=100000;s.xp=450;s.day=4;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render()");
 yes('chooseAuctionInvitation("attend")');assert.equal(state().auctions[0].kind,'grand');assert.ok(r('auctionToday().lots.length===4&&auctionToday().lots.slice(0,3).every(l=>l.quantity===1&&isGrand(l.contents[0]))&&auctionToday().lots[3].quantity===3&&auctionToday().lots[3].contents.every(x=>!isGrand(x))'));assert.equal(r('valid(s)'),true);const before=state();({context,els}=load());assert.deepEqual(state(),before);
 while(r('currentLot()?.id===1'))yes('raiseLot(currentLot().id,currentLot().bid)');const after=state(),lot=after.auctions[0].lots[0];assert.equal(after.cash,before.cash-lot.paid);assert.equal(after.backroom.length,1);assert.equal(after.backroom[0].uid,lot.received[0]);no('raiseLot(1,'+lot.bid+')');assert.equal(r('valid(s)'),true);
});

group('Regent alternating schedule, exact shelf-stock purchases and legacy Sovereign save',()=>{
 for(const shop of ['rusty-cog','shop-2','shop-3']){
  reset();r(`s.shop='${shop}';Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit()`);
  for(let day=1;day<=16;day++){
   r('s.day='+day);assert.equal(r('auctionScheduled()'),day%(shop==='shop-3'?2:3)===0);
   if(shop==='shop-3'&&day%2===0)assert.equal(r('auctionConfig().short'),day%4===0?'Sovereign Auction House':'Regent Merchandise Auction');
  }
 }
 reset(208);r("s.shop='shop-3';s.day=2;s.cash=100000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render()");
 assert.match(els.get('dialog-title').textContent,/Regent Merchandise Auction/);
 yes('chooseAuctionInvitation("attend")');assert.equal(r('auctionToday().kind'),'regent');assert.deepEqual(j('auctionToday().lots.map(l=>l.quantity)'),[2,3,4]);
 assert.ok(r('auctionToday().lots.every(l=>l.contents.every(x=>!isGrand(x)&&!lookup(x.id).component))'));
 assert.equal(els.get('dialog-title').textContent,'The Regent Auction Rooms');
 const before=state();assert.equal(r('valid(s)'),true);({context,els}=load());assert.deepEqual(state(),before);
 while(r('!!currentLot()')){r('currentLot().ceiling=currentLot().opening');yes('bidLot(currentLot().id,currentLot().bid,20000)');}
 const won=state();assert.equal(won.backroom.length,9);assert.equal(won.cash,before.cash-won.auctions[0].lots.reduce((n,l)=>n+l.paid,0));assert.equal(r('valid(s)'),true);
 for(const x of won.backroom)yes('moveToShelf('+JSON.stringify(x.uid)+')');
 assert.equal(r('s.stock.length'),9);assert.equal(r('s.stock.filter(isGrand).length'),0);
 ({context,els}=load());assert.equal(r('s.stock.length'),9);assert.equal(r('valid(s)'),true);
 reset(209);r("s.shop='shop-3';s.day=4;s.cash=100000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render()");
 yes('chooseAuctionInvitation("attend")');r('s.day=3;s.auctions[0].day=3;s.auctionInvitation.day=3;delete s.liquidator;render()');
 const legacy=state();assert.equal(r('valid(s)'),true);({context,els}=load());assert.deepEqual(state(),legacy);assert.equal(r('auctionConfig(auctionToday()).short'),'Sovereign Auction House');assert.equal(r('auctionEligible()'),true);
 yes('skipAuction()');assert.equal(r('valid(s)'),true);
 reset(210);r("s.shop='shop-3';s.day=6;s.cash=100000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render()");
 yes('chooseAuctionInvitation("skip")');assert.equal(r('auctionEligible()'),false);assert.equal(r('valid(s)'),true);
 let skipped=state();({context,els}=load());assert.deepEqual(state(),skipped);
 r('auctionDialog()');assert.match(els.get('dialog-body').children.map(x=>x.textContent).join(' '),/Day 8 — Sovereign Auction House/);
});

// Dedicated Tier III character identities and independent customer expertise.
require('./crown-clientele.cjs');

