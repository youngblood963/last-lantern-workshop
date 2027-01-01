const inlineScript=require('./helpers/inline-script.cjs');
// Run the actual embedded quote engine. Optional baseline is a verified previous index.html.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const file=path.join(__dirname,'../index.html');
class Element{constructor(){this.style={setProperty(){}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
function engine(file){const html=fs.readFileSync(file,'utf8'),els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:()=>null,setItem(){}}});vm.runInContext(inlineScript(html),context);return code=>vm.runInContext(code,context)}
function sample(run){return JSON.parse(run(`JSON.stringify((()=>{
 const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),out={};
 for(const shop of ['rusty-cog','shop-2','shop-3']){
  random=rng(8317);s=fresh();s.shop=shop;const groups={},types={},raw={0:[],1:[],2:[]};
  const add=(map,key,row)=>(map[key]??=[]).push(row);
  for(let i=0;i<30000;i++){
   random=rng(Math.imul(i+1,2654435761)>>>0);const id=dailyOrder(shop,50,1)[0],p=allPeople.find(p=>p.id===id),g=chooseType(p),x=makeInstance(g),urgency=rollSellerUrgency();
   const v=sellerQuote(p,x,undefined,urgency),ratio=v.ask/((g.lo+g.hi)/2);
   if(!Number.isInteger(v.ask)||v.ask<1||v.min<1||v.min>v.ask)throw Error('invalid quote');
   const row={ask:v.ask,ratio,truth:x.value,urgent:v.urgent};
   add(groups,x.auth+' / '+v.knowledge,row);add(types,g.id+' / '+x.auth+' / '+v.knowledge,row);raw[x.auth].push(row);
  }
  const describe=a=>{const p=(key,q)=>a.map(r=>r[key]).sort((a,b)=>a-b)[Math.floor((a.length-1)*q)];return{n:a.length,p10:p('ask',.1),median:p('ask',.5),p90:p('ask',.9),ratioP10:+p('ratio',.1).toFixed(3),ratioMedian:+p('ratio',.5).toFixed(3),ratioP90:+p('ratio',.9).toFixed(3),low:a.filter(r=>r.ratio<.25).length,typical:a.filter(r=>r.ratio>=.25&&r.ratio<=1).length,premium:a.filter(r=>r.ratio>1).length,aboveTruth:a.filter(r=>r.ask>r.truth).length,bargain:a.filter(r=>r.ask<r.truth*.35).length,urgent:a.filter(r=>r.urgent).length}};
  out[shop]={overall:Object.fromEntries(Object.entries(raw).map(([k,a])=>[k,describe(a)])),expertise:Object.fromEntries(Object.entries(groups).map(([k,a])=>[k,describe(a)])),typeExpertise:Object.fromEntries(Object.entries(types).map(([k,a])=>[k,describe(a)]))};
 }return out})())`))}
const run=engine(file),after=sample(run);
for(const [shop,z] of Object.entries(after)){
 const imitation=z.overall[0],genuine=z.overall[2];assert.ok(genuine.low/genuine.n>.12,shop+' genuine low');assert.ok(imitation.typical/imitation.n>.3,shop+' imitation typical');assert.ok(imitation.premium>20,shop+' premium imitation');assert.ok(genuine.bargain>100,shop+' genuine bargain');assert.ok(z.expertise['0 / uninformed'].ratioMedian>z.expertise['0 / expert'].ratioMedian*3,shop+' expertise');
}
assert.equal(run(`(()=>{s=fresh();const p=people[0],g=lookup('camera'),x={id:g.id,uid:'item-100',condition:2,auth:0,craft:3};for(const k of ['base','value','appraised','paid'])Object.defineProperty(x,k,{get(){throw Error('hidden '+k)}});for(const profile of customerKnowledge){random=()=>.5;const before=sellerQuote(p,x,profile);s.xp=9999;random=()=>.5;const after=sellerQuote(p,x,profile);if(before.ask!==after.ask||before.min!==after.min)return false}return true})()`),true);
assert.equal(run(`(()=>{s=fresh();for(let n=0;n<60;n++)if(ordinaryAppraisalFee(n)!==Math.max(10,50-5*Math.floor(n/3)))return false;if(ordinaryAppraisalFee(0,100)!==10||ordinaryAppraisalFee(0,5)!==45)return false;const x=makeInstance(grandCatalog[0]);return fee(x)===150&&fee()===50})()`),true);
assert.equal(run(`(()=>{s=fresh();const g=lookup('camera'),sets=[];s.xp=9999;for(let a=0;a<3;a++){const set=new Set();for(let i=0;i<3000;i++){const x={id:g.id,uid:'item-'+i,condition:2,auth:a,craft:2,appraised:false};for(const k of ['base','value','paid'])Object.defineProperty(x,k,{get(){throw Error('hidden '+k)}});const c=clue(x);if(/£|genuine|imitation|appraised/i.test(c))return false;set.add(c)}sets.push(set)}return [...sets[0]].filter(c=>sets[1].has(c)&&sets[2].has(c)).length>5})()`),true);
console.log(JSON.stringify({...(process.argv[2]?{before:sample(engine(process.argv[2]))}:{}),after},null,2));
