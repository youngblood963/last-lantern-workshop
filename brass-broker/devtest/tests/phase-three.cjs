const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log("PASS "+name)}
group('manual purchase offer survives appraisal, redraw, save/load; automated offer never rises',()=>{
 reset();setter('watch',',value:1500');r('s.visit.ask=526;s.visit.min=300;s.cash=2000;purchaseDrafts.set(s.visit,350)');yes('test()');assert.equal(r('s.visit.offerIntent'),350);assert.equal(r('suggestedPurchaseOffer()'),352);({context,els}=load());assert.equal(r('s.visit.offerIntent'),350);yes('offer(1)');assert.equal(r('s.visit.offerIntent'),undefined);assert.ok(r('s.visit.counter>0')); 
 reset();setter('watch',',value:20');r('s.visit.ask=526');yes('test()');assert.equal(r('suggestedPurchaseOffer()'),14);
});
group('fixed chest openings, overlapping quantities, public rival estimate, historical quantity version accepted',()=>{
 for(const [shop,day] of [['rusty-cog',3],['shop-2',3],['shop-3',2],['shop-3',4]]){
  reset();r(`s.shop="${shop}";s.day=${day};s.cash=20000;openVisit();openAuction('timed')`);yes('valid(s)');assert.equal(r('auctionToday().quantityVersion'),2);yes('auctionToday().lots.every((l,i)=>l.pricingVersion===1?lookup(l.catalogId).photoFile&&l.opening>=Math.round((lookup(l.catalogId).lo+lookup(l.catalogId).hi)*.05/GRAND.increment)*GRAND.increment&&l.opening<=Math.round((lookup(l.catalogId).lo+lookup(l.catalogId).hi)*.085/GRAND.increment)*GRAND.increment:l.opening===auctionConfig(auctionToday()).openings[i])');
  if(shop!=='shop-3'||day===2){r('auctionToday().quantityVersion=1;auctionToday().lots.forEach((l,i)=>{l.opening=l.bid=scaledOpening(auctionConfig(auctionToday()),i,l.quantity)})');yes('valid(s)')}
 }
});
group('merchant opens every seventh day, keeps stock and negotiation through reload; purchase exact, unique and ordinary progression',()=>{
 reset();r('s.day=7;s.cash=20000;openVisit()');yes('merchantPending()');const before=state();yes('chooseMerchant(true)');const opened=state();assert.ok(opened.merchant.stock.length>=6&&opened.merchant.stock.length<=10);yes('valid(s)');no('chooseMerchant(true)');const id=opened.merchant.stock[0].item.uid;
 yes('merchantSelect('+JSON.stringify(id)+')');r('merchantSelected().ask=500;merchantSelected().min=300;merchantSelected().offerIntent=350;save()');const fee=r('fee(merchantSelected().item)');yes('merchantAppraise()');assert.equal(r('s.cash'),before.cash-fee);assert.equal(r('merchantSelected().offerIntent'),350);yes('merchantOffer(1)');assert.equal(r('merchantSelected().offerIntent'),undefined);const counter=r('merchantSelected().counter');({context,els}=load());assert.equal(r('merchantSelected().item.uid'),id);assert.equal(r('merchantSelected().counter'),counter);yes('valid(s)');const cash=r('s.cash'),xp=r('s.xp'),served=r('s.served');yes('merchantPurchase('+counter+')');assert.equal(r('s.cash'),cash-counter);assert.equal(r('s.xp'),xp+10);assert.equal(r('s.served'),served);assert.equal(r('s.stock.filter(x=>x.uid==='+JSON.stringify(id)+').length'),1);no('merchantPurchase('+counter+')');yes('valid(s)');const bought=state();({context,els}=load());assert.deepEqual(state(),bought);yes('merchantLeave()');no('merchantPending()');no('chooseMerchant(true)');yes('valid(s)');
});
group('auction first on shared date; merchant decline optional and does not charge or advance',()=>{
 reset();r('s.day=21;s.cash=20000;openVisit()');no('merchantPending()');yes("chooseAuctionInvitation('skip')");yes('merchantPending()');let before=state();yes('chooseMerchant(false)');assert.equal(r('s.cash'),before.cash);assert.equal(r('s.served'),before.served);yes('valid(s)');no('merchantPending()');
});
