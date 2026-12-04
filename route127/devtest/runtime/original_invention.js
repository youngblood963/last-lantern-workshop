/* DEVTEST. Named NPC handoffs for Professor Rehash's three schematic pages. */
(()=>{
'use strict';
if(globalThis.ROUTE127_ENV?.name!=='DEVTEST')return;
const title='The Original Invention';
const smudged='Smudged Blueprint', toaster='The Revolutionary Toaster';
const parts=[
 {number:'I',name:'Hollis Reed',place:'Seaport Docks',stage:'r11Hollis',produce:4,
  story:'It was tucked into a freight manifest for a coil shipment that never arrived. I kept it with the unclaimed paperwork.'},
 {number:'II',name:'Forge',place:'Factory Workshop',stage:'factoryForge',bolts:30,
  story:'It was in a packet of old service manuals in the Factory. Someone had wrapped a cracked ignition coil in it.'},
 {number:'III',name:'Old Man Finn',place:'Causeway supply boat, step 6',stage:'r127FinnStore',crabMeat:2,
  story:'Fished it out of a floating tool chest. Kept it in the dry box on my boat. Better paper than most of what washes up.'}
].map(part=>({...part,item:"Rehash's Blueprint — Part "+part.number}));
const names=['ASK ABOUT YOUR GREATEST INVENTION','ASK REHASH ABOUT THE MISSING PAGES','RETURN THE BLUEPRINTS','ASK ABOUT THE BLUEPRINT','ASK FOR THE BLUEPRINT','STEAL THE BLUEPRINT','SHOW MURPHY THE SMUDGED BLUEPRINT'];
const commands=names.map(name=>name.toLowerCase());
const actionName=label=>label.toLowerCase().split(' — ')[0];
const price=part=>part.bolts?part.bolts+' Bolts':part.crabMeat?part.crabMeat+' Crab Meat':part.produce+' Fruit or Vegetables';
const offer=part=>names[4]+' — '+price(part).toUpperCase();
const quest=()=>player.flags.originalInvention;
const current=()=>lanternState();
const isAt=node=>current()?.nodeId===node&&!current().currentEdgeId;
const rehash=()=>stage==='dominionRear'&&isAt('abandoned-motel')&&Route127Dominion.talkingToRehash()&&!player.flags.newDominion?.fenceQuote;
const murphy=()=>stage==='mercy'&&mercyLocation==='murphy'&&isAt('solace')&&
 !player.flags.v49MurphyMenu&&['murphyMain','',undefined].includes(player.flags.solaceMenu);
function holder(){
 if(stage===parts[0].stage&&isAt('seaport')&&portRecruitUnlocked())return parts[0];
 if(stage==='factoryForge'&&isAt('factory'))return parts[1];
 if(stage==='r127FinnStore'&&player.flags.r127FinnPage==='main'&&
  current()?.currentEdgeId==='boulder-junction--seaport'&&current().stepIndex===6&&!current().pending)return parts[2];
 return null;
}
function options(){
 const q=quest(),part=holder();
 if(rehash()){
  if(!q)return [names[0]];
  if(q.phase==='collecting')return [names[1],...(parts.every(part=>q.recovered[part.number])?[names[2]]:[])];
 }
 if(q?.phase==='collecting'&&part&&!q.recovered[part.number])return [names[3],offer(part),names[5]];
 if(q?.phase==='murphy'&&murphy())return [names[6]];
 return [];
}
function linkChoices(){
 const extra=options();
 if(extra.length)lanternAppendChoices(extra);
}
function update(message){
 if(message)add(message,'reward');
 v49Autosave();
 GraphicalUI.schedule();
}
function speaker(name,line){add(name.toUpperCase()+' > '+line,'bright');}
function discover(q,part){q.known[part.number]=true;}
function produceStacks(){
 return player.pack.filter(item=>item.qty>0&&['fruit','vegetable'].includes(r18FoodKind(item.name)));
}
function consumeProduce(quantity){
 for(const stack of produceStacks()){
  const used=Math.min(stack.qty,quantity);
  stack.qty-=used;
  if(!stack.qty)player.pack.splice(player.pack.indexOf(stack),1);
  quantity-=used;
  if(!quantity)break;
 }
 updateHud();
}
function recover(q,part,stolen){
 if(q.recovered[part.number]||!addPack(part.item,'quest',1,true,stolen))return false;
 discover(q,part);
 if(!stolen){
  if(part.bolts){player.bolts-=part.bolts;updateHud();}
  if(part.crabMeat)r6ConsumeMaterial('Crab Meat',part.crabMeat);
  if(part.produce)consumeProduce(part.produce);
 }
 q.recovered[part.number]=stolen?'stolen':'given';
 update('QUEST UPDATED — '+title+': Part '+part.number+' recovered.');
 return true;
}
function acquire(q,part,command){
 if(command===commands[3]){
  discover(q,part);
  speaker(part.name,part.story+(price(part)?' I’ll part with it for '+price(part)+'.':''));
  return update('QUEST UPDATED — '+title+': Part '+part.number+' located.');
 }
 if(command===commands[4]){
  if((part.bolts&&player.bolts<part.bolts)||(part.crabMeat&&r6MaterialCount('Crab Meat')<part.crabMeat)||
   (part.produce&&produceStacks().reduce((total,item)=>total+item.qty,0)<part.produce)){
   discover(q,part);
   speaker(part.name,'Bring me '+price(part)+' and the page is yours.');
   return update();
  }
  speaker(part.name,part.story+(part.bolts?' Thirty Bolts will cover my time. Here you go.':
   part.crabMeat?' Two cuts of crab meat sounds fair. Here’s the page.':
   ' These will go in the dock crew’s lunch. Here’s your page.'));
  return recover(q,part,false);
 }
 if(!r18TheftAllowed())return;
 if(!spendTurn()){
  add('No turns remain for a theft attempt.','system');
  return;
 }
 // Match the established named-NPC quest theft at Nessa's stall.
 if(Math.random()<.5){recover(q,part,true);return;}
 discover(q,part);r18TheftCaught(part.name);
 speaker(part.name,'I saw that. Keep your hands off my things.');
 update();
}
function returnPages(q){
 if(!parts.every(part=>q.recovered[part.number]&&player.pack.some(item=>item.name===part.item&&item.qty>0))){
  add('You need all three blueprint sections to return them.','system');return;
 }
 for(const part of parts)removeItem(part.item+(q.recovered[part.number]==='stolen'?' (STOLEN)':''));
 q.phase='murphy';
 gainBolts(2);
 gainXp(500);
 r18RetainRoadReward(toaster,'valuable');
 addPack(smudged,'quest',1,true);
 speaker('Professor Rehash','Behold! The Revolutionary Toaster. Ignore the scorch marks. They’re evidence of progress.');
 speaker('Professor Rehash','This copy got smudged while I was building. You can keep it. It probably just explains the heating element.');
 update('QUEST UPDATED — '+title+': Have Murphy examine the Smudged Blueprint.');
}
function showMurphy(q){
 if(!player.pack.some(item=>item.name===smudged&&item.qty>0))return;
 removeItem(smudged);
 q.phase='done';
 speaker('Murphy','He built a WHAT? A toaster?! This is a thermal ignition assembly. Give me a minute. I reckon I can adapt it to a weapon.');
 EquipmentMods.learn('incendiary');
 gainXp(1000);
 update('QUEST COMPLETED — '+title);
}

// Append after each native menu publishes so banking, workshop and vendor actions stay intact.
const forge=v49Forge;
v49Forge=function(...args){const result=forge.apply(this,args);linkChoices();return result;};
const workshop=murphyMainMenu;
murphyMainMenu=function(...args){const result=workshop.apply(this,args);linkChoices();return result;};
const direct=r5DirectChoices;
r5DirectChoices=function(labels){
 const extra=stage==='factoryForge'||murphy()?[]:options();
 return direct.call(this,extra.length&&Array.isArray(labels)?[...new Set([...labels.slice(0,-1),...extra,...labels.slice(-1)])]:labels);
};
function refresh(){
 if(stage===parts[0].stage)return r11HollisMenu();
 if(stage==='factoryForge')return v49Forge();
 if(murphy())return murphyMainMenu();
 return renderCurrentChoices();
}
const core=handleCommandCore;
handleCommandCore=async function(raw){
 const command=actionName(String(r5Mapped(raw)||raw).trim());
 if(busy||!commands.includes(command))return core.apply(this,arguments);
 if(!options().some(label=>actionName(label)===command))return;
 const q=quest();
 if(command===commands[0]){
  player.flags.originalInvention={phase:'collecting',known:{},recovered:{}};
  speaker('Professor Rehash','Civilization’s greatest inventor stands before you. Unfortunately, three sections of my completely original design are missing. Bring them back and we’ll change the course of humanity!');
  update('NEW QUEST — '+title);
 }else if(command===commands[1]){
  for(const part of parts){
   discover(q,part);
   speaker('Professor Rehash','Part '+part.number+' may be with '+part.name+' at '+part.place+'. My notes are rarely wrong, unless I copied them wrong.');
  }
  update('QUEST UPDATED — '+title+': Rehash shared his leads.');
 }else if(command===commands[2])returnPages(q);
 else if(command===commands[6])showMurphy(q);
 else acquire(q,holder(),command);
 return refresh();
};
const sell=v48SellPrice;
v48SellPrice=function(item){return item?.name===toaster&&item.type==='valuable'&&v48Ordinary(item)?2:sell.apply(this,arguments);};
const oldQuests=showQuests;
showQuests=function(...args){
 const result=oldQuests.apply(this,args),entry=globalThis.Route127OriginalInvention?.journal();
 if(entry){
  add(entry.title+(entry.completed?' — Completed':''),'bright');
  for(const line of entry.details)add(line,'system');
 }
 return result;
};
globalThis.Route127OriginalInvention=Object.freeze({
 journal(){
  const q=quest();
  if(!q)return null;
  const completed=q.phase==='done';
  const details=completed?['Murphy adapted the schematic into the Incendiary weapon modification.']:
   q.phase==='murphy'?['Have Murphy examine the protected Smudged Blueprint.']:
   [...parts.map(part=>'Part '+part.number+': '+(q.recovered[part.number]?'Recovered':
    q.known[part.number]?part.name+' — '+part.place+(price(part)?' ('+price(part)+')':''):'Holder unknown')),
    parts.every(part=>q.recovered[part.number])?'Return the blueprints to Professor Rehash.':'Recover the three missing sections.'];
  const count=parts.filter(part=>q.recovered[part.number]).length;
  const summary=details.at(-1)+(count<parts.length&&q.phase!=='murphy'?' ('+count+'/'+parts.length+')':'');
  return {title,completed,details,summary};
 }
});
})();
