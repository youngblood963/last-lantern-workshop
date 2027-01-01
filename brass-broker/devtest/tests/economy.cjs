const inlineScript=require('./helpers/inline-script.cjs');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const file=process.argv[2]||path.join(__dirname,'../index.html'),count=Number(process.argv[3]||300),startSeed=Number(process.argv[4]||10001),days=Number(process.argv[5]||15);
const html=fs.readFileSync(file,'utf8'),js=inlineScript(html);
class Element{constructor(){this.style={setProperty(){}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:()=>null,setItem(){}}});
vm.runInContext(js,context);
const run=vm.runInContext(`(()=>{
 render=()=>{};const denom=n=>typeof denomination==='function'?denomination(n):n;
 const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const visible=(x)=>{const g=lookup(x.id),description=clue(x),guide=priceGuide(g,x);let row=description.includes('Scuffs catch the light')?2:description.includes('even sheen')?4:3;
 const [lo,hi]=guide[row].range;const estimated=description.match(/Appraised resale estimate: £(\\d+)/);const rough=description.match(/Estimated resale £(\\d+)–£(\\d+)/);
 const estimate=estimated?Number(estimated[1]):rough?(Number(rough[1])+Number(rough[2]))/2:(lo+hi)/2;
 return {description,estimate,suspicious:/Imitation|Unverified replacement parts|Altered \\/ replacement material/.test(description),appraised:!!estimated};};
 // Policies see only displayed money, price guide, clue text, appraisal result and actual negotiation replies.
 function decision(policy,roll){
   // Prestige customers quote a fixed premium rather than a negotiation. Exercise their actual UI choices.
   if(s.visit?.commission)return buyerItem()?sell(s.visit.opening):skipBuyer();
   if(s.phase==='buy'){
     const v=s.visit,ask=v.ask,room=capacity()-s.stock.length,held=s.stock.length+s.backroom.length,available=s.cash-(policy==='careless'?0:rent());
     if(room<=0||available<1||inventoryFull())return pass();
     let obs=visible(v.item);
     const appraise=policy==='careless'?roll()<.35:policy==='beginner'?ask>=denom(55)&&roll()<.17:policy==='casual'?ask>=denom(35)&&roll()<.16:ask>=denom(65)&&roll()<.14&&s.cash>=ask+fee(v.item)+rent()+denom(20);
     if(appraise&&available>=fee(v.item)+Math.min(ask,denom(20))){test();obs=visible(v.item)}
     const cash=s.cash-(policy==='careless'?0:rent());
     if(policy==='careless'){if(ask<=cash)return offer(ask);if(cash>0&&roll()<.6)return offer(cash);return pass()}
     // Casual human: limited stock, occasionally pays asking, simple rounded counter, no perfect information.
     if(policy==='casual'){
       if(ask>cash||held>=4||obs.suspicious&&roll()<.8||ask>obs.estimate*1.12)return pass();
       if(roll()<.55)return offer(ask);
       const maximum=Math.min(cash,Math.round(obs.estimate*.95));let served=s.served;
       offer(Math.max(1,Math.floor(ask*.80)));
       if(s.served===served&&s.phase==='buy'){const counter=s.visit.counter;if(counter!==null&&counter<=maximum)offer(counter);else pass()}
       return;
     }
     if(obs.suspicious&&(!obs.appraised||obs.estimate<ask*.75))return pass();
     const limit=Math.floor(Math.min(cash,obs.estimate*(policy==='cautious'?.70:.84),s.cash*(held>=3?.48:.72)));
     if(limit<1||ask>limit*2.2)return pass();
     let suggested=obs.appraised?(typeof suggestedPurchaseOffer==='function'?suggestedPurchaseOffer():Math.max(1,Math.min(ask,cash,Math.round(ask*(.67-Math.min(.1,(level()-1)*.015)))))):null;let price=Math.max(1,Math.min(ask,limit,suggested??Math.round(ask*(policy==='cautious'?.57:roll()<.40?1:.69))));
     let served=s.served;offer(price);
     if(s.served===served&&s.phase==='buy'){const counter=s.visit.counter;if(counter!==null&&counter<=limit)offer(counter);else pass()}
   }else{
     const x=buyerItem();if(!x)return skipBuyer();const opening=s.visit.opening,paid=x.paid;
     if(policy==='careless')return sell(opening);
     if(policy==='casual'){
       if(opening>=paid+denom(8)&&roll()<.65)return sell(opening);
       const target=Math.max(opening+1,paid+denom(10),Math.round(opening*1.10)),served=s.served;
       askSale(target);
       if(s.served===served&&s.phase==='market'){const counter=s.visit.counter;if(counter!==null&&(counter>=paid||s.cash<rent()*2||s.stock.length>=4||roll()<.12))sell(counter);else skipBuyer()}
       return;
     }
     const obs=visible(x);const target=Math.max(opening+1,Math.round(opening*(policy==='cautious'?1.19:1.12)),Math.min(Math.round(obs.estimate*1.07),paid+Math.max(denom(4),Math.round(paid*.25))));
     if(policy==='beginner'&&roll()<.4&&opening>=paid)return sell(opening);
     const served=s.served;askSale(target);
     if(s.served===served&&s.phase==='market'){const counter=s.visit.counter;if(counter!==null&&(counter>=paid||obs.suspicious||s.cash<rent()*2||s.stock.length>=capacity()-1))sell(counter);else skipBuyer()}
   }
 }
 return (seed,policy,days,withAuctions,fixedShop)=>{
   random=rng(seed);const roll=rng(seed^0x9e3779b9);s=fresh();if(fixedShop==='shop-2'||fixedShop==='shop-3'){s.shop=fixedShop;s.cash=denom(fixedShop==='shop-3'?1750:500);s.xp=fixedShop==='shop-3'?450:200;
       if(typeof newDaySchedule==='function')Object.assign(s,newDaySchedule(s.shop,s.rep));else s.order=dailyOrder(s.shop,s.rep);
   }const startingCash=s.cash;openVisit();
   const gross=[],genuine=[],daily={},results={day5:null,day10:null,day15:null,move:null,ended:null};
   let rentPaid=0,relocationPaid=0,profit=0;const dailyShop1=[];const auctionDays=[];const visits={buyers:0,sellers:0,emptyBuyers:0,fullShelfSellers:0,fullStorageSellers:0,stockSum:0};
   const snapshot=()=>({cash:s.cash,stock:s.stock.length,backroom:s.backroom.length,xp:s.xp,fees:s.testFees,rent:rentPaid,relocation:relocationPaid,reserve:rent(),bid30:s.cash>=denom(30)+rent()&&s.backroom.length<backroomCapacity(),net:profit-s.testFees-s.expenses,operatingNet:profit-s.testFees-rentPaid,bought:s.bought,sold:s.sold,shop:s.shop,margin:gross.slice(),genuine:genuine.slice(),bad:s.badBuys});
   while(s.day<=days&&s.phase!=='end'){
     if([5,10,15,20,30].includes(s.day))results['day'+s.day]=snapshot();
     const startDay={shop:s.shop,day:s.day,margin:gross.length,profit,fees:s.testFees,rent:rentPaid,sold:s.sold,bought:s.bought};
     // Hold the legacy calibration to ordinary trade (wholesale has its own seeded suite).
     if(typeof liquidatorPending==='function'&&liquidatorPending()&&!liquidatorDecline(currentBusinessId()))throw Error('supplier refusal failed');
     // Explicitly decline without generating lots, preserving the original no-auction RNG path.
     if(auctionInvitationPending()){
       if(withAuctions&&policy!=='careless'&&s.cash>=rent()+denom(30)&&s.backroom.length<backroomCapacity()){
         chooseAuctionInvitation('attend');const before=s.cash;
         // One box, real rival responses, a visible £35 spending ceiling and ordinary reserve.
         while(currentLot()?.id===1&&nextBid(currentLot())<=denom(s.shop==='shop-3'?650:35)&&bidAllowed(currentLot()))raiseLot(currentLot().id,currentLot().bid);
         if(currentLot()?.id===1)withdrawLot(currentLot().id,currentLot().bid);
         const won=auctionToday().lots[0].status==='won';auctionDays.push({day:s.day,won,spent:before-s.cash});skipAuction();
       }else chooseAuctionInvitation('skip');
     }
     if(withAuctions)for(const x of [...s.backroom])if(displayAvailable(x))moveToShelf(x.uid);
     while(s.phase==='buy'||s.phase==='market'){
       const before=s.served,prior=s.revenue,target=s.phase==='market'?buyerItem():null;
       if(fixedShop||s.shop==='rusty-cog'){visits.stockSum+=s.stock.length;if(s.phase==='market'){visits.buyers++;if(!target)visits.emptyBuyers++}else{visits.sellers++;if(s.stock.length===capacity())visits.fullShelfSellers++;if(inventoryFull())visits.fullStorageSellers++}}
       decision(policy,roll);
       if(s.revenue>prior&&target){const margin=s.revenue-prior-target.paid;profit+=margin;gross.push(margin);if(target.auth===2&&lookup(target.id).tier<=1)genuine.push(margin)}
       if(s.served===before){if(s.phase==='buy')pass();else skipBuyer();}
       if(s.served===before&&(s.phase==='buy'||s.phase==='market'))throw Error('ordinary visitor did not advance: '+seed+' '+policy+' '+s.day);
       if(withAuctions&&s.served>0&&s.phase!=='market')for(const x of [...s.backroom])if(displayAvailable(x))moveToShelf(x.uid);
     }
     if(s.phase==='closed'){
       const d=s.day,move=!fixedShop&&canRelocate(),moveFee=move?nextShop().fee:0,served=s.served,buys=s.bought-startDay.bought,display=s.stock.length;if(move&&!results.move)results.move=d+1;
       const stockBefore=[...s.stock,...s.backroom],revBefore=s.revenue,expenseBefore=s.expenses;
       ensureShopInvitation();if(!move&&shopInvitationPending())decideRelocation("later");else closeDay(move);
       if(move)relocationPaid+=moveFee;rentPaid+=s.expenses-expenseBefore-moveFee;
       if(s.revenue>revBefore){const retained=new Set([...s.stock,...s.backroom].map(x=>x.uid));const disposed=stockBefore.filter(x=>!retained.has(x.uid));profit+=s.revenue-revBefore-disposed.reduce((a,x)=>a+x.paid,0)}
       if(!valid(s)||s.cash!==startingCash+s.revenue-s.cost-s.testFees-s.expenses)throw Error('accounting or validity '+seed+' '+policy+' '+d);
       if(fixedShop||startDay.shop==='rusty-cog')dailyShop1.push({day:d,served,buys,display,net:profit-startDay.profit-(s.testFees-startDay.fees)-(rentPaid-startDay.rent),margins:gross.slice(startDay.margin),sales:gross.length-startDay.margin});
       if(s.phase==='end')results.ended=d;
     }
   }
   results.dailyShop1=dailyShop1;results.auctionDays=auctionDays;results.visits=visits;return results;
 };
})()`,context);
const scale=vm.runInContext("typeof denomination==='function'?denomination(1):1",context);
const pct=(a,b)=>Math.round(1000*a/b)/10;
function q(a,p){if(!a.length)return null;a=[...a].sort((a,b)=>a-b);return a[Math.floor((a.length-1)*p)]}
const spread=a=>[q(a,.1),q(a,.5),q(a,.9)];
const summaries=[],fixedShop=process.argv.find(a=>a.startsWith('--shop='))?.split('=')[1]??null;
for(const policy of ['casual','beginner','cautious','careless']){
 const trials=Array.from({length:count},(_,i)=>run(startSeed+i,policy,days,process.argv.includes('--auction'),fixedShop)),summary={policy,count,seedStart:startSeed,seedEnd:startSeed+count-1};
 for(const d of [5,10,15,20,30].filter(d=>d<=days)){
   const a=trials.map(t=>t['day'+d]).filter(Boolean);
   summary['day'+d]={reach:pct(a.length,count),liquid45:pct(a.filter(x=>x.cash>=45*scale).length,count),bid30:pct(a.filter(x=>x.bid30).length,count),cash:spread(a.map(x=>x.cash)),stock:spread(a.map(x=>x.stock+x.backroom)),net:spread(a.map(x=>x.net)),operatingNet:spread(a.map(x=>x.operatingNet)),relocationFees:spread(a.map(x=>x.relocation)),fees:spread(a.map(x=>x.fees)),rent:spread(a.map(x=>x.rent)),grossMargins:spread(a.flatMap(x=>x.margin)),genuineOrdinaryMargins:spread(a.flatMap(x=>x.genuine)),xp:spread(a.map(x=>x.xp)),bad:spread(a.map(x=>x.bad))};
 }
 const daysData=trials.flatMap(t=>t.dailyShop1),early=daysData.filter(x=>x.day<=4),margins=early.flatMap(x=>x.margins),mean=a=>a.length?Math.round(10*a.reduce((p,c)=>p+c,0)/a.length)/10:null;
 summary.shop=fixedShop??'campaign';summary.fullShop={days:daysData.length,visitsPerDay:mean(daysData.map(x=>x.served)),purchasesPerDay:mean(daysData.map(x=>x.buys)),salesPerDay:mean(daysData.map(x=>x.sales)),displayAtClose:mean(daysData.map(x=>x.display)),netMean:mean(daysData.map(x=>x.net)),netMedian:q(daysData.map(x=>x.net),.5),negativeDays:pct(daysData.filter(x=>x.net<0).length,daysData.length)};summary.earlyBusiness={days:early.length,grossProfitPerSaleMean:mean(margins),grossProfitPerSaleMedian:q(margins,.5),salesPerDayMean:mean(early.map(x=>x.sales)),dailyNetMean:mean(early.map(x=>x.net)),dailyNetMedian:q(early.map(x=>x.net),.5),lossSales:pct(margins.filter(x=>x<0).length,margins.length),negativeDays:pct(early.filter(x=>x.net<0).length,early.length)};
 const totals=trials.reduce((s,t)=>{for(const k of Object.keys(t.visits))s[k]=(s[k]||0)+t.visits[k];return s},{}),visitCount=totals.buyers+totals.sellers;
 summary.inventoryFlow={buyerShare:pct(totals.buyers,visitCount),emptyBuyerShare:pct(totals.emptyBuyers,totals.buyers),fullShelfSellerShare:pct(totals.fullShelfSellers,totals.sellers),fullStorageSellerShare:pct(totals.fullStorageSellers,totals.sellers),meanOccupied:Math.round(100*totals.stockSum/visitCount)/100};
 summary.auctionDay3={attended:pct(trials.filter(t=>t.auctionDays.some(a=>a.day===3)).length,count),won:pct(trials.filter(t=>t.auctionDays.some(a=>a.day===3&&a.won)).length,count)};summary.shop1DailyNet=spread(daysData.map(x=>x.net));summary.relocation=pct(trials.filter(t=>t.move&&t.move<=days).length,count);summary.relocationDays=spread(trials.map(t=>t.move).filter(d=>d&&d<=days));summary.ended=pct(trials.filter(t=>t.ended).length,count);
 summaries.push(summary);console.log(JSON.stringify(summary));
}

if(process.argv.includes('--verify')){
 const [casual,beginner,cautious,careless]=summaries;
 assert.ok(cautious.day5.reach>=80 && cautious.day5.bid30>=70 && cautious.day5.operatingNet[1]>0);
 assert.ok(casual.earlyBusiness.grossProfitPerSaleMean>=15*scale&&casual.earlyBusiness.grossProfitPerSaleMean<=25*scale&&casual.earlyBusiness.dailyNetMean>=20*scale&&casual.earlyBusiness.dailyNetMean<=50*scale&&casual.earlyBusiness.dailyNetMedian>=20*scale&&casual.earlyBusiness.salesPerDayMean>=2&&casual.earlyBusiness.salesPerDayMean<=4&&casual.earlyBusiness.lossSales>0&&casual.earlyBusiness.negativeDays>0&&casual.day5.bid30>=80);
 assert.ok(cautious.day5.genuineOrdinaryMargins[1]>=10*scale && cautious.day5.genuineOrdinaryMargins[1]<=25*scale);
 assert.ok(beginner.day5.operatingNet[1]>0 && careless.day5.bid30<cautious.day5.bid30-30 && careless.day5.operatingNet[1]<0 && careless.earlyBusiness.dailyNetMean<=3*scale && careless.earlyBusiness.dailyNetMedian<0 && careless.earlyBusiness.lossSales>=20 && careless.ended>=30);
 assert.ok(cautious.relocation>0 && casual.relocationDays[1]>=12&&casual.relocationDays[1]<=30);
}

if(process.argv.includes('--traffic-verify')){
 const [casual,beginner,cautious,careless]=summaries;
 for(const row of summaries){assert.ok(row.fullShop.visitsPerDay>=12&&row.fullShop.visitsPerDay<=18);assert.ok(row.earlyBusiness.lossSales>0&&row.earlyBusiness.negativeDays>0)}
 assert.ok(cautious.earlyBusiness.dailyNetMean>casual.earlyBusiness.dailyNetMean&&casual.earlyBusiness.dailyNetMean>careless.earlyBusiness.dailyNetMean);
 assert.ok(casual.earlyBusiness.dailyNetMean>0&&cautious.earlyBusiness.dailyNetMean>0&&careless.earlyBusiness.lossSales>casual.earlyBusiness.lossSales);
 assert.ok(cautious.day5.bid30>careless.day5.bid30);
}

