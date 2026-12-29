const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const file=process.argv[2]||path.join(__dirname,'../index.html'),count=Number(process.argv[3]||300),startSeed=Number(process.argv[4]||10001),days=Number(process.argv[5]||15);
const html=fs.readFileSync(file,'utf8'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{constructor(){this.style={setProperty(){}};this.attrs={};this.classList={add(){},toggle(){}};this.children=[];this.offsetWidth=100;this.textContent='';this.open=false}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}setAttribute(k,v){this.attrs[k]=v}showModal(){this.open=true}close(){this.open=false}}
const els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
const context=vm.createContext({document:{getElementById:k=>els.get(k),createElement:()=>new Element()},console,localStorage:{getItem:()=>null,setItem(){}}});
vm.runInContext(js,context);
const run=vm.runInContext(`(()=>{
 render=()=>{};
 const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const visible=(x)=>{const g=lookup(x.id),description=clue(x),guide=priceGuide(g);let row=description.includes('Heavy wear')?2:description.includes('Clean surfaces')?4:3;
 const [lo,hi]=guide[row].range;const estimated=description.match(/Appraised resale estimate: £(\\d+)/);const rough=description.match(/Estimated resale £(\\d+)–£(\\d+)/);
 const estimate=estimated?Number(estimated[1]):rough?(Number(rough[1])+Number(rough[2]))/2:(lo+hi)/2;
 return {description,estimate,suspicious:/suggest replacement or imitation|Imitation|Unverified replacement parts|Altered \\/ replacement material/.test(description),appraised:!!estimated};};
 // Policies see only displayed money, price guide, clue text, appraisal result and actual negotiation replies.
 function decision(policy,roll){
   if(s.phase==='buy'){
     const v=s.visit,ask=v.ask,room=capacity()-s.stock.length,held=s.stock.length+s.backroom.length,available=s.cash-(policy==='careless'?0:rent());
     if(room<=0||available<1||inventoryFull())return pass();
     let obs=visible(v.item);
     const appraise=policy==='careless'?roll()<.35:policy==='beginner'?ask>=55&&roll()<.17:ask>=65&&roll()<.14&&s.cash>=ask+fee()+rent()+20;
     if(appraise&&available>=fee()+Math.min(ask,20)){test();obs=visible(v.item)}
     const cash=s.cash-(policy==='careless'?0:rent());
     if(policy==='careless'){if(ask<=cash)return offer(ask);if(cash>0&&roll()<.6)return offer(cash);return pass()}
     if(obs.suspicious&&(!obs.appraised||obs.estimate<ask*.75))return pass();
     const limit=Math.floor(Math.min(cash,obs.estimate*(policy==='cautious'?.70:.84),s.cash*(held>=3?.48:.72)));
     if(limit<1||ask>limit*2.2)return pass();
     let suggested=obs.appraised?(typeof suggestedPurchaseOffer==='function'?suggestedPurchaseOffer():Math.max(1,Math.min(ask,cash,Math.round(ask*(.67-Math.min(.1,(level()-1)*.015)))))):null;let price=Math.max(1,Math.min(ask,limit,suggested??Math.round(ask*(policy==='cautious'?.57:roll()<.40?1:.69))));
     let served=s.served;offer(price);
     if(s.served===served&&s.phase==='buy'){const counter=s.visit.counter;if(counter!==null&&counter<=limit)offer(counter);else pass()}
   }else{
     const x=buyerItem();if(!x)return skipBuyer();const opening=s.visit.opening,paid=x.paid;
     if(policy==='careless')return sell(opening);
     const obs=visible(x);const target=Math.max(opening+1,Math.round(opening*(policy==='cautious'?1.19:1.12)),Math.min(Math.round(obs.estimate*1.07),paid+Math.max(4,Math.round(paid*.25))));
     if(policy==='beginner'&&roll()<.4&&opening>=paid)return sell(opening);
     const served=s.served;askSale(target);
     if(s.served===served&&s.phase==='market'){const counter=s.visit.counter;if(counter!==null&&(counter>=paid||obs.suspicious||s.cash<rent()*2||s.stock.length>=capacity()-1))sell(counter);else skipBuyer()}
   }
 }
 return (seed,policy,days)=>{
   random=rng(seed);const roll=rng(seed^0x9e3779b9);s=fresh();openVisit();
   const gross=[],genuine=[],daily={},results={day5:null,day10:null,day15:null,move:null,ended:null};
   let rentPaid=0,relocationPaid=0,profit=0;
   const snapshot=()=>({cash:s.cash,stock:s.stock.length,backroom:s.backroom.length,xp:s.xp,fees:s.testFees,rent:rentPaid,relocation:relocationPaid,reserve:rent(),bid30:s.cash>=30+rent()&&s.backroom.length<backroomCapacity(),net:profit-s.testFees-s.expenses,operatingNet:profit-s.testFees-rentPaid,bought:s.bought,sold:s.sold,shop:s.shop,margin:gross.slice(),genuine:genuine.slice(),bad:s.badBuys});
   while(s.day<=days&&s.phase!=='end'){
     if([5,10,15].includes(s.day))results['day'+s.day]=snapshot();
     // Explicitly decline without generating lots, preserving the original no-auction RNG path.
     if(auctionInvitationPending())chooseAuctionInvitation('skip');
     while(s.phase==='buy'||s.phase==='market'){
       const before=s.served,prior=s.revenue,target=s.phase==='market'?buyerItem():null;
       decision(policy,roll);
       if(s.revenue>prior&&target){const margin=s.revenue-prior-target.paid;profit+=margin;gross.push(margin);if(target.auth===2&&lookup(target.id).tier<=1)genuine.push(margin)}
       if(s.served===before){if(s.phase==='buy')pass();else skipBuyer();}
     }
     if(s.phase==='closed'){
       const d=s.day,move=canRelocate();if(move&&!results.move)results.move=d+1;
       const stockBefore=[...s.stock,...s.backroom],revBefore=s.revenue,expenseBefore=s.expenses;
       closeDay(move);
       if(move)relocationPaid+=shops[1].fee;rentPaid+=s.expenses-expenseBefore-(move?shops[1].fee:0);
       if(s.revenue>revBefore){const retained=new Set([...s.stock,...s.backroom].map(x=>x.uid));const disposed=stockBefore.filter(x=>!retained.has(x.uid));profit+=s.revenue-revBefore-disposed.reduce((a,x)=>a+x.paid,0)}
       if(!valid(s)||s.cash!==START+s.revenue-s.cost-s.testFees-s.expenses)throw Error('accounting or validity '+seed+' '+policy+' '+d);
       if(s.phase==='end')results.ended=d;
     }
   }
   return results;
 };
})()`,context);
const pct=(a,b)=>Math.round(1000*a/b)/10;
function q(a,p){if(!a.length)return null;a=[...a].sort((a,b)=>a-b);return a[Math.floor((a.length-1)*p)]}
const spread=a=>[q(a,.1),q(a,.5),q(a,.9)];
const summaries=[];
for(const policy of ['beginner','cautious','careless']){
 const trials=Array.from({length:count},(_,i)=>run(startSeed+i,policy,days)),summary={policy,count,seedStart:startSeed,seedEnd:startSeed+count-1};
 for(const d of [5,10,15].filter(d=>d<=days)){
   const a=trials.map(t=>t['day'+d]).filter(Boolean);
   summary['day'+d]={reach:pct(a.length,count),liquid45:pct(a.filter(x=>x.cash>=45).length,count),bid30:pct(a.filter(x=>x.bid30).length,count),cash:spread(a.map(x=>x.cash)),stock:spread(a.map(x=>x.stock+x.backroom)),net:spread(a.map(x=>x.net)),operatingNet:spread(a.map(x=>x.operatingNet)),relocationFees:spread(a.map(x=>x.relocation)),fees:spread(a.map(x=>x.fees)),rent:spread(a.map(x=>x.rent)),grossMargins:spread(a.flatMap(x=>x.margin)),genuineOrdinaryMargins:spread(a.flatMap(x=>x.genuine)),xp:spread(a.map(x=>x.xp)),bad:spread(a.map(x=>x.bad))};
 }
 summary.relocation=pct(trials.filter(t=>t.move&&t.move<=days).length,count);summary.relocationDays=spread(trials.map(t=>t.move).filter(d=>d&&d<=days));summary.ended=pct(trials.filter(t=>t.ended).length,count);
 summaries.push(summary);console.log(JSON.stringify(summary));
}

if(process.argv.includes('--verify')){
 const [beginner,cautious,careless]=summaries;
 assert.ok(cautious.day5.reach>=80 && cautious.day5.bid30>=70 && cautious.day5.operatingNet[1]>0);
 assert.ok(cautious.day5.genuineOrdinaryMargins[1]>=10 && cautious.day5.genuineOrdinaryMargins[1]<=20);
 assert.ok(beginner.day5.operatingNet[1]>0 && careless.day5.bid30<cautious.day5.bid30-30 && careless.day5.operatingNet[1]<0 && careless.ended>=70);
 assert.ok(cautious.relocation>0 && beginner.relocation<cautious.relocation);
}
