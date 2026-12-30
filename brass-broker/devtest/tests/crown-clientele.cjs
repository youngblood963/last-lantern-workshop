const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}

group('20 independent Tier III identities, original IDs retained, distinct art, valid favorites',()=>{
 assert.equal(r('crownPeople.length'),20);assert.equal(r('allPeople.length'),52);
 yes('new Set(allPeople.map(p=>p.id)).size===52&&new Set(allPeople.map(p=>p.sprite)).size===52');
 yes('crownPeople.every((p,i)=>p.sprite===32+i&&p.tier===3&&p.expertise.reduce((a,b)=>a+b,0)===100&&p.favorites.every(id=>!!lookup(id)))');
 assert.deepEqual(j('crownPeople.slice(0,8).map(p=>p.id)'),['crown-duchess','crown-baron','crown-industrialist','crown-rail-patron','crown-admiral','crown-inventor','crown-aeronaut','crown-financier']);
});
group('every customer appears naturally, no consecutive repeats, correct tier pools',()=>{
 reset(551);const seen=new Set();
 for(let i=0;i<2000;i++){const order=j('dailyOrder("shop-3",50,15)');for(let k=0;k<order.length;k++){if(k)assert.notEqual(order[k],order[k-1]);seen.add(order[k])}}
 assert.equal(seen.size,40);
 yes('dailyOrder("rusty-cog",100,100).every(id=>!id.startsWith("crown-"))');
 yes('dailyOrder("shop-2",100,100).every(id=>!id.startsWith("crown-"))');
});
group('all elite sprites map to distinct cells and existing saved visit remains valid',()=>{
 reset(77);r('s.shop="shop-3";s.cash=40000;s.xp=300;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render()');
 for(let i=0;i<20;i++){r('s.order[s.served]=crownPeople['+i+'].id;s.visit.divertedTo=null;render()');assert.ok(els.get('customer').className.includes('crown-visitor'));assert.equal(els.get('customer').style.backgroundPosition,(i%4)/3*100+'% '+Math.floor(i/4)*25+'%')}
 yes('valid(s)');const old=state();({context,els}=load());assert.deepEqual(state(),old);
});
group('knowledge is individual and fallible, not dependent on player appraisal',()=>{
 reset(314);const result=j('(()=>{const n=10000,g=lookup("grand_flyer"),counts=[];for(const id of ["crown-inventor","crown-viscount"]){const p=crownPeople.find(q=>q.id===id);let expert=0,casual=0;for(let i=0;i<n;i++){const k=customerProfile(p,g);if(k.id==="expert")expert++;if(k.id==="casual"||k.id==="uninformed"||k.id==="mistaken")casual++}counts.push({expert,casual})}return counts})()');
 assert.ok(result[0].expert>result[1].expert*3);assert.ok(result[1].casual>result[0].casual*2);console.log(result);
});
