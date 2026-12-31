const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(k,v){this[k]=v}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const storage=new Map([['llw.brassbroker.demo.v1','legacy-save-preserved']]);
function load(){const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});vm.runInContext(js,context);return {context,els}}
let {context,els}=load();const r=t=>vm.runInContext(t,context),j=t=>JSON.parse(r('JSON.stringify('+t+')')),state=()=>j('s'),yes=t=>assert.equal(r(t),true,t),no=t=>assert.equal(r(t),false,t);
function reset(seed=42){r('random=(()=>{let a='+seed+';return()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)})();s=fresh();openVisit();render(true)')}
function setter(type='watch',overrides=''){r('s.visit={kind:"buy",item:makeInstance(lookup("'+type+'")),ask:50,min:25,attempts:0,counter:null};s.phase="buy";Object.assign(s.visit.item,{auth:2,condition:2,base:60,value:60'+overrides+'});render()')}
function group(name,fn){fn();console.log('PASS '+name)}
group('old reputation fraction migrates without changing visible reputation; two trades grant one point',()=>{
 reset();r('s.rep=20;s.campaign.ticks=6;delete s.campaign.reputationScale;save()');assert.equal(r('s.rep'),20);assert.equal(r('career().ticks'),3);({context,els}=load());assert.equal(r('career().ticks'),3);r('rep(2)');assert.equal(r('s.rep'),21);r('rep(-1)');assert.equal(r('career().ticks'),0);
});
group('present appraisal once, changes both asking and reservation, never charges or grants reputation',()=>{
 reset();setter('watch',',auth:0,value:20');r('s.visit.item.appraised=true;s.visit.ask=100;s.visit.min=80;random=()=>.4');const before=state();yes('presentAppraisal()');assert.ok(r('s.visit.ask<100&&s.visit.min<=s.visit.ask&&s.visit.presented'));no('presentAppraisal()');assert.equal(r('s.cash'),before.cash);assert.equal(r('s.rep'),before.rep);assert.equal(r('valid(s)'),true);({context,els}=load());no('presentAppraisal()');
});
group('paid evening survives save and reload, no duplicate rent or district issue, advances once',()=>{
 reset();r("s.cash=20000;while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}");const before=state(),rent=r('rent()');yes('settleEvening()');assert.equal(r('s.day'),before.day);assert.equal(r('s.cash'),before.cash-rent);const paid=state();yes('settleEvening()');assert.deepEqual(state(),paid);assert.equal(r('valid(s)'),true);({context,els}=load());assert.deepEqual(state(),paid);yes('startNextBusinessDay()');no('startNextBusinessDay()');assert.equal(r('s.day'),before.day+1);assert.equal(r('s.expenses'),paid.expenses);
});
group('timed auctions persist quantities and time, buy to cash limit, reset on accepted bids, settle exactly once',()=>{
 reset();r("s.day=3;s.cash=2000;openVisit();openAuction('timed');auctionLive(currentLot());save()");assert.equal(r('valid(s)'),true);assert.ok(r('auctionToday().lots.every((l,i)=>{const b=auctionRanges(AUCTION)[i];return l.quantity>=b[0]&&l.quantity<=b[1]})'));r('tickLive(6000)');assert.equal(r('currentLot().live.remaining'),14000);({context,els}=load());assert.equal(r('currentLot().live.remaining'),14000);r('currentLot().ceiling=currentLot().opening;s.cash=nextBid(currentLot())');const cost=r('s.cash'),q=r('currentLot().quantity');yes('liveBid(currentLot(),currentLot().bid,s.cash)');assert.equal(r('currentLot().live.remaining'),12000);assert.equal(r('s.cash'),cost);r('tickLive(12000)');assert.equal(r('s.cash'),0);assert.equal(r('s.backroom.length'),q);assert.equal(r('s.backroom.reduce((n,x)=>n+x.paid,0)'),cost);assert.equal(r('auctionToday().review'),1);assert.equal(r('valid(s)'),true);const won=state();r('tickLive(15000)');assert.deepEqual(state(),won);yes('continueAuction()');assert.equal(r('currentLot().live.remaining'),20000);yes('departAuction()');assert.equal(r('auctionEligible()'),false);assert.equal(r('s.backroom.length'),q);assert.equal(r('valid(s)'),true);
});
group('late competitor bid resets timer, withdrawal never charges player',()=>{
 reset();r("s.day=3;s.cash=5000;openVisit();openAuction('timed');auctionLive(currentLot());currentLot().ceiling=10000;random=()=>.72");yes('liveBid(currentLot(),currentLot().bid,nextBid(currentLot()))');const cash=r('s.cash');r('tickLive(currentLot().live.delay)');assert.equal(r('currentLot().live.leader'),'rival');assert.equal(r('currentLot().live.remaining'),12000);yes('resolveLive(currentLot(),true)');assert.equal(r('s.cash'),cash);assert.equal(r('valid(s)'),true);
});

group('rival hesitation and equal deadline resolve player win, reject late and stale bids',()=>{
 for(const exact of [false,true]){
  reset();r("s.day=3;s.cash=5000;openVisit();openAuction('timed');currentLot().ceiling=10000;random=()=>.99");
  yes('liveBid(currentLot(),currentLot().bid,nextBid(currentLot()))');assert.ok(r('currentLot().live.delay>12000'));
  if(exact)r('currentLot().live.delay=12000');const amount=r('currentLot().bid'),cash=r('s.cash');
  r('tickLive(11999)');assert.equal(r('currentLot().live.remaining'),1);r('tickLive(1)');assert.equal(r('auctionToday().lots[0].status'),'won');assert.equal(r('s.cash'),cash-amount);
  const settled=state();no('liveBid(auctionToday().lots[0],auctionToday().lots[0].bid,auctionToday().lots[0].bid+100)');r('tickLive(20000)');assert.deepEqual(state(),settled);yes('valid(s)');
 }
});
group('legacy active auction saves resume with extended countdown, same money, merchandise, ceiling and scheduled rival',()=>{
 for(const participated of [false,true]){
  reset();r("s.day=3;s.cash=5000;openVisit();openAuction('timed');auctionLive(currentLot());currentLot().ceiling=10000");
  if(participated)yes('liveBid(currentLot(),currentLot().bid,nextBid(currentLot()))');
  r('delete currentLot().live.timingVersion;currentLot().live.remaining=3000;currentLot().live.delay='+ (participated?'2000':'null')+';save()');
  const old=state();({context,els}=load());assert.deepEqual(state(),old);r('auctionLive(currentLot());save()');
  const expected=structuredClone(old);const active=expected.auctions.at(-1).lots[0].live;active.timingVersion=2;active.remaining=participated?10000:8000;assert.deepEqual(state(),expected);
  ({context,els}=load());r('auctionLive(currentLot())');assert.deepEqual(state(),expected);yes('valid(s)');
 }
});
group('old automatic maximum is cleared on reload; rival responses never auto-raise a bid',()=>{
 reset();r("s.day=3;s.cash=5000;openVisit();openAuction('timed');currentLot().ceiling=10000;random=()=>0");
 const inc=r('auctionConfig(auctionToday()).increment'),first=r('nextBid(currentLot())');no('liveBid(currentLot(),currentLot().bid,nextBid(currentLot())+2*auctionConfig(auctionToday()).increment,true)');
 yes('liveBid(currentLot(),currentLot().bid,nextBid(currentLot()))');r('currentLot().live.maximum=currentLot().bid+3*auctionConfig(auctionToday()).increment;save()');const cash=r('s.cash'),bid=r('currentLot().bid');({context,els}=load());assert.equal(r('currentLot().live.maximum'),null);assert.equal(r('currentLot().bid'),bid);assert.equal(r('s.cash'),cash);
 r('tickLive(750)');assert.equal(r('currentLot().bid'),first+inc);assert.equal(r('currentLot().live.leader'),'rival');assert.equal(r('currentLot().live.remaining'),11900);
 r('tickLive(12000)');assert.equal(r('auctionToday().lots[0].status'),'lost');assert.equal(r('s.cash'),5000);yes('valid(s)');
});
group('all four auction houses conceal quantity and reserve the public maximum, with randomized fixed-price lots',()=>{
 const configurations=[['rusty-cog',3,[[1,2],[2,4],[3,5]]],['shop-2',3,[[1,3],[2,5],[3,6]]],['shop-3',2,[[2,4],[3,6],[4,8]]],['shop-3',4,[[1,1],[1,1],[1,1],[2,4]]]];
 for(const [shop,day,ranges] of configurations){
  const rolls=ranges.map(()=>new Set());
  for(let seed=1;seed<=50;seed++){
   reset(seed);r(`s.shop='${shop}';s.day=${day};s.cash=200000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();openAuction('timed')`);
   const a=state().auctions[0];assert.deepEqual(j('auctionRanges(auctionConfig(auctionToday()))'),ranges);
   a.lots.forEach((l,i)=>{const [lo,hi]=ranges[i];rolls[i].add(l.quantity);assert.ok(l.quantity>=lo&&l.quantity<=hi);if(l.pricingVersion===1){const g=j('lookup('+JSON.stringify(l.catalogId)+')'),inc=r('GRAND.increment');assert.ok(g.photoFile&&l.opening>=Math.round((g.lo+g.hi)*.05/inc)*inc&&l.opening<=Math.round((g.lo+g.hi)*.085/inc)*inc)}else assert.equal(l.opening,r(`auctionConfig(auctionToday()).openings[${i}]`));if(lo!==hi)assert.equal(r(`lotLabel(auctionToday().lots[${i}],auctionConfig(auctionToday()))`),lo+'–'+hi+' sealed objects')});
   yes('valid(s)');
  }
  rolls.forEach((set,i)=>assert.equal(set.size,ranges[i][1]-ranges[i][0]+1));
  reset(31);r(`s.shop='${shop}';s.day=${day};s.cash=200000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();openAuction('timed')`);
  r("while(currentLot().catalogId){resolveLive(currentLot(),true);continueAuction()}");
  const max=r('lotStorageNeed(currentLot())');r(`s.backroom=Array.from({length:backroomCapacity()-${max}+1},()=>makeInstance(lookup('watch')))`);no('bidAllowed(currentLot())');
  r('s.backroom.pop();currentLot().ceiling=currentLot().opening');yes('bidAllowed(currentLot())');const actual=r('currentLot().quantity'),before=r('s.backroom.length'),cash=r('s.cash'),bid=r('nextBid(currentLot())');yes('liveBid(currentLot(),currentLot().bid,nextBid(currentLot()))');r('tickLive(12000)');assert.equal(r('s.backroom.length'),before+actual);assert.equal(r('s.cash'),cash-bid);assert.equal(r('auctionToday().lots.find(l=>l.id===auctionToday().review).revealed.length'),actual);yes('valid(s)');
  console.log(shop,day,'unique quantities',rolls.map(x=>[...x].sort()));
 }
});
