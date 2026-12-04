import {items,salvage,buyers,retailers,additionalStock} from './data/items.mjs?v=8';
import {toolQuantity} from './restoration.mjs?v=5';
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
export const resaleFurnishings=new Set(['sleeping-bag','insulated-bag','double-bag','small-tent','family-tent','cot','bed','bunk','heater','entertainment','planter','lamp']);
export const buyback=entry=>Math.floor((items[entry?.id]?.price||2200)/2);
function atStore(state,era){return state.era===era&&state.inside;}
export function scavenge(state){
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
 const specialties={'108':['bracelet','coins','wedding-band','necklace'],'111':['bracelet','wedding-band','necklace','diamond-ring'],'109':['camera'],'113':['record']};
 return atStore(state,'past')&&Object.hasOwn(buyers,state.location)&&Boolean(item?.resale&&
  (state.location==='107'||specialties[state.location]?.includes(item.id)));
}
function offeredHere(state,item){
 return atStore(state,'past')&&Boolean(retailers[state.location])&&(item?.shop===state.location||additionalStock[state.location]?.includes(item?.id));
}
function alreadyOwned(state,item){
 const ownedItem=item.product||item.id;
 return items[ownedItem]?.purchaseClass==='permanent'&&toolQuantity(state,ownedItem)>0;
}
export const stock=state=>Object.values(items).filter(item=>offeredHere(state,item)&&!alreadyOwned(state,item));
export const offer=(entry,state)=>state&&state.location!=='107'?Math.round(items[entry.id].resale*1.25):entry.offer??items[entry.id].resale;
export const dailySpecial=(state,shop=state.location)=>shop+'-meal-'+((state.day-1+[...shop].reduce((n,c)=>n+c.charCodeAt(0),0))%6);
export const purchasePrice=(state,item)=>item.meal&&dailySpecial(state,item.shop)===item.id?Math.round(item.price*.75):item.price;
export function haggle(state,uid,random=Math.random){
 const entry=state.inventory.find(item=>item?.uid===uid);
 if(state.location!=='107'||!eligible(state,entry)||entry.offer!==undefined)return false;
 const roll=random(),percentage=roll<.15?140:roll<.65?120:90;
 entry.offer=Math.round(items[entry.id].resale*percentage/100);
 return offerDialogue(percentage);
}
function offerDialogue(percent){
 if(percent===140)return 'I know someone who might want this. Here’s what I can do.';
 if(percent===120)return 'Alright, you’re a tough customer.';
 return 'Looking at it again, I think I was a little generous.';
}
export function sellFurnishing(state,id){
 const index=state.inventory.findIndex(item=>item?.id===id&&item.quantity>0);
 const entry=state.inventory[index];
 const value=buyback(entry);
 if(!atStore(state,'past')||state.location!=='107'||!entry||!resaleFurnishings.has(id)||!Number.isSafeInteger(state.cash+value))return 'That furnishing is unavailable.';
 if(--entry.quantity===0)state.inventory.splice(index,1);
 state.cash+=value;
 return 'Sold '+itemName(entry)+' for '+money(value)+'.';
}
export function sell(state,uid){
 const index=state.inventory.findIndex(item=>item?.uid===uid),entry=state.inventory[index];
 if(!eligible(state,entry))return 'This item is no longer available to sell here.';
 const value=offer(entry,state);
 if(!Number.isSafeInteger(state.cash+value))return 'That transaction is too large.';
 state.inventory.splice(index,1);state.cash+=value;
 return 'Sold '+itemName(entry)+' for '+money(value)+'.';
}
export function purchase(state,id,count){
 const item=items[id];
 if(!offeredHere(state,item))return 'This item is unavailable here.';
 if(alreadyOwned(state,item))return 'You already own '+items[item.product||id].name+'.';
 if(item.purchaseClass==='permanent'&&count!==1)return 'Enter a valid purchase quantity of one for permanent equipment.';
 const price=purchasePrice(state,item);
 if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(price*count)||!Number.isSafeInteger(count*(item.size||1)))return 'Enter a valid purchase quantity.';
 const total=price*count;
 if(total>state.cash)return 'You need '+money(total)+' for this purchase.';
 state.cash-=total;
 receive(state,item.product||id,count*(item.size||1));
 return 'Purchased '+item.name+' ×'+count+' for '+money(total)+'.';
}
