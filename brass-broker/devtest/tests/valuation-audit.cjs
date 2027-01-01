const inlineScript=require('./helpers/inline-script.cjs');
// Run: node brass-broker/devtest/tests/valuation-audit.cjs [baseline.html] [revised.html]
// Uses the actual embedded engine, not a separate pricing model. No live saves are touched.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const current=process.argv[3]||path.join(__dirname,'../index.html');
const baseline=process.argv[2];
class Element{constructor(){this.style={setProperty(){}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
function engine(file){
 const html=fs.readFileSync(file,'utf8'),els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()])),storage=new Map();
 const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});
 vm.runInContext(inlineScript(html),context);
 return t=>vm.runInContext(t,context);
}
function sample(run){return JSON.parse(run(`JSON.stringify((()=>{
 const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const results={};render=()=>{};const denominationScale=s.currencyScale||1;
 for(const shop of ['rusty-cog','shop-2']){
  let completedSales=0;const buyers={},sellers={},repeat={runs:0,firstOne:0,laterBetter:0,laterAllOne:0,noOffers:0};
  const add=(map,key,n,max,truth)=>{const a=map[key]??=[];a.push([n,max,truth])};
  for(let i=0;i<15000;i++){
   random=rng(840000+i);s=fresh();s.shop=shop;s.rep=65;
   const roster=dailyOrder(shop,s.rep),p=people.find(p=>p.id===roster[0]),b=people.find(p=>p.id===roster[1]);
   const x=makeInstance(chooseType(p)),v=sellerQuote(p,x,undefined,rollSellerUrgency());s.phase='buy';s.visit=v;
   const ask=v.ask,min=v.min,blind=suggestedPurchaseOffer();
   const old=x.value;x.value=old+999;if(suggestedPurchaseOffer()!==blind)throw Error('blind leakage');x.value=old;
   x.appraised=true;if(v.ask!==ask||v.min!==min||suggestedPurchaseOffer()!==Math.min(ask,s.cash,Math.max(1,Math.round(old*.68))))throw Error('appraisal invariant');
   add(sellers,x.auth+' / '+v.knowledge,ask,min,old);
   s.stock=[x];const quote=makeBuyer(b);if(quote.opening>quote.max||quote.uid&&quote.uid!==x.uid)throw Error('invalid buyer');
   add(buyers,x.auth+' / '+quote.knowledge,quote.opening,quote.max,old);
   if(x.auth===0&&old===denominationScale)add(buyers,'£'+denominationScale+' imitation / '+quote.knowledge,quote.opening,quote.max,old);
   // Settle quoted prices through real engine actions, with ample QA funds to isolate valuation.
   s.stock=[];s.phase='buy';s.visit=v;s.cash=1000000;
   if(!buy(ask)||!s.stock.includes(x)||s.cash!==1000000-ask)throw Error('purchase settlement');
   s.phase='market';s.visit=quote;
   if(quote.uid){if(!sell(quote.opening)||s.stock.includes(x)||s.cash!==1000000-ask+quote.opening)throw Error('sale settlement');completedSales++}
   else if(!skipBuyer()||!s.stock.includes(x))throw Error('refused sale settlement');

  }
  // Actual visit advancement, negotiation, decline and persistence on exactly the same UID.
  for(let i=0;i<1000;i++){
   random=rng(970000+i);s=fresh();s.shop=shop;s.rep=65;s.order=dailyOrder(shop,s.rep,s.order.length);
   const x=makeInstance(lookup('compass'));Object.assign(x,{auth:0,base:25*denominationScale,craft:0,condition:0,value:denominationScale,appraised:true,paid:4*denominationScale});s.stock=[x];openVisit();
   const offers=[];
   while(s.phase!=='closed'){
    if(s.phase==='buy'){if(!pass())throw Error('pass');continue}
    if(s.visit.uid){if(s.visit.uid!==x.uid)throw Error('changed item');offers.push(s.visit.opening);const quote=s.visit;if(!askSale(quote.max+1)||s.visit!==quote||quote.counter!==quote.max)throw Error('counter');}
    if(!skipBuyer()||!s.stock.includes(x))throw Error('holding failed');
   }
   if(!valid(s)||s.served!==s.order.length)throw Error('invalid close');
   repeat.runs++;if(!offers.length)repeat.noOffers++;if(offers[0]<=denominationScale&&offers.length>1){repeat.firstOne++;if(offers.slice(1).some(n=>n>denominationScale))repeat.laterBetter++;if(offers.slice(1).every(n=>n<=denominationScale))repeat.laterAllOne++}
  }
  const summarize=map=>Object.fromEntries(Object.entries(map).sort().map(([k,a])=>{const values=a.map(r=>r[0]).sort((a,b)=>a-b),q=p=>values[Math.floor((values.length-1)*p)];return[k,{n:a.length,refuse:values.filter(x=>x===0).length,one:values.filter(x=>x>0&&x<=denominationScale).length,p10:q(.1),median:q(.5),p90:q(.9),max:values.at(-1),aboveTruth:a.filter(r=>r[0]>r[2]).length}]}));
  if(completedSales<10000)throw Error('insufficient actual sales');
  results[shop]={buyers:summarize(buyers),sellers:summarize(sellers),repeat,completedSales};
 }
 return results
})())`))}
const run=engine(current);
assert.equal(run(`(()=>{s=fresh();const p=people[11],x=makeInstance(lookup('spyglass'));s.visit={kind:'buy',item:x,ask:1000,min:300,attempts:0,counter:null};s.phase='buy';Object.assign(x,{appraised:false,auth:0,value:10});const before=suggestedPurchaseOffer();Object.defineProperty(x,'value',{get(){throw Error('hidden value')},configurable:true});Object.defineProperty(x,'auth',{get(){throw Error('hidden auth')},configurable:true});return suggestedPurchaseOffer()===before})()`),true);
assert.equal(run(`(()=>{s=fresh();s.cash=10000;s.phase='buy';const x=makeInstance(lookup('watch')),y=makeInstance(lookup('watch'));Object.assign(x,{appraised:false,auth:2,value:800});Object.assign(y,{appraised:true,auth:0,value:10});s.stock=[y];s.visit={kind:'buy',item:x,ask:1000,min:300,attempts:0,counter:null};const before=suggestedPurchaseOffer();if(before!==670||!assess(x.uid)||suggestedPurchaseOffer()!==544||s.visit.ask!==1000||s.visit.min!==300||!y.appraised)return false;s.visit.ask=30;return appraisalPurchaseTarget(x)===544&&suggestedPurchaseOffer()===30})()`),true);
const bands=JSON.parse(run(`JSON.stringify((()=>{const p=people[0],x=makeInstance(lookup('watch')),out={};for(const shop of ['rusty-cog','shop-2']){s.shop=shop;out[shop]=customerDemand.map(d=>{random=()=>0;const low=buyerQuote(p,x,{knowledge:'expert',perceived:100},d);random=()=>.999999;const high=buyerQuote(p,x,{knowledge:'expert',perceived:100},d);return [low.opening,high.opening,low.max,high.max]})}return out})())`));
assert.deepEqual(bands['rusty-cog'],[[55,75,75,90],[80,95,95,112],[95,110,110,127],[110,125,125,143]]);
assert.deepEqual(bands['shop-2'],[[55,75,75,90],[80,96,96,113],[100,117,117,134],[118,136,136,154]]);
const after=sample(run);
for(const shop of Object.values(after)){assert.ok(shop.repeat.firstOne>20);assert.ok(shop.repeat.laterBetter/shop.repeat.firstOne>.4);assert.ok(Object.values(shop.buyers).some(b=>b.refuse>0));}
const result={...(baseline?{before:sample(engine(baseline))}:{}),after};
if(result.before)for(const [id,a] of Object.entries(after)){
 const b=result.before[id];assert.deepEqual(a.sellers,b.sellers);
 if(process.argv.includes('--progression')){
  for(const [key,v] of Object.entries(a.buyers))if(/^[12] \//.test(key)){
   const old=b.buyers[key];assert.equal(v.n,old.n);
   for(const metric of ['p10','median','p90','max'])assert.ok(id==='shop-2'?v[metric]>=old[metric]:v[metric]<=old[metric],id+' '+key+' '+metric);
  }
 }else{
  for(const [key,v] of Object.entries(a.buyers))if(/^[12] \//.test(key))assert.deepEqual(v,b.buyers[key]);
  assert.ok(a.repeat.laterBetter/a.repeat.firstOne>b.repeat.laterBetter/b.repeat.firstOne);
 }
}
console.log(JSON.stringify(result,null,2));
