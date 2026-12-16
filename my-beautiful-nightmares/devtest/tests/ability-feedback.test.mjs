import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,inspect,readProgress,advance} from '../world.mjs';
import {applyCastleInventoryAbility} from '../chapter-six.mjs';
import {applyWorkshopInventoryAbility} from '../chapter-five.mjs';
import {abilityFeedback,inventoryFeedback} from '../ability-feedback.mjs';
const state=(chapter,room,found,story,inventory=[])=>({...newGame(),chapter,room,found,story,inventory,acquired:[...inventory],intro:true});
const trials=[
 [state(3,'cathedral-rooftop',['mumbles'],{cathedral:{introduced:true}}),'bucket','mumbles','bucket-shrink'],
 [state(3,'cathedral-rooftop',['living-doll'],{cathedral:{introduced:true}}),'bucket','living-doll','bucket-crawl'],
 [state(4,'farm-tower',['troll'],{farm:{sawTower:true}}),'tower','troll','grow'],
 [state(4,'farm-tower',['spider-creature'],{farm:{sawTower:true}}),'tower','spider-creature','web'],
 [state(4,'farm-basement',['skeleton'],{farm:{}}),'bonnet','skeleton','farm-hand-closeup'],
 [state(4,'farm-basement',['banshee'],{farm:{}}),'cabinet','banshee','shatter'],
 [state(5,'factory-gate',['troll'],{workshop:{factoryLayout:2}}),'fence','troll','grow'],
 [state(5,'factory-gate',['spider-creature'],{workshop:{factoryLayout:2}}),'fence','spider-creature','web'],
 [state(5,'factory-front',['zombie'],{workshop:{factoryLayout:2}}),'boards','zombie','decay'],
 [state(5,'factory-basement',['skeleton'],{workshop:{factoryLayout:2}}),'cabinet','skeleton','five-hand-closeup'],
 [state(5,'factory-basement',['banshee'],{workshop:{factoryLayout:2}}),'cabinet','banshee','shatter'],
 [state(6,'six-upper',['ghost','skeleton'],{castle:{gameplayVersion:2,floorFound:true}}),'floorboard','skeleton','six-hand-closeup'],
 [state(6,'six-upper',['ghost','zombie'],{castle:{gameplayVersion:2,floorFound:true}}),'floorboard','zombie','decay'],
 [state(6,'six-tapestry',['marionettist'],{castle:{gameplayVersion:2,window:3}}),'den-door','marionettist','six-marionettist'],
 [state(6,'six-study',['living-scarecrow'],{castle:{gameplayVersion:2,retired:true,dogSecured:true,bathDone:true}}),'contraption','living-scarecrow','six-mechanical'],
 [state(6,'six-boiler',['ghost','banshee'],{castle:{gameplayVersion:2,storageFound:true}}),'basement-wall','banshee','shatter'],
 ...[['troll','restore'],['vampire','restore'],['medusa','stone'],['living-slime','slime'],['spider-creature','web']].map(([a,k])=>[state(6,'six-rooftop',[a],{castle:{gameplayVersion:2,roof:true}}),'crossing',a,k]),
];
for(const [s,target,ability,expected] of trials)test(ability+' '+s.room+' '+target+' succeeds without presentation state mutation',()=>{
 const before=structuredClone(s);inspect(s,target,'hand',{type:'ability',id:ability});
 const after=structuredClone(s);const plan=abilityFeedback(before,s,target,ability);
 assert.equal(plan?.effect??plan?.kind,expected);
 assert.deepEqual(s,after);
 assert.equal(abilityFeedback(before,before,target,ability),null);
 assert.equal(abilityFeedback({...before,found:[]},s,target,ability),null);
 const loaded=readProgress(JSON.stringify(s));assert(loaded);
 while(loaded.dialogue)advance(loaded);
 assert.equal(new Set(loaded.acquired).size,loaded.acquired.length);
});
for(const [chapter,ability,item,reward,kind] of [
 [5,'witch','wooden-cogwheel','metal-cogwheel','magic'],
 [5,'witch','prop-chain','drive-chain','magic'],
 [5,'living-slime','broken-marionette','bonded-marionette','slime'],
 [5,'living-slime','restrung-marionette','repaired-marionette','slime'],
 [6,'witch','six-rusted-key','six-garden-key','magic'],
 [6,'vampire','six-rusted-key','six-garden-key','restore'],
 [6,'troll','six-flower-bulb','six-flower','grow'],
 [6,'vampire','six-flower-bulb','six-flower','restore'],
 [6,'living-slime','six-deflated-ball','six-dog-ball','slime'],
])test(ability+' inventory '+item+' preserves exact transaction and no duplicate',()=>{
 const s=state(chapter,chapter===5?'factory-basement':'six-storage',[ability],chapter===5?{workshop:{factoryLayout:2}}:{castle:{gameplayVersion:2}},[item]);
 const before=structuredClone(s);const use=chapter===5?applyWorkshopInventoryAbility:applyCastleInventoryAbility;
 assert(use(s,ability,item));
 assert.equal(inventoryFeedback(before,s,item,ability)?.kind,kind);
 assert.equal(inventoryFeedback(before,s,item,ability)?.to,reward);
 assert(!s.inventory.includes(item)&&s.inventory.includes(reward));
 const restored=readProgress(JSON.stringify(s));assert(restored);
 while(restored.dialogue)advance(restored);
 assert(!use(restored,ability,item));
 assert.equal(restored.inventory.filter(x=>x===reward).length,1);
});
