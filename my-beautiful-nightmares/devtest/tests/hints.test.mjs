import test from 'node:test';
import assert from 'node:assert/strict';
import {hint,inspect,newGame,advance,readProgress} from '../world.mjs';
import {lessons,newTutorial,tutorialHint} from '../tutorial.mjs';

function ask(state,request=hint) {
  state.dialogue = null;
  request(state);
  const result = state.dialogue.lines[0][1];
  state.dialogue = null;
  return result;
}

test('tutorial hints cover the current lesson, including either remaining bell piece',()=>{
  for (const step of Object.values(lessons)) {
    const state = newTutorial(false);
    state.tutorial = step;
    assert.ok(ask(state,tutorialHint));
    assert.equal(state.tutorial,step === lessons.hint ? lessons.unlock : step);
  }
  const state = {...newTutorial(false),tutorial:lessons.gather,acquired:['clapper']};
  assert.match(ask(state,tutorialHint),/still a broken bell/);
  state.acquired = ['broken-bell'];
  assert.match(ask(state,tutorialHint),/clapper’s still/);
});

test('Chapter One hints skip alternate and completed requirements',()=>{
  const state = {...newGame(),intro:true,room:'bedroom',found:['mumbles'],inventory:['light','cookie'],acquired:['light','cookie']};
  assert.match(ask(state),/downstairs/);
  assert.match(ask(state),/storage box/);
  state.acquired.push('music-left','music-right');
  assert.match(ask(state),/torn song/);
  state.acquired.push('music');
  assert.match(ask(state),/favorite tune/);
  state.found.push('living-doll');
  assert.match(ask(state),/under the bed/);
  state.story.bedSeen = true;
  assert.match(ask(state),/chocolate chips/);
  assert.match(ask(state),/smell that cookie/);
  state.found.push('monster-under-the-bed');
  assert.match(ask(state),/claws/);
  state.story.chapterOneComplete = true;
  assert.match(ask(state),/cemetery gate/);
});

test('Chapter Two hints follow mandatory progress independent of which secret monsters are found',()=>{
  const q = {};
  const state = {...newGame(),chapter:2,room:'cemetery-entrance',inventory:['light'],acquired:['light'],story:{cemetery:q}};
  function expect(pattern) {
    const normal = ask(state);
    assert.match(normal,pattern);
    const optional = {...state,found:[...state.found,'doppelganger','shadow-creature','skeleton','zombie'],
      acquired:[...state.acquired,'crowbar','toe','rib','jaw'],story:{cemetery:{...q,zombieStage:3,zombieActive:3}}};
    assert.equal(ask(optional),normal);
  }
  expect(/mark on the gate/);
  q.gate = true; expect(/growling in the meadow/);
  q.wolf = true; expect(/stone bench/);
  state.room = 'cottage-front'; expect(/cottage door seems to be locked/);
  q.keyLit = true; expect(/shiny/);
  state.inventory.push('cottage-key'); expect(/little key/);
  q.door = true; expect(/ask the Undertaker/);
  q.memory = true; expect(/axe by the woodpile/);
  state.inventory.push('axe'); expect(/fallen branches/);
  q.treeCleared = true; expect(/little opening/);
  q.shedUnlocked = true; expect(/shovel is inside/);
  state.acquired.push('shovel'); expect(/tin fell/);
  q.excavated = true; expect(/casket/);
  state.acquired.push('ointment'); state.inventory.push('ointment'); expect(/return the ointment/);
  state.found.push('undertaker'); expect(/book in the cottage/);
  q.recipe = true; expect(/sprig/);
  state.inventory.push('nightshade'); expect(/empty bottle/);
  state.inventory.push('tonic'); expect(/same bottle/);
  state.inventory = ['light','treatment']; expect(/what you’ve made/);
  q.cured = true; state.found.push('werewolf'); expect(/brambles/);
  q.hedge = true; expect(/path’s open/);
});

test('the hedge requires both recruits and gives a return reminder that matches the excavation',()=>{
  const state = readProgress(JSON.stringify({...newGame(),chapter:2,room:'meadow',found:['werewolf'],acquired:['ointment'],
    story:{cemetery:{door:true,memory:true,excavated:true,cured:true}}}));
  const claws = {id:'werewolf',type:'ability'};
  const before = structuredClone(state);
  assert.match(inspect(state,'hedge','hand',claws),/return the ointment/);
  assert.deepEqual(state,before);
  state.room = 'cottage-interior';
  inspect(state,'undertaker','talk',null);
  while(state.dialogue) advance(state);
  assert.ok(state.found.includes('undertaker'));
  state.room = 'meadow';
  assert.equal(inspect(state,'hedge','hand',claws),'');
  assert.equal(state.story.cemetery.hedge,true);
});

function stage(chapter,room,story={},inventory=[],found=[]){
 return {...newGame(),chapter,room,story,inventory,acquired:[...inventory],found,intro:true};
}
function observe(s,t,mode='eye',selection=null){
 assert.equal(inspect(s,t,mode,selection),'');
 const text=s.dialogue?.lines[0][1];s.dialogue=null;return text;
}
test('Chapter Three makes subordinate children clues reachable and gives actionable premature feedback',()=>{
 const q={},s=stage(3,'cathedral-rooftop',{cathedral:q},[],['mumbles','doppelganger']);
 assert.match(ask(s),/all three kids/);assert.match(ask(s),/worms are worth/);
 assert.match(ask(s),/little friends.*bucket/);
 assert.match(observe(s,'brother','hand',{type:'ability',id:'doppelganger'}),/fussing over that bucket/);
 s.room='sacristy';assert.match(observe(s,'web','hand'),/leave that little fellow/);assert(!s.inventory.includes('spider'));
 assert.match(observe(s,'robes'),/paper.*pocket/);
 q.bucketWorm=true;s.inventory.push('worm');s.room='moonlit-dock';
 assert.match(ask(s),/watching the water/);q.fisherGone=true;s.inventory=[];
 assert.match(ask(s),/sister/);q.spiderClue=true;assert.match(ask(s),/web.*sacristy/);
 s.inventory.push('spider');assert.match(ask(s),/brave/);
 q.brotherGone=true;assert.match(ask(s),/goodbye/);
 q.sisterGone=true;q.metGargoyle=true;assert.match(ask(s),/another way/);
 s.found.push('gargoyle');s.room='cathedral-rooftop';assert.match(ask(s),/old bridge/);assert.match(ask(s),/fly.*open perch/);
 s.room='aerial-lake';assert.match(ask(s),/crows/);
 s.inventory.push('crow-feather');s.room='under-bridge';assert.match(observe(s,'troll'),/ticklish/);assert.match(ask(s),/ticklish/);
 q.trollRevealed=true;assert.match(ask(s),/tooth/);
});
test('Chapter Four inventory and crow clues advance to growth without naming hidden monsters',()=>{
 const q={womanGone:true,permission:true,secondRequest:true},s=stage(4,'farm-woods',{farm:q},[],['living-scarecrow','troll']);
 assert.match(ask(s),/crow/);assert.match(ask(s),/view of the tower/);
 assert.match(observe(s,'crow','hand',{type:'ability',id:'living-scarecrow'}),/view of the tower/);assert(!q.sawTower);
 q.sawTower=true;s.room='farm-tower';assert.match(observe(s,'tower'),/vines.*window/);
 assert.match(ask(s),/vines.*window/);assert.match(ask(s),/Regeneration/);
 q.towerAccess=true;assert.match(ask(s),/living in the tower/);
});
test('Chapter Five local puppet clues precede machine completion and metal hints advance after conversion',()=>{
 const q={crossing:'vines',opening:true},s=stage(5,'carousel-rear',{workshop:q},['wooden-cogwheel','prop-chain'],['undertaker','witch']);
 assert.match(observe(s,'puppet'),/remembers what happened/);
 assert.match(ask(s),/remembers what happened/);assert.match(ask(s),/Last Memory/);
 q.memory=true;assert.match(ask(s),/pick him up/);
 s.room='factory-basement';assert.match(ask(s),/not made of metal/);
 assert.match(ask(s),/Transmutation.*Inventory/);
 s.inventory=['metal-cogwheel','drive-chain'];assert.match(ask(s),/missing some pieces/);
 assert.match(observe(s,'cabinet'),/thin and flat/);
 q.awake=true;q.childrenGone=true;assert.match(ask(s),/privacy/);
 q.funhouseReentered=true;q.dollCompany=true;s.acquired.push('broken-marionette');
 assert.match(ask(s),/thin and flat/);s.inventory=['repaired-marionette'];q.cabinet='open';s.acquired.push('glue');
 assert.match(ask(s),/bring him back/);
});
test('castle window, Den, dog and bath clues recognize intermediate state; no bait is consumed on dog',()=>{
 const q={kitchenLocked:true},s=stage(6,'six-side',{castle:q},[],['mumbles','marionettist']);
 assert.match(ask(s),/peek through the window/);
 assert.match(observe(s,'kitchen-window'),/making bread/);assert.match(ask(s),/check again/);
 observe(s,'kitchen-window');assert.match(ask(s),/check again/);observe(s,'kitchen-window');assert.match(ask(s),/really small/);
 assert.match(observe(s,'doggie-door'),/really small/);assert.equal(q.window,3);
 q.kitchenOpen=true;assert.match(ask(s),/Den/);assert.match(ask(s),/make people move/);
 q.retired=true;s.room='six-upper';s.inventory=['six-dog-biscuit'];
 assert.match(observe(s,'dog','hand',{type:'item',id:'six-dog-biscuit'}),/follow us into the bedroom/);
 assert(s.inventory.includes('six-dog-biscuit'));assert(!q.dogIn);
 q.dogIn=true;assert.match(ask(s),/close the door/);q.dogSecured=true;
 assert.match(ask(s),/bath/);assert.match(ask(s),/water gets cold/);
 assert.match(observe(s,'bathroom-door'),/water gets cold/);
});
test('castle passage, storage, key restoration, bulb and roof hints advance independently of optional monsters',()=>{
 const q={gameplayVersion:2,kitchenOpen:true,retired:true,dogSecured:false,caretakerOpen:true},
 s=stage(6,'six-caretaker',{castle:q},[],['undertaker','ghost','witch','troll','werewolf','marionettist']);
 const memory={type:'ability',id:'undertaker'};
 assert.match(observe(s,'secret-wall','hand',memory),/settle the dog/);
 q.dogSecured=true;assert.match(observe(s,'secret-wall','hand',memory),/bathroom/);assert(!q.button);
 q.bathDone=true;assert.match(observe(s,'secret-wall'),/worn/);
 assert.match(ask(s),/worn/);assert.match(ask(s),/Last Memory/);
 q.button=true;assert.match(ask(s),/button/);q.tower=true;s.room='six-boiler';
 assert.match(observe(s,'basement-wall'),/stones don't quite match/);assert.match(ask(s),/stones/);
 assert.match(ask(s),/Last Memory.*basement/);q.storageFound=true;
 assert.match(ask(s),/behind this wall/);assert.match(ask(s),/ghost friend/);
 s.inventory=['six-rusted-key'];assert.match(ask(s),/rust/);assert.match(ask(s),/Transmutation/);
 s.inventory=['six-garden-key'];assert.match(ask(s),/open the garden gate/);q.garden=true;s.room='six-garden';
 assert.match(ask(s),/soil/);q.dug=true;s.inventory=['six-flower-bulb'];assert.match(ask(s),/alive/);
 assert.match(ask(s),/Regeneration/);s.inventory=['six-flower'];q.bloom=true;assert.match(ask(s),/interested/);
 s.found.push('abomination');s.room='six-tower';assert.match(observe(s,'tapestry'),/frayed/);
 assert.match(ask(s),/frayed/);assert.match(ask(s),/Razor Claws/);q.torn=true;assert.match(ask(s),/bricks/);
 q.roof=true;s.room='six-rooftop';assert.match(observe(s,'crossing'),/split and broken/);
 assert.match(ask(s),/split and broken/);assert.match(ask(s),/Regeneration/);
 q.crossing='troll';assert.match(ask(s),/friend/);q.gargoyleRestored=true;assert.match(ask(s),/fly/);
 // Observatory remains optional and never receives a global clue.
 assert(!q.observatory);s.room='six-study';assert.match(observe(s,'contraption'),/bookcase/);assert.match(ask(s),/fly/);
});
