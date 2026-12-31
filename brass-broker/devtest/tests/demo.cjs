const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:500,min:250,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:600,value:600'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}
group('catalog, all Rusty district entries reachable, five configured weights and 100,000 seeded samples',()=>{
 assert.equal(r('catalog.length'),156);assert.deepEqual(j('tiers.map((_,i)=>catalog.filter(g=>g.tier===i&&!g.minimumShop).length)'),[18,12,10,6,4]);
 reset(387);const result=j('(()=>{let count=[0,0,0,0,0],ids=new Set();for(let i=0;i<100000;i++){let g=chooseType(people[i%12]);count[g.tier]++;ids.add(g.id)}return {count,ids:[...ids]}})()');
 assert.equal(result.ids.length,r('districtPool().length'));result.count.forEach((n,i)=>assert.ok(Math.abs(n/100000-[.55,.30,.12,.02,.01][i])<.008));console.log('  rarity counts',result.count);
 assert.equal(r('people.length'),32);assert.equal(r('new Set(people.map(p=>p.sprite)).size'),32);
 assert.ok(r('Math.round(1300*1.22*auths[0][1])<85'));
});
group('traffic schedule: legal visit lengths, repeat customers, no adjacency, exact business hours',()=>{
 reset(9);const d=j(`(()=>{let seen=new Set(),lengths=new Set(),counts=[],repeats=0;for(let i=0;i<5000;i++){const z=newDaySchedule('rusty-cog',50);const o=z.order;z.visitDurations.forEach(n=>lengths.add(n));if(z.visitDurations.reduce((a,b)=>a+b,0)!==540||o.length<13||o.length>16||o.some((id,i)=>i>0&&id===o[i-1]))throw Error('schedule');repeats+=+(new Set(o).size<o.length);o.forEach(x=>seen.add(x));counts.push(o.length)}return {seen:[...seen],lengths:[...lengths],mean:counts.reduce((a,b)=>a+b)/counts.length,repeats}})()`);
 assert.equal(d.seen.length,12);assert.ok(d.lengths.every(n=>n>=20&&n<=65));assert.ok(d.mean>13&&d.mean<16);assert.ok(d.repeats>4500);assert.equal(state().intents.filter(x=>x!==null).length,1);assert.equal(state().intents[0],'buy');console.log('  schedule sample',d);
});
group('legacy active day and new schedule survive reload without rerolling quote',()=>{
 reset(109);r('delete s.visitDurations;delete s.dayClosing;s.order=people.slice(0,9).map(p=>p.id);s.intents=Array(9).fill(null);s.intents[0]="buy";s.served=0;s.minute=480;openVisit();render()');
 const legacy=state();({context,els}=load());assert.deepEqual(state(),legacy);
 while(state().phase!=='closed'){if(state().phase==='buy')yes('pass()');else yes('skipBuyer()')}
 assert.equal(state().served,9);assert.equal(state().minute,1020);const previous=state().order.at(-1);
 yes('closeDay()');assert.notEqual(state().order[0],previous);assert.ok(state().order.length>=11);assert.equal(state().minute,480);
 setter();yes('offer(10)');const active=state();({context,els}=load());assert.deepEqual(state(),active);assert.ok(r('valid(s)'));
 assert.ok(r('!valid({...s,visitDurations:s.visitDurations.map((n,i)=>i?n:19)})'));assert.ok(r('!valid({...s,order:s.order.map((id,i)=>i===1?s.order[0]:id)})'));
});
group('appraisal fee and loyalty, single charge, no time, knowledge separate',()=>{reset();setter();assert.equal(r('fee()'),50);yes('test()');no('test()');assert.equal(state().cash,1950);assert.equal(state().served,0);assert.equal(state().minute,480);assert.equal(state().appraisals,1);assert.ok(r('clue(s.visit.item).includes("Appraised")'));for(let i=0;i<2;i++){setter();yes('test()')}assert.equal(r('fee()'),45);r('s.xp=250');assert.equal(r('fee()'),45);assert.ok(r('effectiveMin()<s.visit.min'));r('s.appraisals=50');assert.equal(r('fee()'),10);setter();r('s.cash=9');no('test()');assert.equal(state().cash,9)});
group('negotiation, invalid price, refusal, time exactly once',()=>{reset();setter();no('offer(0)');no('offer(2010)');yes('offer(10)');assert.equal(state().served,0);assert.equal(state().minute,480);yes('offer(10)');assert.equal(state().served,1);assert.equal(state().minute,480+state().visitDurations[0]);setter();yes('offer(250)');assert.equal(state().served,2);assert.equal(state().minute,480+state().visitDurations.slice(0,2).reduce((a,b)=>a+b,0));assert.equal(state().xp,10);assert.equal(state().stock.length,1);assert.equal(state().cash,1750)});
group('duplicate item types independent, inventory capacity, cabinet, blocked return',()=>{reset();r('s.cash=10000');for(let i=0;i<6;i++){setter();yes('offer(250)')}assert.equal(state().stock.length,6);assert.equal(new Set(state().stock.map(x=>x.uid)).size,6);setter();yes('offer(250)');assert.equal(state().backroom.length,1);const uid=state().stock[0].uid;yes('keep('+JSON.stringify(uid)+')');assert.equal(state().stock.length,5);assert.equal(state().prize.uid,uid);setter();yes('offer(250)');no('returnPrize()');r('s.phase="market";s.visit={kind:"market",uid:s.stock[0].uid,max:1000,opening:500,counter:null,attempts:0}');const target=state().visit.uid;yes('keep('+JSON.stringify(target)+')');assert.equal(state().prize.uid,target);assert.equal(state().stock.length,6);assert.equal(state().visit.uid,null);no('sell(500)');yes('skipBuyer()')});
group('buyer negotiation limits, profitable and losing sales both earn XP, no-stock path',()=>{reset();setter();yes('offer(250)');r('s.phase="market";s.visit={kind:"market",uid:s.stock[0].uid,max:450,opening:300,counter:null,attempts:0}');no('sell(1000)');yes('askSale(1000)');assert.equal(state().served,1);yes('sell(450)');assert.equal(state().cash,2200);assert.equal(state().xp,20);setter();yes('offer(250)');r('s.phase="market";s.visit={kind:"market",uid:s.stock[0].uid,max:150,opening:100,counter:null,attempts:0}');yes('sell(100)');assert.equal(state().cash,2050);assert.equal(state().xp,40);r('s.phase="market";s.visit=makeBuyer(people[0])');assert.equal(state().visit.uid,null);yes('skipBuyer()')});
group('appraisal persists across purchase, save/reload and new run legacy isolation',()=>{reset();setter();yes('test()');yes('offer(250)');assert.equal(state().stock[0].appraised,true);no('assess(s.stock[0].uid)');yes('keep(s.stock[0].uid)');assert.equal(state().prize.appraised,true);const before=state();({context,els}=load());assert.deepEqual(state(),before);assert.equal(storage.get('llw.brassbroker.demo.v1'),'legacy-save-preserved');assert.equal(r('valid(s)'),true);r('s=fresh();openVisit();render(true)');assert.equal(state().cash,2000);assert.equal(state().prize,null);assert.equal(storage.get('llw.brassbroker.demo.v1'),'legacy-save-preserved')});
group('four day seeded mixed playthrough, clock, stock persistence, accounting',()=>{reset(77);const seen=new Set();for(let day=1;day<=4;day++){if(r("auctionInvitationPending()"))yes('chooseAuctionInvitation("skip")');const order=state().order;assert.ok(order.every((id,i)=>i===0||id!==order[i-1]));while(state().phase!=='closed'){const st=state();seen.add(st.phase);if(st.phase==='buy'){let min=r('effectiveMin()');if(st.stock.length<6&&st.cash>=min+r('rent()')&&st.visit.item.value>min)yes('offer('+min+')');else yes('pass()')}else if(st.visit.uid)yes('sell(s.visit.max)');else yes('skipBuyer()');assert.equal(state().served,st.served+1)}assert.equal(state().minute,1020);assert.equal(els.get('time').textContent,'5:00 PM');const stock=state().stock.map(x=>x.uid);yes('shopInvitationPending()?decideRelocation("later"):closeDay()');assert.equal(state().day,day+1);assert.equal(state().minute,480);assert.deepEqual(state().stock.map(x=>x.uid),stock);assert.equal(state().cash,2000+state().revenue-state().cost-state().testFees-state().expenses);assert.ok(r('valid(s)'))}assert.equal(seen.size,2);console.log('  ending cash',state().cash,'XP',state().xp)});
group('insolvency preserves cabinet',()=>{reset();setter();yes('offer(250)');yes('keep(s.stock[0].uid)');while(state().phase!=='closed'){if(state().phase==='buy')yes('pass()');else yes('skipBuyer()')}r('s.cash=0');yes('shopInvitationPending()?decideRelocation("later"):closeDay()');assert.equal(state().phase,'end');assert.equal(state().cash,0);assert.equal(state().expenses,0);assert.ok(state().ledger[0].includes('£150 rent unpaid'));assert.ok(state().prize);no('returnPrize()')});
group('all existing local assets and explicit missing-art fallback',()=>{for(const f of ['shop.png','merchandise.webp','customer-roster.webp']){assert.ok(html.includes('./'+f));assert.ok(fs.statSync(require('node:path').join(__dirname,'../'+f)).size>100)}assert.equal(r('catalog.filter(g=>g.art===null).length'),0);assert.equal(r('new Set(catalog.filter(g=>!g.sprite).map(g=>g.art)).size'),80);assert.ok(html.includes('Art pending'))});

group('photorealistic atlas manifest preserves every stable customer ID and cell',()=>{
 const m=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../customer-roster.json'),'utf8'));
 assert.deepEqual([m.atlas.width,m.atlas.height,m.atlas.columns,m.atlas.rows,m.atlas.cell_width,m.atlas.cell_height],[1440,1620,4,3,360,540]);
 assert.equal(m.characters.length,12);
 assert.deepEqual(m.characters.map(({id,name,sprite})=>({id,name,sprite})),j('people.filter(p=>p.tier!==2).map(({id,name,sprite})=>({id,name,sprite}))'));
 m.characters.forEach((c,i)=>{assert.equal(c.atlas_column,i%4);assert.equal(c.atlas_row,Math.floor(i/4));assert.deepEqual(c.normalized_rect,{x:i%4*360,y:Math.floor(i/4)*540,width:360,height:540})});
 assert.equal(m.characters[0].id,'street-urchin');
 assert.equal(m.approved_urchin_library_file_id,'libfile_b064d71b48c8819181ac4fedc20ded0c');
});

group('same-type vases, exact UID appraisal, reload and cabinet transfer',()=>{
 reset();setter('vase',',auth:2,condition:2,base:600,value:600');const real=state().visit.item.uid;
 yes('test()');yes('offer(250)');setter('vase',',auth:0,condition:2,base:600,value:20');const fake=state().visit.item.uid;
 assert.notEqual(real,fake);assert.equal(state().visit.item.appraised,false);assert.ok(!r('clue(s.visit.item)').includes('Appraised resale'));
 no('test('+JSON.stringify(real)+')');no('assess('+JSON.stringify(real)+')');no('assess("item-999999")');assert.equal(state().appraisals,1);
 yes('test()');yes('offer(250)');assert.equal(state().cash,1400);assert.equal(state().testFees,100);assert.equal(state().appraisals,2);
 yes('keep('+JSON.stringify(real)+')');const before=state();({context,els}=load());assert.deepEqual(state(),before);
 yes('returnPrize()');assert.equal(state().stock.find(x=>x.uid===fake).auth,0);assert.equal(state().stock.find(x=>x.uid===real).auth,2);assert.ok(state().stock.every(x=>x.appraised));assert.equal(r('valid(s)'),true);
});
group('loyalty milestones, exact deduction and failed requests have no effects',()=>{
 reset();r('s.cash=20000');for(let i=0;i<36;i++){setter();const f=Math.max(10,50-5*Math.floor(i/3));assert.equal(r('fee()'),f);const before=state();yes('test()');assert.equal(state().cash,before.cash-f);assert.equal(state().testFees,before.testFees+f);const after=state();no('test()');assert.deepEqual(state(),after)}
 setter();r('s.cash=9');const before=state();no('test()');no('assess("item-99999")');assert.deepEqual(state(),before);
});
group('all 156 ordinary merchandise reference guides bound every rolled classification and reveal no specific instance',()=>{
 reset();const guides=j('catalog.map(g=>({id:g.id,rows:priceGuide(g)}))');assert.equal(guides.length,156);for(const g of guides){assert.equal(g.rows.length,5);g.rows.forEach(x=>assert.ok(x.range[0]>=1&&x.range[1]>=x.range[0]))}
 const bad=r('(()=>{for(const g of catalog)for(let i=0;i<300;i++){let x=makeInstance(g),row=x.auth===0?0:x.auth===1?1:x.condition===0?2:x.condition===3?4:3;let [lo,hi]=priceGuide(g)[row].range;if(x.value<lo||x.value>hi||x.appraised)return true}return false})()');assert.equal(bad,false);
 for(const {id} of guides){setter(id);let before=j('priceGuide(lookup(s.visit.item.id))');r('s.visit.item.auth=2-s.visit.item.auth;s.visit.item.condition=3-s.visit.item.condition');assert.deepEqual(j('priceGuide(lookup(s.visit.item.id))'),before)}
});
group('four-day paid appraisal economy smoke test (selective appraisals)',()=>{
 reset(77);for(let d=1;d<=4;d++){if(r('auctionInvitationPending()'))yes('chooseAuctionInvitation("skip")');while(state().phase!=='closed'){const st=state();if(st.phase==='buy'){const min=r('effectiveMin()');if(st.stock.length<6&&st.cash>=min+r('rent()')&&st.visit.item.value>min){if(st.appraisals<d&&st.cash>=min+r('rent()')+r('fee()'))yes('test()');yes('offer('+min+')')}else yes('pass()')}else if(st.visit.uid)yes('sell(s.visit.max)');else yes('skipBuyer()')}yes('shopInvitationPending()?decideRelocation("later"):closeDay()');assert.notEqual(state().phase,'end');assert.equal(state().cash,2000+state().revenue-state().cost-state().testFees-state().expenses)}console.log('  selective appraisal cash',state().cash,'paid',state().appraisals,'fees',state().testFees);
});
console.log('PRICE GUIDE JSON '+JSON.stringify(j('catalog.map(g=>({id:g.id,name:g.name,rows:priceGuide(g)}))')));
group('auction v2 compatibility, first opening Day 3, sealed contents and reload',()=>{
 reset(77);assert.equal(r('openAuction()'),null);
 const legacy=state();delete legacy.backroom;delete legacy.auctions;storage.set('llw.brassbroker.phase1.v2',JSON.stringify(legacy));({context,els}=load());assert.deepEqual(state().stock,legacy.stock);assert.deepEqual(state().backroom,[]);assert.equal(state().cash,legacy.cash);
 r('s.day=3;render()');assert.equal(r('auctionEligible()'),true);r('openAuction()');let a=state().auctions[0];assert.equal(a.lots.length,3);assert.deepEqual(a.lots.map(x=>x.quantity),[1,2,3]);assert.equal(r('valid(s)'),true);r('auctionDialog()');let presented=els.get('dialog-body').children.map(x=>x.textContent+' '+x.children.map(y=>y.textContent).join(' ')).join(' ');assert.ok(!a.lots.some(l=>l.contents.some(x=>presented.includes(r('lookup('+JSON.stringify(x.id)+').name')))));
 const before=state();({context,els}=load());assert.deepEqual(state(),before);r('openAuction()');assert.deepEqual(state(),before);
 yes('withdrawLot(currentLot().id,currentLot().bid)');assert.equal(state().auctions[0].lots[0].status,'lost');assert.equal(state().cash,before.cash);
 yes('skipAuction()');assert.equal(state().auctions[0].lots[1].status,'skipped');assert.equal(r('currentLot()'),undefined);assert.equal(r('valid(s)'),true);
});
group('auction actual settlement, cost allocation, repeat prevention, storage and appraisal reload',()=>{
 reset(2);r('s.day=3;s.cash=2000;openAuction();render()');yes('withdrawLot(currentLot().id,currentLot().bid)');const initial=state(),l=initial.auctions[0].lots[1];
 while(r('currentLot()?.id===2'))yes('raiseLot(currentLot().id,currentLot().bid)');
 const won=state().auctions[0].lots[1];assert.equal(won.status,'won');assert.equal(won.paid,won.bid);assert.equal(won.contents,null);assert.equal(state().cash,initial.cash-won.paid);assert.equal(state().cost,initial.cost+won.paid);assert.deepEqual(state().backroom.map(x=>x.uid),won.received);assert.equal(state().backroom.reduce((a,b)=>a+b.paid,0)+(won.partReceipts??[]).reduce((a,b)=>a+b.paid,0),won.paid);assert.equal(state().minute,480);assert.equal(state().served,0);
 const before=state();no('raiseLot(2,'+l.bid+')');assert.deepEqual(state(),before);({context,els}=load());assert.deepEqual(state(),before);assert.equal(r('valid(s)'),true);
 const uid=won.received[0];yes('assess('+JSON.stringify(uid)+')');yes('moveToShelf('+JSON.stringify(uid)+')');assert.equal(state().stock[0].appraised,true);yes('keep('+JSON.stringify(uid)+')');assert.equal(state().prize.uid,uid);const after=state();({context,els}=load());assert.deepEqual(state(),after);
});
group('auction insufficient funds, full backroom, full shelves, skip via normal trade and later eligibility',()=>{
 reset(3);r('s.day=3;s.cash=290;openAuction();render()');const before=state();no('raiseLot(currentLot().id,currentLot().bid)');assert.deepEqual(state(),before);
 r('s.cash=2000;s.backroom=Array.from({length:12},()=>makeInstance(lookup("vase")));render()');const full=state();no('raiseLot(currentLot().id,currentLot().bid)');assert.deepEqual(state(),full);
 r('s.stock=Array.from({length:6},()=>makeInstance(lookup("watch")));render()');no('moveToShelf(s.backroom[0].uid)');assert.equal(state().backroom.length,12);
 r('s.stock.pop();render()');yes('moveToShelf(s.backroom[0].uid)');assert.equal(state().stock.length,6);assert.equal(state().backroom.length,11);assert.equal(r('bidAllowed(currentLot())'),false);r('s.stock.pop();render()');yes('moveToShelf(s.backroom[0].uid)');assert.equal(state().backroom.length,10);assert.equal(r('bidAllowed(currentLot())'),true);
 // Ordinary first visit closes the window; all unbid lots are skipped.
 setter();yes('pass()');assert.equal(r('auctionEligible()'),false);assert.ok(state().auctions[0].lots.every(l=>l.status==='skipped'));assert.equal(r('openAuction()'),null);assert.equal(r('valid(s)'),true);
 r('s.day=6;s.served=0;s.minute=480;openVisit();render()');assert.equal(r('auctionEligible()'),true);r('openAuction()');assert.equal(state().auctions.length,2);assert.equal(r('valid(s)'),true);
});
group('day three from actual two-day trading smoke: affordable one lot with rent reserve',()=>{
 reset(77);for(let d=1;d<=2;d++){while(state().phase!=='closed'){const st=state();if(st.phase==='buy'){const min=r('effectiveMin()');if(st.stock.length<6&&st.cash>=min+r('rent()')&&st.visit.item.value>min){if(st.appraisals<d&&st.cash>=min+r('rent()')+r('fee()'))yes('test()');yes('offer('+min+')')}else yes('pass()')}else if(st.visit.uid)yes('sell(s.visit.max)');else yes('skipBuyer()')}yes('shopInvitationPending()?decideRelocation("later"):closeDay()')}
 assert.equal(state().day,3);r('openAuction()');const before=state().cash;while(r('currentLot()?.id===1'))yes('raiseLot(currentLot().id,currentLot().bid)');assert.equal(state().auctions[0].lots[0].status,'won');assert.ok(state().cash>=150);console.log('  Day 3 cash before/after first lot',before,state().cash);
});

group('Day 1 full shelves overflow purchase, capacity 6+12, no charge or time on rejection',()=>{
 reset(77);r('s.cash=20000');for(let i=0;i<7;i++){setter('watch');yes('offer(250)')}assert.equal(state().day,1);assert.equal(state().stock.length,6);assert.equal(state().backroom.length,1);assert.equal(state().served,7);
 r('s.backroom.push(...Array.from({length:11},()=>makeInstance(lookup("watch"))))');setter();const before=state();no('offer(250)');assert.deepEqual(state(),before);assert.equal(r('valid(s)'),true);
});
group('two-way transfer preserves exact instance, targeted offer canceled, appraisal and reload',()=>{
 reset();setter('vase');yes('test()');yes('offer(250)');const x=state().stock[0];r('s.phase="market";s.visit={kind:"market",uid:s.stock[0].uid,max:1000,opening:500,attempts:0,counter:null};render()');const t=state().minute;
 yes('moveToBackroom('+JSON.stringify(x.uid)+')');assert.deepEqual(state().backroom[0],x);assert.equal(state().visit.uid,null);assert.equal(state().visit.stored,true);no('sell(500)');assert.equal(state().minute,t);no('moveToBackroom('+JSON.stringify(x.uid)+')');yes('moveToShelf('+JSON.stringify(x.uid)+')');assert.deepEqual(state().stock[0],x);assert.equal(state().visit.uid,null);assert.equal(state().minute,t);
 const before=state();({context,els}=load());assert.deepEqual(state(),before);assert.equal(r('valid(s)'),true);
});
group('journal acquisition only, repeated counterfeit, genuine appraisal, condition improvement, cabinet and sale',()=>{
 reset();setter('vase',',auth:0,condition:3');assert.deepEqual(state().journal,{});yes('test()');assert.deepEqual(state().journal,{});yes('offer(250)');assert.deepEqual(state().journal,{vase:{best:null}});
 setter('vase',',auth:2,condition:1');yes('offer(250)');assert.equal(state().journal.vase.best,null);let uid=state().stock[1].uid;yes('assess('+JSON.stringify(uid)+')');assert.equal(state().journal.vase.best,1);
 setter('vase',',auth:2,condition:3');yes('test()');yes('offer(250)');assert.equal(state().journal.vase.best,3);yes('keep(s.stock[2].uid)');assert.equal(state().prize.id,'vase');
 r('s.phase="market";s.visit={kind:"market",uid:s.stock[0].uid,max:1000,opening:500,attempts:0,counter:null};render()');yes('sell(500)');assert.deepEqual(state().journal,{vase:{best:3}});const before=state();({context,els}=load());assert.deepEqual(state(),before);
 r('s=fresh();openVisit();render()');assert.deepEqual(state().journal,{});
});
group('journal stable twelve pages, unknown labels never expose hidden metadata',()=>{
 reset();let pages=j('journalPages().map(p=>p.map(g=>g.id))');assert.deepEqual(pages.slice(0,12).map(p=>p.length),[6,6,6,4,4,4,5,5,3,3,2,2]);assert.equal(new Set(pages.flat()).size,73);assert.deepEqual(pages.slice(0,12).flat().sort(),j('catalog.filter(g=>!g.minimumShop).map(g=>g.id).sort()'));
 for(let i=0;i<12;i++){r('journalDialog('+i+')');const paper=els.get('dialog-body').children[0],cards=paper.children[3].children;assert.equal(cards.length,pages[i].length);for(const c of cards){assert.equal(c.children[1].textContent,'???');assert.equal(c.children.length,2);assert.ok(!Object.values(c.children[0].attrs).some(a=>a.includes('price')||a.includes('Genuine')))}}
 setter('watch',',auth:2,condition:3');yes('offer(250)');r('journalDialog(0)');const card=els.get('dialog-body').children[0].children[3].children[0];assert.equal(card.children[1].textContent,r('lookup("watch").name'));assert.equal(card.children.find(x=>x.className==='journal-condition').textContent,'Genuine specimen not yet confirmed');
});
group('legacy journal migration exact bought history, won lots and owned confirmed genuine only',()=>{
 reset();setter('watch',',auth:2,condition:3');yes('test()');yes('offer(250)');r('s.ledger.unshift("Day 1 · 8:00 AM · Bought Brass field compass for £250.");s.ledger.unshift("Day 1 · 8:00 AM · Passed on Blue-and-white vase.");render()');const old=state();delete old.journal;storage.set('llw.brassbroker.phase1.v2',JSON.stringify(old));({context,els}=load());assert.equal(state().journal.watch.best,3);assert.equal(state().journal.compass.best,null);assert.equal(state().journal.vase,undefined);assert.equal(state().cash,old.cash);assert.equal(r('valid(s)'),true);
});
group('won auction reveals only paid discoveries; storage liquidation preserves journal and cabinet',()=>{
 reset(33);r('s.day=3;s.cash=2000;openAuction();render()');const a=state().auctions[0];assert.deepEqual(state().journal,{});yes('withdrawLot(currentLot().id,currentLot().bid)');assert.deepEqual(state().journal,{});
 while(r('currentLot()?.id===2'))yes('raiseLot(currentLot().id,currentLot().bid)');const won=state().auctions[0].lots[1];assert.deepEqual(Object.keys(state().journal).sort(),[...new Set(won.revealed)].sort());assert.ok(Object.values(state().journal).every(x=>x.best===null));
 const recorded=state().journal;r('s.cash=0;liquidate();render()');assert.deepEqual(state().journal,recorded);const before=state();({context,els}=load());assert.deepEqual(state(),before);
});
group('relocation eligibility, defer, stale confirmation, exact fee, inventory and save continuity',()=>{
 reset();r('s.cash=7640;s.xp=200;while(s.phase!=="closed"){if(auctionInvitationPending())chooseAuctionInvitation("skip");if(s.phase==="buy")pass();else skipBuyer()}');assert.equal(r('canRelocate()'),false);no('closeDay(true)');assert.equal(state().cash,7640);
 r('s.cash=7650;s.xp=199');assert.equal(r('canRelocate()'),false);no('closeDay(true)');
 r('s.xp=200');assert.equal(r('canRelocate()'),true);r('relocationDialog()');assert.equal(state().shop,'rusty-cog');assert.equal(state().cash,7650);
 yes('decideRelocation("later")');assert.equal(state().shop,'rusty-cog');assert.equal(state().cash,7500);assert.equal(state().day,2);
 r('s.cash=8000;while(s.phase!=="closed"){if(auctionInvitationPending())chooseAuctionInvitation("skip");if(s.phase==="buy")pass();else skipBuyer()};s.stock=[makeInstance(lookup("watch"))];s.backroom=[makeInstance(lookup("vase"))];s.prize=makeInstance(lookup("ring"));s.journal={watch:{best:2},vase:{best:null}};s.stock[0].appraised=true;s.stock[0].paid=420;s.rep=77;render()');
 const before=state();yes('closeDay(true)');const after=state();assert.equal(after.shop,'shop-2');assert.equal(after.cash,before.cash-150-2500);assert.equal(after.expenses,before.expenses+2650);assert.equal(after.day,before.day+1);assert.equal(after.rep,Math.min(100,before.rep+4));for(const key of ['stock','backroom','prize','journal','xp','bought','sold','cost','revenue'])assert.deepEqual(after[key],before[key]);
 no('closeDay(true)');assert.equal(state().cash,after.cash);assert.equal(r('capacity()'),12);assert.equal(r('backroomCapacity()'),24);assert.equal(r('rent()'),450);assert.equal(r('valid(s)'),true);({context,els}=load());assert.deepEqual(state(),after);
 r('while(s.phase!=="closed"){if(auctionInvitationPending())chooseAuctionInvitation("skip");if(s.phase==="buy")pass();else skipBuyer()}');const c=state().cash;yes('shopInvitationPending()?decideRelocation("later"):closeDay(false)');assert.equal(state().cash,c-450);assert.equal(state().shop,'shop-2')
});
group('Gilded Gear 12+24 capacity, auction reserve and actual rarity roll',()=>{
 reset(42);r('s.shop="shop-2";s.day=3;s.cash=90000;openVisit();render(true);chooseAuctionInvitation("skip")');for(let i=0;i<36;i++){if(state().phase==='closed')yes('shopInvitationPending()?decideRelocation("later"):closeDay(false)');if(r('auctionInvitationPending()'))yes('chooseAuctionInvitation("skip")');setter('watch');yes('offer(250)')}assert.equal(state().stock.length,12);assert.equal(state().backroom.length,24);if(state().phase==='closed')yes('shopInvitationPending()?decideRelocation("later"):closeDay(false)');setter('watch');no('offer(250)');
 r('s=fresh();s.shop="shop-2";s.day=3;s.cash=790;openVisit();openAuction();render()');assert.equal(r('bidAllowed(currentLot())'),false);r('s.cash=800');assert.equal(r('bidAllowed(currentLot())'),true);r('s.backroom=Array.from({length:24},()=>makeInstance(lookup("watch")))');assert.equal(r('bidAllowed(currentLot())'),false);
 const counts=j('(()=>{let counts=[0,0,0,0,0];for(let i=0;i<100000;i++)counts[chooseType(gildedPeople[i%gildedPeople.length]).tier]++;return counts})()');console.log('  Shop Two rarity sample',counts);assert.deepEqual(j('classRarity[1]'),[15,40,30,12,3]);assert.equal(r("districtPool('shop-2').filter(g=>g.tier===4).length"),0); // No Gilded district legendary exists; only the 16% lower-district draw can supply one. Other rolls fall back to eligible local goods.
 counts.forEach((n,i)=>assert.ok(Math.abs(n/100000-[.154,.410,.307,.124,.005][i])<.008));
});
group('seeded campaign routes including Day 3 sealed auction and real relocation eligibility',()=>{
 for(const seed of [77,42,387,901]){
 reset(seed);let moved=null,auction=null;
 for(let n=0;n<40&&state().phase!=='end';n++){
  const d=state().day;
  if(d===3){r('openAuction()');yes('withdrawLot(currentLot().id,currentLot().bid)');while(r('currentLot()?.id===2 && bidAllowed(currentLot())'))yes('raiseLot(currentLot().id,currentLot().bid)');auction=state().auctions[0].lots.map(l=>l.status);yes('skipAuction()');const b=state();({context,els}=load());assert.deepEqual(state(),b);r('random=(()=>{let a='+ (seed+5) +';return()=>((a=(Math.imul(1664525,a)+1013904223)>>>0)/4294967296)})()')}
  if(r('auctionInvitationPending()'))yes('chooseAuctionInvitation("skip")');
  while(state().phase!=='closed'&&state().phase!=='end'){let st=state();if(st.phase==='buy'){const x=st.visit.item,min=r('effectiveMin()');if(st.stock.length<r('capacity()')&&st.cash>=min+r('rent()')&&x.value>min+50)yes('offer('+min+')');else yes('pass()')}else if(st.visit.uid){yes('sell(s.visit.max)')}else yes('skipBuyer()')}
  if(r('canRelocate()')){moved=d+1;yes('closeDay(true)');assert.equal(state().shop,'shop-2');break}if(state().phase==='closed')yes('shopInvitationPending()?decideRelocation("later"):closeDay(false)')
 }
 console.log('  seed',seed,'auction',auction,'move day',moved,'cash',state().cash,'xp',state().xp);assert.equal(r('valid(s)'),true)
 }
});

group('Rusty Cog rent, auction reserve boundary, unpaid rent, older quote and save accounting',()=>{
 reset();assert.equal(r('rent()'),150);assert.equal(state().cash,2000);r('s.day=3;s.cash=290;openAuction()');assert.equal(r('bidAllowed(currentLot())'),false);r('s.cash=300');assert.equal(r('bidAllowed(currentLot())'),true);
 reset();r('while(s.phase!=="closed"){if(auctionInvitationPending())chooseAuctionInvitation("skip");if(s.phase==="buy")pass();else skipBuyer()}');yes('shopInvitationPending()?decideRelocation("later"):closeDay()');assert.equal(state().cash,1850);assert.equal(state().expenses,150);assert.ok(state().ledger.some(x=>x.includes('Paid daily shop expenses: £150')));
 reset();setter();r('s.cash=1490;s.expenses=250;s.cost=260;s.visit.ask=750;s.visit.min=400;render()');const historical=state();({context,els}=load());assert.deepEqual(state(),historical);
 r('while(s.phase!=="closed"){if(auctionInvitationPending())chooseAuctionInvitation("skip");if(s.phase==="buy")pass();else skipBuyer()}');yes('shopInvitationPending()?decideRelocation("later"):closeDay()');assert.equal(state().expenses,400);assert.equal(state().cash,1340);assert.equal(state().cash,2000+state().revenue-state().cost-state().testFees-state().expenses);
 reset();r('while(s.phase!=="closed"){if(auctionInvitationPending())chooseAuctionInvitation("skip");if(s.phase==="buy")pass();else skipBuyer()};s.cash=70;s.cost=1930');yes('shopInvitationPending()?decideRelocation("later"):closeDay()');assert.equal(state().cash,0);assert.equal(state().expenses,70);assert.equal(state().phase,'end');assert.ok(state().ledger[0].includes('£80 rent unpaid'));assert.equal(state().cash,2000+state().revenue-state().cost-state().testFees-state().expenses);assert.ok(r('valid(s)'));
});

group('300-seed held-out visible-information economy calibration',()=>{
 const report=require('node:child_process').execFileSync(process.execPath,[require('node:path').join(__dirname,'economy.cjs'),require('node:path').join(__dirname,'../index.html'),'300','52001','30','--traffic-verify'],{encoding:'utf8'});
 console.log(report.trim());
});

group('appraisal-aware purchase suggestion, live UID, seller independence, no hidden leakage and buyer ranges',()=>{
 reset();setter('spyglass',',auth:0,condition:2,base:800,value:20');r('s.visit.ask=610;s.visit.min=300;render()');const first=state().visit.item.uid;assert.equal(r('suggestedPurchaseOffer()'),409);yes('test()');assert.equal(r('suggestedPurchaseOffer()'),14);assert.equal(state().visit.ask,610);assert.equal(state().visit.min,300);assert.equal(state().minute,480);assert.equal(state().cash,1950);
 const before=state();({context,els}=load());assert.deepEqual(state(),before);assert.equal(r('suggestedPurchaseOffer()'),14);yes('offer(10)');assert.equal(state().served,0);assert.equal(state().visit.attempts,1);assert.equal(r('suggestedPurchaseOffer()'),state().visit.counter);yes('pass()');
 setter('spyglass',',auth:2,condition:2,base:800,value:800');assert.notEqual(state().visit.item.uid,first);r('s.visit.ask=1000;s.visit.min=300;render()');const blind=r('suggestedPurchaseOffer()');r('s.visit.item.value=20');assert.equal(r('suggestedPurchaseOffer()'),blind);r('s.visit.item.value=800');yes('test()');assert.equal(r('suggestedPurchaseOffer()'),544);r('s.visit.ask=250');assert.equal(r('suggestedPurchaseOffer()'),250);r('s.visit.ask=1000;s.cash=70');assert.equal(r('suggestedPurchaseOffer()'),70);r('s.cash=0');assert.equal(r('suggestedPurchaseOffer()'),0);
 reset();setter();yes('offer(250)');setter('vase');const offered=state().visit.item.uid;const oldDefault=r('suggestedPurchaseOffer()');yes('assess(s.stock[0].uid)');assert.equal(state().visit.item.uid,offered);assert.equal(r('suggestedPurchaseOffer()'),oldDefault);r('s.cash=10');no('test()');assert.equal(r('suggestedPurchaseOffer()'),10);assert.equal(state().visit.item.appraised,false);
});
group('independent customer valuation, knowledge, demand, exact quote persistence and transaction limit',()=>{
 reset();r('s.stock=[makeInstance(lookup("spyglass"))];Object.assign(s.stock[0],{auth:2,condition:2,base:800,value:800,paid:500});s.shop="rusty-cog"');
 const invariant=j(`(()=>{const x=s.stock[0],p=people[11];const seed=()=>{random=()=>.51};seed();const a=makeBuyer(p);seed();const seller=sellerQuote(p,x);Object.assign(x,{value:20,base:100,paid:3000,appraised:true});seed();const b=makeBuyer(p);seed();const seller2=sellerQuote(p,x);return {a,b,seller:[seller.ask,seller.min,seller.perceived],seller2:[seller2.ask,seller2.min,seller2.perceived]}})()`);
 assert.deepEqual(invariant.a,invariant.b);assert.deepEqual(invariant.seller,invariant.seller2);
 assert.equal(r(`(()=>{const x={uid:'item-1',id:'spyglass',condition:2,auth:2};for(const k of ['value','base','appraised','paid'])Object.defineProperty(x,k,{get(){throw Error('secret '+k)}});s.stock=[x];random=()=>.51;return makeBuyer(people[11]).opening>0&&sellerQuote(people[11],x).ask>0})()`),true);
 reset();r('s.stock=[makeInstance(lookup("spyglass"))];Object.assign(s.stock[0],{auth:0,condition:2,base:800,value:20,paid:360});s.shop="rusty-cog"');
 const cases=j(`(()=>{const p=people[11],x=s.stock[0],g=lookup(x.id),ordinary=customerDemand[1],motivated=customerDemand[3];random=()=>.5;const expert=estimateForCustomer(p,x,'buyer',customerKnowledge[3]),novice=estimateForCustomer(p,x,'buyer',customerKnowledge[0]);const low=buyerQuote(p,x,expert,ordinary),high=buyerQuote(p,x,novice,motivated);return{expert,novice,low,high}})()`);
 assert.ok(cases.expert.perceived<cases.novice.perceived);assert.ok(cases.high.opening>cases.low.opening);assert.ok(cases.high.max>=cases.high.opening);
 const samples=j(`(()=>{const x=s.stock[0];random=(()=>{let n=818;return()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)})();const records=[];for(let i=0;i<500;i++){const p=people[i%12],b=makeBuyer(p);if(b.uid){if(b.opening>b.max||'budget' in b)throw Error('quote limit');records.push(b.opening)}}return records})()`);
 assert.ok(samples.some(n=>n<=30)&&samples.some(n=>n>200));console.log('  £20 imitation opening range',Math.min(...samples),Math.max(...samples));
 const sellerCases=j(`(()=>{const p=people[11],x={id:'aether',uid:'item-2',auth:2,condition:2,base:3500,value:3500,paid:0,appraised:false};random=()=>.1;const unaware=sellerQuote(p,x,customerKnowledge[0]);random=()=>.1;const expert=sellerQuote(p,x,customerKnowledge[3]);return {unaware:unaware.ask,expert:expert.ask}})()`);assert.ok(sellerCases.unaware<sellerCases.expert);
 reset();r('s.stock=[makeInstance(lookup("spyglass"))];Object.assign(s.stock[0],{auth:0,condition:2,base:800,value:20,paid:360});s.phase="market";s.visit=makeBuyer(people[11]);render()');const before=state().visit;assert.ok(before.uid);yes('assess(s.stock[0].uid)');assert.deepEqual(state().visit,before);const saved=state();({context,els}=load());assert.deepEqual(state(),saved);no('sell(s.visit.max+1)');
 reset();r('s.phase="buy";s.visit=makeSeller(person());render()');const quote=state().visit;yes('test()');const appraised=state().visit;assert.equal(appraised.ask,quote.ask);assert.equal(appraised.min,quote.min);assert.equal(appraised.perceived,quote.perceived);assert.equal(appraised.knowledge,quote.knowledge);assert.ok(appraised.item.appraised);const after=state();({context,els}=load());assert.deepEqual(state(),after);
});
group('10,000-visit samples per shop: varied knowledge, rare bargains, collector premiums, independent transaction limits',()=>{
 reset(431);const samples=j(`(()=>{let reports=[];for(const shop of ['rusty-cog','shop-2']){s.shop=shop;let report={shop,sellers:0,rare:0,rareBargain:0,fake:0,fakeOvervalued:0,buyers:0,genuine:0,premium:0,fakeBuyers:0,fakePremium:0,knowledge:{},demand:{}};for(let i=0;i<10000;i++){const seller=makeSeller(people[i%12]),x=seller.item;if(lookup(x.id).component)continue;report.sellers++;report.knowledge[seller.knowledge]=(report.knowledge[seller.knowledge]||0)+1;if(x.auth===2&&lookup(x.id).tier>=2){report.rare++;if(seller.ask<x.value*.5)report.rareBargain++}if(x.auth===0){report.fake++;if(seller.ask>x.value*3)report.fakeOvervalued++}s.stock=[x];const p=people[(i+5)%12],b=makeBuyer(p);if(!b.uid)continue;report.buyers++;report.demand[b.demand]=(report.demand[b.demand]||0)+1;if(b.opening>b.max||'budget' in b)throw Error('quote limit');if(x.auth===2){report.genuine++;if(b.opening>=x.value*1.1)report.premium++}if(x.auth===0){report.fakeBuyers++;if(b.opening>x.value*3)report.fakePremium++}}reports.push(report)}return reports})()`);
 for(const v of samples){assert.equal(Object.keys(v.knowledge).length,5);assert.equal(Object.keys(v.demand).length,4);assert.ok(v.rareBargain>0&&v.rareBargain<v.rare);assert.ok(v.premium>0&&v.premium<v.genuine*.5);assert.ok(v.fakeOvervalued>0&&v.fakeOvervalued<v.fake);assert.ok(v.fakePremium>0&&v.fakePremium<v.fakeBuyers);assert.ok(v.demand.motivated<v.buyers*.10);console.log('  perception sample '+JSON.stringify(v))}
});
group('no character wallets: compass, all 12 buyers, legendary quotes, counter and legacy save',()=>{
 reset(42);
 const report=j(`(()=>{const legacyBudget=240,report={};const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(const shop of ['rusty-cog','shop-2']){
 s.shop=shop;const compass=makeInstance(lookup('compass'));Object.assign(compass,{auth:2,condition:2,base:550,value:550});s.stock=[compass];random=rng(6103);
 const offers=Array.from({length:500},()=>makeBuyer(people[0]).opening);
 const oldQuote=Math.min(legacyBudget,Math.max(...offers));
 const legendary=makeInstance(lookup('automaton'));Object.assign(legendary,{auth:2,condition:2,base:11000,value:11000,paid:5000});s.stock=[legendary];random=rng(2026);
 const stats=people.filter(p=>p.tier!==2).map(p=>{const quotes=Array.from({length:100},()=>makeBuyer(p));if(quotes.some(q=>q.uid!==legendary.uid||q.max<q.opening||'budget' in q))throw Error('eligibility or maximum');return {id:p.id,min:Math.min(...quotes.map(q=>q.opening)),max:Math.max(...quotes.map(q=>q.opening)),near:quotes.find(q=>q.opening>6440&&q.opening>=q.perceived*.8&&q.opening<=q.perceived*1.25)?.opening}});
 report[shop]={oldQuote,low:Math.min(...offers),high:Math.max(...offers),stats};
 }return report})()`);
 for(const v of Object.values(report)){assert.equal(v.oldQuote,240);assert.ok(v.low<=240&&v.high>240);for(const p of v.stats){assert.ok(p.near>6440&&p.max>10000&&p.min<p.max)}}
 console.log('  uncapped seeded quotes '+JSON.stringify(report));
 reset();r(`s.stock=[makeInstance(lookup('automaton'))];Object.assign(s.stock[0],{auth:2,condition:2,base:11000,value:11000,paid:5000});s.phase='market';random=()=>.5;s.visit=makeBuyer(people[0]);render()`);
 let quote=state().visit;assert.ok(quote.max>6440);no('sell(s.visit.max+1)');yes('askSale(s.visit.max+1)');assert.equal(state().visit.counter,quote.max);assert.equal(state().visit.max,quote.max);assert.equal(state().visit.attempts,1);let before=state();({context,els}=load());assert.deepEqual(state(),before);yes('sell(s.visit.max)');assert.equal(state().cash,before.cash+quote.max);
 reset();r(`s.stock=[makeInstance(lookup('compass'))];s.phase='market';s.visit={kind:'market',uid:s.stock[0].uid,opening:240,max:240,budget:240,attempts:0,counter:null};render()`);before=state();({context,els}=load());assert.deepEqual(state(),before);no('sell(250)');yes('sell(240)');
});
group('automatic auction invitation Day 3/6/9, explicit choice, no trade or time advance, legacy continuity',()=>{
 for(const shop of ['rusty-cog','shop-2']){
  reset();r('s.shop='+JSON.stringify(shop)+';s.day=4;s.cash=10000;render()');assert.equal(r('auctionInvitationPending()'),false);
  for(const day of [3,6,9]){
   r('s.day='+day+';s.served=0;s.minute=480;openVisit();render()');assert.equal(r('auctionInvitationPending()'),true);assert.equal(els.get('dialog').open,true);assert.equal(els.get('dialog-close').disabled,true);
   const pending=state();no('offer(10)');no('pass()');no('skipBuyer()');no('sell(10)');no('askSale(10)');no('test()');assert.deepEqual(state(),pending);
   let prevented=false;els.get('dialog').oncancel({preventDefault(){prevented=true}});assert.ok(prevented);els.get('dialog-close').onclick();assert.equal(els.get('dialog').open,true);
   ({context,els}=load());assert.deepEqual(state(),pending);assert.equal(els.get('dialog').open,true);
   if(day===6){yes('chooseAuctionInvitation("attend")');assert.equal(state().auctions.length,1);assert.equal(state().minute,480);assert.equal(state().cash,pending.cash);assert.equal(els.get('dialog-close').disabled,false);const attended=state();({context,els}=load());assert.deepEqual(state(),attended);assert.equal(r('auctionInvitationPending()'),false);r('auctionDialog()');assert.equal(state().auctions.length,1);yes('skipAuction()')}
   else {yes('chooseAuctionInvitation("skip")');assert.equal(state().auctions.length,pending.auctions.length);assert.equal(state().minute,480);assert.equal(state().cash,pending.cash);assert.equal(r('auctionEligible()'),false);assert.equal(els.get('dialog').open,false);const after=state();({context,els}=load());assert.deepEqual(state(),after);assert.equal(r('auctionInvitationPending()'),false);assert.equal(r('openAuction()'),null)}
   no('chooseAuctionInvitation("attend")');if(state().phase==='buy')yes('pass()');else yes('skipBuyer()');assert.equal(state().served,1);assert.equal(r('auctionInvitationPending()'),false);assert.ok(r('valid(s)'));
  }
 }
 reset();r('s.day=3;s.cash=0;render()');yes('chooseAuctionInvitation("attend")');assert.equal(r('bidAllowed(currentLot())'),false);assert.equal(state().cash,0);yes('skipAuction()');
 reset();r('s.day=3;s.cash=2000;s.backroom=Array.from({length:12},()=>makeInstance(lookup("watch")));render()');yes('chooseAuctionInvitation("attend")');assert.equal(r('bidAllowed(currentLot())'),false);
 reset();r('s.day=3;openAuction();delete s.auctionInvitation;render()');const legacy=state();({context,els}=load());assert.deepEqual(state(),legacy);assert.equal(r('auctionInvitationPending()'),false);
 reset();r('s.day=3;openAuction();finishAuctionWindow();s.served=1;s.minute=480+dayDurations(s)[0];delete s.auctionInvitation;openVisit();render()');assert.equal(r('auctionInvitationPending()'),false);
});
group('visible workmanship bands reflect individual goods, preserve old quotes and never read hidden price',()=>{
 reset(321);
 const stats=j(`(()=>{const g=lookup('watch'),p=people[11],profile=customerKnowledge[3];const a={id:g.id,uid:'item-1',craft:0,condition:2,auth:2,day:1},b={...a,uid:'item-2',craft:4};for(const x of [a,b])for(const k of ['base','value','paid','appraised'])Object.defineProperty(x,k,{get(){throw Error('hidden '+k)}});
 random=()=>.5;const low=estimateForCustomer(p,a,'buyer',profile),lowGuide=priceGuide(g,a);random=()=>.5;const high=estimateForCustomer(p,b,'buyer',profile),highGuide=priceGuide(g,b);return{low,high,lowGuide,highGuide}})()`);
 assert.ok(stats.high.perceived>stats.low.perceived*1.5);assert.deepEqual(stats.highGuide,stats.lowGuide);
 reset(828);assert.equal(r(`(()=>{for(const g of catalog)for(let i=0;i<200;i++){const x=makeInstance(g),row=x.auth===0?0:x.auth===1?1:x.condition===0?2:x.condition===3?4:3;const [lo,hi]=priceGuide(g,x)[row].range;if(x.value<lo||x.value>hi)return false}return true})()`),true);
 reset();r(`s.stock=[makeInstance(lookup('watch'))];Object.assign(s.stock[0],{base:800,value:800,auth:2,condition:2,paid:400});delete s.stock[0].craft;s.phase='market';s.visit={kind:'market',uid:s.stock[0].uid,opening:300,max:450,attempts:0,counter:null};render()`);const old=state();({context,els}=load());const migrated=state();assert.equal(migrated.stock[0].craft,4);assert.deepEqual(migrated.visit,old.visit);assert.equal(migrated.stock[0].value,old.stock[0].value);assert.equal(migrated.stock[0].paid,old.stock[0].paid);assert.equal(migrated.cash,old.cash);assert.ok(!/£|Genuine|Imitation/.test(r('clue(s.stock[0])')));const saved=state();({context,els}=load());assert.deepEqual(state(),saved);
});
group('holding a premium genuine watch: independent actual visits, worthwhile upside and legitimate losing offers',()=>{
 reset(12);
 const report=j(`(()=>{const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let poor=0,recovered=0,loss=0,premium=0,quotes=0,fullDay=0;for(let seed=61001;seed<62001;seed++){
 random=rng(seed);s=fresh();const x=makeInstance(lookup('watch'));Object.assign(x,{auth:2,condition:2,base:800,craft:4,value:800,paid:650});s.stock=[x];openVisit();const amounts=[];
 while(s.phase!=='closed'){if(s.phase==='buy'){pass();continue}const q=s.visit;if(q.commission){if(q.uid!==null||!skipBuyer()||!s.stock.includes(x))throw Error('unrelated commission');continue}if(q.uid!==x.uid)throw Error('same UID');amounts.push(q.opening);quotes++;if(q.opening<650)loss++;if(q.opening>=800)premium++;if(!askSale(q.max+1)||s.visit.counter!==q.max||!skipBuyer()||s.visit===q||!s.stock.includes(x))throw Error('quote persistence');}
 if(s.served!==s.order.length)throw Error('visit count');fullDay++;if(amounts.length&&amounts[0]<650){poor++;if(amounts.slice(1).some(v=>v>650))recovered++}
 }return{poor,recovered,loss,premium,quotes,fullDay}})()`);
 assert.equal(report.fullDay,1000);assert.ok(report.poor>200&&report.recovered/report.poor>=.60&&report.loss/report.quotes>.20&&report.premium/report.quotes>.18);console.log('  premium holding outcomes '+JSON.stringify(report));
});
group('ordinary wholesale concessions, urgent genuine and imitation quotes, hidden-value isolation',()=>{
 reset(32);
 const q=j(`(()=>{const p=people[11],profile=customerKnowledge[3],x=makeInstance(lookup('automaton'));Object.assign(x,{auth:2,condition:2,craft:2});for(const k of ['base','value','appraised','paid'])Object.defineProperty(x,k,{get(){throw Error('hidden '+k)}});random=()=>.5;const a=sellerQuote(p,x,profile);random=()=>.5;const b=sellerQuote(p,x,profile,urgentSaleReasons[0]);return {a:[a.ask,a.min,a.perceived],b:[b.ask,b.min,b.perceived],urgent:b.urgent,reason:b.urgencyReason}})()`);
 assert.equal(q.a[2],q.b[2]);assert.ok(q.b[0]<q.a[0]*.5&&q.b[1]<q.a[1]*.5);assert.ok(q.urgent);assert.equal(q.reason,'family');
 reset();r(`s.visit=sellerQuote(person(),makeInstance(lookup('watch')),customerKnowledge[3]);s.phase='buy';s.visit.min=Math.max(20,s.visit.min);s.visit.ask=Math.max(40,s.visit.ask);render()`);
 const min=r('effectiveMin()');yes('offer(10)');assert.equal(state().visit.attempts,1);const before=state();yes('offer('+min+')');assert.equal(state().stock[0].uid,before.visit.item.uid);assert.equal(state().cash,before.cash-min);
 for(const auth of [0,2]){
  reset();r(`const urgentItem=makeInstance(lookup('automaton'));Object.assign(urgentItem,{auth:${auth},condition:2,craft:2,value:${auth===2?9000:50}});s.visit=sellerQuote(person(),urgentItem,customerKnowledge[0],urgentSaleReasons[0]);s.phase='buy';s.cash=20000;render()`);
  const original=state();r('s.cash=0');no('offer(10)');r('s.cash=20000');yes('test()');const tested=state();assert.equal(tested.visit.item.uid,original.visit.item.uid);assert.equal(tested.visit.item.auth,auth);
  for(const k of ['ask','min','perceived','knowledge','urgent','urgencyReason','cue'])assert.equal(tested.visit[k],original.visit[k],k);
  assert.equal(tested.served,original.served);assert.equal(tested.cash,19950);({context,els}=load());assert.deepEqual(state(),tested);
  const price=r('effectiveMin()');yes('offer('+price+')');assert.equal(state().cash,19950-price);assert.equal(state().stock[0].uid,original.visit.item.uid);assert.equal(state().stock[0].appraised,true);assert.equal(state().served,1);
 }
 reset();setter();yes('offer(10)');yes('offer(10)');assert.equal(state().stock.length,0);assert.equal(state().served,1);
});
group('natural urgent visits: 4% independent of tier, authenticity and customer; ordinary vs urgent discounts',()=>{
 reset(32145);
 const results=j(`(()=>{const out=[];for(const shop of ['rusty-cog','shop-2']){s.shop=shop;const groups={};let total=0,urgent=0;const ratios=[[],[]],floors=[[],[]],reasons={};for(let i=0;i<50000;i++){const p=people[i%12],v=makeSeller(p),x=v.item,g=lookup(x.id);if(g.component)continue;if(v.min<1||v.min>v.ask)throw Error('floor');total++;urgent+=+v.urgent;let k=+v.urgent;ratios[k].push(v.ask/v.perceived);floors[k].push(v.min/v.perceived);for(const key of ['tier'+g.tier,'auth'+x.auth,p.id]){const a=groups[key]??=[0,0];a[0]++;a[1]+=k}if(v.urgent)reasons[v.urgencyReason]=(reasons[v.urgencyReason]||0)+1;}const summary=a=>{a.sort((a,b)=>a-b);return [.1,.5,.9].map(q=>Math.round(a[Math.floor(q*a.length)]*1000)/10)};out.push({shop,total,urgent,groups,reasons,ask:ratios.map(summary),min:floors.map(summary)})}return out})()`);
 for(const x of results){assert.ok(x.urgent/x.total>.03&&x.urgent/x.total<.05);assert.equal(Object.keys(x.reasons).length,4);assert.ok(x.groups.tier4[1]>0&&x.groups.auth0[1]>0&&x.groups.auth2[1]>0);assert.ok(x.ask[1][1]<x.ask[0][1]*.5);assert.ok(x.min[1][1]<x.min[0][1]*.5);for(const [n,u] of Object.values(x.groups))assert.ok(u/n>.01&&u/n<.08)}
 console.log('  seller discount percentiles (p10/p50/p90) '+JSON.stringify(results));
});
group('inventory-sensitive visitor intent: identical absolute stock odds, bounded buyer cap and full nonconsecutive schedule',()=>{
 assert.ok(r('Array.from({length:7},(_,n)=>inventoryBuyerWeight(n,6)===inventoryBuyerWeight(n,12)).every(Boolean)'));
 assert.equal(r('inventoryBuyerWeight(12,12)'),6);
 reset(9127);
 const report=j(`(()=>{const results=[];for(const shop of ['rusty-cog','shop-2']){s.shop=shop;const cap=capacity(),rows=[];for(let count=0;count<=cap;count++){s.stock=Array.from({length:count},()=>makeInstance(lookup('watch')));s.served=1;let buyers=0;for(let i=0;i<2500;i++){openVisit();buyers+=s.phase==='market';if(s.intents[1]!==s.phase)throw Error('intent record')}rows.push({count,weight:inventoryBuyerWeight(count,cap),buyers})}results.push({shop,cap,rows})}return results})()`);
 for(const {cap,rows} of report){for(const {count,weight,buyers} of rows){const reference=Math.min(cap,6),expected=count===0?2:count/reference<=1/3?3:count/reference<=2/3?4:count<reference?5:6;assert.equal(weight,expected);assert.ok(Math.abs(buyers/2500-expected/9)<.04)}}
 console.log('  buyer frequency samples '+JSON.stringify(report));
 for(const shop of ['rusty-cog','shop-2']){reset(82);r(`s.shop='${shop}';s.stock=[];s.cash=100000;s.served=0;s.minute=480;openVisit();render()`);assert.equal(state().phase,'buy');const order=state().order;for(let i=0;i<order.length;i++){if(state().phase==='buy')yes('pass()');else yes('skipBuyer()');assert.equal(state().served,i+1)}assert.equal(state().phase,'closed');assert.equal(state().minute,1020);assert.ok(order.every((id,i)=>i===0||id!==order[i-1]));assert.equal(state().intents.filter(x=>x!==null).length,order.length)}
});
group('inventory updates next visitor, does not reroll active quote; old scheduled saves remain valid',()=>{
 reset(49);r(`s.intents=Array(s.order.length).fill('market');s.intents[0]='buy';s.visit=sellerQuote(person(),makeInstance(lookup('watch')),customerKnowledge[3]);s.phase='buy';s.cash=10000;s.stock=Array.from({length:5},()=>makeInstance(lookup('watch')));s.backroom=[makeInstance(lookup('watch'))];render()`);
 const old=state();({context,els}=load());assert.deepEqual(state(),old);assert.ok(r('valid(s)'));
 const uid=state().backroom[0].uid;yes('moveToShelf('+JSON.stringify(uid)+')');assert.equal(state().stock.length,6);assert.deepEqual(state().visit,old.visit);yes('test()');const current=state();assert.equal(current.visit.ask,old.visit.ask);assert.equal(current.visit.min,old.visit.min);
 ({context,els}=load());assert.deepEqual(state(),current);
 // .5 falls below 6/9 at full stock, but above 2/9 at empty stock.
 r('random=()=>.5');yes('pass()');assert.equal(state().phase,'market');assert.ok(state().visit.uid);assert.equal(state().served,1);assert.equal(state().intents[1],'market');
 const quote=state().visit;const other=state().stock.find(x=>x.uid!==quote.uid).uid;yes('moveToBackroom('+JSON.stringify(other)+')');assert.deepEqual(state().visit,quote);({context,els}=load());assert.deepEqual(state().visit,quote);
 reset();r('s.intents=Array(s.order.length).fill("market");s.intents[0]="buy";s.stock=[];s.backroom=Array.from({length:6},()=>makeInstance(lookup("watch")));random=()=>.5');yes('pass()');assert.equal(state().phase,'buy');assert.equal(state().intents[1],'buy');assert.equal(state().served,1);assert.equal(state().backroom.length,6);
});

group('catalog expansion preserves old indices and new source maps, genuine and imitation instances, auction and save',()=>{
 reset();const manifest=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../journal-art/manifest.json')));
 assert.deepEqual(j('catalog.slice(0,30).map(g=>g.id)'),Object.keys(manifest.items));
 assert.deepEqual(j('catalog.slice(30,50).map(g=>g.id)'),Object.keys(manifest.extension.items));
 assert.equal(r('conditionLabel(lookup("mantelclock"),0)'), 'Worn / nonworking');assert.equal(r('conditionLabel(lookup("bowler"),0)'), 'Worn');
 assert.deepEqual(j('journalPageArt'),[0,1,7,2,3,8,4,9,5,10,6,11]);
 for(const id of Object.keys(manifest.extension.items)){assert.deepEqual(j('merchandiseLayout["'+id+'"]'),manifest.extension.items[id].square);}
 setter('cufflinks',',auth:0,condition:3');yes('offer(250)');assert.equal(state().journal.cufflinks.best,null);
 setter('cufflinks',',auth:2,condition:2');yes('offer(250)');yes('assess(s.stock[1].uid)');assert.equal(state().journal.cufflinks.best,2);assert.equal(state().stock[0].appraised,false);
 const old=state();({context,els}=load());assert.deepEqual(state(),old);
 r('s.phase="market";s.visit={kind:"market",uid:s.stock[0].uid,max:1000,opening:500,attempts:0,counter:null};render()');yes('sell(500)');assert.equal(state().journal.cufflinks.best,2);
 const auctionIds=j('(()=>{const ids=new Set;for(let n=0;n<250;n++){s=fresh();s.day=3;for(const lot of openAuction().lots)for(const x of lot.contents)ids.add(x.id)}return [...ids]})()');assert.ok(auctionIds.includes('cufflinks')&&!auctionIds.includes('microscope'));assert.ok(auctionIds.every(id=>r('merchandisePrestige(lookup('+JSON.stringify(id)+'))')===0));
 const estateIds=j('(()=>{const ids=new Set;for(let n=0;n<250;n++){s=fresh();s.shop=\'shop-2\';s.day=3;for(const lot of openAuction().lots)for(const x of lot.contents)ids.add(x.id)}return [...ids]})()');assert.ok(estateIds.includes('microscope'));
 const sampled=j('(()=>{s=fresh();const seen=new Set;for(let n=0;n<20000;n++){const g=chooseType(people[n%12]);seen.add(g.id)}return [...seen]})()');assert.equal(sampled.length,r('districtPool().length'));assert.ok(sampled.every(id=>r('merchandisePrestige(lookup('+JSON.stringify(id)+'))')===0));
});

group('Gilded Gear second favorite, exact old save migration, slot swaps, full-capacity retrieval, liquidation and quoting',()=>{
 reset();assert.equal(r('favoriteCapacity()'),1);r('s.stock=[makeInstance(lookup("watch"))];recordAcquisition(s.stock[0]);s.stock[0].appraised=true;s.stock[0].paid=470;render()');const first=state().stock[0];no('keep(s.stock[0].uid,1)');yes('keep(s.stock[0].uid,0)');
 r('s.cash=10000;s.xp=200;while(s.phase!=="closed"){if(auctionInvitationPending())chooseAuctionInvitation("skip");if(s.phase==="buy")pass();else skipBuyer()}');yes('closeDay(true)');assert.equal(r('favoriteCapacity()'),2);assert.equal(r('capacity()'),12);assert.equal(r('backroomCapacity()'),24);assert.deepEqual(state().prize,first);assert.equal(r('favoriteAt(1)'),null);
 r('s.stock=[makeInstance(lookup("clockworkdragon")),makeInstance(lookup("compass"))];s.stock.forEach(recordAcquisition);s.stock[0].paid=740;render()');const second=state().stock[0];yes('keep(s.stock[0].uid,1)');assert.deepEqual(state().prize2,second);assert.deepEqual(state().prize,first);
 yes('assess(s.prize2.uid)');const rated=state().prize2;assert.equal(r('favoriteIndex(s.prize2.uid)'),1);assert.equal(r('valid(s)'),true);
 const saved=state();({context,els}=load());assert.deepEqual(state(),saved);assert.equal(r('valid({...s,prize2:s.prize})'),false);
 r('s.stock=Array.from({length:12},()=>makeInstance(lookup("compass")));recordAcquisition(s.stock[0]);s.phase="market";s.visit={kind:"market",uid:s.stock[0].uid,opening:500,max:700,attempts:0,counter:null};render()');const target=state().stock[0];no('returnPrize(1)');yes('keep(s.stock[0].uid,1)');assert.equal(state().stock.length,12);assert.deepEqual(state().prize2,target);assert.deepEqual(state().stock[11],rated);assert.deepEqual(state().prize,first);assert.equal(state().visit.protected,true);assert.equal(state().visit.uid,null);
 yes('returnPrize(1,"backroom")');assert.equal(r('favoriteAt(1)'),null);assert.deepEqual(state().backroom[0],target);no('returnPrize(1)');yes('keep(s.stock[11].uid,1)');assert.deepEqual(state().prize2,rated);
 r('s.cash=0;for(const x of [...s.stock,...s.backroom])x.value=10;liquidate();render()');assert.deepEqual(state().prize,first);assert.deepEqual(state().prize2,rated);assert.ok(r('valid(s)'));
 const final=state();({context,els}=load());assert.deepEqual(state(),final);
});

group('automatic relocation invitation, persisted first eligibility, defer, revisit, exact move onto estate day',()=>{
 reset();r('s.day=4;s.cash=8000;s.xp=200;while(s.phase!=="closed"){if(auctionInvitationPending())chooseAuctionInvitation("skip");if(s.phase==="buy")pass();else skipBuyer()}render()');assert.equal(r('shopInvitationPending()'),true);assert.equal(els.get('dialog-close').disabled,true);const pending=state();({context,els}=load());assert.deepEqual(state(),pending);assert.equal(r('shopInvitationPending()'),true);no('closeDay(false)');assert.equal(state().cash,8000);
 yes('decideRelocation("later")');assert.equal(state().day,5);assert.equal(state().cash,7850);assert.equal(state().shopInvitation.choice,'later');const deferred=state();({context,els}=load());assert.deepEqual(state(),deferred);assert.equal(r('shopInvitationPending()'),false);r('relocationDialog()');no('decideRelocation("accept")');
 r('while(s.phase!=="closed"){if(auctionInvitationPending())chooseAuctionInvitation("skip");if(s.phase==="buy")pass();else skipBuyer()}render()');assert.equal(r('shopInvitationPending()'),false);assert.equal(r('canRelocate()'),true);r('s.cash=7640');no('decideRelocation("accept")');assert.equal(state().day,5);r('s.cash=7850');yes('decideRelocation("accept")');assert.equal(state().day,6);assert.equal(state().cash,5200);assert.equal(state().expenses,2800);assert.equal(state().shop,'shop-2');assert.equal(state().shopInvitation.choice,'accepted');assert.equal(r('auctionInvitationPending()'),true);assert.equal(r('shopInvitationPending()'),false);assert.equal(els.get('dialog-close').disabled,true);no('decideRelocation("accept")');yes('chooseAuctionInvitation("attend")');assert.equal(state().auctions[0].kind,'estate');assert.equal(state().minute,480);assert.equal(state().served,0);assert.ok(r('valid(s)'));
});
group('estate auction calibration, sealed provenance, reserve, storage, exact once-only settlement, historical bank continuity',()=>{
 reset();r('s.shop="shop-2";s.day=3;s.cash=3000;openVisit();render();chooseAuctionInvitation("attend")');let a=state().auctions[0];assert.equal(a.kind,'estate');assert.deepEqual(a.lots.map(x=>x.quantity),[2,3,4]);assert.deepEqual(a.lots.map(x=>x.opening),[250,350,500]);assert.equal(r('nextBid(currentLot())'),350);assert.equal(r('valid(s)'),true);
 r('s.cash=790');assert.equal(r('bidAllowed(currentLot())'),false);r('s.cash=800');assert.equal(r('bidAllowed(currentLot())'),true);r('s.cash=3000;s.backroom=Array.from({length:23},()=>makeInstance(lookup("watch")))');assert.equal(r('bidAllowed(currentLot())'),false);r('s.backroom=[];render()');const before=state();while(r('currentLot()?.id===1'))yes('raiseLot(currentLot().id,currentLot().bid)');const won=state().auctions[0].lots[0];assert.equal(won.status,'won');assert.equal(state().cash,before.cash-won.paid);assert.equal(state().backroom.length,2);assert.equal(state().backroom.reduce((a,b)=>a+b.paid,0)+(won.partReceipts??[]).reduce((a,b)=>a+b.paid,0),won.paid);assert.equal(state().served,0);assert.equal(state().minute,480);no('raiseLot(1,250)');const saved=state();({context,els}=load());assert.deepEqual(state(),saved);yes('skipAuction()');assert.ok(r('valid(s)'));
 reset();r('s.day=3;openAuction();finishAuctionWindow();s.shop="shop-2";render()');const old=state();({context,els}=load());assert.deepEqual(state(),old);assert.equal(r('auctionConfig(auctionToday()).increment'),50);assert.equal(r('auctionConfig(auctionToday()).name'),'Bank deposit-box auction');
 const result=j(`(()=>{const counts=[0,0,0,0,0],samples=[];let fakes=0,items=0,losses=0,totalMargin=0;for(let i=0;i<3000;i++){s=fresh();s.shop='shop-2';s.day=3;s.cash=100000;openVisit();const a=openAuction();for(const l of a.lots){const price=l.opening+100+Math.floor(Math.max(0,l.ceiling-l.opening)/200)*200,value=l.contents.reduce((sum,x)=>sum+x.value,0);losses+=price>value;totalMargin+=value-price;for(const x of l.contents){counts[lookup(x.id).tier]++;items++;fakes+=x.auth===0}}}return {counts,items,fakes,losses,totalMargin}})()`);
 console.log('  Estate risk sample '+JSON.stringify(result));assert.deepEqual(j('ESTATE.weights'),[35,35,20,8,2]); // District filtering redirects the unavailable local Legendary draws.
 result.counts.forEach((n,i)=>assert.ok(Math.abs(n/result.items-[.352,.360,.200,.085,.003][i])<.012));assert.ok(result.fakes/result.items>.16&&result.fakes/result.items<.20);assert.ok(result.losses>1000&&result.losses<8000);
});

// Additional scoped Tier II restoration regression (same workflow entry point).
require('./restoration.cjs');

group('Gilded Gear visitor roster, reputation bands, stable old save and independent premium specialists',()=>{
 reset(5061);
 const report=j(`(()=>{let result=[];for(const rep of [0,39,40,59,60,79,80,100]){const seen=new Set;let tier2=0;for(let i=0;i<5000;i++){const order=dailyOrder('shop-2',rep);if(order.length!==9||order.some((id,i)=>i>0&&id===order[i-1]))throw Error('duplicate');for(const id of order){seen.add(id);if(gildedPeople.some(p=>p.id===id))tier2++}}result.push({rep,tier2:tier2/45000,seen:seen.size})}return result})()`);
 for(const row of report){assert.ok(Math.abs(row.tier2-r('tierTwoChance('+row.rep+')'))<.012,JSON.stringify(row));assert.equal(row.seen,32)}
 console.log('  Reputation distribution '+JSON.stringify(report));
 assert.equal(r('gildedPeople.length'),20);assert.equal(r('new Set(people.map(p=>p.id)).size'),32);
 assert.equal(r('gildedPeople.every(p=>p.favorites.every(id=>!!lookup(id)))'),true);
 assert.equal(r('Array.from({length:200},()=>dailyOrder("rusty-cog",100)).flat().some(id=>gildedPeople.some(p=>p.id===id))'),false);
 // Old shop-two schedules loaded exactly; fresh shop-one rejects new IDs.
 reset();r('s.shop="shop-2";render(true)');const legacy=state();({context,els}=load());assert.deepEqual(state(),legacy);
 reset();assert.equal(r('(()=>{const v=JSON.parse(JSON.stringify(s));v.order[0]=gildedPeople[0].id;return valid(v)})()'),false);
 r('s.shop="shop-2";s.order=dailyOrder("shop-2",100,s.order.length);openVisit();render(true)');const newSave=state();assert.ok(r('valid(s)'));({context,els}=load());assert.deepEqual(state(),newSave);
 const sample=j(`(()=>{const p=gildedPeople.find(p=>p.id==='master-clockmaker'),g=lookup('mantelclock');let k=0,b=0;for(let i=0;i<5000;i++){if(['expert','knowledgeable'].includes(customerProfile(p,g).id))k++;if(['expert','knowledgeable'].includes(customerProfile(people[0],g).id))b++}const x=makeInstance(g);Object.assign(x,{auth:2,condition:2,craft:4});for(const prop of ['value','base','paid','appraised'])Object.defineProperty(x,prop,{get(){throw Error('hidden '+prop)}});s.stock=[x];const quotes=Array.from({length:25},()=>makeBuyer(p));return {specialist:k/5000,baseline:b/5000,quotes:quotes.map(q=>({opening:q.opening,max:q.max,knowledge:q.knowledge}))}})()`);
 assert.ok(sample.specialist>sample.baseline+.15);assert.ok(sample.quotes.every(q=>q.max>=q.opening&&q.opening>=1));assert.ok(new Set(sample.quotes.map(q=>q.opening)).size>5);
 console.log('  Specialist knowledge '+sample.specialist+' vs original '+sample.baseline);
});

group('valuation audit: independent replica bids, held UID and purchase recommendation',()=>{
 const out=require('node:child_process').execFileSync(process.execPath,[require('node:path').join(__dirname,'valuation-audit.cjs')],{encoding:'utf8'});
 const report=JSON.parse(out).after;
 for(const [shop,stats] of Object.entries(report))console.log('  '+shop+' repeated bids at or below £10 '+JSON.stringify(stats.repeat));
});

group('open occupied personal display case through the existing click handler',()=>{
 reset();r('s.shop="shop-2";s.prize=makeInstance(lookup("watch"));s.prize2=makeInstance(lookup("vase"));render(true)');r("$('prize-case-2').onclick()");assert.equal(els.get('dialog').open,true);assert.equal(els.get('dialog-title').textContent,'Personal collection');
});
// Crown, migration, and empire release gates.
require('./crown.cjs');
require('./currency.cjs');
require('./empire.cjs');
require('./opening.cjs');
group('90,000 three-tier seller quotes, overlapping prices and appraisal leakage',()=>{
 const out=require('node:child_process').execFileSync(process.execPath,[require('node:path').join(__dirname,'seller-audit.cjs')],{encoding:'utf8',maxBuffer:8*1024*1024});
 const report=JSON.parse(out).after;
 for(const [shop,stats] of Object.entries(report))console.log('  '+shop+' genuine low-price count '+stats.overall[2].low+'/'+stats.overall[2].n+'; premium imitation count '+stats.overall[0].premium+'/'+stats.overall[0].n);
});

require("./expansion.cjs");

require("./phase-two.cjs");
require("./phase-three.cjs");

require("./prestige.cjs");

require("./merchandise-expansion.cjs");
require("./merchandise-art.cjs");
