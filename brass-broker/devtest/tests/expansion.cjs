const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:500,min:250,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:600,value:600'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}
group('all reputation bands, extended hours and exact closing minute',()=>{
 reset(13);
 for(const [rep,lo,hi] of [[0,11,12],[20,12,14],[40,13,16],[60,15,18],[80,17,20],[100,18,20]]){
  for(let i=0;i<100;i++){const z=j('newDaySchedule("rusty-cog",'+rep+')');assert.ok(z.order.length>=lo&&z.order.length<=hi);assert.equal(z.visitDurations.reduce((a,b)=>a+b),540)}
 }
 r('ensureEmpire();s.cash=20000');yes('purchaseCommercialUpgrade("hours")');assert.equal(r('dayClosing()'),1020);r('Object.assign(s,newDaySchedule(s.shop,s.rep,null,s));openVisit();render()');assert.equal(r('dayClosing()'),1080);assert.equal(r('valid(s)'),true);
 const before=state();({context,els}=load());assert.deepEqual(state(),before);
});
group('storage expansion and nonstacking equipment with safe persistence',()=>{
 reset(17);r('s.cash=20000;ensureEmpire()');assert.equal(r('backroomCapacity()'),12);no('purchaseCommercialUpgrade("storage2")');yes('purchaseCommercialUpgrade("storage1")');assert.equal(r('backroomCapacity()'),16);yes('purchaseCommercialUpgrade("storage2")');assert.equal(r('backroomCapacity()'),20);no('purchaseCommercialUpgrade("storage1")');const original=r('fee()');yes('purchaseCommercialUpgrade("lens")');assert.equal(r('fee()'),Math.round(original*.9));yes('purchaseCommercialUpgrade("kit")');assert.equal(r('fee()'),Math.round(original*.8));yes('purchaseCommercialUpgrade("station")');assert.equal(r('fee()'),Math.round(original*.7));yes('purchaseCommercialUpgrade("advertising")');no('purchaseCommercialUpgrade("advertising")');assert.equal(r('valid(s)'),true);const before=state();({context,els}=load());assert.deepEqual(state(),before);
});
group('commerce and newspaper entry points do not touch active trade',()=>{
 reset(27);r('ensureEmpire();render()');const before=state();r('upgradesDialog();gazetteDialog();businessesDialog()');assert.deepEqual(state(),before);
});
