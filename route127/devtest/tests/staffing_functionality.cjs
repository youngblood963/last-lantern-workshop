const assert = require('node:assert/strict');
const devtest = require('./helpers/devtest.cjs');
const playtest = require('./helpers/release_menu.cjs');

(async () => {
 for(const create of [devtest,playtest]){
  const {run,flush}=create();
  await flush?.();
  const result=JSON.parse(run(`JSON.stringify((()=>{
   add=()=>{};updateHud=()=>{};renderCurrentChoices=()=>{};v49Autosave=()=>{};
   resetPlayer();player.handle='Staffing audit';player.characterId='local-00000000-0000-4000-8000-000000000001';
   player.level=20;player.packMax=50;lanternMigrate();
   const travel=lanternState();
   const expect=(actual,expected,label)=>{if(actual!==expected)throw Error(label+': '+actual+' != '+expected);};
   const workers=wanderers.filter(w=>wandererAlive(w));
   let identities=0,portraits=0;
   for(const w of workers){
    const skills=portAptitudes(w);
    expect(Object.keys(skills).length,4,w.name+' skill count');
    expect(Object.values(skills).every(v=>Number.isInteger(v)&&v>=1&&v<=5),true,w.name+' skill values');
    expect(portAptitudes(w),skills,w.name+' stable skills');
    identities++;
    if(Route127WandererPortraitFiles[w.name])portraits++;
   }
   const [motel,supply,mechanic,harbor]=workers.map(w=>w.name);
   const store=(hired,assignments)=>({hired,assignments});
   player.flags.motelVisited=true;
   player.flags.motelStaff=store([motel,supply,mechanic],{armory:motel,'general store':supply,workshop:mechanic});
   player.flags.seaportStaff=store([harbor],{armory:harbor});
   player.flags.seaport55={freed:true};
   Object.assign(travel,{nodeId:'abandoned-motel',currentEdgeId:null,pending:false});
   const gear=EQUIPMENT_CATALOG.find(g=>g.type==='weapon'&&g.rarity==='uncommon'),name=catalogInstanceName(gear,10);
   const base=Economy.value(name),solace=regionalEquipmentPrice(name,'solace');
   ws(motel).seaportAptitudes.trading=5;
   ws(supply).seaportAptitudes.trading=1;
   ws(harbor).seaportAptitudes.trading=3;
   expect(regionalEquipmentPrice(name,'motel'),Math.round(base*.92),'Motel armory uses its own trader');
   expect(regionalEquipmentPrice(name,'seaport'),Math.round(base*.35*.96),'Seaport quote while at Motel');
   expect(regionalEquipmentPrice(name,'solace'),solace,'Solace quote isolated');
   player.bolts=50000;
   const slot=regionalEquipmentStock('motel').slots.find(row=>!row.sold),quote=regionalEquipmentPrice(slot.name,'motel');
   const balance=player.bolts;
   expect(regionalEquipmentBuy('motel',slot.name),true,'Staffed Motel purchase');
   expect(balance-player.bolts,quote,'Motel charges the displayed price');
   delete player.flags.motelStaff.assignments.armory;
   expect(regionalEquipmentPrice(name,'motel'),base,'Unassign removes discount');
   player.flags.motelStaff.assignments.armory=harbor;
   expect(portStaffRating('armory','motel'),0,'Wrong-settlement assignment cannot grant benefits');
   player.flags.motelStaff.assignments.armory=motel;
   expect(portRecruitEligible(wandererByName(motel)),false,'Cannot rehire Motel worker');
   expect(portRecruitEligible(wandererByName(harbor)),false,'Cannot rehire Seaport worker');

   const recipe=CRAFT_RECIPES.bandage;
   ws(mechanic).seaportAptitudes.mechanics=5;
   player.flags.v49RecipeBandage=true;
   r11CraftMenu('seaport');
   const seconds=Math.ceil(recipe.seconds*.92);
   expect(r11CraftSeconds(recipe),seconds,'Staffed crafting quote');
   expect(r11CraftSeconds(recipe,'murphy'),recipe.seconds,'Murphy crafting has no staff bonus');
   player.pack=[{name:'Cloth',type:'material',qty:10},{name:'Scrap Metal',type:'material',qty:5}];
   r11CraftCommand('craft reinforced bandage');
   const started=Date.now();
   r11CraftCommand('craft 5');
   expect(player.flags.v49MurphyJob?.quantity,5,'Motel invokes actual batch path');
   const duration=player.flags.v49MurphyJob.endsAt-started;
   expect(duration>=seconds*5000&&duration<seconds*5000+1000,true,'Batch deadline has the staffing bonus');
   delete player.flags.v49MurphyJob;
   delete player.flags.motelStaff.assignments.workshop;
   expect(r11CraftSeconds(recipe),recipe.seconds,'Unstaffed workshop has no time bonus');
   player.flags.motelStaff.assignments.workshop=mechanic;

   player.flags.r18EnidLanternPromised=true;
   expect(portRecruitUnlocked(),true,'Motel reconciliation');
   portRecruitUnlocked();
   expect(portStaffState('seaport').hired.filter(n=>n==='Enid').length,1,'Enid joins Seaport once');
   expect(portStaffState('motel').hired.includes('Enid'),false,'Rescue does not populate the Motel roster');

   stage='port55Service';player.flags.portStaffUI={role:'armory',page:'main'};
   localStorage.setItem(FACTORY_AUTOSAVE_KEY,JSON.stringify(saveSnapshot()));
   player.flags.motelStaff=null;player.flags.seaportStaff=null;
   loadGame('auto');
   expect(portStaffState('motel').assignments.armory,motel,'Motel assignment restored');
   expect(portStaffState('seaport').assignments.armory,harbor,'Seaport assignment restored');
   expect(portStaffRating('armory','motel'),5,'Motel aptitude restored');
   expect(portStaffRating('armory','seaport'),3,'Seaport aptitude restored');
   expect(portStaffState('seaport').hired.filter(n=>n==='Enid').length,1,'Enid rescue remains unique on reload');
   Object.assign(lanternState(),{nodeId:'seaport',currentEdgeId:null,pending:false});
   expect(portRecruitEligible(wandererByName('Lisa Stevens')),false,'Lisa rescue gate');
   Object.assign(player.flags,{r18FreezerRescueReward:true,r18EliRescued:true,r18OilOutcome:'rescued',wo7GideonRescued:true});
   portRecruitUnlocked();WO7.ensureGideon();portRecruitUnlocked();WO7.ensureGideon();
   for(const name of ['Lisa Stevens','Eli Mercer','Owen Mercer','Gideon Briggs','Enid']){
    expect(wanderers.filter(w=>w.name===name).length,1,'Rescue identity '+name);
    const aptitudes=portAptitudes(wandererByName(name));
    expect(Object.values(aptitudes).every(v=>Number.isInteger(v)&&v>=1&&v<=5),true,'Rescued skills '+name);
   }
   const lisa=wandererByName('Lisa Stevens'),cost=portHireCost(lisa),hireBalance=player.bolts;
   completeRoadTurn=()=>{stage='between';};
   currentRoadWanderer=lisa.name;stage='wandererRoad';
   expect(portRecruitCommand('recruit'),true,'Seaport road recruitment offered');
   if(!player.flags.portHireOffer.settlement)expect(portRecruitCommand('recruit for seaport'),true,'Select Seaport');
   expect(portRecruitCommand('confirm hire'),true,'Seaport road recruitment confirmed');
   expect(hireBalance-player.bolts,cost,'One-time hire fee');
   expect(portStaffState('seaport').hired.filter(n=>n===lisa.name).length,1,'Lisa hired once');
   expect(portRecruitEligible(lisa),false,'Lisa duplicate hire prevented');
   stage='port55Service';player.flags.portStaffUI={role:'clinic',page:'main'};
   const motelState=JSON.stringify(portStaffState('motel'));
   portStaffServiceCommand('assign staff');
   portStaffServiceCommand('assign lisa stevens');
   portStaffServiceCommand('confirm assignment');
   expect(portStaffState('seaport').assignments.clinic,lisa.name,'Assign Lisa');
   portStaffServiceCommand('unassign staff');
   portStaffServiceCommand('confirm unassignment');
   expect(portStaffState('seaport').assignments.clinic,undefined,'Unassign restores vacancy');
   expect(portStaffState('seaport').hired.includes(lisa.name),true,'Unassign retains worker');
   expect(JSON.stringify(portStaffState('motel')),motelState,'Seaport does not modify Motel roster');
   const bank=portStaffState('seaport');
   bank.assignments.bank=harbor;
   for(let rating=1;rating<=5;rating++){
    ws(harbor).seaportAptitudes.banking=rating;
    expect(r7Rate(),100+(rating-1)*50,'Banker rate at aptitude '+rating);
   }
   delete bank.assignments.bank;
   expect(r7Rate(),100,'Unassigned bank base rate');
   bank.assignments.bank=harbor;
   expect(r7Rate(),300,'Reassigned banker rate');
   const ledger={principal:5001,interest:0,basis:4999,rate:100,nextRate:300,revision:1,
    wallet:12000,name:'Staffing audit',nameHistory:[],periodStart:0,lastObserved:0};
   expect(r7Advance(ledger,2*R7_DAY_MS,100).paid,199,'Offline interest floors each payment and caps principal');
   expect(r7Advance(ledger,2*R7_DAY_MS,100).paid,0,'Reloading the same period does not pay twice');
   expect(ledger.nextRate,100,'Removal updates future rate');

   return {env:ROUTE127_ENV.name,identities,portraits,roles:Object.keys(PORT_STAFF_ROLES)};
  })())`));
  assert.equal(result.roles.length,5);
  const fs=require('node:fs');
  const path=require('node:path');
  const env=result.env.toLowerCase();
  run(`location.pathname='/route127/${env}/index.html'`);
  run(fs.readFileSync(path.join(__dirname,'../..',env,'runtime/wanderer_level_stars.js'),'utf8'));
  const tiers=JSON.parse(run('JSON.stringify(Array.from({length:21},(_,i)=>Route127WandererStarScale.tier(i+1)))'));
  assert.deepEqual(tiers,[...Array(3).fill([2,1,1,1]),...Array(2).fill([2,2,1,1]),
   ...Array(2).fill([3,2,2,1]),...Array(2).fill([3,3,2,2]),...Array(2).fill([4,3,2,2]),
   ...Array(2).fill([4,4,3,2]),...Array(2).fill([5,4,3,3]),...Array(2).fill([5,5,3,3]),
   ...Array(2).fill([5,5,4,3]),...Array(2).fill([5,5,4,4])]);
  console.log(result.env,JSON.stringify(result));
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
