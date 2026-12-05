Warning: truncated output (original token count: 82131)
Total output lines: 3399

// ROUTE 127 — Centralized random road scenario registry (Work Order 1).
// Definition stages run at their original load positions to preserve R18 dependencies.
// GLOBAL scenarios are available across the network. Legacy road keys only
// address saved slots and retain already-established combat variants.
// Historical definitions stay in their original array slots for save compatibility.
const RoadScenarioRegistry = {
 entries: [], byId: Object.create(null), ready: false,
 pool(region){return region==='early'?encounters:eastEncounters;},
 usesEarlyLevelGate(encounter){return this.earlyLevelGated.has(encounter);},
 globalize(){
  if(!this.originalIds){this.originalIds=new Map();encounters.forEach((e,i)=>{if(!this.originalIds.has(e))this.originalIds.set(e,"early:"+i);});eastEncounters.forEach((e,i)=>{if(!this.originalIds.has(e))this.originalIds.set(e,"east:"+i);});}
  // Capture original definition-specific level rules before widening assignment.
  if(!this.earlyLevelGated)this.earlyLevelGated=new Set(Object.values(R10_POOLS.early).flat().map(i=>encounters[i]));
  const catalog=new Map();
  for(const [road,categories] of Object.entries(R10_POOLS))for(const [kind,indices] of Object.entries(categories))for(const index of indices){
   const e=this.pool(road)[index],key=r10CanonicalTitle(e.title);
   if(!catalog.has(key))catalog.set(key,{encounter:e,kind});
  }
  for(const road of Object.keys(R10_POOLS)){
   const slots=this.pool(road),categories=R10_POOLS[road];
   const present=new Set(Object.values(categories).flat().map(i=>r10CanonicalTitle(slots[i].title)));
   // Never duplicate a canonical scenario or replace an established stat variant.
   // Missing designs gain aliases appended after every original saved slot.
   for(const [key,{encounter,kind}] of catalog)if(!present.has(key)){
    let index=slots.indexOf(encounter);if(index<0)index=slots.push(encounter)-1;
    categories[kind].push(index);present.add(key);
   }
  }
 },
 finalize(){
  this.globalize();
  const originalIds=this.originalIds;
  const seen=new Map();
  for(const [road,categories] of Object.entries(R10_POOLS)) for(const [category,indices] of Object.entries(categories)) for(const index of indices){
   const encounter=this.pool(road)[index];
   let entry=seen.get(encounter);
   if(!entry){
    const slot=originalIds.get(encounter);
    entry={id:slot, name:encounter.displayName||encounter.title, region:'GLOBAL', encounter, references:[]};
    seen.set(encounter,entry);this.entries.push(entry);this.byId[slot]=entry;
   }
   entry.references.push({road,category,index});
  }
  // Retired completely: do not publish Crazy Steve as an eligible special encounter.
  this.special=null;
  this.wanderers=wanderers.map(w=>({id:'wanderer:'+w.name,name:w.name,region:'GLOBAL',category:'wanderer',npc:w}));
  this.ready=true;
 },

// BEGIN base — formerly app.js
base(){
const encounters = [
  {title:"COUNTY WORK TRUCK",exclusive:false,text:"A county maintenance truck leans into a ditch. Muddy tracks lead toward the tree line.",prompt(){const q=r18CountyTruckScene(),f=player.flags;return q.followed?['INSPECT COUNTY MAP',...(f.r18CountyQuest!=='done'?['ENTER COUNTY DEPOT']:[]),...(!f.r18CountyWorkerHelped?['GIVE WORKER A BANDAGE','HELP WORKER TO SAFETY','LEAVE WORKER']:['MOVE ON']), 'RETURN TO TRUCK'].join('   '):`CHECK GLOVEBOX   SEARCH TRUCK BED${f.r18CountyQuest==='done'?(f.r18CountyMapSeen?'   FOLLOW COUNTY MAP':''):f.r18CountyWorkerHelped?'   FOLLOW COUNTY MAP':'   FOLLOW TRACKS'}   MOVE ON`;},resolve(cmd){const q=r18CountyTruckScene(),f=player.flags;
   if(cmd==='return to truck'){q.followed=false;add('You return to the truck.','system');return true;}
   if(cmd==='leave'||cmd.includes('move on')||cmd.includes('leave worker')){add('You leave the county truck behind.');return true;}
   if(cmd.includes('glove')){if(!addPack('Bandage','consumable'))return false;gainXp(7);add('A sealed first-aid pouch remains.');return true;}
   if(cmd.includes('bed')){gainBolts(6);gainXp(6);add('Six Bolts roll out of an overturned parts bin.');return true;}
   if((cmd.includes('tracks')&&f.r18CountyQuest!=='done')||cmd==='follow county map'&&(f.r18CountyMapSeen||f.r18CountyWorkerHelped)){q.followed=true;add(f.r18CountyWorkerHelped?'The county map points along a trail toward the maintenance depot.':'The tracks lead to an injured county worker holding a folded service map. A trail continues toward the depot.','bright');return true;}
   if(q.followed&&cmd==='enter county depot')return r18DepotEnter();
   if(q.followed&&cmd.includes('map')){f.r18CountyMapSeen=true;add('The county service map marks a maintenance depot and Unit 07. The route is faded.','bright');if(!f.r18CountyMapXp){f.r18CountyMapXp=true;gainXp(Math.max(5,player.level));}return true;}
   if(q.followed&&cmd.includes('worker')){if(f.r18CountyWorkerHelped){add('You have already helped the worker.','system');return true;}if(cmd.includes('bandage')){if(!hasItem('Bandage')){add('You need a Bandage to treat the worker.','system');return false;}if(!removeItem('Bandage'))return false;}f.r18CountyWorkerHelped=true;f.r18CountyMapSeen=true;r18RetainRoadReward('Wire','material');gainXp(Math.max(10,player.level*3));add('You help the worker to safety. They show you the county map and share Wire.','reward');return true;}return false;
  }},
  {title:"WASHOUT SALVAGE",exclusive:true,text:"Rain peeled back the shoulder, revealing a half-buried toolbox and broken utility cable. Drag marks lead to a scavenger struggling to free a generator.",choices:"OPEN TOOLBOX   STRIP CABLE   HELP SCAVENGER   STEAL GENERATOR PART   MOVE ON",resolve(cmd){
    if(cmd.includes("toolbox")){if(!addPack("Scrap Metal","material"))return false;gainBolts(5);gainXp(7);add("The toolbox contains usable metal and a few Bolts.");r18FindCleanWater();return true;}
    if(cmd.includes("cable")){if(!addPack("Wire","material"))return false;if(Math.random()<.25){environmentalHurt('minor');add("A sharp cable strand cuts your hand.","danger");}gainXp(7);return true;}
    if(cmd.includes("help")){if(!addPack("Wire","material"))return false;gainXp(Math.max(10,player.level*3));add("Together you free the generator. The scavenger thanks you with a coil of Wire.");return true;}
    if(cmd.includes("steal")){if(!r18TheftAllowed())return false;if(Math.random()<.5){r18TheftCaught("Washout scavenger");roadHurt(5);gainXp(3);add("The scavenger catches you reaching for a part and drives you away.","danger");return true;}if(!r18StolenReward("Scrap Metal","material"))return false;gainXp(5);add("You take a loose metal part while the scavenger struggles with the generator.");return true;}
    if(cmd.includes("move")||cmd.includes("leave")){add("You leave the washout behind.");return true;}return false;
  }},

  { title:"THE GAS STATION", exclusive:true, text:"The old station is nearly bare. A vending machine leans beside a half-open service bay; a steel drawer hangs behind the counter.", choices:"SEARCH DRAWER   SMASH VENDING MACHINE   PRY VENDING MACHINE   INSPECT VENDING MACHINE   CHECK SERVICE BAY   MOVE ON",
    resolve(cmd){
      if(cmd.includes("drawer")){gainBolts(7);gainXp(7);add("A few bolts remain in the steel drawer.");return true;}
      if(cmd.includes("inspect")&&cmd.includes("vending")){add("The payment slot is jammed, but a packet is caught behind the glass. The door's lower hinge has rusted loose.");gainXp(4);return true;}
      if(cmd.includes("smash")&&cmd.includes("vending")){if(!addPack("Energy Bars","consumable")){add("Your pack is full; the sealed snack remains in the machine.","system");return false;} if(Math.random()<.35){environmentalHurt('minor');add("Flying glass nicks your arm.","danger");}gainXp(8);add("The glass breaks. You recover a sealed snack.");r127FindGlass();return true;}
      if(cmd.includes("pry")&&cmd.includes("vending")){if(!addPack("Energy Bars","consumable")){add("Your pack is full; the sealed snack remains in the machine.","system");return false;}gainXp(6);add("The rusted hinge gives way. You recover a sealed snack.");r127FindGlass();return true;}
      if(cmd.includes("service")||cmd.includes("bay")){add("A service-bay radio repeats a pre-collapse emergency warning: 'Remain indoors. Await further instructions.' The message begins again.");if(!player.flags.gasStationWarningHeard){player.flags.gasStationWarningHeard=true;gainXp(8);add("You remember the warning for later.","reward");}return true;}
      if(cmd.includes("move")||cmd.includes("leave")){add("You leave the station behind.");return true;}return false;
    } },
  { title:"ABANDONED SEDAN", exclusive:true, text:"A sedan sits nose-first in the ditch. The driver's door hangs open, the trunk is shut tight, and an oil stain runs beneath the rear bumper.", choices:"SEARCH CABIN   FORCE TRUNK   CHECK UNDER CAR   MOVE ON",
    resolve(cmd){
      if(cmd.includes("cabin")){const item=Math.random()<.5?"Cloth":"Energy Bars",type=item==="Cloth"?"material":"consumable";if(!addPack(item,type))return false;gainXp(8);add("You search the cabin and find "+item+" beneath the seat.");return true;}
      if(cmd.includes("trunk")||cmd.includes("force")){const item=Math.random()<.5?"Bandage":"Scrap Metal",type=item==="Bandage"?"consumable":"material";if(!addPack(item,type))return false;gainXp(10);add("The latch gives. Inside the trunk: "+item+".");return true;}
      if(cmd.includes("under")){if(!addPack("Fuel","material"))return false;gainXp(8);add("The stain leads to a fuel line deliberately cut and plugged. Nearby, a sealed maintenance bottle holds a small cache of fuel.");return true;}
      if(cmd.includes("move")||cmd.includes("leave")){add("You leave the sedan behind.");return true;}return false;
    } },
  {exclusive:true,title:"ROADBLOCK",text:"Two robbers block the highway. One points a spear at your pack. 'Leave something useful and walk away.'",choices:"CLIMB AROUND   TAKE THE DITCH   CIRCLE THE HILL   SURRENDER ITEM   INTIMIDATE   RUN   FIGHT",combat:{action:"FIGHT",name:"ROADBLOCK ROBBERS",level:3,hp:42,min:4,max:8,xp:30,bolts:8,enemies:[{name:"SPEAR ROBBER",hp:21,bolts:4},{name:"PIPE ROBBER",hp:21,bolts:4}],end:"The robbers abandon their roadblock."},resolve(cmd){
    if(cmd.includes("climb")||cmd.includes("ditch")||cmd.includes("hill")){gainXp(5);add("You use the terrain to avoid the roadblock and return to the highway.");return true;}
    if(cmd.includes("surrender")){const item=player.pack.find(i=>i.qty>0&&!['key','quest'].includes(i.type)&&i.name!==player.weapon&&i.name!==player.armor&&i.name!==player.accessory&&!protectedUniqueEquipment(i.name)&&!i.protected&&!i.unique&&GEAR[i.name]?.rarity!=='legendary');if(!item){add("You have no ordinary backpack item they can take. Choose another approach.","system");return false;}item.qty--;if(item.qty<=0)player.pack=player.pack.filter(i=>i!==item);updateHud();add("You surrender one "+item.name+". The robbers let you pass.");return true;}
    if(cmd.includes("intimidate")){if(Math.random()<.5){gainXp(8);add("You stand your ground. The robbers decide to find an easier target.");}else{roadHurt(4);add("The bluff fails; a robber clips you as you escape.","danger");}return true;}
    if(cmd.includes("run")){if(Math.random()<.4){roadHurt(4);add("A thrown stone catches you as you run.","danger");}else add("You break away before either robber can catch you.");return true;}return false;
  }},
  { title:"MAINTENANCE BOX", exclusive:true, text:"A county maintenance box survives beneath a bent guardrail. Its lock has rusted away, and an old utility pole has spilled cable into the weeds. Faded lettering reads COUNTY 127.", choices:"OPEN BOX   STRIP CABLE   SEARCH SHOULDER   SEARCH DAMAGED CONTROL   MOVE ON",
    resolve(cmd){
      if(cmd.includes("damaged control")){if(!addPack("Electronics","material",1,true)){add("Backpack full. Make space before salvaging the control.","system");return false;}gainXp(Math.max(4,Math.ceil(player.level*1.5)));add("You remove an intact electronic component from the damaged county control box.",'reward');return true;}
      if(cmd.includes("box")||cmd.includes("open")){if(!addPack("Wire","material"))return false;gainXp(Math.max(4,Math.ceil(player.level*1.5)));add("Inside the box is a usable coil of Wire and a county inspection tag.");r18FindCleanWater();return true;}
      if(cmd.includes("cable")||cmd.includes("strip")){if(!addPack("Wire","material"))return false;if(Math.random()<.25){environmentalHurt('minor');add("A sharp strand catches your glove as you pull the cable loose.","danger");}gainXp(Math.max(4,Math.ceil(player.level*1.5)));add("You strip a usable length of Wire from the fallen cable.");return true;}
      if(cmd.includes("shoulder")){if(!addPack("Scrap Metal","material"))return false;gainXp(Math.max(4,Math.ceil(player.level*1.5)));add("You recover a small piece of Scrap Metal from the shoulder.");return true;}
      if(cmd.includes("move")||cmd.includes("leave")){add("You leave the maintenance box behind.");return true;}return false;
    } },
  {exclusive:true,title:"THE STRAY",text:"A thin scavenger steps from behind a burned pickup, knife held low. His eyes keep dropping to your pack.",
    description(){return player.flags.r18StrayFed?"The scavenger you fed steps into view again. His knife is put away, and he holds out a small bundle.":this.text;},
    prompt(){return player.flags.r18StrayFed?"ACCEPT SUPPLIES   ASK FOR INFORMATION   SAY GOODBYE":"FIGHT   OFFER RATION   WARN HIM OFF   SPARE HIM   BACK AWAY";},
    resolve(cmd){
      if(player.flags.r18StrayFed){
        if(cmd.includes("supplies")){if(!addPack("Bandage","consumable"))return false;player.flags.r18StrayReunionDone=true;gainXp(Math.max(5,player.level*2));add("He gives you a Bandage. 'Someone helped me when I needed it. Figured I should pass that along.'");return true;}
        if(cmd.includes("information")){player.flags.r18StrayReunionDone=true;gainXp(Math.max(5,player.level*2));add("He points out a safer shoulder and warns you about trouble near the culvert. You part on friendly terms.");return true;}
        if(cmd.includes("goodbye")){player.flags.r18StrayReunionDone=true;add("You thank him and wish him well on the road.");return true;}return false;
      }
      if(cmd.includes("ration")||cmd.includes("offer")){if(!hasItem("Energy Bars")){add("You don't have an energy bar to spare.","system");return false;}removeItem("Energy Bars");player.flags.r18StrayFed=true;gainXp(Math.max(10,player.level*3));add("He eats slowly and lowers the knife. 'Watch the culvert after dark.'");return true;}
      if(cmd.includes("warn")){gainXp(8);add("You warn him off. After a long moment, he retreats toward the weeds.");return true;}
      if(cmd.includes("spare")){gainXp(8);add("You tell him to put the knife away and let him leave. He takes the chance.");return true;}
      if(cmd.includes("back")||cmd.includes("away")){add("You give him space and continue on your way.");return true;}return false;
    } },
  {title:"THE DARK CELLAR",exclusive:true,text:"A collapsed house has one intact cellar door. A frightened man in a respirator shouts from below: 'SHUT THAT DOOR! The air is poison!'",choices:"REASSURE HIM   OFFER SUPPLIES   QUESTION HIM   THREATEN HIM   FIGHT   WITHDRAW",combat:{action:"FIGHT",name:"FRIGHTENED CELLAR RESIDENT",level:2,hp:22,min:2,max:5,xp:18,bolts:0,r18Cellar:true,end:"The frightened man drops his weapon and retreats deeper into the cellar."},resolve(cmd){
    if(cmd.includes("reassure")){player.flags.r18CellarResolved=true;gainXp(Math.max(8,player.level*2));add("You close the door and speak through the gap. After a long pause he thanks you for listening; he still fears the surface.");return true;}
    if(cmd.includes("supplies")){if(!hasItem("Energy Bars")){add("You need an Energy Bar to offer him.","system");return false;}removeItem("Energy Bars");player.flags.r18CellarResolved=true;gainXp(Math.max(10,player.level*2));add("He takes the food through the gap. No monster, just a man afraid of a world he no longer understands.");return true;}
    if(cmd.includes("question")){add("He describes an old emergency broadcast and says he has stayed below ever since. You leave him with the cellar door closed.");return true;}
    if(cmd.includes("threaten")){player.flags.r18CellarResolved=true;gainXp(4);add("He bolts the cellar door and falls silent. You leave him alone.");return true;}
    if(cmd.includes("withdraw")){add("You leave the cellar door closed.");return true;}return false;
  }},
  {title:"OLD BILLBOARD",exclusive:true,text:"A weathered roadside billboard stands above the shoulder. Its paint has faded, and something has been painted on the back.",choices:"STUDY FRONT   STUDY BACK   SEARCH BASE   MOVE ON",resolve(cmd){
    if(cmd.includes("front")){const scenes=["A smiling burger advert promises a meal long past its expiration date.","A polished car and an old toolbox advertise a mechanic's service.","A motel sign points toward a road that has almost disappeared.","Faded safety instructions warn motorists to keep an emergency kit.","A soda advertisement offers refreshment to travelers who never arrived.","A faded highway notice asks drivers to watch for workers."];const seen=player.flags.r18BillboardFrontSeen||(player.flags.r18BillboardFrontSeen=[]);const fresh=scenes.map((_,i)=>i).filter(i=>!seen.includes(i));const n=fresh.length?fresh[Math.floor(Math.random()*fresh.length)]:Math.floor(Math.random()*scenes.length);add(scenes[n]);if(!seen.includes(n)){seen.push(n);gainXp(3);}return true;}
    if(cmd.includes("back")){add("A lantern inside a broken circle is painted on the BACK, like the symbol on the old computer at home.");if(!player.flags.billboard){player.flags.billboard=true;gainXp(12);}return true;}
    if(cmd.includes("base")){gainBolts(5);gainXp(4);add("A few Bolts lie beneath loose stones at the billboard's base.");return true;}
    if(cmd.includes("move")||cmd.includes("leave")){add("You leave the billboard behind.");return true;}return false;
  }},
  { title:"THE TRAVELER", text:"Vale sits against a mile marker, one sleeve of her patched green coat dark with blood. A silver ring catches the light as she reaches for her pack. She watches you approach without asking for help.", choices:"USE BANDAGE   GIVE RATION   QUESTION HER   TAKE PACK   WALK AWAY",
    resolve(cmd){ if(cmd.includes("bandage")){if(!hasItem("Bandage")){add("You don't have a bandage.","system");return false;} removeItem("Bandage");player.flags.helpedTraveler=true;player.flags.travelerInSolace=true;gainXp(22);add("She tells you the Solace guards trade fair if you don't lie to them. 'Tell Mara that Vale sent you.'");} else if(cmd.includes("ration")||cmd.includes("give")){if(!hasItem("Energy Bars")){add("You don't have an energy bar to spare.","system");return false;} removeItem("Energy Bars");gainXp(15);add("She eats slowly and points east. 'You're close.'");} else if(cmd.includes("question")){gainXp(8);add("She gives you one useful word: Solace. Then closes her eyes.");} else if(cmd.includes("take")||cmd.includes("pack")){gainBolts(14);addPack("Wire");gainXp(8);add("She doesn't stop you. Somehow that makes it worse.","danger");} else if(cmd.includes("walk")||cmd.includes("away")){add("You keep walking. The mile marker disappears behind you.");} else return false; return true;} },
  {title:"RIDGELINE",exclusive:true,text:"The road crests a low ridge. Wind moves through the grass, and the highway stretches beyond a wrecked utility truck.",choices:"WATCH THE HORIZON   SEARCH THE TRUCK   LOOK AROUND   MOVE ON",resolve(cmd){
   if(cmd.includes("horizon")){const g=typeof lanternState==='function'?lanternState():null,e=typeof lanternEdge==='function'?lanternEdge():null;const near=!!g&&!!e&&e.id==='house--solace'&&g.direction>0&&e.distanceTurns-g.stepIndex<=2;if(near&&!player.flags.r18SolaceOverlookSeen){player.flags.r18SolaceOverlookSeen=true;add("Beyond the ridge, smoke rises above the walls of Solace. An old sign reads: SOLACE — 1 MILE.","bright");gainXp(Math.max(10,player.level*3));}else{const scenes=["A utility truck rests below the ridge.","A discarded backpack lies beside a distant fence.","Birds circle above the road.","Smoke curls from a small campsite.","A radio tower stands on the horizon.","Distant survivors tend a fire behind a low wall."];add(scenes[Math.floor(Math.random()*scenes.length)]);gainXp(Math.max(4,player.level));}return true;}
   if(cmd.includes("truck")){if(!addPack("Scrap Metal","material"))return false;gainXp(Math.max(5,player.level));add("A compartment on the truck holds usable Scrap Metal.");r18FindCleanWater();r127FindGlass();return true;}
   if(cmd.includes("around")){add("From here you can watch the road without exposing yourself on the crest.");gainXp(Math.max(4,player.level));return true;}
   if(cmd.includes("move")||cmd.includes("leave")){add("You continue down from the ridge.");return true;}return false;
  }},
  { exclusive:true, title:"THE BIG MAN", text:"A broad-shouldered scavenger steps into the road. He is bigger than you by a lot, wearing a tire-tread vest and carrying a length of chain. He looks at your pack, then at you. 'Toll road.'", choices:"FIGHT HIM   PAY 6 BOLTS   BACK DOWN",
    resolve(cmd){ if(cmd.includes("fight")){ add("The Big Man rolls the chain around his fist. You have made a dangerous choice.","danger"); startCombat({name:"THE BIG MAN",level:50,hp:baseHpForLevel(50),min:26,max:40,xp:650,bolts:75,r18BigMan:true,end:"The Big Man collapses onto the road, his chain finally still."},"encounter"); return true;} else if(cmd.includes("pay")){ if(player.bolts<6){add("You don't have 6 Bolts.","system");return false;} player.bolts-=6;updateHud();gainXp(6);add("He weighs the bolts in his palm and waves you through.");} else if(cmd.includes("back")){add("You swallow your pride and take the long way around. Sometimes surviving is the win.");} else return false; return true;} },
  {title:"BROKEN MOTEL",exclusive:false,text:"A former county administration building stands beside the road. A janitor named Harlan guards a chain across its offices.",choices:"TALK TO HARLAN   INSPECT OFFICE 204   ASK FOR SIGNED CLEARANCE   FORCE OFFICE 204   FIGHT HARLAN   BACK AWAY",resolve(cmd){
   const f=player.flags;if(cmd.includes('back')||cmd.includes('away')){add('You leave the building behind.');return true;}
   if(cmd.includes('talk')){add(f.r18HarlanDefeated?'Harlan is no longer guarding the offices.':'HARLAN > No one enters without a signed clearance. The forms are inside.','system');return true;}
   if(cmd.includes('inspect')){add('Office 204 is chained from the outside. Someone inside calls for help.','bright');return true;}
   if(cmd.includes('clearance')){add(f.r18HarlanDefeated?'Harlan is no longer here to sign a clearance.':'HARLAN > I can sign the form after you bring it to me. The forms are inside office 204.','system');return true;}
   if(cmd.includes('force')){if(f.r18CalebRescued){add('Caleb has already been freed.','system');return true;}f.r18CalebRescued=true;gainXp(Math.max(12,player.level*3));add('You break the chain and free Caleb “Dockhand” Reed. He thanks you and heads for the highway.','reward');return true;}
   if(cmd.includes('fight')){if(f.r18HarlanDefeated){add('Harlan has already been defeated.','system');return false;}const level=Math.max(1,Math.min(50,Number(player.level)||1));startCombat({name:'JANITOR HARLAN',level,hp:Math.max(20,Math.floor(baseHpForLevel(level)*.25)),min:2,max:6,xp:Math.max(18,level*5),bolts:4,r18Harlan:true,end:'Harlan drops his keys and retreats from the offices.'},'encounter');return true;}return false;
  }},
  { exclusive:true, title:"HIGHWAY ROBBERS", text:"Two figures rise from behind the guardrail. One has a tire iron. The other has a homemade spear. 'Pack on the ground.'", choices:"FIGHT   THROW 5 BOLTS   RUN",
    resolve(cmd){ if(cmd.includes("fight")){const dealt=rollDamage();add(`Your pipe lands for ${dealt} damage.`,"bright");enemyHit(18,28);gainBolts(9);gainXp(24);add("They break first and disappear into the weeds.");} else if(cmd.includes("throw")){if(player.bolts<5){add("You need 5 Bolts to distract both robbers.","system");return false;}const paid=5;player.bolts-=paid;updateHud();add(`You scatter ${paid} Bolts across the pavement and move while they scramble for them.`);} else if(cmd.includes("run")){if(Math.random()<0.6){add("You break line of sight and escape both robbers without injury.");}else{roadHurt(15);add("The spear catches you hard before you escape.","danger");}} else return false;return true;} },
  {title:"DRAINAGE CULVERT",exclusive:true,text:"Rainwater trickles through a concrete culvert. A reflective object glints inside; moss makes the entrance slick.",choices:"ENTER CULVERT   REACH FROM EDGE   SEARCH BANK   MOVE ON",resolve(cmd){
   if(cmd.includes("enter")||cmd.includes("inside")){if(!addPack("Scrap Metal","material"))return false;if(Math.random()<.3){environmentalHurt('moderate');add("Your boot slips on the moss before you recover the cache.","danger");}else add("You cross the damp concrete without slipping.");const n=Math.random();if(n<.33)add("A pair of large roaches scatters into a crack when your shadow crosses the tunnel.");else if(n<.66)add("A sheltering dog watches from a dry ledge. You leave it room to escape.");gainXp(Math.max(7,player.level*2));return true;}
   if(cmd.includes("reach")){if(!addPack("Wire","material"))return false;gainXp(Math.max(5,player.level));add("You hook a coil of Wire from the edge without entering.");return true;}
   if(cmd.includes("bank")){if(!addPack("Cloth","material"))return false;gainXp(Math.max(5,player.level));add("A strip of Cloth lies in the brush. Footprints lead away from the culvert—the kind of place a cautious traveler might avoid after dark.");return true;}
   if(cmd.includes("move")||cmd.includes("leave")){add("You leave the culvert undisturbed.");return true;}return false;
  }},
  {title:"ROACH NEST",exclusive:true,text:"A rusted delivery van rocks on its dead suspension as roaches pour from underneath.",description(){const scenes=["Ordinary large roaches crowd the delivery van, drawn to a torn food carton.","Several unusually large contaminated roaches swarm around leaking containers beneath the van.","An aggressive roach swarm surges from the delivery van across the road."];return scenes[r18RoachVariant()];},choices:"FIGHT SWARM   LURE THEM AWAY   SEARCH VAN   BACK AWAY",combat:{action:"FIGHT SWARM",name:"ROACH SWARM",level:2,hp:20,min:2,max:5,xp:25,bolts:0,r18RoachNest:true,end:"The surviving roaches scatter beneath the van."},resolve(cmd){
   if(cmd.includes("lure")){
     // Use one ordinary food item, not exclusively an Energy Bar. Never
     // consume quest, protected, unique, medicine, or non-food supplies.
     const foods=['Energy Bars','Canned Meat','Fresh Apple','Fresh Pear','Fresh Berries',
      'Fresh Carrot','Fresh Potato','Fresh Tomato','Fresh Cabbage',
      'Preserved Meat','Wasteland Stew','Roadhouse Hash','Wild Honey'];
     const food=(player.pack||[]).find(i=>i.qty>0&&i.type==='consumable'&&
      !i.protected&&!i.questOnly&&!i.unique&&!i.equipped&&foods.includes(i.name));
     if(!food){add("You don't have any food to lure the roaches away.","system");return false;}
     if(!removeItem(food.name)){add("That food is no longer available.","system");return false;}
     gainXp(Math.max(8,player.level*2));
     add('You toss 1 '+food.name+' away from the road. The roaches follow it toward the wreckage.');
     return true;
    }
   if(cmd.includes("search")){if(!addPack("Scrap Metal","material"))return false;if(Math.random()<.3){environmentalHurt('minor');add("A roach bites as you recover a piece of metal from the van.","danger");}else add("You reach the van's cargo and recover Scrap Metal without disturbing the swarm.");gainXp(Math.max(7,player.level*2));return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You leave the van to the roaches.");return true;}return false;
  }},
  {title:"TUNNEL RATS",exclusive:true,text:"Rats spill from a storm drain and fan across the road.",prompt(){return player.flags.r18TunnelBoarPending?'FIGHT THE BOAR   BACK AWAY':'FIGHT PACK   CLIMB WRECK   THROW FOOD   BACK AWAY';},resolve(cmd){
   if(cmd.includes('back')||cmd.includes('away')){add('You leave the drain behind.');return true;}
   if(cmd.includes('climb')||cmd.includes('wreck')){if(Math.random()<.25){environmentalHurt('minor');add('A rat catches your boot before you reach the wreck.','danger');}else add('You climb the wreck and wait until the rats move on.');gainXp(Math.max(6,player.level));return true;}
   if(cmd.includes('food')||cmd.includes('throw')){if(!hasItem('Energy Bars')){add('You need food to distract the rats.','system');return false;}removeItem('Energy Bars');gainXp(Math.max(6,player.level*2));add('The rats follow the food into the weeds.');return true;}return false;
  }},
  {title:"FERAL DOG",exclusive:true,text:"A dog watches from beside the highway.",description(){const scenes=["A mother dog guards a shallow den. Small pups move behind her.","A hungry lone dog watches your pack from a cautious distance.","An aggressive lone dog blocks the narrow shoulder, teeth bared.","Three feral dogs fan out across the road, watching for an opening."];return scenes[r18DogVariant()];},prompt(){const v=r18DogVariant();return v===0?"GIVE THE DEN SPACE   OFFER FOOD   FIGHT DOGS":v===1?"OFFER FOOD   BACK AWAY   FIGHT DOGS":v===2?"STAND YOUR GROUND   BACK AWAY   FIGHT DOGS":"THROW FOOD   BACK AWAY   FIGHT DOGS";},combat:{action:"FIGHT DOGS",name:"FERAL DOG",level:3,hp:24,min:4,max:8,xp:24,bolts:0,end:"The surviving dogs retreat into the brush."},resolve(cmd){
   if(cmd.includes("food")){if(!hasItem("Energy Bars")){add("You have no food to offer.","system");return false;}removeItem("Energy Bars");gainXp(Math.max(6,player.level*2));add("You leave food and give the dog or dogs enough space to approach it safely.");return true;}
   if(cmd.includes("den")||cmd.includes("space")||cmd.includes("back")||cmd.includes("away")){add("You take a wide path and leave the animals alone.");return true;}
   if(cmd.includes("ground")){if(Math.random()<.6){gainXp(Math.max(5,player.level));add("You hold your ground until the dog backs away.");}else{roadHurt(4);add("The dog lunges and clips your leg as you retreat.","danger");}return true;}return false;
  }},
  {exclusive:true,title:"LONE SCAVENGER",text:"A scavenger stands near a wreck, watching the road.",description(){const scenes=["A suspicious scavenger strips copper from a wreck, one hand close to a knife.","A friendly scrapper struggles with a loose generator component and waves when you approach.","A weary trader offers to show you a handful of small parts, keeping one hand close to your pack."];return scenes[r18ScavengerVariant()];},prompt(){const v=r18ScavengerVariant();return v===0?"FIGHT   TRADE FOR WIRE   INTIMIDATE   BACK AWAY":v===1?"HELP WITH COMPONENT   TALK TO SCRAPPER   FIGHT   BACK AWAY":"WATCH HIS HANDS   TRADE WITH STRANGER   FIGHT   BACK AWAY";},combat:{action:"FIGHT",name:"LONE SCAVENGER",level:3,hp:26,min:4,max:8,xp:25,bolts:8,end:"The scavenger drops the knife and flees."},resolve(cmd){const v=r18ScavengerVariant();
    if(cmd.includes("back")||cmd.includes("away")){add("You give the scavenger room and continue.");return true;}
    if(v===0&&cmd.includes("trade")){if(player.bolts<4){add("The scavenger wants 4 Bolts for Wire.","system");return false;}if(!addPack("Wire","material",1,true)){add("Free a backpack slot before trading. No Bolts spent.","system");return false;}player.bolts-=4;updateHud();add("You trade 4 Bolts for Wire.");return true;}
    if(v===0&&cmd.includes("intimidate")){if(Math.random()<.6){gainXp(Math.max(6,player.level*2));add("The scavenger backs away from the wreck.");}else{roadHurt(4);add("He lunges before retreating and catches your arm.","danger");}return true;}
    if(v===1&&cmd.includes("help")){if(!hasItem("Scrap Metal")){add("One Scrap Metal would help secure the component.","system");return false;}if(!addPack("Wire","material"))return false;removeItem("Scrap Metal");gainXp(Math.max(10,player.level*3));add("Together you secure the generator. The scrapper thanks you with a coil of Wire.","reward");return true;}
    if(v===1&&cmd.includes("talk")){gainXp(Math.max(4,player.level));add("The scrapper shares advice about keeping old machines running and wishes you safe travels.");return true;}
    if(v===2&&cmd.includes("watch")){gainXp(Math.max(6,player.level*2));add("You spot his hand reaching toward your pack. Caught, he mutters an apology and slips away.");return true;}
    if(v===2&&cmd.includes("trade")){const item=player.pack.find(i=>i.qty>0&&!['key','quest'].includes(i.type)&&i.name!==player.weapon&&i.name!==player.armor&&i.name!==player.accessory&&!protectedUniqueEquipment(i.name)&&!i.protected&&!i.unique&&GEAR[i.name]?.rarity!=='legendary');if(item&&Math.random()<.5){item.qty--;if(item.qty<=0)player.pack=player.pack.filter(i=>i!==item);updateHud();add("While showing you his parts, he slips away with one "+item.name+".","danger");}else add("You keep a close hand on your pack; the stranger moves along without taking anything.");return true;}return false;
  }},
  { exclusive:true, title:"GANG LOOKOUT", text:"A teenager in a patched road vest watches from an overpass with a hunting knife and a whistle. You spot her a second before she can signal whoever is nearby.", choices:"RUSH HER   SNEAK AROUND   INTIMIDATE",
    resolve(cmd){ if(cmd.includes("rush")){roadHurt(10);gainXp(23);gainBolts(5);add("You reach her before the whistle does. She bolts, dropping a small hardware pouch.");} else if(cmd.includes("sneak")){add("You vanish through the drainage weeds before she gets a clean look at you.");} else if(cmd.includes("intimidate")){gainXp(16);add("You point the pipe at the whistle. She thinks better of testing you.");} else return false; return true;} },
  {exclusive:false,title:"THE CRAWLER",wo2NonTerminal:["TALK TO HIM"],text:"A territorial survivor crawls from beneath an overturned station wagon, keeping one hand on a knife. 'This highway and every wreck on it belongs to me.'",choices:"TALK TO HIM   TRADE FOR WIRE   ARGUE ABOUT THE ROAD   FIGHT   RETREAT",resolve(cmd){
   if(cmd.includes("talk")){const lines=["He says he has slept beneath the wagon for years and knows every crack in the shoulder.","He complains about scavengers who leave sharp scrap where travelers step.","He taps the wagon and declares it the finest shelter on the highway."];add(lines[Math.floor(Math.random()*lines.length)]);gainXp(Math.max(4,player.level));return true;}
   if(cmd.includes("trade")){if(player.bolts<4){add("He wants 4 Bolts for a coil of Wire.","system");return false;}if(!addPack("Wire","material"))return false;player.bolts-=4;updateHud();add("He accepts 4 Bolts and hands you the Wire.");return true;}
   if(cmd.includes("argue")){if(Math.random()<.4){roadHurt(4);add("He jabs at you with a makeshift pole before you back off.","danger");}else{gainXp(Math.max(5,player.level));add("He insists the wreck is his, then lets you take the shoulder.");}return true;}
   if(cmd.includes("retreat")){add("You give the man and his wreck plenty of space.");return true;}return false;
  }},
  {title:"SECURITY DRONE",exclusive:false,text:"A rugged pre-collapse security unit waits beside a ruined toll booth. Its optic flickers as it repeats: 'PRESENT AUTHORIZATION.'",choices:"INSPECT BOOTH   PRESENT BADGE   ATTEMPT SHUTDOWN   SNEAK PAST   FIGHT DRONE   BACK AWAY",combat:{action:"FIGHT DRONE",name:"SECURITY DRONE",level:5,hp:32,min:5,max:10,xp:30,bolts:0,r18Drone:true,end:"The security unit powers down for good."},resolve(cmd){
   if(cmd.includes("inspect")||cmd.includes("booth")){if(!player.flags.r18DroneBadge){player.flags.r18DroneBadge=true;gainXp(5);add("A county authorization badge lies inside a cracked booth drawer.","reward");}else add("The badge reader and a service panel sit behind the dusty glass.");return true;}
   if(cmd.includes("badge")||cmd.includes("authorization")){if(!player.flags.r18DroneBadge){add("You need an authorization badge. Inspect the booth or choose another approach.","system");return false;}player.flags.r18DroneDisabled=true;gainXp(Math.max(10,player.level*2));add("The reader accepts the badge. The drone lowers its optic and enters standby.","reward");return true;}
   if(cmd.includes("shutdown")){if(Math.random()<.6){player.flags.r18DroneDisabled=true;gainXp(Math.max(10,player.level*2));add("You isolate the service circuit. The drone powers down.","reward");}else{roadHurt(5);add("The panel sparks and the drone fires a warning shot as you fall back.","danger");}return true;}
   if(cmd.includes("sneak")){if(Math.random()<.7){gainXp(Math.max(6,player.level));add("You slip past the damaged optic without disturbing the unit.");}else{roadHurt(4);add("The optic catches your movement. A shot clips you as you reach cover.","danger");}return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You withdraw from the toll booth.");return true;}return false;
  }},
  {exclusive:true,title:"THE WRECKERS",text:"Two raiders strip an ambulance on the shoulder. One rests a pry bar across his shoulder. 'Plenty here. None of it yours.'",choices:"FIGHT WRECKERS   BARGAIN FOR MEDICINE   STEAL SUPPLIES   BACK AWAY",combat:{action:"FIGHT WRECKERS",name:"THE WRECKERS",level:5,hp:52,min:5,max:9,xp:40,bolts:8,r18WreckersMedical:true,enemies:[{name:"WRECKER WITH PIPE",hp:26,bolts:4},{name:"WRECKER WITH CHAIN",hp:26,bolts:4}],end:"The raiders abandon the ambulance."},resolve(cmd){
   if(cmd.includes("bargain")){if(player.bolts<8){add("The raiders want 8 Bolts for medicine.","system");return false;}const med=r18WreckersMedical();if(!addPack(med,"consumable",1,true)){add("Free a backpack slot before trading. No Bolts spent.","system");return false;}player.bolts-=8;updateHud();add("You pay 8 Bolts for "+med+".","reward");return true;}
   if(cmd.includes("steal")){if(!r18TheftAllowed())return false;if(Math.random()<.5){r18TheftCaught("Ambulance raiders");add("A raider catches your hand in the medical pouch. Both close in!","danger");startCombat({...this.combat},"encounter");return true;}const med=r18WreckersMedical();if(!r18StolenReward(med,"consumable"))return false;gainXp(Math.max(8,player.level*2));add("You slip a sealed "+med+" from the ambulance and leave unseen.","reward");return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You leave the ambulance to the raiders.");return true;}return false;
  }},
  { exclusive:true, title:"SOMETHING IN THE DRAIN", text:"A metal scraping sound follows you beneath a cracked section of highway. A maintenance grate shudders. Something on the other side is breathing.", choices:"OPEN GRATE   POKE WITH PIPE   WALK AROUND",
    resolve(cmd){ if(cmd.includes("open")){roadHurt(18);gainXp(28);gainBolts(9);add("The thing hits the grate harder than expected. You win the argument and find a dead scavenger's bolt pouch inside.");} else if(cmd.includes("poke")||cmd.includes("pipe")){roadHurt(8);gainXp(18);add("Bad idea. Useful information, but still a bad idea.","danger");} else if(cmd.includes("walk")||cmd.includes("around")){gainXp(4);add("You decide some mysteries deserve privacy.");} else return false; return true;} },
  {exclusive:true,title:"THE HANGING SHOES",text:"Shoes sway from a cable above the road. Some are old work boots; others were tied there with care.",choices:"READ THE NOTES   INSPECT THE BOOTS   SEARCH THE ROADSIDE   BACK AWAY",resolve(cmd){
   if(cmd.includes("notes")){add("A note tied to a child's shoes reads: 'We made it this far together.' Other names and dates mark the travelers people wanted remembered.");if(!player.flags.r18ShoesMemorialSeen){player.flags.r18ShoesMemorialSeen=true;gainXp(5);}return true;}
   if(cmd.includes("boots")){add("The work boots hang over an old checkpoint. Someone scratched a warning on the heel: 'Keep moving after dark.'");if(!player.flags.r18ShoesWarningSeen){player.flags.r18ShoesWarningSeen=true;gainXp(5);}return true;}
   if(cmd.includes("roadside")){if(!addPack("Wire","material"))return false;gainXp(4);add("A loose length of wire lies in the weeds beneath the memorial. You leave the shoes where they hang.");return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You leave the memorial undisturbed.");return true;}return false;
  }},
  {exclusive:true, title:"THE LAST MAIL", text:"A postal truck is wedged against a concrete barrier. Hundreds of envelopes carpet the floor.", choices:"SEARCH FOR A LETTER   SORT PARCELS   BACK AWAY", resolve(cmd){
    if(cmd.includes("back")||cmd.includes("away")){add("You leave the scene undisturbed.");return true;}
    if(cmd.includes("letter")){const f=player.flags;if(f.r18MilesLetter==='delivered'){add("The letter has already reached Miles.","system");return true;}if(f.r18MilesLetter==='found'||player.pack.some(i=>i.name==='Lost Letter for Miles'&&i.type==='quest'&&i.qty>0)){f.r18MilesLetter='found';add("You already have the letter for Miles.","system");return true;}if(Math.random()<.3&&addPack('Lost Letter for Miles','quest',1,true)){f.r18MilesLetter='found';add("Among the envelopes is a sealed letter addressed to Miles. You keep it safe for him.","reward");}else add("You find no letter addressed to Miles this time.");return true;}
    if(!cmd.includes("parcels")&&!cmd.includes("sort"))return false;gainBolts(5);r18RetainRoadReward("Cloth","material");gainXp(9);add("A parcel contains a sealed roll of cloth and a few useful fasteners.");return true;
  }},
  {exclusive:true,title:"THE FALSE SHOULDER",text:"The asphalt shoulder looks solid until a pebble drops straight through it. Nearby, a few warning stones mark an unstable patch.",choices:"PROBE AND MARK THE GROUND   CROSS THE SHOULDER   REINFORCE WARNING STONES   BACK AWAY",resolve(cmd){
   if(cmd.includes("probe")||cmd.includes("mark")){add("You test the pavement and mark the hidden sinkhole with stones for the next traveler.");if(!player.flags.r18SinkholeMarked){player.flags.r18SinkholeMarked=true;gainXp(Math.max(8,player.level*2));}return true;}
   if(cmd.includes("cross")){if(Math.random()<.35){environmentalHurt('moderate');add("The crust collapses under your boot. You scramble back, bruised but clear.","danger");}else{gainXp(Math.max(5,player.level));add("You cross the narrow firm strip without falling.");}return true;}
   if(cmd.includes("reinforce")||cmd.includes("stones")){add("You add stones to the warning so travelers can spot the weak shoulder sooner.");if(!player.flags.r18SinkholeReinforced){player.flags.r18SinkholeReinforced=true;gainXp(Math.max(5,player.level));}return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You take a wide path around the unstable pavement.");return true;}return false;
  }},
  {title:"CEMETERY OF TIRES",exclusive:false,text:"Stacks of tires form a maze beneath a collapsed overpass. A crate glints inside.",prompt(){const q=r18MazeScene();if(!q.started)return 'ENTER TIRE MAZE   LEAVE MAZE';if(q.finished)return 'LEAVE MAZE';return ['UP','DOWN','LEFT','RIGHT'].map(d=>`MOVE ${d} STEP ${q.step}`).concat(['LEAVE MAZE']).join('   ');},resolve(cmd){const q=r18MazeScene(),f=player.flags;
   if(cmd.includes('leave')){add('You leave the tire maze.','system');return true;}
   if(cmd.includes('enter')&&!q.started){q.started=true;q.step++;add('Reach the crate ◆. You are @. Tires are ■.','system');add(r18MazeDraw(q),'system');return true;}
   if(!q.started||q.finished||!cmd.includes('move'))return false;const d=cmd.includes('up')?[0,-1]:cmd.includes('down')?[0,1]:cmd.includes('left')?[-1,0]:cmd.includes('right')?[1,0]:null;if(!d)return false;const grid=R18_MAZES[q.variant],x=q.x+d[0],y=q.y+d[1];q.step++;
   if(!grid[y]||grid[y][x]==='#'||grid[y][x]===undefined){const amount=Math.max(1,Math.ceil(player.maxHp*.02));hurt(amount);add(`You bump the tire wall and lose up to ${amount} HP.`,'danger');if(stage==='fallen')return true;}else{q.x=x;q.y=y;if(grid[y][x]==='G'&&!f.r18MazeClaimed){const award=()=>{r18RetainRoadReward('Scrap Metal','material');gainBolts(8);gainXp(Math.max(10,player.level*3));if(typeof v555AwardEquipmentDrop==='function'&&Math.random()<.25)v555AwardEquipmentDrop();};const results=globalThis.Route127ScenarioResults;if(results)results.showMinigameRewards('Cemetery of Tires',results.captureRewards(award));else award();f.r18MazeClaimed=true;q.finished=true;add('You reach the crate and recover its contents.','reward');}}
   add(r18MazeDraw(q),'system');return true;
  }},
  {exclusive:true,title:"THE HONEY JAR",text:"A beekeeper's suit hangs in an old orchard. Bees crowd a hollow tree, and honey glistens inside.",choices:"HARVEST HONEY   INSPECT BEEKEEPER GEAR   BACK AWAY",resolve(cmd){
   if(cmd.includes("harvest")){if(player.flags.r18HoneyHarvested){add("This hive has already been harvested; the bees need time undisturbed.","system");return false;}if(!addPack("Wild Honey","consumable"))return false;player.flags.r18HoneyHarvested=true;if(Math.random()<.35){environmentalHurt('minor');add("A few bees sting as you recover the honey.","danger");}else add("You gather a sealed jar of Wild Honey and leave the hive intact.","reward");gainXp(Math.max(8,player.level*2));return true;}
   if(cmd.includes("gear")||cmd.includes("inspect")){add("The veil and gloves are patched. A note says to move slowly and leave enough for the bees.");if(!player.flags.r18HoneyGearSeen){player.flags.r18HoneyGearSeen=true;gainXp(4);}return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You leave the hive alone.");return true;}return false;
  }},
  {exclusive:true,title:"SALT ON THE ROAD",text:"A circle of salt surrounds an overturned chair. A hand-painted sign reads: DO NOT SIT.",choices:"INSPECT CIRCLE   SIT IN THE CHAIR   SCATTER SALT   BACK AWAY",resolve(cmd){
   if(cmd.includes("inspect")){add("Under the chair is a note: 'Please leave my place alone.' A small tin holds a few Bolts.");if(!player.flags.r18ChairTinClaimed){player.flags.r18ChairTinClaimed=true;gainBolts(8);gainXp(5);}return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You leave the chair and salt undisturbed.");return true;}return false;
  }},
  {exclusive:true, title:"THE PAPER STORM", text:"A gust fills the highway with old court records. One sheet carries a map drawn on the back.", choices:"FOLLOW PAPERS   BACK AWAY", resolve(cmd){ if(cmd.includes("back")||cmd.includes("away")){add("You leave the scene undisturbed.");return true;} if(!cmd.includes("papers") && !cmd.includes("follow")) return false; gainBolts(4);addPack("Scrap Metal","material");gainXp(11);add("The map leads to a dry culvert containing scrap.");return true;}},
  {exclusive:true,title:"THE CAROUSEL HORSE",text:"A chipped fiberglass carousel horse stands beside the road. A faint spring-powered tune leaks from its base.",choices:"RIDE THE HORSE   INSPECT MUSIC BOX   SEARCH HOLLOW BODY   BACK AWAY",resolve(cmd){
   if(cmd.includes("ride")){if(Math.random()<.25){environmentalHurt('moderate');add("The horse rocks unexpectedly and throws you into the grass.","danger");}else add("The horse rocks once. The old tune carries across the empty road.");gainXp(4);return true;}
   if(cmd.includes("music")||cmd.includes("inspect")){add("A wound spring drives a small music box. Its warped melody is entirely mechanical.");if(!player.flags.r18CarouselMusicSeen){player.flags.r18CarouselMusicSeen=true;gainXp(5);}return true;}
   if(cmd.includes("body")||cmd.includes("search")){if(!addPack("Scrap Metal","material"))return false;gainXp(5);add("Inside the hollow body you find a small piece of Scrap Metal.");return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You leave the carousel horse behind.");return true;}return false;
  }},
  {title:"THE LOCKED FREEZER", text:"A ruined roadside restaurant has a padlocked freezer. Someone knocks from inside.",
   prompt(){return r18FreezerScene().opened?'TALK TO PRISONER   FIGHT PRISONER   BACK AWAY':'INSPECT RESTAURANT   OPEN FREEZER   BACK AWAY';},
   resolve(cmd){const s=r18FreezerScene();
    if(cmd.includes('back')||cmd.includes('away')){add('You leave the restaurant behind.');return true;}
    if(cmd.includes('inspect')&&!s.opened){add(s.ambush?'Two sets of fresh bootprints circle the freezer. Someone else is hiding nearby.':'A weak voice answers from behind the freezer door. A barricade has been built from the outside.','system');return true;}
    if(cmd.includes('open')&&!s.opened){if(s.ambush){const level=Math.max(1,Math.min(50,Number(player.level)||1)),hp=Math.max(14,Math.floor(baseHpForLevel(level)*.16));add('Two raiders spring from cover as the lock breaks.','danger');startCombat({name:'FREEZER AMBUSH',level,hp:hp*2,min:2,max:6,xp:Math.max(20,level*6),bolts:4,enemies:[{name:'RESTAURANT RAIDER',hp,bolts:2},{name:'FREEZER RAIDER',hp,bolts:2}],end:'The raiders retreat from the restaurant.'},'encounter');return true;}s.opened=true;add('A frightened prisoner stumbles into daylight, clutching a broken utensil.','bright');return true;}
    if(!s.opened)return false;
    if(cmd.includes('talk')||cmd==='help lisa leave'){add('You lower your weapon. The woman introduces herself as Lisa Stevens and thanks you for opening the freezer. She shoulders her pack and sets off down the road.','bright');if(!player.flags.r18FreezerRescueReward){player.flags.r18FreezerRescueReward=true;r18RetainRoadReward('Energy Bars','consumable');gainBolts(12);gainXp(Math.max(8,player.level*2));add('You collect 12 Bolts and a sealed ration from the restaurant supplies. Lisa Stevens is now a wanderer you can meet again.','reward');}return true;}
    if(cmd.includes('fight')){const level=Math.max(1,Math.min(50,Number(player.level)||1));add('The frightened prisoner panics and lashes out.','danger');startCombat({name:'FRIGHTENED PRISONER',level,hp:Math.max(16,Math.floor(baseHpForLevel(level)*.18)),min:1,max:4,xp:Math.max(12,level*4),bolts:0,end:'The prisoner drops the utensil and flees.'},'encounter');return true;}return false;
   }},
  {exclusive:false,title:"THE BRIDGE TOLL",wo2NonTerminal:["ASK ABOUT BRIDGE"],text:"An old man tends a painted plywood toll booth beside a bridge. 'The toll is a joke,' he says, smiling.",choices:"TELL A ROAD JOKE   TELL A FOOD JOKE   ASK ABOUT BRIDGE   BACK AWAY",resolve(cmd){
   if(cmd.includes("road joke")){add("You tell him the road to the coast has its ups and downs. He groans, then waves you through.");if(!player.flags.r18BridgeJokeSeen){player.flags.r18BridgeJokeSeen=true;gainXp(5);}player.flags.r18BridgeMet=true;return true;}
   if(cmd.includes("food joke")){add("You tell him the pantry's best guard was a cereal killer. He laughs in spite of himself and waves you through.");if(!player.flags.r18BridgeJokeSeen){player.flags.r18BridgeJokeSeen=true;gainXp(5);}player.flags.r18BridgeMet=true;return true;}
   if(cmd.includes("bridge")){add(player.flags.r18BridgeMet?"He recognizes you and recalls the bridge before the collapse, when travelers stopped to watch the river.":"He says the bridge once carried families home. Now a joke gives travelers a reason to pause.");player.flags.r18BridgeMet=true;if(!player.flags.r18BridgeHistorySeen){player.flags.r18BridgeHistorySeen=true;gainXp(5);}return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("He tips his hat as you continue without telling a joke.");return true;}return false;
  }},
  {exclusive:true, title:"THE RAIN BARREL", text:"A row of barrels catches runoff beneath a ruined greenhouse. One is filled with glass marbles.", choices:"SIFT MARBLES   BACK AWAY", resolve(cmd){ if(cmd.includes("back")||cmd.includes("away")){add("You leave the scene undisturbed.");return true;} if(!cmd.includes("marbles") && !cmd.includes("sift")) return false; gainBolts(3);addPack("Wire","material");gainXp(10);add("Under the marbles sits a watertight repair kit.");return true;}},
  {exclusive:true, title:"THE BURNT LIBRARY", text:"Books spill from a scorched bookmobile. One shelf has escaped the flames.", choices:"SALVAGE BOOKS   BACK AWAY", resolve(cmd){ if(cmd.includes("back")||cmd.includes("away")){add("You leave the scene undisturbed.");return true;} if(!cmd.includes("books") && !cmd.includes("salvage")) return false; addPack("Bandage","consumable");gainXp(13);add("You find a field guide with practical first-aid notes.");return true;}},
  {exclusive:true, title:"THE GARDEN GNOMES", text:"Dozens of painted gnomes face the same empty window. Fresh soil surrounds the smallest.", choices:"DIG NEAR GNOME   BACK AWAY", resolve(cmd){ if(cmd.includes("back")||cmd.includes("away")){add("You leave the scene undisturbed.");return true;} if(!cmd.includes("gnome") && !cmd.includes("dig")) return false; if(Math.random()<0.3){environmentalHurt('moderate');gainXp(4);add("A rusted snare snaps around your wrist beneath the fresh soil. You wrench free before reaching the stash.","danger");}else{gainBolts(11);gainXp(8);add("Someone buried a stash of Bolts beneath the smallest statue.");}return true;}},
  {exclusive:true,title:"THE MISSING STAIRS",text:"A staircase rises from an empty foundation to a wooden door suspended in air. A crooked sign says: KNOCK FIRST.",choices:"KNOCK ON THE DOOR   SEARCH THE LANDING   SEARCH THE FOUNDATION   BACK AWAY",resolve(cmd){
   if(cmd.includes("knock")){add("Your knock is answered from inside. Through a crack you spot a spring and loose hammer: an old mechanical reply, not a person.");if(!player.flags.r18StairsMechanismSeen){player.flags.r18StairsMechanismSeen=true;gainXp(Math.max(6,player.level*2));}return true;}
   if(cmd.includes("landing")){if(!addPack("Cloth","material"))return false;if(Math.random()<.35){environmentalHurt('moderate');add("The landing gives under one foot, but you pull free with the bag.","danger");}else add("The landing holds long enough to reach a forgotten canvas bag.");gainXp(Math.max(6,player.level));return true;}
   if(cmd.includes("foundation")){if(!addPack("Scrap Metal","material"))return false;gainXp(Math.max(4,player.level));add("You search the foundation and recover Scrap Metal.");return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You leave the stairs standing.");return true;}return false;
  }},
  {exclusive:true, title:"THE WASH LINE", text:"Clean bedsheets hang between two dead trees. No house stands within sight.", choices:"CHECK CLOTHESLINE   BACK AWAY", resolve(cmd){ if(cmd.includes("back")||cmd.includes("away")){add("You leave the scene undisturbed.");return true;} if(!cmd.includes("clothesline") && !cmd.includes("check")) return false; addPack("Cloth","material");gainXp(10);add("The sheets are patched with surprisingly durable cloth.");return true;}},
  {exclusive:true,title:"THE PAINTED ARROWS",text:"Three arrows cross the pavement: BLUE, RED and YELLOW. Each leads in a different direction.",choices:"FOLLOW BLUE ARROW   FOLLOW RED ARROW   FOLLOW YELLOW ARROW   BACK AWAY",combat:{action:"FOLLOW RED ARROW",name:"ARROW AMBUSH",level:4,hp:44,min:4,max:8,xp:35,bolts:8,enemies:[{name:"SCAVENGER WITH CLUB",hp:22,bolts:4},{name:"SCAVENGER WITH KNIFE",hp:22,bolts:4}],end:"The ambushers abandon the red-marked path."},resolve(cmd){
   if(cmd.includes("blue")){gainBolts(7);gainXp(Math.max(7,player.level*2));add("The blue arrow leads to a small hidden stash under a guardrail.");CorvetteRestoration.roadPaint();return true;}
   if(cmd.includes("yellow")){add("The yellow arrow leads to an abandoned campsite. A note describes the highway and a safe place to shelter from storms.");if(!player.flags.r18ArrowCampSeen){player.flags.r18ArrowCampSeen=true;gainXp(Math.max(6,player.level*2));}CorvetteRestoration.roadPaint();return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You leave the arrows behind.");return true;}return false;
  }},
  {exclusive:true,title:"THE WHEELBARROW",text:"A wheelbarrow of stones sits in the lane. Beneath the load is a small steel case; something shifts between the rocks.",choices:"MOVE STONES CAREFULLY   TIP THE WHEELBARROW   BACK AWAY",resolve(cmd){
   if(cmd.includes("carefully")){if(!addPack("Wire","material"))return false;if(Math.random()<.25){environmentalHurt('minor');add("A stone slips and bruises your hand as you lift the case.","danger");}else add("You move the stones slowly and recover Wire from the steel case.");gainXp(Math.max(6,player.level*2));return true;}
   if(cmd.includes("tip")){if(Math.random()<.5){add("A snake coils among the fallen stones and strikes!","danger");startCombat({name:"ROAD SNAKE",level:Math.max(1,player.level),hp:Math.max(18,Math.floor(baseHpForLevel(player.level)*.2)),min:3,max:7,xp:Math.max(15,player.level*5),bolts:0,r18Wheelbarrow:true,end:"The snake withdraws from the wheelbarrow."},"encounter");return true;}if(!addPack("Scrap Metal","material"))return false;gainXp(Math.max(5,player.level));add("The stones scatter. No snake appears, and the case contains Scrap Metal.");return true;}
   if(cmd.includes("back")||cmd.includes("away")){add("You leave the wheelbarrow alone.");return true;}return false;
  }},
  {title:"THE SILENT PICNIC",exclusive:false,text:"A picnic blanket holds four empty plates and a chessboard. A note reads YOUR MOVE.",description(){return this.text+' '+R18_CHESS_PUZZLES[r18PicnicScene().variant].setup;},prompt(){const p=R18_CHESS_PUZZLES[r18PicnicScene().variant];return player.flags.r18PicnicSolved?'OPEN SECRET COMPARTMENT   BACK AWAY':[p.wrong[0],p.answer,p.wrong[1]].map(x=>'PLAY '+x).concat(['SEARCH HOLLOW PIECE','BACK AWAY']).join('   ');},resolve(cmd){
   const f=player.flags,p=R18_CHESS_PUZZLES[r18PicnicScene().variant];if(cmd.includes('back')||cmd.includes('away')){add('You leave the picnic behind.');return true;}
   if(cmd.includes('hollow')){if(!f.r18PicnicPiece){f.r18PicnicPiece=true;gainBolts(6);add('A hollow chess piece hides six Bolts.','reward');}else add('The hollow piece is empty.','system');return true;}
   if(cmd.startsWith('play ')){if(f.r18PicnicSolved)return false;if(cmd.slice(5).toUpperCase()===p.answer){f.r18PicnicSolved=true;add('Checkmate. A hidden compartment clicks open.','bright');}else add('That move is not checkmate. You can try another.','system');return true;}
   if(cmd.includes('compartment')&&f.r18PicnicSolved)return r18PicnicBlueprint();return false;
  }},
  {exclusive:true, title:"THE COIN WELL", text:"A roadside wishing well has dried out. Its bottom glitters with offerings.", choices:"(D) DESCEND WELL   (B) BACK AWAY", resolve(cmd){ if(cmd.includes("back")||cmd.includes("away")){add("You leave the scene undisturbed.");return true;} if(!cmd.includes("well") && !cmd.includes("descend")) return false; environmentalHurt('minor');gainBolts(12);gainXp(12);add("You climb back up with a fistful of hardware and scraped knuckles.");return true;}},
  {exclusive:true, title:"THE FENCE ARTIST", text:"Someone has woven a giant bird from scrap into a chain-link fence.", choices:"INSPECT SCULPTURE   BACK AWAY", resolve(cmd){ if(cmd.includes("back")||cmd.includes("away")){add("You leave the scene undisturbed.");return true;} if(!cmd.includes("sculpture") && !cmd.includes("inspect")) return false; gainBolts(2);addPack("Scrap Metal","material");gainXp(10);add("A removable wing makes a useful strip of metal.");return true;}},
  {exclusive:true, title:"THE MILK CRATES", text:"A pyramid of crates blocks a driveway. A ratty flag marks the top.", choices:"SHIFT CRATES   BACK AWAY", resolve(cmd){ if(cmd.includes("back")||cmd.includes("away")){add("You leave the scene undisturbed.");return true;} if(!cmd.includes("crates") && !cmd.includes("shift")) return false; gainBolts(2);addPack("Energy Bars","consumable");gainXp(10);add("You find a wrapped emergency ration beneath the bottom crate.");return true;}},
  {exclusive:true, title:"THE DRY FOUNTAIN", text:"A cracked fountain holds thousands of bottle caps arranged into a spiral.", choices:"TRACE SPIRAL   BACK AWAY", resolve(cmd){ if(cmd.includes("back")||cmd.includes("away")){add("You …52131 tokens truncated…LEADER'}))});},
   'DISTRACT WITH FOOD':food
  },'wo3Dogs');
 this.wo3Installed=true;
},
// Work Order 4 — four final revisions and directly required interior/loot hooks.
wo4Equipment(rarities,subtype){
 const level=Math.max(1,Math.min(50,Number(player.level)||1));
 const pool=EQUIPMENT_CATALOG.filter(d=>rarities.includes(d.rarity)&&d.type==='weapon'&&(!subtype||new RegExp(subtype,'i').test(d.subtype||''))&&level>=d.minLevel&&level<=d.maxLevel&&!GEAR[d.name]?.questOnly);
 if(!pool.length)return false;const d=pool[Math.floor(Math.random()*pool.length)];this.wo2Item(catalogInstanceName(d,level),'weapon');return true;
},
wo4Award(key){
 const r=this;
 if(key==='sniper')return this.wo2Once('wo4Sniper',()=>{gainXp(110);gainBolts(r.wo2Roll(30,45));r.wo2Item('Rifle Ammunition','material',r.wo2Roll(3,6));if(Math.random()<.25)r.wo4Equipment(['common','uncommon'],'rifle');add('You recover ammunition and Bolts from the sniper’s belongings.','reward');});
 if(key==='bear')return this.wo2Once('wo4Bear',()=>{gainXp(Math.max(60,Math.max(1,Math.min(50,Number(player.level)||1))*12));r.wo2Item('Bear Meat','material',r.wo2Roll(2,4));r.wo2Item('Animal Bones');add('Bear Meat can be used in your existing cooking recipes.','reward');});
 if(key==='hospital'){const q=this.wo4Hospital();q.cleared=true;return this.wo2Once('wo4HospitalEntrance',()=>{gainXp(45);gainBolts(r.wo2Roll(25,50));add('The entrance is secure. A reception cashbox holds old trading Bolts.','reward');});}
},
wo4Retreat(c){
 const odds=c.wo4Sniper?.35:.30;
 if(Math.random()<odds){const damage=scaledEnemyDamage(Math.floor((c.min+c.max)/2),armorDefense(),c.level);hurt(damage);add(c.wo4Sniper?'The sniper fires during your withdrawal.':'The bear lunges as you withdraw.','danger');if(stage==='fallen'||!combatState)return true;}
 combatState=null;add('You escape without combat rewards.','system');completeRoadTurn();return true;
},
wo4Tactic(cmd,c){
 if((c.wo4Sniper||c.wo4Bear)&&['back away','back off','b','retreat','flee','run','back'].includes(cmd))return this.wo4Retreat(c);
 if(!c.wo4Sniper)return false;
 if(cmd==='find cover'){c.wo4SniperCover=true;c.wo4Located=true;add('From behind an abandoned vehicle, you locate the sniper’s firing position.','bright');combatRetaliation(c);return true;}
 if(cmd==='return fire'){
  if(!r18EquippedRanged()){add('Equip a ranged weapon to return fire.','system');return true;}
  c.wo4SniperCover=false;if(Math.random()<.35)c.wo4Suppressed=true;add('You fire from an exposed position, trying to disrupt the sniper.','system');handleCombat('attack');return true;
 }
 if(cmd==='flank sniper'){
  if(c.wo4Closed){add('You have already closed the distance.');return true;}
  if(Math.random()<(c.wo4Located?.80:.60)){c.wo4Closed=true;c.wo4SniperCover=false;add('You move between cover positions and reach the sniper’s level. The rifle loses its range advantage.','bright');}
  else {c.wo4SniperCover=false;add('The sniper tracks you between cover positions.','danger');}combatRetaliation(c);return true;
 }
 return false;
},
wo4Hospital(){return player.flags.wo4Hospital||(player.flags.wo4Hospital={discovered:false,cleared:false,weaponClaimed:false,searchDay:0,searches:{},totalSearches:0});},
wo4HospitalAvailable(){
 const q=player.flags.wo4Hospital;if(!q?.discovered)return false;const g=typeof lanternState==='function'?lanternState():null;
 if(q.edge)return !!g&&g.currentEdgeId===q.edge&&g.stepIndex===q.step;
 if(q.node)return !!g&&!g.currentEdgeId&&g.nodeId===q.node;
 return !g&&q.legacyGoal===roadGoal&&q.legacyTurn===roadTurn;
},
wo4DiscoverHospital(){
 const q=this.wo4Hospital();if(q.discovered)return this.wo4HospitalAvailable();
 const g=typeof lanternState==='function'?lanternState():null;
 Object.assign(q,{discovered:true,...(g?.currentEdgeId?{edge:g.currentEdgeId,step:g.stepIndex}:g?{node:g.nodeId}:{legacyGoal:roadGoal,legacyTurn:roadTurn})});
 add('DISCOVERED — ST. MERCY HOSPITAL. You mark its entrance beside this stretch of highway.','reward');return true;
},
wo4HospitalEnter(fromEncounter=false){
 if(!this.wo4DiscoverHospital()){add('St. Mercy’s entrance is back at the road segment where you marked it.','system');return false;}
 const q=this.wo4Hospital();q.returnStage=fromEncounter?'encounter':stage;q.fromEncounter=fromEncounter;q.interior=true;
 if(!q.cleared)return this.wo4HospitalFight();this.wo4HospitalMenu();return true;
},
wo4HospitalFight(){
 if(this.wo4Hospital().cleared){this.wo4HospitalMenu();return true;}
 const level=Math.max(1,Math.min(50,Number(player.level)||1));
 startCombat({name:'HOSPITAL ENTRANCE SQUATTER',level,hp:Math.max(25,Math.floor(baseHpForLevel(level)*.32)),min:3,max:7,xp:0,bolts:0,wo4Reward:'hospital',end:'The armed squatter abandons the entrance.'},'wo4HospitalEntrance');return true;
},
wo4HospitalMenu(){
 const q=this.wo4Hospital();stage='wo4Hospital';q.interior=true;add('ST. MERCY HOSPITAL — WARD OF THE FORGOTTEN','place');
 add(q.cleared?'The enormous complex stretches beyond the reception hall. Most rooms have been picked over, but sealed cupboards and overlooked supplies remain.':'An armed squatter still holds the entrance. The deeper wards remain inaccessible.','system');
 const date=Math.max(Number(q.searchDay)||0,Number(day)||1);if(q.searchDay!==date){q.searchDay=date;q.searches={};}
 if(q.cleared){add('DAILY SEARCHES: ER '+(q.searches.er||0)+'/2, PHARMACY '+(q.searches.pharmacy||0)+'/2, SECURITY '+(q.searches.security||0)+'/2. Each search costs one action turn.','system');r5DirectChoices(['SEARCH EMERGENCY ROOM','SEARCH PHARMACY','SEARCH SECURITY OFFICE','RETURN TO HIGHWAY']);}
 else r5DirectChoices(['CONFRONT ENTRANCE SQUATTER','RETURN TO HIGHWAY']);
},
wo4HospitalLeave(){
 const q=this.wo4Hospital();q.interior=false;
 if(q.fromEncounter){q.fromEncounter=false;completeRoadTurn();return;}
 if(q.returnStage==='lanternNode')return lanternNodeMenu();if(q.returnStage==='lanternRoad')return lanternRoadMenu();
 stage=q.returnStage||'between';renderCurrentChoices();
},
wo4HospitalSearch(area){
 const q=this.wo4Hospital();if(!q.cleared){add('The entrance is not secure.','danger');return this.wo4HospitalMenu();}
 const today=Math.max(Number(q.searchDay)||0,Number(day)||1);if(q.searchDay!==today){q.searchDay=today;q.searches={};}
 if((q.searches[area]||0)>=2){add('You have searched this area enough today.','system');return this.wo4HospitalMenu();}
 if(!spendTurn()){add('No action turns remain for searching.','danger');return this.wo4HospitalMenu();}
 q.searches[area]=(q.searches[area]||0)+1;q.totalSearches=(Number(q.totalSearches)||0)+1;
 if(area==='security'&&!q.weaponClaimed){
  // Flag remains permanent across day resets. Full packs use the shared queue.
  if(this.wo4Equipment(['uncommon'])){q.weaponClaimed=true;add('The secured locker contains one Uncommon weapon. Its weapon compartment is now empty.','reward');}
 }
 const chance=Math.max(.15,.85-.08*Math.floor((q.totalSearches-1)/3));
 if(Math.random()<chance){
  if(area==='er'){const medical=Math.random()<.70;this.wo2Item(medical?'Bandage':'Cloth',medical?'consumable':'material');}
  else if(area==='pharmacy'){const roll=Math.random();this.wo2Item(roll<.06?'Emergency Trauma Kit':roll<.25?'Reinforced Bandage':'Bandage','consumable');}
  else {this.wo2Item(Math.random()<.5?'Rifle Ammunition':'Scrap Metal');}
  add('You recover an overlooked supply. Most nearby cupboards have already been stripped.','reward');
 }else add('You search carefully, but find nothing usable. The remaining supplies are getting harder to locate.','system');
 this.wo4HospitalMenu();
},
wo4(){
 const r=this,oldSniper={...eastEncounters[63].combat};
 Object.assign(GEAR,{
  'Rifle Ammunition':{type:'material',rarity:'common',description:'Recovered rifle cartridges, packed for safe carrying and trade.'},
  'Bear Meat':{type:'material',rarity:'common',description:'Bear meat usable in existing meat-based cooking recipes.'},
  'Animal Hide':{type:'material',rarity:'common',description:'A hide recovered from an animal. Legacy crafting material.'}
 });
 VENDOR_BASE['Rifle Ammunition']=10;
 if(!R18_FOOD_GROUPS.meat.includes('Bear Meat'))R18_FOOD_GROUPS.meat.push('Bear Meat');
 // Animal Hide-to-Cloth recipe retired; preserve legacy hide items on existing saves.
 function edit(index,name,text,actions,key){
  const e=eastEncounters[index];e.displayName=name;e.text=text;e.combat=null;e.exclusive=false;e.wo4=true;e.wo2NonTerminal=Object.keys(actions).filter(k=>/^(EXAMINE|INSPECT|OBSERVE)/.test(k));
  e.choices=Object.keys(actions).concat('LEAVE').join('   ');if(key){e.prompt=()=>r.wo2State()[key]?'INSPECT AFTERMATH   LEAVE':e.choices;e.description=()=>r.wo2State()[key]?name+' — the confrontation is over.':e.text;}e.resolve=function(cmd){if(['leave','move on','back away'].includes(cmd)){add('You leave the scene.');return true;}if(key&&r.wo2State()[key]){add('This encounter has already been resolved.');return true;}const action=actions[cmd.toUpperCase()];return action?action()!==false:false;};return e;
 }
 function sniper(mode){
  if(mode==='fire'&&!r18EquippedRanged()){add('You need an equipped ranged weapon to return fire.','system');return false;}
  const spec={...oldSniper,xp:0,bolts:0,wo4Reward:'sniper',wo4Sniper:true,wo2NoEquipment:true,wo4SniperCover:mode==='cover',wo4Located:mode==='cover'};
  if(mode==='flank')spec.wo4Closed=Math.random()<.60;
  if(mode==='fire')spec.wo4Suppressed=Math.random()<.35;
  startCombat(spec,'encounter');if(mode==='flank'&&!spec.wo4Closed)combatRetaliation(combatState);return true;
 }
 edit(63,'TACTICAL SNIPER','A rifle shot strikes the pavement beside you. The second shot comes from an elevated firing position. A hostile sniper is tracking you across the open highway.',{
  'FIND COVER':()=>sniper('cover'),'RETURN FIRE':()=>sniper('fire'),'FLANK THE SNIPER':()=>sniper('flank'),
  'RETREAT':()=>{if(Math.random()<.35){hurt(scaledEnemyDamage(Math.floor((oldSniper.min+oldSniper.max)/2),armorDefense(),oldSniper.level));add('A withdrawal shot strikes as you run for cover.','danger');}return true;},'FIGHT':()=>sniper('normal')
 },'wo4Sniper');
 const hospital=edit(81,'WARD OF THE FORGOTTEN','An overgrown access path reveals the faded sign of St. Mercy Hospital. Beyond a damaged entrance stands an enormous, silent medical complex. A human silhouette moves behind the reception desk.',{
  'EXAMINE THE ENTRANCE':()=>{r.wo4DiscoverHospital();add('An armed squatter guards the lobby. Medical cupboards and security doors lie beyond him.');return true;},
  'ENTER ST MERCY HOSPITAL':()=>r.wo4HospitalEnter(true)
 });hospital.category='exploration';
 function bearSpec(){const level=Math.max(1,Math.min(50,Number(player.level)||1));return {name:'WILD BEAR',level,hp:Math.max(60,Math.floor(baseHpForLevel(level)*.65)),min:7,max:13,xp:0,bolts:0,wo4Bear:true,wo4Reward:'bear',wo2NoEquipment:true,end:'The bear falls beside the deserted road.'};}
 function bear(){if(r.wo2State().wo4Bear){add('The bear is gone.');return true;}startCombat(bearSpec(),'encounter');return true;}
 const wild=edit(75,'WILD BEAR','A large wild bear steps into a deserted stretch of road. It lowers its head and advances, powerful shoulders rolling beneath its hide.',{
  'FIGHT':bear,'ATTEMPT TO SCARE IT AWAY':()=>{if(Math.random()<.4){add('The bear backs into the brush. You continue without combat rewards.');return true;}bear();combatRetaliation(combatState);return true;},
  'RETREAT':()=>{if(Math.random()<.30){const spec=bearSpec();hurt(scaledEnemyDamage(10,armorDefense(),spec.level));add('The bear lunges while you withdraw.','danger');}return true;}
 },'wo4Bear');wild.category='combat';wild.futureRegion='Northern Ridge';
 const wall=eastEncounters[77],priorWall=wall.resolve;
 wall.wo4=true;wall.displayName='THE DOMINION SURVEY';
 wall.text='A weathered roadside concrete wall bears structural diagrams, load measurements and a faded New Dominion field report. The survey concerns Broken Bridge elsewhere on the map. Someone is investigating whether the damaged crossing can be restored.';
 wall.choices+='   EXAMINE THE MEASUREMENTS   SEARCH FOR ADDITIONAL EVIDENCE';
 wall.wo2NonTerminal=['EXAMINE THE MEASUREMENTS'];wall.exclusive=false;
 wall.resolve=function(cmd){if(['examine the measurements','search for additional evidence'].includes(cmd)){
  r.wo2Once('wo4BrokenBridge',()=>{gainXp(Math.max(10,(Number(player.level)||1)*3));});add('DISCOVERY — THE DOMINION SURVEY. New Dominion is assessing whether Broken Bridge can be restored. You record their structural survey, not a new location or travel route.','bright');
  if(cmd==='search for additional evidence')r.wo2Once('wo4BridgeSalvage',()=>r.wo2Item('Scrap Metal'));return true;
 }return priorWall.call(this,cmd);};
 // Explicitly approved category replacements, with no slot changes or duplicates.
 for(const [road,cats] of Object.entries(R10_POOLS))for(const [title,kind] of [['THE LONG SHADOWS','exploration'],['THE REPEATING SIGNAL','combat']]){
  const slots=r.pool(road),index=slots.findIndex(e=>e.title===title);for(const k of Object.keys(cats))cats[k]=cats[k].filter(i=>i!==index);cats[kind].push(index);
 }
 const candidates=r10Candidates;r10Candidates=function(road,kind){return candidates(road,kind).filter(i=>!(r.pool(road)[i].title==='THE LONG SHADOWS'&&player.flags.wo4Hospital?.discovered));};
 const roadMenu=lanternRoadMenu;lanternRoadMenu=function(){roadMenu();if(r.wo4HospitalAvailable())lanternAppendChoices(['VISIT ST MERCY HOSPITAL']);};
 const nodeMenu=lanternNodeMenu;lanternNodeMenu=function(){nodeMenu();if(r.wo4HospitalAvailable())lanternAppendChoices(['VISIT ST MERCY HOSPITAL']);};
 const render=renderCurrentChoices;renderCurrentChoices=function(){if(stage==='wo4Hospital')return r.wo4HospitalMenu();return render();};
 const core=handleCommandCore;handleCommandCore=async function(raw){const cmd=r5Mapped(raw);if(!busy&&stage==='wo4Hospital'&&!/^(save|load|inventory|status|map|quests|help|use)(?: |$)/.test(cmd)){
  if(cmd==='return to highway')return r.wo4HospitalLeave();if(cmd==='confront entrance squatter')return r.wo4HospitalFight();
  const area={'search emergency room':'er','search pharmacy':'pharmacy','search security office':'security'}[cmd];if(area)return r.wo4HospitalSearch(area);return r.wo4HospitalMenu();}
  if(!busy&&cmd==='visit st mercy hospital'&&['lanternRoad','lanternNode'].includes(stage)&&r.wo4HospitalAvailable())return r.wo4HospitalEnter(false);return core(raw);};
 const load=loadGame;loadGame=function(slot){const data=getSaveData(slot),result=load(slot);if(data?.stage==='wo4Hospital'&&player.flags.wo4Hospital?.discovered)r.wo4HospitalMenu();return result;};
 const journal=showQuests;showQuests=function(){journal();const q=player.flags.wo4Hospital;if(q?.discovered){const e=q.edge&&LG_EDGES[q.edge],where=e?LG_NODES[e.a].name+' ↔ '+LG_NODES[e.b].name+', position '+q.step+' / '+e.distanceTurns:q.node&&LG_NODES[q.node]?LG_NODES[q.node].name:'its recorded approach';add('DISCOVERED SITE — ST. MERCY HOSPITAL: '+where+'. '+(q.cleared?'Entrance cleared.':'Entrance still guarded.'),'system');}if(r.wo2State().wo4BrokenBridge)add('THE DOMINION SURVEY — New Dominion is assessing Broken Bridge for possible restoration. No new route discovered.','system');};
 this.wo4Installed=true;
},
};

// WO6 authoritative geographical classification. Definitions above are unchanged.
RoadScenarioRegistry.regionalSpec = {
 "version": 1,
 "regions": [
  "NORTH",
  "WEST",
  "CENTRAL",
  "INDUSTRIAL",
  "LOWLANDS",
  "EAST",
  "SEAPORT",
  "CAUSEWAY"
 ],
 "encounters": [
  {
   "number": 1,
   "id": "early:4",
   "legacyName": "ROADBLOCK",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 2,
   "id": "early:6",
   "legacyName": "THE STRAY",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 3,
   "id": "early:7",
   "legacyName": "THE DARK CELLAR",
   "classification": "REGIONAL",
   "regions": [
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 4,
   "id": "early:13",
   "legacyName": "HIGHWAY ROBBERS",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 5,
   "id": "early:15",
   "legacyName": "ROACH NEST",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 6,
   "id": "early:16",
   "legacyName": "TUNNEL RATS",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 7,
   "id": "early:17",
   "legacyName": "FERAL DOG",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 8,
   "id": "early:18",
   "legacyName": "LONE SCAVENGER",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 9,
   "id": "early:19",
   "legacyName": "GANG LOOKOUT",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 10,
   "id": "early:20",
   "legacyName": "THE CRAWLER",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 11,
   "id": "early:21",
   "legacyName": "SECURITY DRONE",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 12,
   "id": "early:22",
   "legacyName": "THE WRECKERS",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 13,
   "id": "early:29",
   "legacyName": "SALT ON THE ROAD",
   "classification": "REGIONAL",
   "regions": [
    "NORTH"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 14,
   "id": "early:39",
   "legacyName": "THE PAINTED ARROWS",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 15,
   "id": "early:46",
   "legacyName": "IRRADIATED ROACHES",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 16,
   "id": "early:47",
   "legacyName": "RATS IN THE PANTRY",
   "classification": "REGIONAL",
   "regions": [
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 17,
   "id": "early:48",
   "legacyName": "THE SCRAP CLAIM",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 18,
   "id": "early:51",
   "legacyName": "BROKEN CLEANER BOT",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 19,
   "id": "early:44",
   "legacyName": "THE MILK CRATES",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 20,
   "id": "early:45",
   "legacyName": "THE DRY FOUNTAIN",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 21,
   "id": "early:11",
   "legacyName": "THE BIG MAN",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 22,
   "id": "east:23",
   "legacyName": "THE CINDER WOLVES",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "WEST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 23,
   "id": "east:36",
   "legacyName": "THE CRANE NEST",
   "classification": "REGIONAL",
   "regions": [
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 24,
   "id": "east:41",
   "legacyName": "THE SHATTERED SILO",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 25,
   "id": "east:33",
   "legacyName": "THE KNIFE WIND",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 26,
   "id": "east:12",
   "legacyName": "THE QUARRY LIFT",
   "classification": "REGIONAL",
   "regions": [
    "NORTH"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 27,
   "id": "east:0",
   "legacyName": "THE IRON HARVEST",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 28,
   "id": "east:6",
   "legacyName": "THE IRON CHOIR",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "INDUSTRIAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 29,
   "id": "east:10",
   "legacyName": "THE BONE FLAGS",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "NORTH",
    "EAST"
   ],
   "authority": "Recovered completed Syn/Luna regional review, October 28, 2026"
  },
  {
   "number": 30,
   "id": "east:34",
   "legacyName": "THE WARDEN",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 31,
   "id": "east:22",
   "legacyName": "THE SALT MINERS",
   "classification": "REGIONAL",
   "regions": [
    "NORTH"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 32,
   "id": "east:14",
   "legacyName": "THE ROAD EATER",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL",
    "NORTH"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 33,
   "id": "east:30",
   "legacyName": "THE GATELESS WALL",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 34,
   "id": "east:26",
   "legacyName": "THE BONE COLLECTOR",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 35,
   "id": "east:38",
   "legacyName": "THE MUD CANNON",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 36,
   "id": "east:57",
   "legacyName": "FREIGHT CAR AMBUSH",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL",
    "SEAPORT",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 37,
   "id": "east:58",
   "legacyName": "BROKEN TOLL CREW",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 38,
   "id": "east:59",
   "legacyName": "SALT MARSH HUNTERS",
   "classification": "REGIONAL",
   "regions": [
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 39,
   "id": "east:60",
   "legacyName": "FLOODLIGHT SWEEP",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL",
    "SEAPORT",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 40,
   "id": "east:61",
   "legacyName": "DRAINAGE STALKER",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 41,
   "id": "east:62",
   "legacyName": "CARGO HIJACKERS",
   "classification": "REGIONAL",
   "regions": [
    "SEAPORT",
    "LOWLANDS",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 42,
   "id": "east:63",
   "legacyName": "SEAWALL SNIPER",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL",
    "SEAPORT"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 43,
   "id": "east:64",
   "legacyName": "SCRAP CRAB NEST",
   "classification": "REGIONAL",
   "regions": [
    "SEAPORT",
    "LOWLANDS",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 44,
   "id": "early:0",
   "legacyName": "COUNTY WORK TRUCK",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 45,
   "id": "early:2",
   "legacyName": "THE GAS STATION",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 46,
   "id": "early:3",
   "legacyName": "ABANDONED SEDAN",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "CENTRAL",
    "SEAPORT",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 47,
   "id": "early:12",
   "legacyName": "BROKEN MOTEL",
   "classification": "REGIONAL",
   "regions": [
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 48,
   "id": "early:14",
   "legacyName": "DRAINAGE CULVERT",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL",
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 49,
   "id": "early:54",
   "legacyName": "THE TIPPED DELIVERY TRUCK",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 50,
   "id": "early:62",
   "legacyName": "SCRATCHING IN THE SHED",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 51,
   "id": "early:63",
   "legacyName": "THE SAGGING FARMHOUSE",
   "classification": "REGIONAL",
   "regions": [
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 52,
   "id": "early:37",
   "legacyName": "THE MISSING STAIRS",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 53,
   "id": "early:40",
   "legacyName": "THE WHEELBARROW",
   "classification": "REGIONAL",
   "regions": [
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 54,
   "id": "early:10",
   "legacyName": "RIDGELINE",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 55,
   "id": "early:42",
   "legacyName": "THE COIN WELL",
   "classification": "REGIONAL",
   "regions": [
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 56,
   "id": "early:32",
   "legacyName": "THE LOCKED FREEZER",
   "classification": "REGIONAL",
   "regions": [
    "WEST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 57,
   "id": "early:34",
   "legacyName": "THE RAIN BARREL",
   "classification": "REGIONAL",
   "regions": [
    "EAST",
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 58,
   "id": "early:64",
   "legacyName": "THE WALKING PEDDLER",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 59,
   "id": "early:36",
   "legacyName": "THE GARDEN GNOMES",
   "classification": "REGIONAL",
   "regions": [
    "EAST",
    "WEST"
   ],
   "authority": "Recovered completed Syn/Luna regional review, October 28, 2026"
  },
  {
   "number": 60,
   "id": "early:43",
   "legacyName": "THE FENCE ARTIST",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "SEAPORT"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 61,
   "id": "early:35",
   "legacyName": "THE BURNT LIBRARY",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 62,
   "id": "early:41",
   "legacyName": "THE SILENT PICNIC",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "CENTRAL",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 63,
   "id": "early:30",
   "legacyName": "THE PAPER STORM",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 64,
   "id": "early:27",
   "legacyName": "CEMETERY OF TIRES",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 65,
   "id": "early:50",
   "legacyName": "THE LIMPING HOUND",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 66,
   "id": "early:66",
   "legacyName": "MILES THE COURIER",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 67,
   "id": "east:43",
   "legacyName": "THE LAST ORCHARD",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 68,
   "id": "east:17",
   "legacyName": "THE WAX MUSEUM",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "WEST"
   ],
   "authority": "Recovered completed Syn/Luna regional review, October 28, 2026"
  },
  {
   "number": 69,
   "id": "east:25",
   "legacyName": "THE EMPTY ARMORY",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 70,
   "id": "east:13",
   "legacyName": "THE BLACK SNOW",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL",
    "NORTH",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 71,
   "id": "east:27",
   "legacyName": "THE SUNKEN CHAPEL",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 72,
   "id": "east:18",
   "legacyName": "THE STEEL ORCHARD",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 73,
   "id": "east:39",
   "legacyName": "THE HANGING CAGE",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "EAST",
    "INDUSTRIAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 74,
   "id": "east:35",
   "legacyName": "THE OIL DERRICK",
   "classification": "REGIONAL",
   "regions": [
    "WEST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 75,
   "id": "east:8",
   "legacyName": "THE MASK MARKET",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 76,
   "id": "east:11",
   "legacyName": "THE SCRAP DUEL",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 77,
   "id": "east:21",
   "legacyName": "THE HOLLOW STATUE",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "INDUSTRIAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 78,
   "id": "east:4",
   "legacyName": "THE ASH PROCESSION",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 79,
   "id": "east:29",
   "legacyName": "THE FIGHTING RING",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "CENTRAL",
    "INDUSTRIAL",
    "LOWLANDS",
    "EAST",
    "SEAPORT"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 80,
   "id": "east:42",
   "legacyName": "THE FORGOTTEN ARENA",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "CENTRAL",
    "INDUSTRIAL",
    "LOWLANDS",
    "EAST",
    "SEAPORT"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 81,
   "id": "east:65",
   "legacyName": "ABANDONED SUPPLY TRUCK",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 82,
   "id": "east:66",
   "legacyName": "SHUTTERED ROADSIDE CAFE",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 83,
   "id": "east:67",
   "legacyName": "SMOKE BEYOND THE GUARDRAIL",
   "classification": "FIXED",
   "regions": [],
   "authority": "Work Order 6 explicit classification",
   "fixedLocation": {
    "name": "Fresh Mart",
    "accessNode": "industrial-road",
    "accessNodeNumber": 17
   }
  },
  {
   "number": 84,
   "id": "east:68",
   "legacyName": "RUINED SIGNAL HUT",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "INDUSTRIAL",
    "SEAPORT"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 85,
   "id": "early:1",
   "legacyName": "WASHOUT SALVAGE",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 86,
   "id": "early:5",
   "legacyName": "MAINTENANCE BOX",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 87,
   "id": "early:52",
   "legacyName": "THE DITCH BACKPACK",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 88,
   "id": "early:53",
   "legacyName": "STONES UNDER THE OAK",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 89,
   "id": "early:56",
   "legacyName": "THE LOCKED TOOL CHEST",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 90,
   "id": "early:60",
   "legacyName": "BROKEN RADIO",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 91,
   "id": "early:28",
   "legacyName": "THE HONEY JAR",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 92,
   "id": "early:25",
   "legacyName": "THE LAST MAIL",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 93,
   "id": "east:2",
   "legacyName": "THE BURIED FREIGHT",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL",
    "SEAPORT"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 94,
   "id": "east:31",
   "legacyName": "THE TAR POOL",
   "classification": "REGIONAL",
   "regions": [
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 95,
   "id": "east:20",
   "legacyName": "THE GRINDER CREW",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "INDUSTRIAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 96,
   "id": "east:53",
   "legacyName": "FREIGHT WAGON CACHE",
   "classification": "INACTIVE",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 97,
   "id": "east:69",
   "legacyName": "CACHE UNDER THE MILEPOST",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "CENTRAL",
    "SEAPORT",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 98,
   "id": "east:70",
   "legacyName": "OVERTURNED MAINTENANCE CART",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "CENTRAL",
    "INDUSTRIAL",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 99,
   "id": "east:71",
   "legacyName": "LOCKER IN THE CONCRETE PIPE",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL",
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 100,
   "id": "early:8",
   "legacyName": "OLD BILLBOARD",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 101,
   "id": "early:9",
   "legacyName": "THE TRAVELER",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 102,
   "id": "early:55",
   "legacyName": "COLD ROAD CAMP",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "WEST",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 103,
   "id": "early:58",
   "legacyName": "THE EMPTY BUS SHELTER",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 104,
   "id": "early:61",
   "legacyName": "THE SPRAINED RUNNER",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 105,
   "id": "early:65",
   "legacyName": "DUST OVER THE SCHOOLYARD",
   "classification": "REGIONAL",
   "regions": [
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 106,
   "id": "early:24",
   "legacyName": "THE HANGING SHOES",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 107,
   "id": "early:31",
   "legacyName": "THE CAROUSEL HORSE",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 108,
   "id": "early:33",
   "legacyName": "THE BRIDGE TOLL",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 109,
   "id": "early:26",
   "legacyName": "THE FALSE SHOULDER",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 110,
   "id": "east:1",
   "legacyName": "THE GLASS FIELD",
   "classification": "REGIONAL",
   "regions": [
    "CENTRAL",
    "INDUSTRIAL",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 111,
   "id": "east:3",
   "legacyName": "THE RED RAIN",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 112,
   "id": "east:28",
   "legacyName": "THE LIME FOG",
   "classification": "REGIONAL",
   "regions": [
    "LOWLANDS",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 113,
   "id": "east:24",
   "legacyName": "THE BLADE CART",
   "classification": "GLOBAL",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 114,
   "id": "east:5",
   "legacyName": "THE COLLAPSED DAM",
   "classification": "REGIONAL",
   "regions": [
    "NORTH"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 115,
   "id": "east:15",
   "legacyName": "THE CHAIN BRIDGE",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "WEST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 116,
   "id": "east:16",
   "legacyName": "THE WELDED BUS",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 117,
   "id": "east:19",
   "legacyName": "THE QUICKSAND CUT",
   "classification": "REGIONAL",
   "regions": [
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 118,
   "id": "east:7",
   "legacyName": "THE FURNACE PIT",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 119,
   "id": "east:32",
   "legacyName": "THE RUST PARADE",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "CENTRAL",
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 120,
   "id": "east:40",
   "legacyName": "THE DUST HORSES",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "WEST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 121,
   "id": "east:54",
   "legacyName": "THE WASHED-OUT SHOULDER",
   "classification": "REGIONAL",
   "regions": [
    "EAST",
    "SEAPORT",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 122,
   "id": "east:55",
   "legacyName": "A CUP LEFT WARM",
   "classification": "INACTIVE",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 123,
   "id": "east:56",
   "legacyName": "A QUIET MILE",
   "classification": "INACTIVE",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 124,
   "id": "east:72",
   "legacyName": "THE SINKING CAUSEWAY",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "WEST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 125,
   "id": "east:73",
   "legacyName": "LEAKING FREIGHT TANK",
   "classification": "REGIONAL",
   "regions": [
    "INDUSTRIAL",
    "SEAPORT",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 126,
   "id": "east:74",
   "legacyName": "FALLING WATCH PLATFORM",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "WEST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 127,
   "id": "east:75",
   "legacyName": "THE REPEATING SIGNAL",
   "classification": "REGIONAL",
   "regions": [
    "NORTH",
    "WEST"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 128,
   "id": "east:76",
   "legacyName": "LETTERS BENEATH A STONE",
   "classification": "INACTIVE",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 129,
   "id": "east:77",
   "legacyName": "THE ROADSIDE MEASURING WALL",
   "classification": "REGIONAL",
   "regions": [
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 130,
   "id": "east:78",
   "legacyName": "THE STRANDED HANDCART",
   "classification": "REGIONAL",
   "regions": [
    "WEST",
    "CENTRAL",
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 131,
   "id": "east:79",
   "legacyName": "A DRESSING IN THE DUST",
   "classification": "GLOBAL",
   "regions": [
    "CAUSEWAY"
   ],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 132,
   "id": "east:80",
   "legacyName": "SALT WIND THROUGH THE REEDS",
   "classification": "INACTIVE",
   "regions": [],
   "authority": "Work Order 6 explicit classification"
  },
  {
   "number": 133,
   "id": "east:81",
   "legacyName": "THE LONG SHADOWS",
   "classification": "FIXED",
   "regions": [
    "EAST"
   ],
   "authority": "Work Order 6 explicit classification",
   "fixedLocation": {
    "name": "St. Mercy Hospital",
    "accessNode": "trade-route",
    "accessNodeNumber": 11,
    "region": "EAST"
   }
  },
  {
   "number": 134,
   "id": "east:52",
   "legacyName": "RIVER OF FIRE",
   "classification": "REGIONAL",
   "regions": [
    "LOWLANDS"
   ],
   "authority": "Work Order 6 explicit classification"
  }
 ],
 "expectedCounts": {
  "GLOBAL": 41,
  "REGIONAL": 86,
  "FIXED": 2,
  "INACTIVE": 5
 },
 "nameOverrides": {
  "early:45": "THE ROAD ENFORCER",
  "east:30": "THE SENTRY",
  "early:46": "THE FORGOTTEN GARDEN",
  "east:33": "THE ROAD REAPERS",
  "east:10": "THE BONE HUNTERS",
  "east:75": "WILD BEAR",
  "east:77": "THE DOMINION SURVEY",
  "east:72": "THE LOST CONVOY",
  "east:73": "TOXIC CARGO",
  "east:74": "COLLAPSING LOOKOUT",
  "east:78": "THE LAST STOP",
  "east:79": "TOMMY BRIGGS — POSTAL ENCOUNTER",
  "east:67": "CLEANUP ON AISLE NINE",
  "early:60": "STATION NINE DISCOVERY STORYLINE",
  "early:44": "THE HIGHWAY HUNTERS"
 },
 "roadAuthority": "54 Road Assignments sheet, approved design; implemented by WO6. Eastern Coast/COAST normalized to latest EAST code."
};
// WO6 regional discovery/selection integration. Existing scenario objects remain canonical.
RoadScenarioRegistry.installRegions=function(){
 if(this.wo6Installed)return this.regionalValidation;
 if(!this.ready)throw Error('Finalize the scenario registry before regional installation.');
 const r=this,spec=this.regionalSpec,allowed=new Set(spec.regions),numbers=new Set(),ids=new Set(),counts={GLOBAL:0,REGIONAL:0,FIXED:0,INACTIVE:0};
 const byTitle=new Map(),byReview=new Map(),byCanonicalId=new Map();
 for(const row of spec.encounters){
  if(!Number.isInteger(row.number)||row.number<1||row.number>134||numbers.has(row.number)||ids.has(row.id))throw Error('Duplicate/invalid WO6 review entry '+row.number);
  numbers.add(row.number);ids.add(row.id);if(!Object.prototype.hasOwnProperty.call(counts,row.classification))throw Error('Invalid classification '+row.id);counts[row.classification]++;
  if(row.regions.some(x=>!allowed.has(x))||new Set(row.regions).size!==row.regions.length)throw Error('Invalid regional assignment '+row.id);
  if(row.classification==='REGIONAL'&&!row.regions.length)throw Error('Missing regional assignment '+row.id);
   // CAUSEWAY is an ordinary eighth region, assigned in row.regions.
  const [pool,index]=row.id.split(':'),encounter=(pool==='early'?encounters:eastEncounters)[Number(index)];
  if(!encounter||r10CanonicalTitle(encounter.title)!==row.legacyName)throw Error('Review ID/name mismatch '+row.id);
  const item={...row,encounter};byReview.set(row.number,item);byCanonicalId.set(row.id,item);byTitle.set(r10CanonicalTitle(encounter.title),item);
 }
 if(numbers.size!==134||spec.regions.length!==8)throw Error('Incomplete WO6 registry');
 for(const [key,value]of Object.entries(spec.expectedCounts))if(counts[key]!==value)throw Error('WO6 count mismatch '+key);
 for(const e of LANTERN_WORLD_GRAPH.edges)if(!allowed.has(e.primaryRegion)||(e.transitionRegion&&!allowed.has(e.transitionRegion)))throw Error('Missing/invalid geographical road tag '+e.id);
 for(const entry of this.entries){
  const item=byTitle.get(r10CanonicalTitle(entry.encounter.title));if(!item)throw Error('Active encounter missing regional review '+entry.id);
  Object.assign(entry,{reviewNumber:item.number,canonicalId:item.id,classification:item.classification,regions:[...item.regions],region:item.classification==='REGIONAL'?item.regions.join('+'):item.classification});
  const display=spec.nameOverrides[item.id];if(display)entry.encounter.displayName=display;entry.name=entry.encounter.displayName||entry.encounter.title;
 }
 this.regionalCatalog=spec.encounters.map(row=>{const item=byReview.get(row.number);return {...row,name:item.encounter.displayName||item.encounter.title,encounter:item.encounter};});
 this.regionalByReview=byReview;this.regionalById=byCanonicalId;this.regionalByTitle=byTitle;
 this.regionalValidation={valid:true,total:134,counts,roads:LANTERN_WORLD_GRAPH.edges.length};
 // Filter before category availability, category weights and Corvette priority selection.
 const candidates=r10Candidates;r10Candidates=function(legacyPool,kind){const geography=r10Geography();return candidates(legacyPool,kind).filter(i=>r.wo6Eligible(r.pool(legacyPool)[i],geography));};
 // Post-review encounter: append only AFTER validating all 134 historical
  // IDs. The Powder Monkey is distinct from the Mud Cannon; no prior slot shifts.
  if(!this.powderMonkeyInstalled){
   const row=this.powderMonkeyRow;
   if(!row||!Array.isArray(row.options))throw Error('Powder Monkey rework is unavailable');
   const bomber={title:'THE POWDER MONKEY',exclusive:true,
    text:'A jittery bomber with a satchel of explosives argues with a dud grenade beside the road.',
    choices:row.options.join('   '),
    resolve(cmd){
     const index=row.options.findIndex(option=>choiceCommand(option)===choiceCommand(cmd));
     if(index<0)return false;
     if(index===row.options.length-1){add('You withdraw along the safe approach, leaving the scene untouched.','system');return true;}
     return row.run(index);
    }};
   const index=eastEncounters.push(bomber)-1,id='east:'+index;
   R10_POOLS.east.combat.push(index);
   R10_POOLS.coast.combat.push(index);
   const regions=['CAUSEWAY'];
   const item={number:null,id,legacyName:bomber.title,name:bomber.title,classification:'REGIONAL',regions,authority:'Owner-approved independent bomber encounter',encounter:bomber};
   this.regionalCatalog.push(item);this.regionalById.set(id,item);this.regionalByTitle.set(r10CanonicalTitle(bomber.title),item);
   const entry={id,canonicalId:id,name:bomber.title,classification:'REGIONAL',region:'CAUSEWAY',regions,encounter:bomber,references:[{road:'east',category:'combat',index},{road:'coast',category:'combat',index}]};
   this.entries.push(entry);this.byId[id]=entry;this.powderMonkeyInstalled=true;
  }
  // DEVTEST: formerly fixed coast patrols are ordinary random SEAPORT combat.
  // Append-only IDs preserve historic encounter slots and saved progress.
  if(!this.coastPatrolRandomInstalled){
   for(const spec of [
    {title:'COAST ROAD SCAVENGER',text:'A rifle-carrying scavenger steps out beside a wreck on the coast road.',level:7,hp:72,min:10,max:16,xp:100,bolts:13,end:'The scavenger retreats from the road.'},
    {title:'HARBOR SECURITY DRONE',text:'A flying harbor security drone sweeps the coast road with its search optic.',level:8,hp:92,min:12,max:19,xp:125,bolts:17,end:'The drone crashes into the roadside barrier.'}
   ]){
    const encounter={title:spec.title,exclusive:true,text:spec.text,choices:'FIGHT   TAKE COVER   BACK AWAY',
     combat:{action:'FIGHT',name:spec.title,level:spec.level,hp:spec.hp,min:spec.min,max:spec.max,xp:spec.xp,bolts:spec.bolts,end:spec.end},
     resolve(cmd){if(cmd==='take cover'||cmd==='back away'){add(cmd==='take cover'?'You slip past using the roadside wreckage.':'You retreat before the threat closes in.','system');return true;}return false;}};
    const index=eastEncounters.push(encounter)-1,id='east:'+index;
    R10_POOLS.east.combat.push(index);
    R10_POOLS.coast.combat.push(index); // Coast uses its own curated random pool over eastEncounters.
    const row={number:null,id,legacyName:spec.title,name:spec.title,classification:'REGIONAL',regions:['SEAPORT','CAUSEWAY'],authority:'Owner correction: random coastal patrol',encounter};
    this.regionalCatalog.push(row);this.regionalById.set(id,row);this.regionalByTitle.set(r10CanonicalTitle(spec.title),row);
    const entry={id,canonicalId:id,name:spec.title,classification:'REGIONAL',region:'SEAPORT+CAUSEWAY',regions:['SEAPORT','CAUSEWAY'],encounter,references:[{road:'east',category:'combat',index}]};
    this.entries.push(entry);this.byId[id]=entry;
   }
   this.coastPatrolRandomInstalled=true;
  }
  this.wo6InstallFixedSites();this.wo6Installed=true;return this.regionalValidation;
};
// Legacy pool keys early/east/coast remain untouched; these are geographical codes.
function r10Geography(){
 const g=typeof lanternState==='function'?lanternState():null,e=typeof lanternEdge==='function'?lanternEdge():null;
 // Select from the ACTUAL region at this movement step, not the edge's
 // primaryRegion (which may differ across owner-drawn boundary transitions).
 // Each painted movement region (including CAUSEWAY) uses its own explicit membership.
 // This changes only fresh random draws; pending/saved encounter IDs are kept.
 if(g?.currentEdgeId&&typeof route127DrawnBackground==='function'){
  const drawn=route127DrawnBackground(g);
  if(RoadScenarioRegistry.regionalSpec.regions.includes(drawn))return drawn;
 }
 if(e?.primaryRegion)return e.primaryRegion;
 // Old pre-Lantern saves are projected by their existing main-road context only.
 // No invented region boundaries: these exact canonical routes have approved tags.
 if(!g){
  const q=typeof r6Road==='function'?r6Road():null;
  const id=q?.active?(q.leg==='coast'?'factory--boulder-junction':'solace--works-junction'):roadGoal==='east'?'solace--works-junction':['house','mercy'].includes(roadGoal)?'house--solace-upper-junction':null;
  return id?LG_EDGES[id]?.primaryRegion||null:null;
 }
 return null; // No new road selection at a node; GLOBAL-only safety outside known travel.
}
RoadScenarioRegistry.wo6Eligible=function(encounter,geography){
 const item=this.regionalByTitle.get(r10CanonicalTitle(encounter?.title));
 // CAUSEWAY has the same explicit regional membership as every other zone.
 // GLOBAL encounters keep their previous broad availability in the seven
 // original regions, but require a CAUSEWAY label for the water crossing.
 if(!item)return false;
 if(item.classification==='REGIONAL')return item.regions.includes(geography);
 if(item.classification==='GLOBAL')return geography==='CAUSEWAY'?
  item.regions.includes('CAUSEWAY'):true;
 return false;
};
RoadScenarioRegistry.wo6FreshAvailable=function(){const g=lanternState();return !!g&&!g.currentEdgeId&&g.nodeId==='industrial-road';};
RoadScenarioRegistry.wo6FreshMenu=function(){
 const e=this.regionalById.get('east:67').encounter;stage='wo6FreshMart';add('FRESH MART — '+(e.displayName||e.title),'place');add(e.description?e.description():e.text,'system');r5DirectChoices((e.prompt?e.prompt():e.choices).split(/\s{2,}/).filter(Boolean).filter(x=>x!=='MOVE ON').concat(['RETURN TO HIGHWAY']));
};
RoadScenarioRegistry.wo6FreshEnter=function(){
 if(!this.wo6FreshAvailable())return false;const e=this.regionalById.get('east:67').encounter;
 if(e.minLevel&&player.level<e.minLevel||e.maxLevel&&player.level>e.maxLevel){add('You do not meet this location’s existing level requirements.','system');return false;}
 (player.flags.wo6Sites||(player.flags.wo6Sites={})).freshMartDiscovered=true;this.wo2State().freshMartClue=true;player.flags.wo6FixedSite='freshMart';this.wo6FreshMenu();lanternSave();return true;
};
RoadScenarioRegistry.wo6FreshLeave=function(){delete player.flags.wo6FixedSite;lanternNodeMenu();lanternSave();return true;};
RoadScenarioRegistry.wo6InstallFixedSites=function(){
 const r=this,oldHospitalAvailable=this.wo4HospitalAvailable;
 // Existing discovered hospital saves keep their old anchor as an additional
 // recovery entrance. All new discoveries use the fixed EAST Trade Route access.
 this.wo4HospitalAvailable=function(){const q=player.flags.wo4Hospital,g=lanternState();return !!q?.discovered&&!!g&&!g.currentEdgeId&&g.nodeId==='trade-route'||oldHospitalAvailable.call(this);};
 const nodeMenu=lanternNodeMenu;lanternNodeMenu=function(){nodeMenu();const g=lanternState();if(!g||g.currentEdgeId)return;
  if(g.nodeId==='industrial-road')lanternAppendChoices([player.flags.wo6Sites?.freshMartDiscovered?'VISIT FRESH MART':'EXAMINE FRESH MART']);
  if(g.nodeId==='trade-route'&&!player.flags.wo4Hospital?.discovered)lanternAppendChoices(['EXAMINE ST MERCY HOSPITAL']);
 };
 const render=renderCurrentChoices;renderCurrentChoices=function(){if(stage==='wo6FreshMart')return r.wo6FreshMenu();return render();};
 const complete=completeRoadTurn;completeRoadTurn=function(){if(player.flags.wo6FixedSite==='freshMart'){r.wo6FreshMenu();lanternSave();return;}return complete();};
 const core=handleCommandCore;handleCommandCore=async function(raw){const cmd=r5Mapped(raw),g=lanternState();if(!busy&&g&&!g.currentEdgeId&&g.nodeId==='industrial-road'&&['examine fresh mart','visit fresh mart'].includes(cmd))return r.wo6FreshEnter();
  if(!busy&&g&&!g.currentEdgeId&&g.nodeId==='trade-route'&&cmd==='examine st mercy hospital'){
   const e=r.regionalById.get('east:81').encounter;if(e.minLevel&&player.level<e.minLevel||e.maxLevel&&player.level>e.maxLevel)return false;
   e.resolve('examine the entrance');lanternNodeMenu();lanternSave();return true;
  }
  if(!busy&&stage==='wo6FreshMart'&&player.flags.wo6FixedSite==='freshMart'){
   if(['return to highway','back','b','leave','move on'].includes(cmd))return r.wo6FreshLeave();
   if(/^(save|load|inventory|status|map|quests|help|use)(?: |$)/.test(cmd))return core(raw);
   const e=r.regionalById.get('east:67').encounter;resultBuffer=[];const done=e.resolve(cmd);flushResults();
   if(!done)add('That is not an available option.','system');if(stage!=='combat'&&stage!=='fallen')r.wo6FreshMenu();lanternSave();return true;
  }
  return core(raw);
 };
 const load=loadGame;loadGame=function(slot){const data=getSaveData(slot),result=load(slot);if(data?.stage==='wo6FreshMart'&&player.flags.wo6FixedSite==='freshMart')r.wo6FreshMenu();return result;};
 const journal=showQuests;showQuests=function(){journal();if(player.flags.wo6Sites?.freshMartDiscovered||r.wo2State().freshMartClue)add('DISCOVERED SITE — FRESH MART: Industrial Road.','system');if(player.flags.wo4Hospital?.discovered)add('DISCOVERED SITE — ST. MERCY HOSPITAL: Trade Route.','system');};
 const death=handlePlayerDeath;handlePlayerDeath=function(...args){delete player.flags.wo6FixedSite;return death(...args);};
};

// Owner-approved follow-up: one new GLOBAL discovery, separate from the 134-entry WO6 review.
RoadScenarioRegistry.installCorvetteDiscovery=function(){
 if(this.corvetteDiscovery)return;
 const encounter={title:"MURPHY'S LOST CORVETTE",displayName:"MURPHY'S LOST CORVETTE",exclusive:false,
  text:"Beyond the broken shoulder, a blue Corvette rests beneath dust and tangled weeds. Its body has survived better than its running gear. The car in Murphy's photograph looked just like this one.",
  description(){CorvetteRestoration.discover();return this.text;},
  choices:'INSPECT THE CORVETTE   LEAVE',
  resolve(cmd){
   if(!['inspect the corvette','leave','move on','back away'].includes(cmd))return false;
   if(!CorvetteRestoration.eligible()){
    add('You leave the Corvette where it rests. Murphy’s restoration opens at level 15.','system');
    return true;
   }
   if(!CorvetteRestoration.discover())add('The Corvette’s location is already recorded for Murphy.','system');
   return true;
  }};

 const index=encounters.push(encounter)-1,id='early:'+index;
 this.originalIds.set(encounter,id);
 const metadata={number:null,id,legacyName:encounter.title,name:encounter.displayName,classification:'GLOBAL',regions:[],authority:'Owner-approved GLOBAL car discovery, follow-up to WO6',encounter};
 this.regionalCatalog.push(metadata);this.regionalById.set(id,metadata);this.regionalByTitle.set(encounter.title,metadata);
 const entry={id,canonicalId:id,name:encounter.displayName,classification:'GLOBAL',region:'GLOBAL',regions:[],encounter,references:[]};
 for(const road of ['early','east','coast']){const pool=this.pool(road);let i=pool.indexOf(encounter);if(i<0)i=pool.push(encounter)-1;R10_POOLS[road].exploration.push(i);entry.references.push({road,category:'exploration',index:i});}
 this.entries.push(entry);this.byId[id]=entry;this.corvetteDiscovery=metadata;
 this.regionalValidation.followUp={additional:1,classification:'GLOBAL',id,totalCatalog:135};
};
