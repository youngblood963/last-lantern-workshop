/* PLAYTEST: explicit food selection for successful wildlife distractions. */
(()=>{'use strict';if(!location.pathname.includes('/route127/playtest/'))return;
const validTitle=title=>/^(?:EAST ROAD — )?(?:TUNNEL RATS|FERAL DOG)$/.test(title||'');
const food=()=>player.pack.filter(i=>i.qty>0&&i.type==='consumable'&&
 (/^(Energy Bars|Canned Meat|Wild Honey|Preserved Meat|Preserved Vegetables|Wasteland Stew|Roadhouse Hash)$/.test(i.name)
 ||/^Raw .* Meat$/.test(i.name)||/^Fresh (Apple|Pear|Berries|Carrot|Potato|Tomato|Cabbage)$/.test(i.name)));
const baseResolveEncounter=resolveEncounter;
const prior=function(cmd,...args){
 const watched=/\b(?:food|ration|feed|adopt rabbit)\b/i.test(String(cmd||''));
 const before=watched?new Map((player.pack||[]).map(item=>[item.name,Number(item.qty)||0])):null;
 const result=baseResolveEncounter.call(this,cmd,...args);
 if(watched){
  const after=new Map((player.pack||[]).map(item=>[item.name,Number(item.qty)||0]));
  const names=[...before].map(([name,qty])=>({name,qty:qty-(after.get(name)||0)})).filter(item=>item.qty>0).map(item=>item.qty+' '+item.name);
  if(names.length)add('Food consumed: '+names.join(', ')+'.','system');
 }
 return result;
};
resolveEncounter=function(cmd){
 const title=currentEncounter()?.title,c=String(cmd).toLowerCase();
 if(validTitle(title)&&(/lure them away|offer food|throw food|food/.test(c))&&!player.flags.devFoodSelected){
  if(!food().length){add('You need an eligible food item to distract the animals.','system');renderCurrentChoices();return;}
  player.flags.devFoodChoice=c;
  add('CHOOSE ONE FOOD ITEM TO SACRIFICE','place');
  v53Choices(food().map(i=>'USE FOOD: '+i.name.toUpperCase()).concat('CANCEL FOOD'));
  return;
 }
 return prior.apply(this,arguments);
};
const oldCore=handleCommandCore;
handleCommandCore=async function(raw){
 const chosen=player.flags.devFoodChoice;
 if(chosen&&!validTitle(currentEncounter()?.title)){
  delete player.flags.devFoodChoice;
  if(stage==='encounter')renderCurrentChoices();
  return oldCore.apply(this,arguments);
 }
 if(!busy&&chosen&&stage==='encounter'){
  const cmd=String(r5Mapped(raw)||'').trim().toLowerCase();
  if(cmd==='cancel food'){delete player.flags.devFoodChoice;renderCurrentChoices();return;}
  if(cmd.startsWith('use food: ')){
   const i=food().find(i=>i.name.toLowerCase()===cmd.slice('use food: '.length));
   if(!i){add('That food is unavailable.','system');renderCurrentChoices();return;}
   delete player.flags.devFoodChoice;
   const oldHas=hasItem,oldRemove=removeItem;
   hasItem=function(name){return name==='Energy Bars'?true:oldHas.apply(this,arguments);};
   removeItem=function(name){return name==='Energy Bars'?oldRemove(i.name+(i.stolen?' (STOLEN)':''),1):oldRemove.apply(this,arguments);};
   try{player.flags.devFoodSelected=true;return prior(chosen);}
   finally{hasItem=oldHas;removeItem=oldRemove;delete player.flags.devFoodSelected;}
  }
  return;
 }
 return oldCore.apply(this,arguments);
};
const oldRender=renderCurrentChoices;
renderCurrentChoices=function(...a){
 if(player.flags.devFoodChoice&&stage==='encounter'){
  v53Choices(food().map(i=>'USE FOOD: '+i.name.toUpperCase()).concat('CANCEL FOOD'));return;
 }
 return oldRender.apply(this,a);
};
})();