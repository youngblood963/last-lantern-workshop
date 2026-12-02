const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright');

const root = path.resolve(__dirname,'../../..');
const types = {'.js':'text/javascript','.css':'text/css','.html':'text/html',
 '.png':'image/png','.jpg':'image/jpeg','.gif':'image/gif','.webp':'image/webp','.svg':'image/svg+xml'};
const server = http.createServer((req,res)=>{
 const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const name = pathname.slice(1)+(pathname.endsWith('/')?'index.html':'');
 const file = path.resolve(root,name);
 if(!file.startsWith(root+path.sep)){res.writeHead(404).end();return;}
 try{
  const contents = fs.existsSync(file)?fs.readFileSync(file):
   /.(png|jpe?g|gif|webp|svg)$/.test(file)?
    execFileSync('git',['show','HEAD:'+name],{cwd:root,stdio:['ignore','pipe','ignore'],maxBuffer:20e6}):null;
  if(contents){res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.end(contents);}
  else res.writeHead(404).end();
 }catch{res.writeHead(404).end();}
});

(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser = await chromium.launch({...(process.env.R127_CHROMIUM?{executablePath:process.env.R127_CHROMIUM}:{}),
  headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const env of ['devtest','playtest'])for(const width of [1365,390]){
   const page=await browser.newPage({viewport:{width,height:900}});
   await page.goto('http://127.0.0.1:'+server.address().port+'/route127/'+env+'/',{waitUntil:'load'});
   await page.evaluate(()=>{
    resetPlayer();
    player.handle='HP fixture';player.level=12;player.maxHp=baseHpForLevel(12);player.hp=player.maxHp;
    player.flags.interfaceUnlocked=true;player.flags.mercyDiscovered=true;
    lanternMigrate();GraphicalUI.setMode('graphics');GraphicalUI.mount();
    const orig=currentEncounter;
    globalThis.setHpRoad=region=>{
     const edge=Object.values(LG_EDGES).find(edge=>route127RoadRegion(edge)===region);
     Object.assign(lanternState(),{nodeId:edge?.a||'house',currentEdgeId:edge?.id||null,
      pending:true,stepIndex:2,direction:1,encounterRegion:'early',sceneId:'hp-'+region});
    };
    globalThis.hpFixture=null;
    currentEncounter=()=>hpFixture||orig();
    globalThis.hpSelectors=[
     '.r127-final-hp','.r127-finish-hp','.r127-bone-hp','.r127-silo-hp',
     '.r127-human-hp','.r127-bat-hp','.r127-raccoon-label','.r127-npc-label',
     '.r127-road-hp','.r127-wanderer-combat-hp','.r127-arena-hp',
     '.r127-daniel-hp-unit','.r127-factory-boss-hp','.r127-red-fight-hp',
     '.r127-pickens-hp','.r127-county-hp','.r127-attached-enemy-hp'
    ].join(',');
    globalThis.readFight=()=>{
     GraphicalUI.sync();
     const figure=GraphicalUI.element.figure;
     const labels=[...figure.querySelectorAll(hpSelectors)].filter(node=>node.checkVisibility());
     return {shown:labels.map(node=>(node.querySelector('.r127-factory-boss-count,.r127-silo-hp-count,.r127-red-fight-hp-label,.r127-pickens-hp-count')||node).textContent.trim()),classes:labels.map(node=>node.className),
      bounds:labels.every(node=>{const r=node.getBoundingClientRect(),f=figure.getBoundingClientRect();
       return r.left>=f.left-1&&r.right<=f.right+1&&r.top>=f.top-1&&r.bottom<=f.bottom+1;}),
      hp:(combatState?.enemies?.length?combatState.enemies:combatState?[combatState]:[])
       .filter(enemy=>enemy.hp>0).map(enemy=>enemy.hp),legacy:document.querySelectorAll('.gfx-enemy').length};
    };
   });
   const check=async label=>{
    const result=await page.evaluate(()=>readFight());
    assert.equal(result.legacy,0,label);
    assert.equal(result.shown.length,result.hp.length,label+' '+JSON.stringify(result));
    const values=result.shown.map(text=>Number(text.match(/(\d+)\s*(?:\/|HP)/)?.[1])).sort((a,b)=>a-b);
    assert.deepEqual(values,result.hp.sort((a,b)=>a-b),label+' '+JSON.stringify(result));
    return result;
   };
   await page.evaluate(()=>{
    startCombat({name:'TEST GROUP',level:8,hp:150,min:2,max:4,
     enemies:Array.from({length:5},(_,index)=>({name:'TEST FIGHTER '+(index+1),hp:(index+1)*10}))},'seaportLiberation');
   });
   const group=await check('full-background group');
   assert(group.bounds,JSON.stringify(group));
   const attacked=await page.evaluate(()=>{
    const original=rollDamage;
    const before=combatState.enemies.map(enemy=>enemy.hp);
    try{
     rollDamage=()=>3;handleCombat('attack 3');
     return combatState.enemies.map((enemy,index)=>before[index]-enemy.hp);
    }finally{rollDamage=original;}
   });
   assert(attacked[2]>0&&attacked.filter(Boolean).length===1,JSON.stringify(attacked));
   await check('targeted attack updates one counter');
   await page.evaluate(()=>{combatState.enemies[1].hp=0;combatState.enemies[2].hp-=2;stage='combatItems';});
   await check('defeat, damage and item menu');
   await page.evaluate(()=>{combatState.enemies[2].hp+=1;});
   await check('enemy healing');
   const savedHp=await page.evaluate(()=>{
    player.characterId='local-'+crypto.randomUUID();
    const snapshot=saveSnapshot();
    localStorage.setItem(FACTORY_AUTOSAVE_KEY,JSON.stringify(snapshot));
    combatState=null;stage='between';
    loadGame('auto');
    return snapshot.combatState.enemies.filter(enemy=>enemy.hp>0).map(enemy=>enemy.hp);
   });
   assert.deepEqual((await check('restored combat')).hp,savedHp);
   await page.evaluate(()=>{combatState=null;stage='encounter';});
   await check('peaceful transition');
   for(let floor=0;floor<4;floor++){
    await page.evaluate(i=>{factoryState().floor=i;startCombat(FACTORY_BOSSES[i],'factoryFight');},floor);
    await check('Factory floor '+floor);
   }
   const kinds=await page.evaluate(()=>RoadScenarioRegistry.regionalCombatExpansion.map(row=>row[0]));
   const tally={individual:0,fullBackground:0,mixed:0};
   function tallyStyle(result){
    const individual=result.classes.some(cls=>!['r127-factory-boss-hp','r127-red-fight-hp',
     'r127-pickens-hp','r127-county-hp','r127-daniel-hp-unit'].includes(cls));
    const fullBackground=result.classes.some(cls=>['r127-factory-boss-hp','r127-red-fight-hp',
     'r127-pickens-hp','r127-county-hp','r127-daniel-hp-unit'].includes(cls));
    tally[individual&&fullBackground?'mixed':individual?'individual':'fullBackground']++;
   }
   for(const name of kinds){
    await page.evaluate(title=>{
     hpFixture=RoadScenarioRegistry.regionalCatalog.find(row=>row.encounter.title===title.toUpperCase())?.encounter;
     const design=RoadScenarioRegistry.regionalCombatExpansion.find(row=>row[0]===title);
     setHpRoad(design[1]);
     RoadScenarioRegistry.regionalCombatFight(design);
    },name);
    const result=await check(name);
    tallyStyle(result);
   }
   const authored=await page.evaluate(()=>RoadScenarioRegistry.regionalCatalog
    .filter(row=>row.encounter.combat||combatSpecs[row.encounter.title]).map(row=>row.encounter.title));
   for(const name of authored){
    await page.evaluate(title=>{
     const row=RoadScenarioRegistry.regionalCatalog.find(row=>row.encounter.title===title);
     hpFixture=row.encounter;
     setHpRoad(row.regions[0]||'CENTRAL');
     startCombat(hpFixture.combat||combatSpecs[title],'encounter');
    },name);
    tallyStyle(await check(name));
   }
   const specialties=[
    [{name:'FISHERMEN ENFORCERS',level:9,hp:125},'seaportLiberation'],
    [{name:'POOL SCRAPPER',level:12,hp:100,r18TournamentKey:'deep',r18ArenaRole:'poolScrapper'},'r18TournamentFight'],
    [{name:'WARDEN 77',level:12,hp:120,r18WardenId:77},'encounter','THE WARDEN'],
    [{name:'THE BIG MAN',level:50,hp:400,r18BigMan:true},'encounter','THE BIG MAN'],
    [{name:'THE ROAD EATER',level:12,hp:130,r18RoadEater:true},'encounter','THE ROAD EATER'],
    [{name:'CRANE NEST BIRDS',level:12,hp:50,r18CraneBirds:true,
     enemies:[{name:'DIVING BIRD',hp:20},{name:'NEST GUARD',hp:30}]},'encounter','THE CRANE NEST'],
    [{name:'WARRANT TARGET',level:12,hp:130,dailyBountyId:'test'},'encounter']
   ];
   for(const [spec,source,title] of specialties){
    await page.evaluate(([spec,source,title])=>{
     const row=RoadScenarioRegistry.regionalCatalog.find(row=>row.encounter.title===title);
     hpFixture=row?.encounter||null;setHpRoad(row?.regions[0]||'CENTRAL');
     startCombat({min:2,max:5,...spec},source);
    },[spec,source,title]);
    tallyStyle(await check(spec.name));
   }
   await page.evaluate(()=>{combatState=null;stage='fallen';});
   await check('player defeat clears counters');
   console.log(env,width,kinds.length+' regional fights',tally,authored.length+' authored fights',specialties.length+' specialized fights');
   if(process.env.R127_HP_SCREENSHOTS){
    for(const title of ['Aggressive Seagulls','Bat Colony']){
     await page.evaluate(async name=>{
      const design=RoadScenarioRegistry.regionalCombatExpansion.find(row=>row[0]===name);
      hpFixture=RoadScenarioRegistry.regionalCatalog.find(row=>row.encounter.title===name.toUpperCase()).encounter;
      setHpRoad(design[1]);RoadScenarioRegistry.regionalCombatFight(design);
      for(let i=0;i<3;i++){
       GraphicalUI.sync();
       await Promise.allSettled([...GraphicalUI.element.figure.querySelectorAll('img')].map(img=>img.decode()));
      }
     },title);
     await page.screenshot({path:path.join(process.env.R127_HP_SCREENSHOTS,env+'-'+width+'-'+title+'.png')});
    }
   }
   await page.close();
  }
 }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
