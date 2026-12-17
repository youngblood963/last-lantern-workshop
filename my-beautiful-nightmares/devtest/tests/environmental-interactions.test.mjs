import test from 'node:test';
import assert from 'node:assert/strict';
import {sceneryTargets,sceneryInventory} from '../environmental-interactions.mjs';
import {newGame,rooms,interaction,inspect,advance} from '../world.mjs';
import {newTutorial,tutorialInteraction,examineTutorial,lessons} from '../tutorial.mjs';
import {chapterTwoRooms} from '../chapter-two.mjs';
import {chapterThreeRooms} from '../chapter-three.mjs';
import {chapterFourRooms} from '../chapter-four.mjs';
import {chapterFiveRooms} from '../chapter-five.mjs';
import {chapterSixRooms} from '../chapter-six.mjs';
const completed={
 bedSeen:true,
 cemetery:{gate:true,door:true,excavated:true,hedge:true,shovelLit:true},
 cathedral:{sisterGone:true,brotherGone:true,fisherGone:true,chestMemory:true},
 farm:{stew:true,windowOpen:true,cabinet:'broken',cellarUnlocked:true,bonnetTaken:true,womanGone:true,towerAccess:true},
 workshop:{crossing:'vines',cabinet:'open',brotherLeft:true,cogDropped:true,opening:true,boards:true,childrenGone:true},
 castle:{front:true,garden:true,retired:true,dogSecured:true,bathDone:true,caretakerOpen:true,storageOpen:true,tower:true,roof:true,crossing:'medusa',observatory:true}
};
const pickups=['battery','flashlight','cookie','shovel','toy','toe','rib','crowbar','tonic','cottage-key','nightshade','jaw','ointment','sacristy-coin','bus-ticket','spider','fishing-line','sacristy-key','crow-feather','dog-bone','stick','shawl','wheelbarrow','bonnet','mirror','wooden-cogwheel','glue','six-deflated-ball','six-bedroom-key','six-grapes','six-rubber-patch','six-empty-glass','six-rusted-key','six-garden-key'];
function fixture(room,done=false){
 const s=room==='study'?newTutorial(false):newGame();
 s.room=room;s.intro=true;
 if(room==='study')s.tutorial=done?lessons.leave:lessons.hand;
 else s.chapter=[null,null,chapterTwoRooms,chapterThreeRooms,chapterFourRooms,chapterFiveRooms,chapterSixRooms].findIndex(x=>x&&Object.hasOwn(x,room));
 if(s.chapter<1)s.chapter=1;
 if(done){s.story=structuredClone(completed);s.acquired=[...pickups];s.found=['living-doll','monster-under-the-bed','skeleton','living-scarecrow','witch','living-machine','marionettist','vampire','ghost','abomination'];}
 if(room==='six-storage')(s.story.castle??={}).storageLit=true;
 return s;
}
const act=(s,t,m,sel)=>s.tutorial?tutorialInteraction(s,t,m,sel):interaction(s,t,m,sel);
const click=(s,t,m,sel)=>s.tutorial?examineTutorial(s,t,m,sel):inspect(s,t,m,sel);
test('all 64 explorable environments have repeatable, ordinary Eye and Hand responses before and after completion',()=>{
 const ids=['study',...Object.keys(rooms)];assert.equal(ids.length,64);
 for(const room of ids)for(const done of [false,true])for(const mode of ['eye','hand']){
   const s=fixture(room,done);
   const ts=sceneryTargets(s,mode);
   if(!ts.length&&mode==='eye'&&room!=='study')ts.push({id:'environment'});
   assert.ok(ts.length,room+' '+mode+' '+done);
   for(const t of ts){
     assert.ok(act(s,t.id,mode),room+' '+t.id);
     assert.equal(act(s,t.id,mode,{type:'ability',id:'mumbles'}),null, t.id);
     const original=structuredClone(s);
     click(s,t.id,mode);
     assert.equal(s.dialogue?.lines?.[0]?.[0],'You',room+' '+t.id);
     assert.ok(s.dialogue.lines[0][1].length>6);
     assert.equal(s.dialogue.after,null);
     assert.equal(s.dialogue.sceneEffect,undefined);
     if(t.id.startsWith('env-'))assert.equal(s.dialogue.lines.length,1);
     delete s.dialogue; delete original.dialogue;assert.deepEqual(s,original);
     // Explicit round trip of all serializable progression, independent of dialogue.
     const reload=JSON.parse(JSON.stringify(s));
     click(reload,t.id,mode);assert.equal(reload.dialogue.lines[0][0],'You');
   }
 }
});
test('six audited state corrections and ball pickup preserve inventory and dialogue',()=>{
 const cases=[
 ['bedroom','bed','eye',s=>{s.story.bedSeen=true},/patchwork quilt/],
 ['cottage-front','porch','hand',s=>{s.acquired.push('shovel');s.story.cemetery={shovelLit:true}},/dust beneath/],
 ['cathedral-rooftop','pole','eye',s=>s.acquired.push('fishing-line'),/already taken/],
 ['farm-basement','bonnet','eye',s=>s.story.farm={windowOpen:true},/within reach/],
 ['farm-study','environment','eye',s=>{},/Shelves of bottles/],
 ['farm-study','environment','eye',s=>s.story.farm={stew:true},/bubbling/],
 ['factory-basement','cabinet','eye',s=>s.story.workshop={cabinet:'shattered'},/stands open/],
 ['factory-basement','cabinet','hand',s=>{s.story.workshop={cabinet:'open'};s.acquired.push('glue')},/shelves are empty/]
 ];
 for(const [room,t,m,setup,match] of cases){const s=fixture(room);setup(s);click(s,t,m);assert.equal(s.dialogue.lines[0][0],'You');assert.match(s.dialogue.lines[0][1],match);}
 const s=fixture('six-den');click(s,'six-deflated-ball','eye');assert.deepEqual(s.dialogue.lines,[['You','The little rubber ball has collapsed, and a small puncture marks its surface.']]);advance(s);click(s,'six-deflated-ball','hand');assert.deepEqual(s.dialogue.lines,[['Lottie',"It's got a little hole in it. No wonder he's not playing with it."]]);assert.equal(s.inventory.filter(x=>x==='six-deflated-ball').length,1);advance(s);assert.equal(act(s,'six-deflated-ball','eye'),null);assert.equal(act(s,'six-deflated-ball','hand'),null);
});
test('tutorial scenery cannot skip the Eye lesson or change a subsequent lesson',()=>{
 const s=fixture('study');s.tutorial=lessons.eye;assert.equal(sceneryTargets(s,'eye').length,0);assert.equal(sceneryTargets(s,'hand').length,0);
 s.tutorial=lessons.hand;click(s,'chest-key','eye');assert.equal(s.tutorial,lessons.hand);assert.equal(s.acquired.length,0);assert.equal(s.dialogue.lines[0][0],'You');
});

test('ordinary scenery avoids the center of existing navigation arrows',async()=>{
 const {exits}=await import('../scene-layout.mjs');
 const {chapterTwoExits}=await import('../chapter-two.mjs');
 const {chapterThreeExits}=await import('../chapter-three.mjs');
 const {farmExits}=await import('../chapter-four.mjs');
 const {workshopExits}=await import('../chapter-five.mjs');
 const links={...exits,...chapterTwoExits,...chapterThreeExits,...farmExits,...workshopExits};
 for(const [room,destinations] of Object.entries(links))for(const done of [false,true])for(const mode of ['eye','hand']){
   const s=fixture(room,done);
   for(const [destination,[,[x,y,w,h]]] of Object.entries(destinations)){
     for(const t of sceneryTargets(s,mode)){
       const [a,b,c,d]=t.bounds;
       assert.ok(!(x+w/2>=a&&x+w/2<=a+c&&y+h/2>=b&&y+h/2<=b+d),room+' '+destination+' '+t.name);
     }
   }
 }
});
