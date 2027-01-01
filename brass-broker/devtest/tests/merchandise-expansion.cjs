const inlineScript=require('./helpers/inline-script.cjs');
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=inlineScript(html);
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}

group('catalog identity, counts and district classification',()=>{
 assert.equal(r('catalog.length+grandCatalog.length+restorationCatalog.length+merchantExclusives.length'),236);
 assert.equal(r('new Set([...catalog,...grandCatalog,...restorationCatalog,...merchantExclusives].map(g=>g.id)).size'),236);
 assert.deepEqual(j("tiers.map((_,i)=>expansionCatalog.filter(g=>g.collection==='crown'&&g.tier===i).length)"),[8,8,8,8,9]);
 assert.deepEqual(j("['rusty','gilded','crown','merchant','masterpiece','component'].map(k=>expansionCatalog.filter(g=>g.collection===k).length)"),[15,20,41,20,7,23]);
 assert.deepEqual(j("restorationProjects.slice(-4).map(q=>q.parts.length)"),[3,3,4,4]);
 yes("restorationProjects.slice(-4).every(q=>lookup(q.id).lo>q.parts.reduce((n,id)=>n+lookup(id).hi,0)*1.25)");
});
group('district sampling, exclusivity, commission targeting and component paths',()=>{
const data=j(`(()=>{const report={};for(const [i,shop] of ['rusty-cog','shop-2','shop-3'].entries()){
 let a=735;random=()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296);s=fresh();s.shop=shop;s.cash=100000;
 const p=i===2?crownPeople[0]:i===1?gildedPeople[0]:people[0],counts=[0,0,0],ids=new Set();let grand=0;
 for(let k=0;k<12000;k++){const g=chooseType(p,false);if(g.grand)grand++;else counts[merchandisePrestige(g)]++;ids.add(g.id);if(g.exclusive)throw Error('merchant leak')}
 const target=commissionRequests(commissionPool(shop)[0],shop)[0],c={customer:commissionPool(shop)[0].id,itemId:target.id,premium:175,createdDay:1,lastVisitDay:1,completedDay:null,paid:null};
 let natural=0,boosted=0;for(let k=0;k<5000;k++){s.commissions=[];if(chooseType(p).id===target.id)natural++;s.commissions=[c];if(chooseType(p).id===target.id)boosted++}
 s.commissions=[];const parts=new Set(),exotics=new Set();let components=0;
 for(let k=0;k<5000;k++){const g=lookup(makeSeller(p).item.id);if(g.component){components++;parts.add(g.id)}}
 for(let k=0;k<500;k++){const rows=merchantStock();if(rows.filter(x=>lookup(x.item.id).exclusive).length!==1)throw Error('exotic count');for(const x of rows){const g=lookup(x.item.id);if(g.exclusive)exotics.add(g.id);if(g.component)parts.add(g.id)}}
 report[shop]={counts,grand,unique:ids.size,target:target.id,natural,boosted,components,parts:[...parts],exotics:[...exotics],pool:commissionPool(shop).length};
 }return report})()`);
 for(const [i,shop] of ['rusty-cog','shop-2','shop-3'].entries()){
 const v=data[shop];assert.equal(v.pool,4*(i+1));assert.ok(v.counts[i]/(12000-v.grand)>=.80);assert.ok(v.boosted>v.natural+250);assert.ok(v.exotics.length>=8);assert.equal(v.parts.length,[0,12,32][i]);
 }
 console.log('EXPANSION_SOURCING',JSON.stringify(data))
});
group('all-day merchant returns unchanged, bank does not consume the customer, legacy commission persists',()=>{
 reset(123);r("s.day=7;s.cash=50000;openVisit()");yes('chooseMerchant(true)');const id=r('s.merchant.stock[0].item.uid');yes('merchantSelect('+JSON.stringify(id)+')');r('merchantSelected().offerIntent=123;save()');yes('merchantLeave()');const before=j('s.merchant');yes('valid(s)');({context,els}=load());assert.deepEqual(j('s.merchant'),before);yes('reopenMerchant()');assert.equal(r('merchantSelected().offerIntent'),123);yes('merchantLeave()');
 const minute=r('s.minute'),served=r('s.served'),visit=j('s.visit');yes('bankDeposit(100)');yes('bankWithdraw(100)');assert.equal(r('s.minute'),minute);assert.equal(r('s.served'),served);assert.deepEqual(j('s.visit'),visit);
 r("s.commissions=[{customer:'railway-salvager',itemId:'chronometer',premium:175,createdDay:1,lastVisitDay:1,completedDay:null,paid:null}];save()");yes('valid(s)');({context,els}=load());assert.equal(r('s.commissions[0].itemId'),'chronometer');
});
group('new masterpieces acquire exact parts and restore, saved values survive',()=>{
 reset(521);r("s.shop='shop-3';s.cash=200000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();");for(const q of j('restorationProjects.slice(-4)')){
 for(const id of q.parts)yes('acquirePart(newPart(lookup('+JSON.stringify(id)+')),lookup('+JSON.stringify(id)+').hi)');
 yes('restoreCollectible('+JSON.stringify(q.id)+')');
 yes('valid(s)');const before=j('s.restoration.completed['+JSON.stringify(q.id)+']');assert.ok(before.value>before.paid*1.25);({context,els}=load());assert.deepEqual(j('s.restoration.completed['+JSON.stringify(q.id)+']'),before)
 }
});
group('grand expansion exact totals, classifications, six-entry grand portfolio, and district reachability',()=>{
 reset(987);r("s.shop='shop-3';s.cash=200000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit()");
 assert.deepEqual(j('[catalog.length,merchantExclusives.length,grandCatalog.length,restorationCatalog.filter(g=>g.restored).length,restorationCatalog.filter(g=>g.component).length]'),[156,20,18,10,32]);
 assert.equal(r("[...catalog,...merchantExclusives,...restorationCatalog].filter(g=>!g.component&&merchandiseDisplay(g)==='oversized').length"),48);
 assert.equal(r("restorationCatalog.filter(g=>g.component&&merchandiseDisplay(g)==='oversized').length"),14);
 assert.deepEqual(j("journalPages().filter(p=>p[0].grand).map(p=>p.length)"),[6,6,6]);
 assert.equal(r("new Set(journalPages().flat().map(g=>g.id)).size"),236);
 yes("journalPages().every(p=>p.length>=2&&p.length<=6)");
 yes("grandExpansionOrdinary.every(g=>auctionCatalog(shops[g.district].id).includes(g)&&merchandisePrestige(g)===g.district)");
 yes("grandExpansionAcquisitions.every(g=>estateDestination({id:g.id})&&estatePlacement[g.id]&&g.photoFile&&!glassCaseEligible(g))");
 yes("grandExpansionRestorations.filter(g=>g.restored).every(g=>merchandiseDisplay(g)==='oversized')");
 yes("grandExpansionOrdinary.filter(g=>merchandiseDisplay(g)==='oversized').length===19");
 yes("grandExpansionOrdinary.filter(g=>merchandiseDisplay(g)==='oversized').every(g=>!glassCaseEligible(g))");
 const draws=j(`(()=>{let a=933;random=()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296);const out=[];for(const [district,shop] of shops.entries()){s.shop=shop.id;const seen=new Set();for(let i=0;i<30000;i++)seen.add(chooseType(district===2?crownPeople[i%crownPeople.length]:district===1?gildedPeople[i%gildedPeople.length]:people[i%12],false).id);out.push(grandExpansionOrdinary.filter(g=>g.district===district).every(g=>seen.has(g.id)))}return out})()`);
 assert.deepEqual(draws,[true,true,true]);
});
group('photographed new major auction prices use only public bands; existing lots and definitions unchanged',()=>{
 reset(891);r("s.shop='shop-3';s.cash=250000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit()");
 const summary=j(`(()=>{const terms=[];let a=42;random=()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296);for(const g of grandExpansionAcquisitions){let min=Infinity,max=0,mean=0;const midpoint=(g.lo+g.hi)/2;for(let i=0;i<1000;i++){const v=newGrandAuctionTerms(g,GRAND,i%3);if(v.opening<midpoint*.10-GRAND.increment/2||v.opening>midpoint*.17+GRAND.increment/2||v.ceiling<v.opening||v.ceiling>midpoint)throw Error('range '+g.id);min=Math.min(min,v.ceiling/midpoint);max=Math.max(max,v.ceiling/midpoint);mean+=v.ceiling/midpoint}terms.push({id:g.id,min,max,mean:mean/1000})}return terms})()`);
 console.log('GRAND_PUBLIC_TERMS',JSON.stringify(summary));assert.equal(summary.length,10);
 // Ordinary grand commission sourcing still excludes Grand Acquisitions; no new frequency.
 yes("prestigePeople.every(p=>commissionRequests(p,'shop-3').every(g=>!g.grand))");
});
