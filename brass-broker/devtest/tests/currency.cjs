const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}


group('10x economic constants, fine whole-pound pricing, all catalog values',()=>{
 assert.equal(r('s.cash'),2000);assert.equal(r('rent()'),150);assert.equal(r('fee()'),150);
 assert.deepEqual(j('shops.map(x=>[x.rent,x.fee,x.unlock.cash,x.unlock.level])'),[[150,0,0,1],[450,2500,7500,5],[750,7500,25000,10]]);
 assert.equal(r('lookup("watch").lo'),400);assert.deepEqual(j('AUCTION.openings'),[100,150,200]);assert.equal(r('ESTATE.increment'),100);
 assert.equal(r('resaleValue(411,2,0)'),10);assert.equal(r('resaleValue(450,2,0)'),11);
});
group('legacy live seller, protected inventory, ledger and accounting migrate exactly once',()=>{
 reset(88);
 r("s.shop='shop-2';s.cash=12340;s.xp=270;s.day=4;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();s.stock=[makeInstance(lookup('watch'))];s.stock[0].paid=400;s.prize=makeInstance(lookup('vase'));s.backroom=[makeInstance(lookup('ring'))];s.visit=sellerQuote(person(),makeInstance(lookup('spyglass')));s.phase='buy';s.visit.item.appraised=true;s.visit.counter=300;s.cash=12340;s.revenue=660;s.cost=400;s.testFees=150;s.expenses=450;s.ledger=['Day 4 · 8:00 AM · Sold for £660 (−£100 margin).'];render()");
 // Construct genuine pre-revision equivalent: all monetary fields are exactly 1/10 of the reference.
 const legacy=state();delete legacy.currencyScale;
 const down=(o,keys)=>{if(o)for(const k of keys)if(typeof o[k]==='number')o[k]=Math.round(o[k]/10)};
 const it=x=>down(x,['base','value','paid']);down(legacy,['cash','revenue','cost','testFees','expenses']);for(const x of [...legacy.stock,...legacy.backroom,legacy.prize,legacy.visit.item])it(x);
 down(legacy.visit,['ask','min','counter','perceived']);legacy.ledger=['Day 4 · 8:00 AM · Sold for £66 (−£10 margin).'];
 storage.set('llw.brassbroker.phase1.v2',JSON.stringify(legacy));({context,els}=load());
 const a=state();assert.equal(a.currencyScale,10);assert.equal(a.cash,12340);assert.equal(a.expenses,450);assert.equal(a.xp,270);assert.equal(a.stock[0].uid,legacy.stock[0].uid);assert.equal(a.visit.item.appraised,true);assert.equal(a.visit.ask,legacy.visit.ask*10);assert.equal(a.visit.item.value,legacy.visit.item.value*10);assert.equal(a.ledger[0],'Day 4 · 8:00 AM · Sold for £660 (−£100 margin).');
 assert.equal(storage.get('llw.brassbroker.phase1.v2.pre-currency-10'),JSON.stringify(legacy));({context,els}=load());assert.deepEqual(state(),a);
});
group('migration includes live buyer, auction contents, receipts, restoration transactions',()=>{
 const converted=j(`migrateCurrency({version:2, cash:200, cost:40, revenue:30, testFees:15, expenses:15, xp:42, nextId:10, visit:{kind:'market',opening:4,max:6,counter:5,perceived:4.5,uid:'item-1'}, auctions:[{day:5,lots:[{opening:10,bid:20,ceiling:15,paid:0,contents:[{uid:'item-3',base:60,value:2,paid:0}],parts:[{uid:'item-4',base:100,value:100,paid:0}],partReceipts:[{id:'part_orrery_arm',uid:'item-5',paid:15}]}]}],restoration:{parts:{x:{uid:'item-6',base:120,value:120,paid:60}},completed:{z:{paid:100,value:1000,soldPrice:2000,item:null}},seen:{x:1}},ledger:['Paid £15']})`);
 assert.equal(converted.cash,2000);assert.equal(converted.xp,42);assert.equal(converted.nextId,10);assert.equal(converted.visit.perceived,45);assert.equal(converted.visit.counter,50);assert.equal(converted.auctions[0].lots[0].bid,200);assert.equal(converted.auctions[0].lots[0].contents[0].value,20);assert.equal(converted.auctions[0].lots[0].partReceipts[0].paid,150);assert.equal(converted.restoration.parts.x.paid,600);assert.equal(converted.restoration.completed.z.soldPrice,20000);assert.equal(converted.restoration.seen.x,1);assert.deepEqual(j('migrateCurrency('+JSON.stringify(converted)+')'),converted);
});
