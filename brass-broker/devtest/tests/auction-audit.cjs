const inlineScript=require('./helpers/inline-script.cjs');
// Run the actual embedded quote engine. Optional baseline is a verified previous index.html.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const file=path.join(__dirname,'../index.html');
class Element{constructor(){this.style={setProperty(){}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
function engine(file){const html=fs.readFileSync(file,'utf8'),els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:()=>null,setItem(){}}});vm.runInContext(inlineScript(html),context);return code=>vm.runInContext(code,context)}
// 600 independently seeded auctions per type; public bid limits, actual generated buyer quotes.
function sample(run){return JSON.parse(run(`JSON.stringify((()=>{
 const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),out={};
 const median=a=>a.length?a.sort((a,b)=>a-b)[Math.floor(a.length/2)]:null;
 for(const [name,shop,day] of [['Bank','rusty-cog',3],['Estate','shop-2',3],['Regent','shop-3',2],['Sovereign','shop-3',4]]){
  const stat=[],auth=[0,0,0],condition=conditions.map(()=>0),policies=[.55,.85,1.2].map(f=>({f,wins:0,net:[],paid:[],viable:0}));
  for(let i=0;i<600;i++){
   random=rng(Math.imul(i+1,2654435761)>>>0);s=fresh();s.shop=shop;s.day=day;s.cash=100000;openVisit();const a=openAuction('untimed'),cfg=auctionConfig(a);
   for(const l of a.lots){
    const ceiling=l.ceiling,first=l.opening+cfg.increment,win=first+Math.max(0,Math.floor((ceiling-first-cfg.increment)/(2*cfg.increment))+1)*2*cfg.increment;const worth=l.contents.reduce((n,x)=>n+x.value,0),fees=l.contents.reduce((n,x)=>n+fee(x),0);let revenue=0;
    for(const x of l.contents){auth[x.auth]++;condition[x.condition]++;let sale=0;for(let j=0;j<5;j++){const p=pick(allPeople.filter(p=>p.tier<3||shop==='shop-3')),d=weightedChoice(customerDemand,[20,45,25,10]),quote=buyerQuote(p,x,estimateForCustomer(p,x,'buyer'),d);if(quote.opening>0)sale=quote.opening;if(sale>=Math.ceil(win/l.quantity)+fee(x))break}revenue+=sale}
    const expect=cfg===GRAND?(l.id<4?[7500,8500,9500][l.id-1]:650*l.quantity):l.quantity*(cfg===AUCTION?330:cfg===ESTATE?650:760);
    stat.push({opening:l.opening,q:l.quantity,worth,fees,revenue,ceiling,win,net:revenue-fees-win});
    for(const p of policies){if(revenue-fees-win>0)p.viable++;if(win<=expect*p.f){p.wins++;p.paid.push(win);p.net.push(revenue-fees-win)}}
   }
  }
  out[name]={lots:stat.length,auth,condition,median:Object.fromEntries(['opening','q','worth','fees','revenue','ceiling','win','net'].map(k=>[k,median(stat.map(r=>r[k]))])),viablePct:+(100*stat.filter(x=>x.net>0).length/stat.length).toFixed(1),strategies:policies.map(p=>({cap:p.f,winPct:+(100*p.wins/stat.length).toFixed(1),profitableWins:p.wins?+(100*p.net.filter(n=>n>0).length/p.wins).toFixed(1):null,medianNet:median(p.net),medianPaid:median(p.paid)}))};
 }return out
})())`))}
const baseline=process.argv[2];console.log(JSON.stringify({...(baseline?{before:sample(engine(baseline))}:{}),after:sample(engine(file))},null,2));
