const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}



function allOwned(from='rusty-cog'){
 reset(92);r(`s.cash=500000;ensureEmpire();for(const d of businessDefs){const b=s.empire.businesses[d.id];b.owner='player';b.status='idle';b.cash=5000;b.openingCapital=5000;b.revenue=b.cost=b.expenses=b.allocated=b.withdrawn=0;b.rep=20+d.district*20;b.employee=null;b.stock=[];b.backroom=[];b.favorites=[]}s.empire.active='${from}';s.empire.businesses['${from}'].status='managed';s.shop=businessDef('${from}').tier;s.rep=45;s.stock=[];s.backroom=[];s.prize=null;delete s.prize2;delete s.prize3;s.day=1;s.liquidator={anchor:1,seed:1,day:1,offers:{}};s.served=0;Object.assign(s,newDaySchedule(s.shop,s.rep,null,s));openVisit();render()`)
}
function closeWithoutTrades(){r("s.served=s.order.length;s.minute=dayClosing(s);s.phase='closed';s.visit=null;delete s.shopInvitation;s.closingRelocation=false;settleDistrictDay(s.served,null);render()")}
const ids=['rusty-cog','iron-exchange','shop-2','brass-emporium','shop-3','imperial-cabinet']
group('every ordered management transfer (30), exact capital, identity, employee XP, reputation and reload',()=>{
 for(const from of ids)for(const to of ids)if(from!==to){
  allOwned(from);r(`s.empire.businesses['${to}'].employee={kind:'experienced',xp:630};s.empire.businesses['${to}'].status='operating';s.empire.businesses['${to}'].workingCapital=5000;s.empire.businesses['${to}'].backroom=[makeInstance(lookup('watch'))];s.stock=[makeInstance(lookup('compass'))]`)
  const stock=j('s.stock[0]'),remote=j(`s.empire.businesses['${to}'].backroom[0]`),startCash=r('s.cash'),rep=r(`s.empire.businesses['${to}'].rep`)
  yes(`queueBusiness('${to}','reassign')`);assert.equal(r('s.cash'),startCash);yes('valid(s)');({context,els}=load());yes('valid(s)');assert.equal(r('s.empire.nextActive'),to);
  // Simulate closing marker without trading, so exact transition conservation can be isolated.
  r("s.served=s.order.length;s.minute=dayClosing(s);s.phase='closed';s.visit=null;s.evening={day:s.day,move:false};s.empire.lastDay=s.day")
  yes('startNextBusinessDay()');assert.equal(r('s.empire.active'),to);
  assert.equal(r('s.cash'),startCash);assert.equal(r(`s.empire.businesses['${to}'].cash`),5000);assert.equal(r(`s.empire.businesses['${from}'].cash`),5000);
  assert.deepEqual(j(`s.empire.businesses['${from}'].employee`),{kind:'experienced',xp:630});assert.equal(r(`s.empire.businesses['${from}'].status`),'operating');assert.equal(r('s.rep'),rep);
  assert.deepEqual(j(`s.empire.businesses['${from}'].stock[0]`),stock);assert.deepEqual(j('s.backroom[0]'),remote);yes('valid(s)');({context,els}=load());yes('valid(s)');
 }
})
group('schedule change and cancel, hire immediately, preserve funded balances and automatic next-day operations',()=>{
 allOwned('iron-exchange');yes('queueBusiness("shop-3","hire","master")');yes('queueBusiness("shop-2","idle")');yes('cancelManagement()');assert.equal(r('s.empire.nextActive'),null);yes('queueBusiness("shop-3","hire","master")');
 closeWithoutTrades();yes('settleEvening()');yes('startNextBusinessDay()');assert.equal(r('currentBusinessName()'),'The Crown & Cog');assert.equal(r("s.empire.businesses['iron-exchange'].employee.kind"),'master');assert.equal(r("s.empire.businesses['iron-exchange'].status"),'operating');assert.equal(r("s.empire.businesses['iron-exchange'].cash"),5000);yes('valid(s)')
})
group('simultaneous suspension notification, minimum funding, auto resume following morning, no repeat',()=>{
 allOwned();r("for(const id of ['shop-2','shop-3']){const b=s.empire.businesses[id];b.cash=b.openingCapital=0;b.employee={kind:'apprentice',xp:150};b.status='operating'}")
 closeWithoutTrades();assert.equal(r("pendingSuspensions().length"),2);assert.equal(r("s.empire.businesses['shop-2'].status"),'suspended');
 r("suspensionDialog(true)");assert.equal(r("pendingSuspensions().every(b=>b.suspensionNotified)"),true);no('suspensionDialog()');
 const min=r("dailyBusinessCost(s.empire.businesses['shop-2'])"),cash=r('s.cash');yes('allocateBusiness("shop-2",'+min+')');assert.equal(r('s.cash'),cash-min);assert.equal(r("s.empire.businesses['shop-2'].status"),'suspended');
 yes('settleEvening()');yes('startNextBusinessDay()');assert.equal(r("s.empire.businesses['shop-2'].status"),'operating');assert.equal(r("s.empire.businesses['shop-2'].employee.xp"),150);assert.equal(r("s.empire.businesses['shop-3'].status"),'suspended');yes('valid(s)');
})
group('cross-shop sale from shelf/backroom, full active inventory, exact paid cost and one credit; no protected or fake stock sale',()=>{
 for(const id of ids.slice(1))for(const loc of ['stock','backroom']){
 allOwned();r("random=()=>0;s.stock=[];s.backroom=[]");yes('newCommission()');
 r(`const c=activeCommission();c.premium=175;const b=s.empire.businesses['${id}'];const x=makeInstance(lookup(c.itemId));Object.assign(x,{auth:2,value:2000,paid:900});b.${loc}.push(x);const fake=makeInstance(lookup(c.itemId));Object.assign(fake,{auth:0,paid:100});b.${loc}.push(fake);b.favorites=[makeInstance(lookup(c.itemId))];s.stock=Array.from({length:capacity()},()=>makeInstance(lookup('compass')));s.backroom=Array.from({length:backroomCapacity()},()=>makeInstance(lookup('compass')));save()`);
 const item=j(`s.empire.businesses['${id}'].${loc}[0]`),fake=j(`s.empire.businesses['${id}'].${loc}[1]`),fav=j(`s.empire.businesses['${id}'].favorites[0]`),before=state(),slot=r('s.served');
 assert.equal(r('empireCommissionItems(activeCommission()).length'),2);r('commissionSearchDialog()');assert.equal(r('s.served'),slot);no(`remoteCommissionSale('${id}','${fake.uid}',1)`);no(`remoteCommissionSale('${id}','${fav.uid}',3500)`);no(`remoteCommissionSale('${id}','${item.uid}',3499)`);yes(`remoteCommissionSale('${id}','${item.uid}',3500)`);assert.equal(r('s.cash'),before.cash+3500);assert.equal(r('s.revenue'),before.revenue+3500);assert.equal(r('s.sold'),before.sold+1);assert.equal(r('s.served'),slot+1);assert.equal(r('s.cost'),before.cost);assert.equal(r(`s.empire.businesses['${id}'].cash`),before.empire.businesses[id].cash);assert.deepEqual(j(`s.empire.businesses['${id}'].${loc}`),[fake]);assert.deepEqual(j(`s.empire.businesses['${id}'].favorites[0]`),fav);no(`remoteCommissionSale('${id}','${item.uid}',3500)`);yes('valid(s)');({context,els}=load());yes('valid(s)')
 }
})
group('all six property purchases, exact single debit, rent zero with wages retained and save persistence',()=>{
 assert.deepEqual(j('businessDefs.map(d=>propertyPrice(d.id))'),[9000,9000,27000,27000,45000,45000]);
 allOwned();for(const id of ids){const cash=r('s.cash'),expenses=r('s.expenses'),price=r(`propertyPrice('${id}')`);yes(`purchaseProperty('${id}')`);no(`purchaseProperty('${id}')`);assert.equal(r('s.cash'),cash-price);assert.equal(r('s.expenses'),expenses+price);assert.equal(r(`businessRent(s.empire.businesses['${id}'])`),0);assert.equal(r(`dailyBusinessCost(s.empire.businesses['${id}'],{kind:'master'})`),300)}
 assert.equal(r('rent()'),0);yes('valid(s)');({context,els}=load());yes('valid(s)');assert.equal(r('rent()'),0);
})
group('owned premises eliminate actual rent settlement and staff payroll still settles once',()=>{
 allOwned();yes('purchaseProperty("rusty-cog")');yes('purchaseProperty("shop-2")');
 r("const b=s.empire.businesses['shop-2'];b.employee={kind:'experienced',xp:300};b.workingCapital=b.cash;b.status='operating';b.trafficDay=s.day;b.trafficUsed=0;b.trafficLimit=0")
 const before=r("s.empire.businesses['shop-2'].cash"),expenses=r("s.empire.businesses['shop-2'].expenses");r("simulateBusinessDay(s.empire.businesses['shop-2'],0)");assert.equal(r("s.empire.businesses['shop-2'].cash"),before-160);assert.equal(r("s.empire.businesses['shop-2'].expenses"),expenses+160);
 r("simulateBusinessDay(s.empire.businesses['shop-2'],0)");assert.equal(r("s.empire.businesses['shop-2'].cash"),before-160);
 closeWithoutTrades();const cash=r('s.cash'),expense=r('s.expenses');yes('settleEvening()');assert.equal(r('s.cash'),cash);assert.equal(r('s.expenses'),expense);yes('valid(s)')
});

group('counteroffer suggestions override appraised target without submission; adjusted buy/sell drafts persist on redraw',()=>{
 reset();setter();r("s.cash=2000;Object.assign(s.visit,{ask:150,min:100});s.visit.item.appraised=true;s.visit.item.value=20;render()");const before=r('s.cash'),uid=r('s.visit.item.uid');yes('offer(95)');assert.equal(r('s.cash'),before);assert.equal(r('s.served'),0);assert.equal(r('suggestedPurchaseOffer()'),r('s.visit.counter'));const counter=r('s.visit.counter');
 const made=r("(()=>{const p=el('div');form(p,'Your offer',suggestedPurchaseOffer(),s.visit.ask,offer);return p.children[0].children[1]})()");assert.equal(made.value,String(counter));made.value='96';made.oninput();assert.equal(r("(()=>{const p=el('div');form(p,'Your offer',suggestedPurchaseOffer(),s.visit.ask,offer);return p.children[0].children[1].value})()"),'96');
 yes('offer('+counter+')');assert.equal(r('s.cash'),before-counter);assert.equal(r('s.stock[0].uid'),uid);assert.equal(r('s.served'),1);
 r("s.phase='market';s.visit={kind:'market',uid:s.stock[0].uid,opening:80,max:100,counter:null,attempts:0};render()");yes('askSale(110)');assert.equal(r('s.visit.counter'),100);const sold=r('s.cash');const input=r("(()=>{const p=el('div');form(p,'Your asking price',s.visit.counter,9999,askSale);return p.children[0].children[1]})()");assert.equal(input.value,'100');input.value='105';input.oninput();assert.equal(r("(()=>{const p=el('div');form(p,'Your asking price',s.visit.counter,9999,askSale);return p.children[0].children[1].value})()"),'105');yes('askSale(100)');assert.equal(r('s.cash'),sold+100);assert.equal(r('s.stock.length'),0);yes('valid(s)')
});
group('second-attempt compromise boundaries, neutral 40,000 trials and personality modifiers; no third offer or commission premium change',()=>{
 const rates=j(`(()=>{let seed=183;const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);return [95,90,80,79].map(price=>{const p=compromiseChance(price,100,{firm:.65},'casual',0,50);let count=0;for(let i=0;i<10000;i++)if(rng()<p)count++;return {price,p,rate:count/10000}})})()`);
 assert.deepEqual(rates.map(x=>x.p),[.7,.45,.15,0]);for(const x of rates)assert.ok(Math.abs(x.rate-x.p)<.02);console.log('COMPROMISE_RATES',JSON.stringify(rates));
 assert.ok(r("compromiseChance(95,100,{firm:.8},'expert',0,0)<compromiseChance(95,100,{firm:.4},'casual',12,100)"));
 reset();setter();r("s.visit.min=100;s.visit.ask=150;random=()=>0");yes('offer(95)');assert.equal(r('s.served'),0);yes('offer(95)');assert.equal(r('s.stock[0].paid'),95);assert.equal(r('s.served'),1);assert.ok(r("feedback.includes('Very well')"));
 r("s.phase='market';s.visit={kind:'market',uid:s.stock[0].uid,opening:80,max:100,counter:null,attempts:0};random=()=>0");yes('askSale(105)');assert.equal(r('s.served'),1);yes('askSale(105)');assert.equal(r('s.stock.length'),0);assert.equal(r('s.revenue'),105);
 reset();setter();r("s.visit.min=100;s.visit.ask=150;random=()=>.999");const penalties=r('career().negative');yes('offer(80)');yes('offer(80)');assert.equal(r('s.stock.length'),0);assert.equal(r('s.served'),1);assert.equal(r('career().negative'),penalties+1);
 reset();r("s.day=7;s.cash=5000;openVisit();chooseMerchant(true);merchantSelect(s.merchant.stock[0].item.uid);merchantSelected().ask=150;merchantSelected().min=100;merchantSelected().item.appraised=true;merchantSelected().item.value=20;random=()=>0");yes('merchantOffer(95)');assert.equal(r('merchantSelected().counter'),111);const cash=r('s.cash'),merchantUid=r('merchantSelected().item.uid');yes('merchantOffer(95)');assert.equal(r('s.cash'),cash-95);assert.ok(r("s.stock.concat(s.backroom).some(x=>x.uid==="+JSON.stringify(merchantUid)+")"));yes('valid(s)');
});
group('acquisition price plus only unpaid rent: all three rival districts, settled rent and property ownership',()=>{
 for(const id of ['iron-exchange','brass-emporium','imperial-cabinet']){
  allOwned('shop-3');r("{const b=s.empire.businesses['"+id+"'];b.owner='rival';b.status='closed';b.employee=null;s.served=s.order.length;s.minute=dayClosing(s);s.phase='closed';s.visit=null;delete s.shopInvitation;delete s.evening}");
  const q=j('acquisitionRequirements('+JSON.stringify(id)+')');assert.equal(q.reserve,750);assert.equal(q.required,q.total+750);r('s.cash='+String(q.required-1));no('acquireBusiness('+JSON.stringify(id)+')');r('s.cash='+String(q.required));yes('acquireBusiness('+JSON.stringify(id)+')');assert.equal(r('s.cash'),750)
 }
 for(const paid of [true,false]){
  allOwned('shop-3');r("{const b=s.empire.businesses['imperial-cabinet'];b.owner='rival';b.status='closed';b.employee=null;s.served=s.order.length;s.minute=dayClosing(s);s.phase='closed';s.visit=null;delete s.shopInvitation}");
  if(paid)r('s.evening={day:s.day,move:false}');else yes('purchaseProperty("shop-3")');
  const q=j('acquisitionRequirements("imperial-cabinet")');assert.equal(q.reserve,0);assert.equal(q.required,q.total);r('s.cash='+q.total);yes('acquireBusiness("imperial-cabinet")');assert.equal(r('s.cash'),0)
 }
});
group('rarity independent of appraisal, common unbadged, undiscovered journal and sealed auction remain hidden',()=>{
 for(let t=0;t<5;t++){const g=j('catalog.find(g=>g.tier==='+t+')');for(const appraised of [true,false]){const badges=r('rarityWhenKnown({id:'+JSON.stringify(g.id)+',appraised:'+appraised+'})');assert.equal(badges.length,t?1:0);if(t)assert.equal(badges[0].textContent,r('tiers['+t+'][0]'))}}
 const grand=r('rarityWhenKnown({id:grandCatalog[0].id,appraised:false})');assert.equal(grand.length,1);assert.ok(!grand[0].textContent.includes('rarity'));reset();r("s.day=3;openVisit();openAuction('timed')");const contents=j('currentLot().contents.map(x=>x.id)');assert.ok(contents.length);assert.equal(r('currentLot().revealed.length'),0);yes('valid(s)')
});

group('rival protected display geometry, every catalog item in each permitted position',()=>{
 const groups=j(`Object.entries(rivalProtectedFit).map(([r,fit])=>({r,checks:[...catalog,...grandCatalog].flatMap(g=>fit.centers.map((_,i)=>{const style={setProperty(k,v){this[k]=v}},el={style};fitRivalFavorite(el,{id:g.id},i,fit);const left=parseFloat(style.left)-fit.size/2,right=left+fit.size,bottom=100-parseFloat(style.bottom),top=bottom-fit.size*fit.ratio;return {id:g.id,i,left,right,bottom,top}}))}))`);
 assert.deepEqual(groups.map(x=>x.checks.length),[174,348,522]);
 for(const c of groups){assert.ok(c.checks.every(x=>x.top>=20&&x.bottom<85&&x.left>=12&&x.right<=88),c.r);const fit=j('rivalProtectedFit.'+c.r);assert.ok(fit.centers.every((x,i)=>!i||x-fit.centers[i-1]>fit.size));}
});
