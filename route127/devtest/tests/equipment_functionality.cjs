const assert = require('node:assert/strict');
const devtest = require('./helpers/devtest.cjs');
const playtest = require('./helpers/release_menu.cjs');

(async () => {
 for(const create of [devtest,playtest]){
  const {run,flush}=create();
  await flush?.();
  const result=JSON.parse(run(`JSON.stringify((()=>{
   add=()=>{};updateHud=()=>{};renderCurrentChoices=()=>{};v49Autosave=()=>{};
   RoadThreat.show=()=>{};resetPlayer();
   const expect=(actual,expected,label)=>{
    if(actual!==expected)throw Error(label+': expected '+expected+', got '+actual);
   };
   const counts={weapon:0,armor:0,accessory:0};
   stage='between';
   player.accessory=null;
   for(const name of Object.getOwnPropertyNames(GEAR)){
    const item=GEAR[name],type=item?.type;
    if(!Object.hasOwn(counts,type))continue;
    if(name==='Widowmaker'&&item.min===undefined)continue; // Recipe template; crafted weapons have level-qualified names.
    counts[type]++;
    if(type==='weapon'){
     player.weapon=name;
     Math.random=()=>0;expect(rollDamage(),item.min,name+' minimum');
     Math.random=()=>.999999;expect(rollDamage(),item.max,name+' maximum');
    }else if(type==='armor'){
     player.armor=name;
     expect(armorDefense(),item.def||0,name+' defense');
    }else{
     player.accessory=name;player.armor='Worn Jacket';player.weapon='Rusted Pipe';
     expect(armorDefense(),GEAR['Worn Jacket'].def+(item.def||0),name+' accessory defense');
     const [min,max]=weaponRange(),weapon=GEAR['Rusted Pipe'];
     expect(min,weapon.min+(item.min||0),name+' accessory minimum');
     expect(max,weapon.max+(item.max||0),name+' accessory maximum');
     syncLevelMaxHp();
     expect(player.maxHp,baseHpForLevel(player.level)+(item.maxHpBonus||0),name+' accessory HP');
     player.accessory=null;
    }
   }
   player.armor='Worn Jacket';player.accessory="Niko's Collar";
   syncLevelMaxHp();
   expect(player.maxHp,baseHpForLevel(player.level)+15,'Collar HP');
   expect(armorDefense(),GEAR['Worn Jacket'].def+3,'Collar defense');
   player.hp=0;
   expect(tryNikoSecondChance(),true,'First lethal hit');
   expect(player.hp,1,'Second Chance restores one HP');
   player.hp=0;
   expect(tryNikoSecondChance(),false,'Second Chance once per day');
   player.accessory=null;syncLevelMaxHp();
   expect(player.maxHp,baseHpForLevel(player.level),'Collar swap HP');
   player.hp=player.maxHp;
   stage='combat';
   const enemy={name:'RAIDER',hp:100,maxHp:100};
   const machine={name:'SECURITY DRONE',hp:100,maxHp:100};
   const mod=(base,key)=>EquipmentMods.createModified(base,key);
   const fight={name:enemy.name,level:1,hp:100,maxHp:100,min:1,max:1,armorDef:0,source:'encounter'};
   const previousRetaliation=combatRetaliation;
   combatRetaliation=()=>{};
   function strike(spec=fight){
    combatState={...spec};stage='combat';
    handleCombat('attack');
    return spec.hp-combatState.hp;
   }
   const previousDamage=rollDamage;
   rollDamage=()=>20;
   Math.random=()=>.09;
   player.weapon=mod('Iron Reaper','piercing');
   expect(strike(),23,'Modified Reaper preserves native bleed');
   const base=player.weapon;
   const upgraded=base+' +1';
   player.flags.r127EquipmentUpgrades={[upgraded]:{base,bonus:2}};
   GraphicalUI.sync();player.weapon=upgraded;
   expect(strike(),23,'Upgraded modified Reaper preserves native bleed');
   player.weapon='Specialized Service Revolver';
   expect(r18EquippedRanged(),true,'Legacy revolver qualifies');
   player.weapon=mod('Specialized Service Revolver','precision');
   expect(r18EquippedRanged(),true,'Modified legacy revolver qualifies');
   Math.random=()=>.5;expect(strike({...fight,r18Bare:true,r18ArenaRole:'gravekeeper'}),20,'Bare-knuckle shield bypass');
   expect(combatState.r18GraveCounter,'melee','Bare-knuckle counter type');
   Math.random=()=>.029;expect(strike(),30,'Precision critical');
   Math.random=()=>.031;expect(strike(),20,'Precision outside threshold');
   player.accessory="Niko's Collar";
   Math.random=()=>.049;expect(strike(),30,'Precision and Collar stack');
   Math.random=()=>.051;expect(strike(),20,'Outside combined critical chance');
   player.accessory=null;
   for(const [key,status] of [['serrated','bleed'],['incendiary','burn'],['poison','poison']]){
    player.weapon=mod('Iron Reaper',key);
    const target={...enemy};
    Math.random=()=>.15;EquipmentMods.attack(fight,target);
    expect(target.modStatuses,undefined,'No '+status+' at threshold');
    Math.random=()=>.149;EquipmentMods.attack(fight,target);
    expect(target.modStatuses[status],2,status+' duration');
    expect(EquipmentMods.tick(target,100),2,status+' first tick');
    EquipmentMods.attack(fight,target);
    expect(target.modStatuses[status],2,status+' refresh');
    expect(EquipmentMods.tick(target,100),2,status+' refreshed first tick');
    expect(EquipmentMods.tick(target,100),2,status+' second tick');
    expect(EquipmentMods.tick(target,100),0,status+' expired');
    const robot={...machine};
    EquipmentMods.attack(machine,robot);
    expect(robot.modStatuses?.[status],status==='burn'?2:undefined,status+' machine eligibility');
   }
   player.weapon=mod('Iron Reaper','circuit');
   Math.random=()=>.149;
   expect(EquipmentMods.attack(fight,enemy),5,'Circuit against human');
   expect(EquipmentMods.attack(machine,machine),20,'Circuit against machine');
   expect(EquipmentMods.attack({...fight,r18Bare:true},enemy),0,'Bare knockout excludes circuit');
   Math.random=()=>.15;expect(EquipmentMods.attack(fight,enemy),0,'Circuit outside proc threshold');
   player.weapon=mod('Iron Reaper','piercing');
   expect(EquipmentMods.defense({...fight,armorDef:10}),9,'Piercing defense');
   expect(EquipmentMods.defense({...fight,armorDef:10,r18Bare:true}),10,'Bare defense exclusion');
   for(const [key,status] of [['padding','bleed'],['filter','poison'],['fireproof','burn']]){
    player.armor=mod('Worn Jacket',key);
    expect(EquipmentMods.tick({modStatuses:{[status]:2}},400,true),4,key+' halves its status');
    const other=status==='burn'?'bleed':'burn';
    expect(EquipmentMods.tick({modStatuses:{[other]:2}},400,true),8,key+' leaves unrelated status intact');
   }
   player.armor=mod('Worn Jacket','insulation');
   expect(EquipmentMods.enemyEffect(machine,machine,true),6,'Insulated special discharge');
   Math.random=()=>.149;expect(EquipmentMods.enemyEffect(machine,machine,false),3,'Insulated normal discharge');
   player.armor='Worn Jacket';
   expect(EquipmentMods.enemyEffect(machine,machine,true),12,'Uninsulated special discharge');
   combatRetaliation=previousRetaliation;rollDamage=previousDamage;
   isDark=()=>false;
   function hit(armor,name,rng){
    player.armor=armor;player.hp=100;Math.random=()=>rng;
    combatState={...fight,name,min:22,max:22};stage='combat';
    combatRetaliation(combatState);
    return 100-player.hp;
   }
   const bone=mod('Worn Jacket','bone'),impact=mod('Worn Jacket','impact');
   expect(hit(bone,'RAIDER',.09),17,'Bone Plating proc');
   expect(hit(bone,'RAIDER',.11),20,'Bone Plating non-proc');
   expect(hit(impact,'RAIDER',.5),19,'Impact melee reduction');
   expect(hit(impact,'RIFLEMAN',.5),20,'Impact ranged exclusion');
   stage='between';combatState=null;player.packMax=40;player.handle='Equipment audit';
   player.characterId='local-00000000-0000-4000-8000-000000000001';
   for(const entry of Object.values(EquipmentMods.catalog)){
    const kind=entry.type;
    const base=kind==='weapon'?'Specialized Service Revolver':'Worn Jacket';
    const compatibleBase=entry.key==='serrated'?'Iron Reaper':base;
    player[kind]=compatibleBase;
    const target={name:compatibleBase,kind,equipped:true};
    expect(EquipmentMods.install(target,entry.key),'That modification cannot be installed.','Unlearned '+entry.key);
    expect(EquipmentMods.learn(entry.key),true,'Acquire '+entry.key);
    expect(EquipmentMods.learn(entry.key),false,'Do not acquire '+entry.key+' twice');
    player.pack=[];
    expect(EquipmentMods.install(target,entry.key),'Missing crafting materials.','Missing requirements '+entry.key);
    for(const [name,qty] of Object.entries(entry.materials))player.pack.push({name,qty,type:name==='Clean Water'?'consumable':'material'});
    expect(EquipmentMods.install(target,entry.key),entry.name+' installed.','Install '+entry.key);
    expect(EquipmentMods.installed(player[kind]),entry.key,'Association '+entry.key);
    for(const name of Object.keys(entry.materials))expect(r6MaterialCount(name),0,'Materials consumed '+name);
    const installed=player[kind];
    expect(EquipmentMods.remove({name:installed,kind,equipped:true}),entry.name+' removed and destroyed.','Remove '+entry.key);
    expect(player[kind],compatibleBase,'Restore base '+entry.key);
    expect(EquipmentMods.installed(player[kind]),undefined,'Remove effect '+entry.key);
   }
   const packWeapon={name:'Iron Reaper',type:'weapon',qty:2};
   player.pack=[packWeapon,{name:'Scrap Metal',qty:5,type:'material'},
    {name:'Wire',qty:4,type:'material'},{name:'Electronics',qty:1,type:'material'}];
   const packTarget={name:packWeapon.name,kind:'weapon',equipped:false,item:packWeapon};
   expect(EquipmentMods.install(packTarget,'precision'),'Precision installed.','Split modified item');
   expect(packWeapon.qty,1,'Unmodified stack retains one item');
   const piece=player.pack.find(item=>EquipmentMods.installed(item.name)==='precision');
   expect(piece.qty,1,'Modified item is its own piece');
   expect(GEAR[piece.name].min,GEAR['Iron Reaper'].min,'Modified piece retains stats');
   expect(EquipmentMods.install({name:piece.name,kind:'weapon',equipped:false,item:piece},'piercing'),
    'Armor Piercing installed.','Replace modification');
   expect(EquipmentMods.installed(piece.name),'piercing','Replaced piece uses only the new mod');
   player.weapon=mod('Iron Reaper','precision');
   player.armor=mod('Worn Jacket','padding');
   player.accessory="Niko's Collar";syncLevelMaxHp();
   const equipped=[player.weapon,player.armor,player.accessory];
   localStorage.setItem(FACTORY_AUTOSAVE_KEY,JSON.stringify(saveSnapshot()));
   player.weapon='Rusted Pipe';player.armor='Worn Jacket';player.accessory=null;
   loadGame('auto');
   expect(player.weapon,equipped[0],'Saved weapon');
   expect(player.armor,equipped[1],'Saved armor');
   expect(player.accessory,equipped[2],'Saved accessory');
   expect(EquipmentMods.installed(player.weapon),'precision','Saved weapon mod');
   expect(EquipmentMods.installed(player.armor),'padding','Saved armor mod');
   expect(Object.keys(player.flags.modBlueprints).length,12,'Saved blueprints');
   expect(player.maxHp,baseHpForLevel(player.level)+15,'Saved HP recalculated');
   const lines=[];
   add=text=>lines.push(text);
   for(const name of ["Niko's Collar",'The River Before','Lucky Bottle Cap',player.weapon]){
    player.pack.push({name,qty:1,type:GEAR[name].type});
    inspectItem(name);
   }
   const inspect=lines.join(' ');
   expect(inspect.includes('DEF undefined'),false,'Accessory inspection omits undefined defense');
   for(const text of ['+15 max HP','Second Chance','+1–1 weapon DMG','10% Bleed chance (+3 damage)','Precision: +3 percentage points'])
    expect(inspect.includes(text),true,'Inspection displays '+text);
   return {env:ROUTE127_ENV.name,counts,definitions:EQUIPMENT_CATALOG.length,modifications:Object.keys(EquipmentMods.catalog).length};
  })())`));
  console.log(result.env,JSON.stringify(result));
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
