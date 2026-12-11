import {merchandiseUnlocked} from './merchandise.mjs';
import {items,salvage,buyers,retailers,additionalStock,bookstoreSections,specialRestaurants} from './data/items.mjs?v=pixel-prototype-1';
import {toolQuantity} from './restoration.mjs?v=pixel-prototype-1';
const dollars=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
export const money=cents=>dollars.format(cents/100);
export const fieldState=()=>({cash:0,salvaged:{},nextItem:1,points:0,projects:{},economyRevision:1});
export const withEconomy=state=>state.economyRevision===1?state:{
 ...fieldState(),...state,cash:Math.max(0,Math.round((Number(state.cash)||0)*100)),economyRevision:1
};
export function receive(state,id,quantity=1){
 const item=items[id];
 if(!item)return;
 if(item.resale){
  for(let i=0;i<quantity;i++)state.inventory.push({id,uid:state.nextItem++,quantity:1});
 }else {
  const stack=state.inventory.find(entry=>entry?.id===id);
  if(stack)stack.quantity+=quantity;
  else state.inventory.push({id,quantity});
 }
}
export const itemName=entry=>typeof entry==='string'?entry:items[entry.id]?.name||entry.id;
const halfDollar=50;
const roundPrice=cents=>Math.round(cents/halfDollar)*halfDollar;
export const standardOffer=(item,location)=>roundPrice(item.resale*(location==='107'?1:1.25));
function atStore(state,era){return state.era===era&&state.inside;}
const starterSources={
 food:['supermarket','burger','pizza','kitchen','sandwich'],
 water:['supermarket','citrus','taco','sandwich'],
 'sleeping-bag':['205'],
 'baseball-bat':['207','212'],
 'playing-cards':['208','114'],
 hygiene:['117','supermarket','116']
};
export function starterLoot(random=Math.random){
 return Object.fromEntries(Object.entries(starterSources).map(([item,locations])=>[item,locations[Math.floor(random()*locations.length)]]));
}
export function starterFinds(state){
 if(!atStore(state,'future'))return [];
 return Object.entries(state.starterLoot||{}).filter(([item,room])=>room===state.location&&Object.hasOwn(starterSources,item)&&starterSources[item].includes(room)).map(([item])=>item);
}
export function scavengeStarterLoot(state){
 const finds=starterFinds(state);
 if(!finds.length)return false;
 for(const id of finds){
   receive(state,id);
  delete state.starterLoot[id];
 }
 return 'Recovered: '+finds.map(id=>({food:'Canned Food',water:'Bottled Water',hygiene:'Bar of Soap'})[id]||items[id].name).join(' · ')+'.';
}
export function scavenge(state){
 if(state.setupActive)return false;
 const source=salvage[state.location];
 if(state.location==='docks'&&state.era==='future'&&!state.salvaged.docks){
  state.salvaged.docks=true;receive(state,'fuel',5);return 'Recovered 5 Fuel at the loading docks.';
 }
 if(!atStore(state,'future')||!source||state.salvaged[state.location])return 'There is nothing left to recover here.';
 state.salvaged[state.location]=true;
 for(const id of source.finds)receive(state,id);
 return source.description+' Recovered: '+source.finds.map(id=>items[id].name+' ×1').join(', ')+'.';
}
export function eligible(state,entry){
 const item=items[entry?.id];
 return atStore(state,'past')&&Object.hasOwn(buyers,state.location)&&Boolean(item?.rarity&&
  (state.location==='107'||item.specialties.includes(state.location)));
}
function offeredHere(state,item){
 if(!atStore(state,'past')||!merchandiseUnlocked(state,item))return false;
 const bookSection=bookstoreSections.findIndex(section=>section.includes(item?.id));
 if(bookSection>=0&&['115','210'].includes(state.location))return state.location===(state.day%2===1?['115','210']:['210','115'])[bookSection];
 return Boolean(retailers[state.location])&&(item?.shop===state.location||additionalStock[state.location]?.includes(item?.id));
}
export const uniqueRecreation=item=>Boolean(item?.id==='entertainment'||item?.recreation&&item.happiness>0&&!item.temporaryHappiness);
export function alreadyOwned(state,item){
 const ownedItem=item.product||item.id;
 return (items[ownedItem]?.purchaseClass==='permanent'&&toolQuantity(state,ownedItem)>0)||
  (uniqueRecreation(items[ownedItem])&&(toolQuantity(state,ownedItem)>0||Object.values(state.phase.rooms).some(room=>room.recreation?.[ownedItem]>0||room.installed?.[ownedItem]>0)));
}
export const stock=(state,{includeOwned=false}={})=>Object.values(items).filter(item=>offeredHere(state,item)&&(includeOwned||!alreadyOwned(state,item)));
export const offer=(entry,state)=>state&&state.location!=='107'?standardOffer(items[entry.id],state.location):roundPrice(entry.offer??items[entry.id].resale);
export const dailySpecial=(state,shop=state.location)=>shop+'-meal-'+((state.day-1+[...shop].reduce((n,c)=>n+c.charCodeAt(0),0))%6);
const specialtyRetailPrices={
 '110':{wire:500,ballast:1150,'electrical-kit':900},
 '120':{'mop-bucket':1200,'broom-dustpan':700,'scrub-brush':200},
 '205':{'work-gloves':450}
};
export function purchasePrice(state,item){
 const specialtyPrice=specialtyRetailPrices[state.location]?.[item.id];
 if(specialtyPrice!==undefined)return specialtyPrice;
 if(!item.meal||state.location!==item.shop||!specialRestaurants.has(item.shop)||dailySpecial(state,item.shop)!==item.id)return item.price;
 // Round ties down and keep a real discount even on low-priced meals.
 return Math.max(halfDollar,Math.min(item.price-halfDollar,Math.ceil(item.price*.75/halfDollar-.5)*halfDollar));
}
export function previewHaggle(state,uid,random){
 const entry=state.inventory.find(item=>item?.uid===uid);
 if(state.location!=='107'||!eligible(state,entry)||entry.offer!==undefined)return null;
 // Reopening or restoring a save preserves the roll without consuming the chance.
 let hash=2166136261;
 for(const char of uid+':'+entry.id)hash=Math.imul(hash^char.charCodeAt(0),16777619);
 hash=Math.imul(hash^(hash>>>16),2246822507);
 hash=Math.imul(hash^(hash>>>13),3266489909);
 const roll=random?random():((hash^(hash>>>16))>>>0)/4294967296;
 const percentage=roll<.15?140:roll<.65?120:90;
 return {value:roundPrice(items[entry.id].resale*percentage/100),message:offerDialogue(percentage)};
}
export function haggle(state,uid,random=Math.random){
 const quote=previewHaggle(state,uid,random);
 if(!quote)return false;
 state.inventory.find(item=>item?.uid===uid).offer=quote.value;
 return quote.message;
}
function offerDialogue(percent){
 if(percent===140)return 'I know someone who might want this. Here’s what I can do.';
 if(percent===120)return 'Alright, you’re a tough customer.';
 return 'Looking at it again, I think I was a little generous.';
}
export function salvageListings(state){
 const groups=Map.groupBy(state.inventory.filter(entry=>eligible(state,entry)),entry=>entry.id);
 return Array.from(groups,([id,entries])=>({
  item:items[id],entries,unitValue:standardOffer(items[id],state.location)
 })).sort((a,b)=>a.item.name.localeCompare(b.item.name));
}
export function sellQuantity(state,id,count){
 if(!Number.isSafeInteger(count)||count<1)return 'Enter a valid sale quantity.';
 const listing=salvageListings(state).find(row=>row.item.id===id);
 if(!listing||count>listing.entries.length)return 'That quantity is no longer available.';
 const total=count*listing.unitValue;
 if(!Number.isSafeInteger(state.cash+total))return 'That transaction is too large.';
 const sold=new Set(listing.entries.slice(0,count));
 state.inventory=state.inventory.filter(entry=>!sold.has(entry));
 state.cash+=total;
 return 'Sold '+listing.item.name+' ×'+count+' for '+money(total)+'.';
}
export function sell(state,uid,negotiated=false){
 const index=state.inventory.findIndex(item=>item?.uid===uid),entry=state.inventory[index];
 if(!eligible(state,entry))return 'This item is no longer available to sell here.';
 const standard=offer(entry,state);
 const quote=negotiated?previewHaggle(state,uid):null;
 const value=quote?.value??standard;
 if(!Number.isSafeInteger(state.cash+value))return 'That transaction is too large.';
 state.inventory.splice(index,1);state.cash+=value;
 const result=itemName(entry)+' for '+money(value)+'.';
 if(quote)return (value>=standard?'Successful negotiation':'Negotiation unsuccessful')+' — sold '+result;
 return 'Sold '+result;
}
export function bulkSaleQuote(state){
 const valuables=state.inventory.filter(entry=>eligible(state,entry)&&Number.isSafeInteger(entry.uid)&&items[entry.id]?.category==='Valuables');
 const units=valuables.map(entry=>entry.uid);
 const total=valuables.reduce((sum,entry)=>sum+offer({...entry,offer:undefined},state),0);
 return {merchant:state.location,units,total};
}
export function sellBulk(state,quote){
 const current=bulkSaleQuote(state);
 if(!quote||current.merchant!==quote.merchant||!current.units.length||current.total!==quote.total||
    current.units.length!==quote.units.length||current.units.some((uid,index)=>uid!==quote.units[index])||
    new Set(current.units).size!==current.units.length||!Number.isSafeInteger(state.cash+current.total))
  return 'This sale changed. Review the current offer.';
 const sold=new Set(current.units);
 state.inventory=state.inventory.filter(entry=>!sold.has(entry?.uid));
 state.cash+=current.total;
 return 'Sold '+sold.size+' '+(sold.size===1?'valuable':'valuables')+' for '+money(current.total)+'.';
}
export function purchase(state,id,count){
 const item=items[id];
 if(!offeredHere(state,item))return 'This item is unavailable here.';
 if(alreadyOwned(state,item))return 'You already own '+items[item.product||id].name+'.';
 if((item.purchaseClass==='permanent'||uniqueRecreation(item))&&count!==1)return 'Enter a valid purchase quantity of one for permanent equipment.';
 const price=purchasePrice(state,item);
 if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(price*count)||!Number.isSafeInteger(count*(item.size||1)))return 'Enter a valid purchase quantity.';
 const total=price*count;
 if(total>state.cash)return 'You need '+money(total)+' for this purchase.';
 state.cash-=total;
 const units=count*(item.size||1),effects=[];
 if(item.meal){
  for(const [resource,amount] of Object.entries(item.meal))if(amount){receive(state,resource,amount*units);effects.push('+'+(amount*units)+' '+(resource==='food'?'Food':'Water'));}
  if(item.temporaryHappiness){
   state.phase.dailyHappiness=(state.phase.dailyHappiness||0)+item.temporaryHappiness*count;
   effects.push('+'+(item.temporaryHappiness*count)+' Happiness today');
  }
 }else if(item.product){
  receive(state,item.product,units);
  if(['food','water','hygiene'].includes(item.product))effects.push('+'+units+' '+(item.product==='hygiene'?'Hygiene':item.product[0].toUpperCase()+item.product.slice(1)));
 }else if(id==='food'||id==='water'){
  receive(state,id,units);effects.push('+'+units+' '+(id==='food'?'Food':'Water'));
 }else if(item.dailyResource){
  const key=item.dailyResource==='warmth'?'dailyWarmth':'dailySecurity';
  state.phase[key]=(state.phase[key]||0)+count;
  effects.push('+'+count+' '+(item.dailyResource==='warmth'?'Warmth':'Security')+' today');
 }else if(item.temporaryHappiness){
  state.phase.dailyHappiness=(state.phase.dailyHappiness||0)+item.temporaryHappiness*count;
  effects.push('+'+(item.temporaryHappiness*count)+' Happiness today');
 }else receive(state,item.product||id,units);
 return 'Purchased '+item.name+' ×'+count+' for '+money(total)+(effects.length?'. '+effects.join(' · ')+'.':'.');
}
