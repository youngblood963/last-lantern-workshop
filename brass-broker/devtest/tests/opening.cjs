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
 for(const shop of ['rusty-cog','shop-2','shop-3']){r('s=fresh();s.shop='+JSON.stringify(shop)+';for(let i=0;i<7*18;i++)rep(2)');assert.equal(r('s.rep'),63);assert.equal(r('s.cash'),2000)}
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
 r('gazetteDialog(0,false,1)');const commerce=walk(els.get('dialog-body').children[0]);assert.equal(commerce.filter(x=>x.className==='gazette-district').length,1);
 for(const district of saved.empire.gazette[0].rows.filter(x=>x.district===0))for(const store of district.stores){assert.ok(commerce.some(x=>x.textContent===businessNameFor(store.id)));assert.ok(commerce.some(x=>x.textContent===store.status))}
 assert.ok(!commerce.some(x=>x.textContent==='The Gilded Gear'));
 assert.deepEqual(state(),saved);
 r('gazetteDialog(s.empire.gazette.length)');assert.ok(els.get('dialog-body').children[0].className.includes('opening-edition'));
 assert.deepEqual(state(),saved);
 r("showDialog('Inventory',[el('p','Test')])");assert.equal(els.get('dialog').className,'');
});
function businessNameFor(id){return r('businessDef('+JSON.stringify(id)+').name')}

group('Clockwork Monopoly triggers only on the sixth exact ownership, earns a real front page and preserves sandbox',()=>{
 r("s=fresh();s.shop='shop-3';s.xp=450;s.cash=150000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();ensureEmpire();for(const d of businessDefs.filter(d=>!d.primary)){const b=s.empire.businesses[d.id];b.withdrawn=b.openingCapital;b.cash=0}while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}");
 assert.equal(r('s.empire.gazette[0].rows.length'),3);const rows=j('s.empire.gazette[0].rows');
 yes('acquireBusiness("iron-exchange")');yes('acquireBusiness("brass-emporium")');assert.equal(r('s.campaign.monopoly'),undefined);const before=state();const price=r('acquisitionQuote("imperial-cabinet").total');yes('acquireBusiness("imperial-cabinet")');no('acquireBusiness("imperial-cabinet")');
 assert.equal(r('s.cash'),before.cash-price);assert.equal(r('s.rep'),before.rep+6);assert.equal(r('s.phase'),'closed');yes('monopolyPending()');assert.equal(r('s.empire.gazette[0].editorial.placement'),10);yes('s.empire.gazette[0].editorial.significant');assert.equal(r('s.campaign.monopoly.shops.length'),6);assert.deepEqual(j('s.empire.gazette[0].rows'),rows);assert.equal(els.get('dialog-title').textContent,'The Clockwork Monopoly');assert.equal(r('valid(s)'),true);
 const issue=j('s.empire.gazette[0].monopoly');const achieved=state();({context,els}=load());assert.deepEqual(state(),achieved);yes('monopolyPending()');no('checkMonopoly()');
 yes('acknowledgeMonopoly()');no('acknowledgeMonopoly()');r("s.empire.home.framedEdition=s.day;merit(1,'Later genuine achievement','Another documented event.',5);render()");assert.deepEqual(j('s.empire.gazette[0].monopoly'),issue);assert.equal(r('s.empire.gazette[0].editorial.placement'),10);assert.equal(r('s.empire.history.filter(x=>x.text.startsWith("The Clockwork Monopoly achieved")).length'),1);
 const acknowledged=state();({context,els}=load());assert.deepEqual(state(),acknowledged);no('monopolyPending()');yes('closeDay()');assert.equal(r('s.day'),2);assert.notEqual(r('s.phase'),'end');yes('liquidatorPending()');yes('liquidatorDecline(currentBusinessId())');yes('chooseAuctionInvitation("skip")');setter();yes('offer(25)');assert.equal(r('s.bought'),1);assert.equal(r('valid(s)'),true);no('checkMonopoly()');assert.deepEqual(j('s.empire.gazette.find(g=>g.day===1).monopoly'),issue);assert.equal(r('s.empire.home.framedEdition'),1);assert.equal(r('s.campaign.monopoly.acknowledged'),true);
});
group('six-shop legacy save celebrates at next recorded closing without rewriting historical market shares',()=>{
 r("s=fresh();s.shop='shop-3';s.cash=100000;s.xp=450;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();ensureEmpire();for(const b of Object.values(s.empire.businesses)){b.owner='player';if(b.id!==s.empire.active)b.status='idle'}render()");
 assert.equal(r('s.campaign.monopoly'),undefined);const legacy=state();({context,els}=load());assert.deepEqual(state(),legacy);
 r("while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}");yes('monopolyPending()');assert.equal(r('s.campaign.monopoly.day'),1);assert.equal(r('valid(s)'),true);assert.equal(r('s.empire.gazette.filter(g=>g.monopoly).length'),1);yes('acknowledgeMonopoly()');yes('closeDay()');yes('liquidatorPending()');yes('liquidatorDecline(currentBusinessId())');yes('chooseAuctionInvitation("skip")');r("while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}");no('monopolyPending()');assert.equal(r('s.empire.gazette.filter(g=>g.monopoly).length'),1);assert.equal(r('s.empire.gazette[0].monopoly'),undefined);assert.equal(r('valid(s)'),true);
});
