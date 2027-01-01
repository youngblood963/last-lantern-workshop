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



const results=r(`(()=>{const activeIndex=${process.argv.includes('--apprentice')?2:0};
 render=()=>{};const counts=Array.from({length:3},()=>({deposited:0,net:0,negative:0,closed:0,employeeNet:0,employeeNegative:0,suspended:0}));const trials=100,days=30;let bankDeposits=0,bankInterest=0;
 for(let seed=1;seed<=trials;seed++){
  random=(()=>{let a=seed;return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();s.day=1;if(activeIndex===2){s.shop='shop-3';s.cash=17500;s.xp=450;Object.assign(s,newDaySchedule(s.shop,s.rep))}openVisit();let e=ensureEmpire();e.seed=seed;
  for(let i=0;i<3;i++){const d=businessDefs.filter(x=>x.primary)[i],b=e.businesses[d.id];if(i===activeIndex)continue;b.owner='player';b.status='operating';b.employee={kind:i===0?'apprentice':i===1?'experienced':'master',xp:0};b.cash=denomination(i===0?400:i===1?1200:3500);b.allocated=b.cash;e.allocated+=b.cash}
  for(let day=1;day<=days;day++){s.day=day;settleDistrictDay(14,null);creditBankInterest();if(!validEmpire(s)||!validBank(s))throw Error('invalid seed '+seed+' day '+day)}
  for(let i=0;i<3;i++){const b=e.businesses[businessDefs.filter(x=>!x.primary)[i].id],c=counts[i],net=b.cash-b.openingCapital+ b.stock.reduce((n,x)=>n+x.paid,0)+b.backroom.reduce((n,x)=>n+x.paid,0);c.net+=net;c.negative+=+(net<0);c.closed+=+(b.status==='closed');const staff=e.businesses[businessDefs.filter(x=>x.primary)[i].id];if(i!==activeIndex){const earn=staff.cash-staff.allocated+staff.withdrawn+staff.stock.reduce((n,x)=>n+x.paid,0)+staff.backroom.reduce((n,x)=>n+x.paid,0);c.employeeNet+=earn;c.employeeNegative+=+(earn<0);c.suspended+=+(staff.status==='suspended')}}bankDeposits+=s.bank.shopDeposits;bankInterest+=s.bank.interest;
 }
 return {trials,days,meanBankDeposits:bankDeposits/trials,meanBankInterest:bankInterest/trials,counts:counts.map(c=>({...c,net:c.net/trials,employeeNet:c.employeeNet/trials}))}
})()`);
console.log(JSON.stringify(results,null,2));
