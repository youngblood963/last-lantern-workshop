/* Fixed-price accessory catalog and Rani's refill-bound stock. */
const RaniAccessories = (() => {
 const catalog = [
  ['Worn Military Watch','uncommon',3500,'combatXp',5,'A scratched field watch with a reliable sweep.','+5% combat XP.'],
  ["Survivor's Canteen",'uncommon',3000,'waterHealing',10,'A dented canteen with a tightly sealed cap.','+10% HP recovered from water.'],
  ["Lucky Rabbit's Foot",'uncommon',3750,'combatBolts',5,'A worn charm tied to a length of scavenged cord.','+5% Bolts earned directly from combat.'],
  ['Reinforced Knee Pads','uncommon',3250,'environmentDamage',10,'Salvaged plates sewn over thick padding.','10% less environmental damage.'],
  ["Scavenger's Gloves",'uncommon',4000,'scavengeBolts',10,'Heavy work gloves with patched palms.','+10% Bolts earned from scavenging.'],
  ['Combat Service Medal','rare',9000,'combatXp',10,'A tarnished service medal on a frayed ribbon.','+10% combat XP.'],
  ["Field Medic's Pouch",'rare',8000,'bandageHealing',15,'A weathered canvas pouch that keeps dressings clean.','+15% HP recovered from Bandages and Reinforced Bandages.'],
  ["Merchant's Signet",'rare',9500,'vendorDiscount',5,'An engraved ring recognized by settlement merchants.','5% discount at standard vendors.'],
  ["Hunter's Pendant",'rare',7500,'extraMeat',10,'A polished tooth suspended from a leather cord.','10% chance to gain one more unit of eligible animal meat.'],
  ['Night Vision Goggles','rare',10000,'nightDamage',10,'Scuffed optics with a working low-light intensifier.','Enemy nighttime damage bonus drops from 25% to 10%.']
 ].map(([name,rarity,price,effect,percent,description,benefit])=>Object.freeze({
  name,type:'accessory',rarity,price,effect,percent,description,benefit
 }));
 for(const gear of catalog)Object.defineProperty(GEAR,gear.name,{value:gear,enumerable:false});
 function percent(effect){
  const gear=GEAR[player.accessory];
  return gear?.effect===effect?gear.percent:effect==='combatXp'?(gear?.combatXpBonus||0)*100:0;
 }
 function boost(amount,effect){return amount>0?amount+Math.ceil(amount*percent(effect)/100):amount;}
 function reduce(amount,effect){return amount>0?Math.max(1,amount-Math.round(amount*percent(effect)/100)):amount;}
 let rewardSource;
 function withReward(source,award){
  const prior=rewardSource;
  rewardSource=source;
  try{return award();}finally{rewardSource=prior;}
 }
 function reward(amount,type){
  if(rewardSource==='combat')return boost(amount,type==='xp'?'combatXp':'combatBolts');
  const legacy=LegacyEncounterRewards.active;
  if(type==='bolts'&&(rewardSource==='scavenge'||legacy?.scavenging))return boost(amount,'scavengeBolts');
  return amount;
 }
 function vendorPrice(price,resale=0){
  return Math.min(price,Math.max(resale,reduce(price,'vendorDiscount')));
 }
 const stockKey=()=> 'rani-accessories-v1:'+encodeURIComponent(player.characterId||player.handle||'');
 function readRotation(){
  try{return JSON.parse(localStorage.getItem(stockKey()));}catch{return null;}
 }
 function saveRotation(rotation){
  try{localStorage.setItem(stockKey(),JSON.stringify(rotation));}catch{
   // The same rotation also lives in the normal character snapshot.
  }
 }
 function stock(){
  processRefill();
  const period=player.flags.nextRefillAt;
  const saved=player.flags.raniAccessoryStock;
  const ledger=readRotation();
  const matches=rotation=>rotation?.period===period&&Array.isArray(rotation.items);
  const rotation=matches(ledger)?ledger:matches(saved)?saved:null;
  if(rotation){
   if(matches(saved))for(const item of rotation.items)
    item.sold ||= saved.items.some(entry=>entry.name===item.name&&entry.sold);
   player.flags.raniAccessoryStock=rotation;
   return rotation.items;
  }
  const items=[];
  for(const rarity of ['uncommon','rare']){
   const pool=catalog.filter(item=>item.rarity===rarity);
   for(let i=0;i<2;i++)items.push({name:pool.splice(Math.floor(Math.random()*pool.length),1)[0].name,sold:false});
  }
  player.flags.raniAccessoryStock={period,items};
  saveRotation(player.flags.raniAccessoryStock);
  v49Autosave();
  return items;
 }
 function buy(name){
  const item=stock().find(item=>item.name.toLowerCase()===name);
  const gear=item&&GEAR[item.name];
  if(!gear||item.sold){add('RANI KAPOOR > That accessory is unavailable today.','system');return false;}
  if(player.bolts<gear.price){add('INSUFFICIENT BOLTS — '+gear.price+' required.','system');return false;}
  if(packSlotsUsed()>=player.packMax&&!player.pack.some(entry=>entry.name===gear.name&&entry.type==='accessory'&&!entry.stolen)){
   add('Your pack is full.','system');return false;
  }
  if(!addPack(gear.name,'accessory',1,true))return false;
  player.bolts-=gear.price;
  item.sold=true;
  saveRotation(player.flags.raniAccessoryStock);
  updateHud();
  v49Autosave();
  add('PURCHASED — '+gear.name+' — '+gear.price+' BOLTS','reward');
  return true;
 }
 function unequip(){
  const name=player.accessory;
  if(!name)return false;
  const stolen=!!player.flags.r18EquippedStolen?.accessory;
  if(!addPack(name,'accessory',1,true,stolen)){add('Free a backpack slot before unequipping your accessory.','system');return false;}
  player.accessory=null;
  if(player.flags.r18EquippedStolen)delete player.flags.r18EquippedStolen.accessory;
  player.maxHp=Math.max(1,player.maxHp-(GEAR[name]?.maxHpBonus||0));
  player.hp=Math.min(player.hp,player.maxHp);
  v49Autosave();
  updateHud();
  return true;
 }
 function meat(name,quantity=1){
  const chance=percent('extraMeat');
  return quantity+(chance>0&&r18FoodKind(name)==='meat'&&Math.random()<chance/100?1:0);
 }
 return Object.freeze({stock,buy,unequip,percent,boost,reduce,meat,reward,withReward,vendorPrice});
})();

Object.assign(GEAR["Keeper's Lantern"],{combatXpBonus:.15,benefit:'+15% combat XP',
 description:'An engraved lantern presented by the descendants of Ash Cemetery.'});

const accessoryLegacyAction=LegacyEncounterRewards.action;
LegacyEncounterRewards.action=function(entry,encounter,command){
 const context=accessoryLegacyAction.apply(this,arguments);
 if(context?.action?.bolts){
  const key=choiceKey(String(command).trim().toLowerCase(),encounter)||String(command).trim().toUpperCase();
  context.scavenging=/^(?:SEARCH|SCAVENGE|SALVAGE|STRIP|LOOT|PRY|RUMMAGE|LIFT FLOOR PLATE)\b/i.test(key);
 }
 return context;
};

const accessoryDrink=Economy.drink;
Economy.drink=function(order){
 const rate={BEER:.05,SHOT:.09,'HOUSE SPECIAL':.15}[order[0]];
 if(rate&&RaniAccessories.percent('alcoholHealing')){
  const base=Math.max(order[2],Math.ceil(player.maxHp*rate));
  return accessoryDrink.call(this,[order[0],order[1],RaniAccessories.boost(base,'alcoholHealing')]);
 }
 return accessoryDrink.apply(this,arguments);
};

const accessoryValue=Economy.value;
Economy.value=function(name){
 return GEAR[name]?.type==='accessory'&&GEAR[name].price||accessoryValue.apply(this,arguments);
};
const accessoryJohnnyPrice=johnnyPrice;
johnnyPrice=function(name){
 const price=accessoryJohnnyPrice.apply(this,arguments);
 return RaniAccessories.vendorPrice(price,v48SellPrice({name,type:GEAR[name]?.type||v52ItemType(name),qty:1}));
};
const accessoryArmoryPrice=regionalEquipmentPrice;
regionalEquipmentPrice=function(name,region){
 // Seaport and Motel are priced by their armory service using its own staffing discount.
 const price=accessoryArmoryPrice.apply(this,arguments);
 return ['seaport','motel'].includes(region)?price:RaniAccessories.vendorPrice(price);
};
const accessoryRustyPrice=r5RustyPrice;
r5RustyPrice=function(name){
 return RaniAccessories.vendorPrice(accessoryRustyPrice.apply(this,arguments));
};
