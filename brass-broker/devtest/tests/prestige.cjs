const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}
group('12 distinct approved prestige customers, separate from ordinary roster, obtainable rare+ requests',()=>{
 assert.equal(r('prestigePeople.length'),12);assert.equal(r('allPeople.length'),52);
 for(const shop of ['rusty-cog','shop-2','shop-3']){
  const chars=j('commissionPool('+JSON.stringify(shop)+')');assert.equal(chars.length,4*(['rusty-cog','shop-2','shop-3'].indexOf(shop)+1));
  for(const p of chars){assert.ok(fs.statSync(require('node:path').join(__dirname,'../prestige',p.id+'.webp')).size>1000);assert.ok(r('commissionRequests(prestigePerson('+JSON.stringify(p.id)+'),'+JSON.stringify(shop)+').length>=1'));yes('commissionRequests(prestigePerson('+JSON.stringify(p.id)+'),'+JSON.stringify(shop)+').every(g=>g.tier>=2&&auctionCatalog('+JSON.stringify(shop)+').includes(g))')}
 }
});
group('legacy saves without commissions are unchanged; active request and exact terms survive reload',()=>{
 reset();const old=state();({context,els}=load());assert.deepEqual(state(),old);
 r("random=()=>0;s.stock=[];s.backroom=[]");yes('newCommission()');assert.equal(r('person().name'),'Railway Salvager');assert.equal(r('s.visit.uid'),null);const c=j('activeCommission()');r('save()');({context,els}=load());assert.deepEqual(j('activeCommission()'),c);yes('valid(s)');assert.equal(r('s.visit.uid'),null);
 const rep=r('s.rep'),cash=r('s.cash'),slot=r('s.served');yes('acceptCommission()');delete c.accepted;assert.equal(r('s.rep'),rep);assert.equal(r('s.cash'),cash);assert.equal(r('s.served'),slot+1);assert.deepEqual(j('commissionRecords()[0]'),c);
});
group('actual genuine pricing, backroom sale, decline, same-day exclusion and accounting',()=>{
 reset(516);r("ensureEmpire();random=()=>0;s.stock=[];s.backroom=[]");yes('newCommission()');
 const c=j('activeCommission()');r("(()=>{const c=activeCommission();c.premium=200;const fake=makeInstance(lookup(c.itemId));Object.assign(fake,{auth:0,base:2000,value:50,paid:100});s.stock.push(fake);refreshCommissionVisit()})()");
 assert.equal(r('s.visit.uid'),null);no('sell(100)');
});
group('real transaction from backroom at fixed actual-value premium; counterfeit excluded and protected collectible retained',()=>{
 reset(517);r("ensureEmpire();random=()=>0;s.stock=[];s.backroom=[]");yes('newCommission()');
 r("(()=>{const c=activeCommission();c.premium=175;const g=lookup(c.itemId),fake=makeInstance(g),genuine=makeInstance(g),protectedItem=makeInstance(g);Object.assign(fake,{auth:0,condition:2,value:25,paid:10});Object.assign(genuine,{auth:2,condition:1,base:1000,value:800,paid:1400});Object.assign(protectedItem,{auth:2,condition:3,base:1000,value:1220,paid:100});s.stock.push(fake);s.backroom.push(genuine);s.prize=protectedItem;refreshCommissionVisit();save()})()");
 assert.equal(r('s.visit.opening'),1400);assert.equal(r('buyerItem().auth'),2);const cash=r('s.cash'),rev=r('s.revenue'),sold=r('s.sold'),xp=r('s.xp'),cid=r('activeCommission().customer'),uid=r('s.visit.uid');
 no('sell(1399)');no('sell(1401)');yes('valid(s)');({context,els}=load());assert.equal(r('s.visit.opening'),1400);
 // Keep the synthetic follow-up visitor deterministic after the save/load resets the RNG.
 r('random=()=>0.999');yes('sell(1400)');assert.equal(r('s.cash'),cash+1400);assert.equal(r('s.revenue'),rev+1400);assert.equal(r('s.sold'),sold+1);assert.equal(r('s.xp'),xp+10);assert.equal(r('s.stock[0].auth'),0);assert.equal(r('s.prize.auth'),2);assert.equal(r('s.backroom.some(x=>x.uid==='+JSON.stringify(uid)+')'),false);assert.equal(r('commissionRecords()[0].completedDay'),1);assert.equal(r('commissionRecords()[0].paid'),1400);yes('valid(s)');
 assert.equal(r('activeCommission()'),null);r('random=()=>0');yes('newCommission()');assert.notEqual(r('activeCommission().customer'),cid);yes('valid(s)');
});
group('one outstanding customer returns daily across tiers; no lost requests or extra slots',()=>{
 reset(13);r("random=()=>0;s.stock=[];s.backroom=[]");
 for(let i=0;i<4;i++){yes('newCommission()');r('delete activeCommission().accepted;s.visit=null')}
 no('newCommission()');const prior=j('commissionRecords()');assert.equal(prior.length,4);
 r("s.shop='shop-2';random=()=>0.999");
 const daily=j("(()=>{const days=[];for(let day=2;day<=5;day++){s.day=day;s.served=0;s.minute=480;Object.assign(s,newDaySchedule(s.shop,s.rep,null,s));const seen=[];for(s.served=0;s.served<s.order.length;s.served++){s.visit=null;openVisit();if(activeCommission())seen.push(activeCommission().customer)}days.push(seen)}return days})()");
 assert.ok(daily.every(visits=>visits.length===1));assert.equal(new Set(daily.flat()).size,4);
 assert.deepEqual(j('commissionRecords().map(c=>[c.customer,c.itemId,c.premium])'),prior.map(c=>[c.customer,c.itemId,c.premium]));
 assert.deepEqual(j('commissionRecords().map(c=>c.lastVisitDay).sort((a,b)=>a-b)'),[2,3,4,5]);
});
group('extended encounter simulation by shop and premium pricing across all condition/authentication bands',()=>{
 const report=j(`(()=>{const out={};for(const shop of ['rusty-cog','shop-2','shop-3']){let a=734;random=()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296);s=fresh();s.shop=shop;s.stock=Array.from({length:6},()=>makeInstance(lookup('watch')));let buyers=0,newVisits=0,daysWith=0;const customers=new Set();for(let day=1;day<=2000;day++){s.day=day;s.commissions=[];s.served=0;Object.assign(s,newDaySchedule(shop,0,null,s));let today=0;for(s.served=0;s.served<s.order.length;s.served++){s.visit=null;openVisit();if(s.phase==='market')buyers++;const c=activeCommission();if(c){newVisits++;today++;customers.add(c.customer);c.completedDay=day;c.paid=1}}daysWith+=Number(today>0)}out[shop]={buyers,newVisits,rate:newVisits/buyers,perDay:newVisits/2000,daysWith,customers:[...customers]}}return out})()`);
 for(const stats of Object.values(report)){assert.ok(stats.rate>.135&&stats.rate<.165);assert.ok(stats.perDay>.65&&stats.perDay<1.5);assert.ok([4,8,12].includes(stats.customers.length))}
 const prices=j(`(()=>{let n=0,minRatio=Infinity,maxRatio=0;for(const p of prestigePeople)for(const g of commissionRequests(p))for(let condition=0;condition<4;condition++)for(let auth=0;auth<3;auth++)for(const premium of [150,175,200]){const x={id:g.id,auth,condition,base:g.lo,value:resaleValue(g.lo,condition,auth)},c={itemId:g.id,premium},price=commissionPrice(c,x);if(auth!==2&&price!==0)throw Error('fake premium');if(auth===2){if(price!==Math.round(x.value*premium/100))throw Error('pricing');minRatio=Math.min(minRatio,price/x.value);maxRatio=Math.max(maxRatio,price/x.value)}n++}return {n,minRatio,maxRatio}})()`);
 assert.ok(prices.minRatio>=1.499&&prices.maxRatio<=2);console.log('PRESTIGE_SIMULATION',JSON.stringify({report,prices}));
});
group('explicit offers, cancellation, cooldown, collective assistance and migration',()=>{
 reset(14);r("s.stock=[];s.backroom=[];random=()=>0");yes('newCommission()');
 const proposal=j('activeCommission()'),rep=r('s.rep'),cash=r('s.cash');
 assert.equal(proposal.accepted,false);assert.equal(r('wantedGoods(auctionCatalog()).length'),0);
 yes('valid(s)');r('save()');({context,els}=load());assert.deepEqual(j('activeCommission()'),proposal);
 yes('declineCommission()');assert.equal(r('s.rep'),rep);assert.equal(r('s.cash'),cash);assert.equal(r('commissionRecords()[0].cancelledDay'),1);yes('valid(s)');
 r("s.day=2;s.served=0;s.minute=480;Object.assign(s,newDaySchedule(s.shop,s.rep,null,s));s.visit=null;random=()=>0");
 assert.equal(r('requestOptions(prestigePerson('+JSON.stringify(proposal.customer)+')).some(g=>g.id==='+JSON.stringify(proposal.itemId)+')'),false);
 yes('newCommission()');const accepted=j('activeCommission()');yes('acceptCommission()');assert.equal(r('s.rep'),rep);
 assert.equal(r('wantedGoods(auctionCatalog()).length'),1);
 for(const p of [.15,.2,.3])assert.equal(r('commissionAssistance(auctionCatalog(),'+p+').probability'),p);
 r('s.day=10');assert.ok(Math.abs(r('commissionAssistance(auctionCatalog(),.15).probability')-.275)<1e-9);
 r('s.day=2');yes('cancelCommission('+JSON.stringify(accepted.customer)+','+accepted.createdDay+')');
 assert.equal(r('wantedGoods(auctionCatalog()).length'),0);assert.equal(r('dueCommissions().length'),0);yes('valid(s)');r('save()');({context,els}=load());yes('valid(s)');
});
group('collective probabilities and idealized commission acquisition timing',()=>{
 const report=j(`(()=>{const out={};for(const shop of ['rusty-cog','shop-2','shop-3']){
  let a=19842;random=()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296);
  s=fresh();s.shop=shop;s.day=1;s.stock=[];s.backroom=[];s.commissions=[];
  const clients=commissionPool(shop).slice(0,3);
  for(const p of clients)s.commissions.push({customer:p.id,itemId:commissionRequests(p,shop)[0].id,premium:175,createdDay:1,lastVisitDay:1,completedDay:null,paid:null});
  const opportunities={};for(const base of [.15,.20,.30]){let n=0;for(let k=0;k<10000;k++)if(targetedGood(auctionCatalog(),base))n++;opportunities[base]=n/10000}
  const timing=[];let total=0;
  for(let sim=0;sim<120;sim++){s=fresh();s.shop=shop;s.stock=[];s.backroom=[];s.commissions=[];s.cash=1000000;
    for(const p of clients){const opts=commissionRequests(p,shop);const g=pick(opts);s.commissions.push({customer:p.id,itemId:g.id,premium:175,createdDay:1,lastVisitDay:1,completedDay:null,paid:null})}
    total+=s.commissions.length;
    for(let day=1;day<=20;day++){s.day=day;s.served=0;s.phase='buy';s.auctionInvitation=null;s.auctions=[];s.visit=null;
      const get=x=>{const c=s.commissions.find(c=>isOpenCommission(c)&&c.itemId===x.id&&x.auth===2);if(c){c.completedDay=day;c.lastVisitDay=day;c.paid=commissionPrice(c,x);timing.push(day)}};
      for(let i=0;i<5;i++){const sellers=shop==='shop-3'?crownPeople:shop==='shop-2'?gildedPeople:people;get(makeSeller(pick(sellers)).item)}
      if(auctionScheduled()){const auction=openAuction('timed');for(const lot of auction.lots)for(const x of lot.contents)get(x)}
      if(day%7===0)for(const row of merchantStock())get(row.item);
      if(s.commissions.every(c=>!isOpenCommission(c)))break;
    }
  }
  timing.sort((a,b)=>a-b);out[shop]={opportunities,total,completed:timing.length,median:timing[Math.floor(timing.length/2)],byFive:timing.filter(d=>d<=5).length/total,byTen:timing.filter(d=>d<=10).length/total};
 }return out})()`);
 for(const result of Object.values(report))for(const [p,actual] of Object.entries(result.opportunities))assert.ok(Math.abs(Number(p)-actual)<.025);
 console.log('COMMISSION_TIMING',JSON.stringify(report));
});
group('interrupted unaccepted offer is retired safely when a replacement visit starts',()=>{
 reset(48);r("random=()=>0;s.stock=[];s.backroom=[]");yes('newCommission()');const c=j('activeCommission()'),rep=r('s.rep');
 r("s.day=3;openVisit();render()");assert.equal(r('commissionRecords()[0].cancelledDay'),3);assert.equal(r('s.rep'),rep);yes('valid(s)');assert.ok(!r('wantedGoods(auctionCatalog()).some(g=>g.id==='+JSON.stringify(c.itemId)+')'));
});
