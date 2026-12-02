const assert = require('node:assert/strict');
const devtest = require('./helpers/devtest.cjs');
const playtest = require('./helpers/release_menu.cjs');

(async () => {
  for (const create of [devtest, playtest]) {
    const {run, flush} = create();
    await flush?.();
    const result = JSON.parse(run(`JSON.stringify((()=>{
      const messages = [];
      add = text => messages.push(String(text));
      updateHud = () => {};
      v49Autosave = () => {};
      resetPlayer();
      player.handle = 'Crafting audit';
      player.level = 15;
      player.characterId = 'local-00000000-0000-4000-8000-000000000001';
      player.flags.v49RecipeBandage = true;
      player.flags.motelVisited = true;
      player.pack = [{name:'Cloth',type:'material',qty:10},{name:'Scrap Metal',type:'material',qty:5}];
      Object.assign(lanternMigrate(), {nodeId:'abandoned-motel',currentEdgeId:null,pending:false});
      const mechanic = wanderers.find(w=>wandererAlive(w)).name;
      portAptitudes(wandererByName(mechanic)).mechanics = 5;
      player.flags.motelStaff = {hired:[mechanic],assignments:{workshop:mechanic}};
      r11CraftMenu('seaport');
      const title = messages.find(line=>line.includes('WORKSHOP')&&line.includes('CRAFTING'));
      r11CraftCommand('items');
      r11CraftCommand('view recipe: reinforced bandage');
      const details = [portStaffRating('workshop'),r11CraftSeconds(CRAFT_RECIPES.bandage),player.flags.r11Bench,portStaffSettlement(),ws(mechanic).seaportAptitudes];
      const quote = messages.find(line=>line.startsWith('TIME:'));
      r11CraftCommand('craft reinforced bandage');
      const opened = player.flags.devCraftQuote?.key==='bandage';
      delete player.flags.motelStaff.assignments.workshop;
      const packBefore = JSON.stringify(player.pack);
      const boltsBefore = player.bolts;
      r11CraftCommand('craft 5');
      const blocked = !player.flags.v49MurphyJob && JSON.stringify(player.pack)===packBefore && player.bolts===boltsBefore;
      return {env:ROUTE127_ENV.name,title,quote,opened,blocked,details};
    })())`));
    assert.deepEqual({title:result.title,quote:result.quote,opened:result.opened,blocked:result.blocked},{
      title:'MOTEL WORKSHOP — CRAFTING',quote:'TIME: 111 seconds   SUCCESS: 70%',opened:true,blocked:true
    }, JSON.stringify(result));
    const inventory = JSON.parse(run(`JSON.stringify((()=>{
      const check = (condition,message) => { if(!condition)throw Error(message); };
      const clock = Date.now, rng = Math.random;
      let time = clock();
      const specs = Object.entries(CRAFT_RECIPES).filter(([key])=>r11RecipeAvailable(key));
      const verified = [];
      try {
        Date.now = () => time;
        for(const [key,recipe] of specs){
          const prepare = (known=true) => {
            player.flags.r11Bench='murphy';
            player.flags.v49RecipeBandage=key!=='bandage'||known;
            player.flags.r11Learned=known?{[key]:true}:{};
            player.flags.v49MurphyJob=null;
            delete player.flags.devCraftQuote;
            delete player.flags.r18FoodDraft;
            delete player.flags.wo3Corvette;
            stage='r11Craft';
            player.bolts=100;
            player.pack=Object.entries({Cloth:recipe.cloth||0,'Scrap Metal':recipe.scrap||0,...recipe.materials}).filter(([,n])=>n>0)
              .map(([name,qty])=>({name,qty,type:name==='Clean Water'?'consumable':'material'}));
            for(const [name,qty] of Object.entries(recipe.questInputs||{}))player.pack.push({name,qty,type:'quest'});
            for(const kind of recipe.food||[])player.pack.push({name:R18_FOOD_GROUPS[kind][0],qty:r18FoodAmount(recipe,kind),
              type:['meat','salt'].includes(kind)?'material':'consumable'});
          };
          const craft = () => {
            r11CraftCommand('craft '+recipe.name.toLowerCase());
            if(player.flags.devCraftQuote)r11CraftCommand('craft 1');
            if(player.flags.r18FoodDraft){
              for(const kind of recipe.food)r11CraftCommand('select '+kind+' — '+R18_FOOD_GROUPS[kind][0].toLowerCase());
              r11CraftCommand('confirm ingredients');
            }
          };
          prepare(false);
          craft();
          check(!player.flags.v49MurphyJob,key+' accepted a locked recipe');
          prepare();
          player.pack[0].qty--;
          const insufficient=JSON.stringify(player.pack);
          craft();
          check(!player.flags.v49MurphyJob&&JSON.stringify(player.pack)===insufficient&&player.bolts===100,key+' deducted incomplete requirements '+JSON.stringify([player.flags.v49MurphyJob,insufficient,player.pack]));
          for(const success of recipe.chance===1?[true]:[true,false]){
            prepare();
            Math.random=()=>success?0:.9999;
            craft();
            const job=player.flags.v49MurphyJob;
            check(job?.key===key&&job.endsAt===time+recipe.seconds*1000,key+' wrong timer');
            check(player.pack.length===0&&player.bolts===100-recipe.bolts,key+' wrong inputs');
            r11CraftCommand('collect craft');
            check(player.flags.v49MurphyJob===job,key+' early collection');
            const saved=saveSnapshot();
            localStorage.setItem(FACTORY_AUTOSAVE_KEY,JSON.stringify(saved));
            player.flags.v49MurphyJob=null;
            if(key==='bandage')loadGame('auto');
            else player.flags.v49MurphyJob=JSON.parse(JSON.stringify(saved)).player.flags.v49MurphyJob;
            check(player.flags.v49MurphyJob?.endsAt===job.endsAt,key+' wrong restored deadline');
            time=job.endsAt;
            r11CraftCommand('collect craft');
            check(!player.flags.v49MurphyJob,key+' retained a collected job');
            const quantity=()=>player.pack.filter(i=>i.name===recipe.name).reduce((total,i)=>total+i.qty,0);
            check(quantity()===(success?1:0),key+' wrong output');
            r11CraftCommand('collect craft');
            check(quantity()===(success?1:0),key+' duplicate output');
          }
          verified.push(key);
        }
        check(!r11Learned('widowmaker')&&!r11Learned('boneArmor'),'retired recipes surfaced');
        check(EquipmentMods.victory({name:'THE ROAD EATER'})&&EquipmentMods.learned('piercing'),'Road Eater blueprint missing');
        check(!EquipmentMods.victory({name:'THE ROAD EATER'}),'duplicate Road Eater blueprint');
        player.flags.r11Bench='forge';
        player.flags.v49RecipeBandage=true;
        player.pack=[{name:'Claw Hammer',type:'weapon',qty:2}];
        player.packMax=1;
        player.flags.r127UpgradeJob={name:'Claw Hammer',kind:'weapon',equipped:false,level:0,success:true,bonus:1,endsAt:time};
        r11CraftCommand('upgrade');
        r11CraftCommand('collect upgrade');
        check(player.flags.r127UpgradeJob&&player.pack.length===1&&player.pack[0].qty===2,'upgrade exceeded pack capacity');
        player.packMax=2;
        r11CraftCommand('collect upgrade');
        check(!player.flags.r127UpgradeJob&&player.pack.some(i=>i.name==='Claw Hammer +1'&&i.qty===1),'held upgrade did not collect');
        player.packMax=20;
        for(const [key,mod] of Object.entries(EquipmentMods.catalog)){
          const name=mod.type==='weapon'?(key==='serrated'?Object.keys(GEAR).find(name=>GEAR[name].type==='weapon'&&/knife/i.test(name)):'Claw Hammer'):'Worn Jacket';
          const target={name,kind:mod.type,equipped:true};
          const materials=Object.entries(mod.materials).map(([item,qty])=>({name:item,qty,type:item==='Clean Water'?'consumable':'material'}));
          player[mod.type]=name;
          player.pack=[];
          if(key!=='piercing')check(EquipmentMods.learn(key),key+' did not learn');
          check(!EquipmentMods.learn(key),key+' duplicate learning');
          EquipmentMods.install(target,key);
          check(player[mod.type]===name,key+' installed without materials');
          player.pack=materials;
          EquipmentMods.install(target,key);
          check(EquipmentMods.installed(player[mod.type])===key&&player.pack.length===0,key+' output or deduction');
        }
        for(const [command,quantity] of [['craft 5',5],['craft all',6],['4',4]]){
          r11CraftCommand('craft');
          player.flags.r11Bench='murphy';
          player.pack=[{name:'Cloth',type:'material',qty:12},{name:'Scrap Metal',type:'material',qty:6}];
          r11CraftCommand('craft reinforced bandage');
          if(command==='4')r11CraftCommand('custom amount');
          let roll=0;Math.random=()=>roll++%2===0?0:.9999;
          r11CraftCommand(command);
          const batch=player.flags.v49MurphyJob;
          check(batch?.quantity===quantity&&batch.successes===Math.ceil(quantity/2),'wrong batch quantity or outcome '+JSON.stringify([command,batch,player.flags.devCraftQuote]));
          check(batch.endsAt===time+120000*quantity,'wrong batch duration');
          check(r6MaterialCount('Cloth')===12-2*quantity&&r6MaterialCount('Scrap Metal')===6-quantity,'wrong batch deduction');
          time=batch.endsAt;
          r11CraftCommand('collect craft');
          check(!player.flags.v49MurphyJob&&player.pack.some(i=>i.name==='Reinforced Bandage'&&i.qty===Math.ceil(quantity/2)),'wrong batch output');
        }
        return verified;
      } finally { Date.now=clock;Math.random=rng; }
    })())`));
    assert.equal(inventory.length, 6);
    console.log(result.env + ' exercised ' + inventory.join(', '));
    console.log(result.env + ' workshop quote and staffing gate passed');
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
