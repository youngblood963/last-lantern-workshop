const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}
group('opening receipt and zero reputation; ordinary trades cannot max reputation in a week',()=>{
 reset(23);assert.equal(r('s.cash'),2000);assert.equal(r('s.rep'),0);assert.equal(r('s.campaign.opening.savings-s.campaign.opening.acquisition'),2000);assert.equal(r('s.minute'),480);
 for(const shop of ['rusty-cog','shop-2','shop-3']){r('s=fresh();s.shop='+JSON.stringify(shop)+';for(let i=0;i<7*18;i++)rep(2)');assert.equal(r('s.rep'),31);assert.equal(r('s.cash'),2000)}
 reset();r('s.rep=77;delete s.campaign;render()');const before=state();({context,els}=load());assert.equal(r('s.rep'),77);assert.equal(r('s.cash'),before.cash);assert.equal(r('career().opening'),undefined)
});
group('legacy Day 5 auction record remains valid; no duplicate current or later invitation',()=>{
 reset();r('s.day=3;openAuction();finishAuctionWindow();s.auctions[0].day=5;s.day=5;s.auctionInvitation={day:5,choice:"attend"};render()');assert.equal(r('valid(s)'),true);assert.equal(r('auctionInvitationPending()'),false);const before=state();({context,els}=load());assert.deepEqual(state(),before);
 r('s.day=6;render()');assert.equal(r('auctionInvitationPending()'),true);yes('chooseAuctionInvitation("skip")');assert.equal(r('auctionInvitationPending()'),false);assert.equal(r('s.auctions.length'),1)
});
group('honest Gazette prominence, opening archived, issue snapshot preserved',()=>{
 reset();r('while(s.phase!=="closed"){if(s.phase==="buy")pass();else skipBuyer()}');assert.equal(r('s.empire.gazette[0].editorial.placement'),0);assert.equal(r('s.empire.gazette[0].editorial.articles[0].headline'),'The Rusty Cog reopens');
 r('s.rep=100;finalizeEditorial(s.empire.gazette[0])');assert.equal(r('s.empire.gazette[0].editorial.placement'),0);r('merit(0,"Verified achievement","Actual event",5)');assert.equal(r('s.empire.gazette[0].editorial.placement'),10);r("save()");const saved=state();({context,els}=load());assert.deepEqual(state(),saved);
});
group('bankruptcy closes only the insolvent business while viable ownership survives, then ends if none',()=>{
 reset();r('ensureEmpire();s.cash=0;while(s.phase!=="closed"){if(s.phase==="buy")pass();else skipBuyer()}');r('const b=s.empire.businesses["shop-2"];b.owner="player";b.cash=1000;b.allocated=1000;s.empire.allocated=1000');yes('closeDay()');assert.equal(r('s.shop'),'shop-2');assert.equal(r('s.cash'),1000);assert.equal(r('s.empire.businesses["rusty-cog"].status'),'closed');assert.equal(r('valid(s)'),true);
 r('s.cash=0;while(s.phase!=="closed"){if(s.phase==="buy")pass();else skipBuyer()}');yes('closeDay()');assert.equal(r('s.phase'),'end');assert.equal(r('career().closure.day'),2);assert.equal(r('valid(s)'),true);r("save()");const saved=state();({context,els}=load());assert.deepEqual(state(),saved);
});
group('newspaper presentation preserves historical contents and current state',()=>{
 reset();r('while(s.phase!=="closed"){if(s.phase==="buy")pass();else skipBuyer()}');
 const saved=state();r('gazetteDialog()');assert.equal(els.get('dialog').className,'gazette-reader');
 const paper=els.get('dialog-body').children[0];assert.ok(paper.className.startsWith('gazette-paper'));
 const walk=(node)=>[node,...node.children.flatMap(walk)];const nodes=walk(paper);
 assert.ok(nodes.some(x=>x.textContent==='The Clockwork Gazette'&&x.className==='gazette-masthead'));
 assert.ok(nodes.some(x=>x.textContent==='The Rusty Cog reopens'));
 assert.ok(nodes.some(x=>x.className==='gazette-feedback'));
 assert.equal(nodes.filter(x=>x.className==='gazette-district').length,3);
 for(const district of saved.empire.gazette[0].rows)for(const store of district.stores){assert.ok(nodes.some(x=>x.textContent===businessNameFor(store.id)));assert.ok(nodes.some(x=>x.textContent===store.status))}
 assert.deepEqual(state(),saved);
 r('gazetteDialog(s.empire.gazette.length)');assert.ok(els.get('dialog-body').children[0].className.includes('opening-edition'));
 assert.deepEqual(state(),saved);
 r("showDialog('Inventory',[el('p','Test')])");assert.equal(els.get('dialog').className,'');
});
function businessNameFor(id){return r('businessDef('+JSON.stringify(id)+').name')}
