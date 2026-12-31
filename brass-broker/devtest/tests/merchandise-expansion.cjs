const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}

group('catalog identity, counts and district classification',()=>{
 assert.equal(r('catalog.length+grandCatalog.length+restorationCatalog.length+merchantExclusives.length'),183);
 assert.equal(r('new Set([...catalog,...grandCatalog,...restorationCatalog,...merchantExclusives].map(g=>g.id)).size'),183);
 assert.deepEqual(j("tiers.map((_,i)=>expansionCatalog.filter(g=>g.collection==='crown'&&g.tier===i).length)"),[8,8,8,5,2]);
 assert.deepEqual(j("['rusty','gilded','crown','merchant','masterpiece','component'].map(k=>expansionCatalog.filter(g=>g.collection===k).length)"),[10,10,31,20,3,9]);
 assert.deepEqual(j("restorationProjects.slice(-3).map(q=>q.parts.length)"),[2,3,4]);
 yes("restorationProjects.slice(-3).every(q=>lookup(q.id).lo>q.parts.reduce((n,id)=>n+lookup(id).hi,0)*1.5)");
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
 const v=data[shop];assert.equal(v.pool,4*(i+1));assert.ok(v.counts[i]/(12000-v.grand)>=.80);assert.ok(v.boosted>v.natural+250);assert.ok(v.exotics.length>=8);assert.equal(v.parts.length,[0,9,18][i]);
 }
 console.log('EXPANSION_SOURCING',JSON.stringify(data))
});
group('all-day merchant returns unchanged, bank does not consume the customer, legacy commission persists',()=>{
 reset(123);r("s.day=7;s.cash=50000;openVisit()");yes('chooseMerchant(true)');const id=r('s.merchant.stock[0].item.uid');yes('merchantSelect('+JSON.stringify(id)+')');r('merchantSelected().offerIntent=123;save()');yes('merchantLeave()');const before=j('s.merchant');yes('valid(s)');({context,els}=load());assert.deepEqual(j('s.merchant'),before);yes('reopenMerchant()');assert.equal(r('merchantSelected().offerIntent'),123);yes('merchantLeave()');
 const minute=r('s.minute'),served=r('s.served'),visit=j('s.visit');yes('bankDeposit(100)');yes('bankWithdraw(100)');assert.equal(r('s.minute'),minute);assert.equal(r('s.served'),served);assert.deepEqual(j('s.visit'),visit);
 r("s.commissions=[{customer:'railway-salvager',itemId:'chronometer',premium:175,createdDay:1,lastVisitDay:1,completedDay:null,paid:null}];save()");yes('valid(s)');({context,els}=load());assert.equal(r('s.commissions[0].itemId'),'chronometer');
});
group('new masterpieces acquire exact parts and restore, saved values survive',()=>{
 reset(521);r("s.shop='shop-3';s.cash=200000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();");for(const q of j('restorationProjects.slice(-3)')){
 for(const id of q.parts)yes('acquirePart(newPart(lookup('+JSON.stringify(id)+')),lookup('+JSON.stringify(id)+').hi)');
 yes('restoreCollectible('+JSON.stringify(q.id)+')');
 yes('valid(s)');const before=j('s.restoration.completed['+JSON.stringify(q.id)+']');assert.ok(before.value>before.paid*1.5);({context,els}=load());assert.deepEqual(j('s.restoration.completed['+JSON.stringify(q.id)+']'),before)
 }
});
