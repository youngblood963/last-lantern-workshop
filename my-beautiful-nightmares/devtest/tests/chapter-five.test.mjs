import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, readProgress, travel, inspect, advance, combine } from '../world.mjs';
import { applyWorkshopInventoryAbility, advanceSlime, chapterFiveRooms, installGearboxPart, openWorkshopContainer, startChapterFive, workshop } from '../chapter-five.mjs';

const main = ['living-doll','monster-under-the-bed','undertaker','werewolf','gargoyle','troll','living-scarecrow','witch'];
const item = id => ({type:'item',id});
const ability = id => ({type:'ability',id});
const quiet = s => {while(s.dialogue) advance(s);};
const move = (s,...rooms) => {for(const room of rooms){assert.ok(travel(s,room),room);quiet(s);}};
const act = (s,id,selection,mode='hand') => {assert.equal(inspect(s,id,mode,selection),'',id);quiet(s);};
const cast = (s,id,name) => act(s,id,ability(name));
const save = s => readProgress(JSON.stringify(s));

function openGame(extras=[]) {
  const s = {...newGame(),chapter:4,finished:true,room:'farm-study',found:[...main,...extras],
    inventory:['light','crowbar'],acquired:['light','crowbar'],story:{farm:{complete:true,sawTower:true}}};
  startChapterFive(s);
  assert.ok(s.dialogue.lines.every(([speaker]) => speaker === 'Lottie'));
  quiet(s);
  assert.deepEqual(s.inventory,['light']);
  return s;
}

for(const variant of ['main-only','bottle','optional','deferred-bottle']) test(`Chapter Five full ${variant} route survives reload`,()=>{
  const alt = variant === 'optional';
  let s = openGame(alt ? ['spider-creature','zombie','medusa','siren','skeleton','banshee'] : []);
  move(s,'factory-gate');
  assert.equal(travel(s,'factory-front'),false);
  cast(s,'fence',alt?'spider-creature':'troll');
  move(s,'factory-front');
  assert.ok(!s.dialogue && !workshop(s).companion);
  assert.equal(travel(s,'factory-rear'),false);
  act(s,'friend',undefined,'talk');
  assert.equal(save(s).story.workshop.companion,true);
  if(alt) cast(s,'boards','zombie');
  move(s,'factory-rear');
  if(!alt) cast(s,'overgrowth','werewolf');
  if(variant === 'bottle' || variant === 'deferred-bottle') act(s,'empty-bottle');
  if(alt) move(s,'factory-front');
  move(s,'factory-interior');
  assert.equal(workshop(s).brotherLeft,true);
  cast(s,'cog','living-scarecrow');
  act(s,'cog');
  assert.ok(applyWorkshopInventoryAbility(s,'witch','wooden-cogwheel'));
  quiet(s);
  move(s,alt?'factory-front':'factory-rear');
  if(alt) move(s,'factory-rear');
  move(s,'factory-parking');
  if(alt){
    cast(s,'slime','medusa');
    assert.equal(workshop(s).slime.status,'stone');
    move(s,'factory-rear','factory-parking');
    s=save(s);
    act(s,'slime');
    assert.ok(s.found.includes('living-slime'));
    assert.ok(!s.acquired.includes('empty-bottle'));
  }
  move(s,'carnival-midway','ferris-wheel');
  if(alt) cast(s,'wheel','gargoyle');
  act(s,'toolbox');
  assert.ok(openWorkshopContainer(s,'toolbox'));
  move(s,'carnival-midway','marionette-stage');
  for(const id of ['stage-teddy','prop-chain','winding-crank']) act(s,id);
  assert.ok(applyWorkshopInventoryAbility(s,'witch','prop-chain'));
  quiet(s);
  move(s,'carnival-midway','funhouse');
  act(s,'children',undefined,'talk');
  assert.ok(!workshop(s).childrenGone);
  move(s,'carnival-midway','factory-parking','factory-rear');
  if(alt) {
    move(s,'factory-front','factory-gate','factory-woods');
    cast(s,'wendigo','siren');
    act(s,'wendigo',item('stage-teddy'));
    move(s,'factory-gate','factory-front','factory-interior');
  } else move(s,'factory-interior');
  move(s,'factory-basement');
  assert.equal(travel(s,'factory-front'),false);
  assert.equal(travel(s,'factory-rear'),false);
  act(s,'machine',item('screwdriver'));
  act(s,'machine');
  assert.ok(!workshop(s).awake);
  const [first,second] = alt ? ['drive-chain','metal-cogwheel'] : ['metal-cogwheel','drive-chain'];
  act(s,'machine',item('winding-crank'));
  act(s,'machine',item(first));
  assert.deepEqual(workshop(s).machineParts,[]);
  assert.equal(installGearboxPart(s,first,second),false);
  assert.equal(installGearboxPart(s,first,first),true);
  assert.ok(!s.inventory.includes(first));
  s=save(s);
  assert.deepEqual(workshop(s).machineParts,[first]);
  assert.equal(installGearboxPart(s,second,second),true);
  assert.ok(!s.inventory.includes(second));
  act(s,'machine',item('winding-crank'));
  assert.ok(!workshop(s).awake);
  s=save(s);
  assert.equal(inspect(s,'machine','hand'),'');
  assert.deepEqual(s.dialogue.lines.slice(0,5),[
    ['Living Machine','Well, hello there! Thanks for fixing me up.'],
    ['You','Um... is that your voice?'],
    ['Living Machine','Yeah. I was born with it. Why?'],
    ['You','No, nothing. Just curious.'],
    ['Lottie',"You're asking some awfully silly questions today."],
  ]);
  quiet(s);
  assert.ok(workshop(s).awake && workshop(s).witnessed && s.found.includes('living-machine'));
  if(!alt){
    act(s,'cabinet',item('screwdriver'));
    act(s,'glue');
  }
  move(s,'factory-interior',alt?'factory-front':'factory-rear');
  if(alt) move(s,'factory-rear');
  move(s,'factory-parking');
  if(variant === 'bottle' || variant === 'deferred-bottle'){
    act(s,'slime',item('empty-bottle'));
    move(s,'carnival-midway');
    s=save(s);
    assert.ok(s.inventory.includes('captured-slime'));
    if(variant === 'bottle'){
      assert.ok(openWorkshopContainer(s,'captured-slime'));
      assert.equal(s.room,'carnival-midway');
      quiet(s);
      assert.ok(s.found.includes('living-slime'));
    }
    move(s,'factory-parking');
  }
  move(s,'carnival-midway','marionette-stage','carousel-rear');
  act(s,'puppet');
  assert.ok(!s.inventory.includes('broken-marionette'));
  assert.equal(inspect(s,'puppet','hand',ability('undertaker')),'');
  assert.equal(s.dialogue.after,'five-memory');
  assert.ok(!workshop(s).memory);
  quiet(s);
  assert.ok(workshop(s).memory);
  act(s,'puppet');
  if(alt){
    assert.equal(combine(s,'wire','broken-marionette'),'restrung-marionette');
    assert.ok(applyWorkshopInventoryAbility(s,'living-slime','restrung-marionette'));
    quiet(s);
  }else{
    assert.equal(combine(s,'glue','broken-marionette'),'bonded-marionette');
    assert.equal(combine(s,'wire','bonded-marionette'),'repaired-marionette');
  }
  move(s,'marionette-stage','carnival-midway','funhouse');
  act(s,'children',undefined,'talk');
  assert.ok(!workshop(s).funhouseReentered);
  move(s,'carnival-midway','funhouse');
  act(s,'marionettist',undefined,'talk');
  assert.ok(workshop(s).dollCompany);
  assert.equal(inspect(s,'marionettist','hand',item('repaired-marionette')),'');
  assert.equal(s.dialogue.lines[0][0],'Living Doll');
  s=save(s);
  advance(s);
  assert.equal(workshop(s).dollCompany,false);
  assert.equal(s.dialogue.lines[0][0],'Marionettist');
  quiet(s);
  assert.ok(s.finished && s.found.includes('marionettist') && !workshop(s).dollCompany);
  if(alt) assert.ok(s.found.includes('the-hollow-stag'));
  if(variant === 'main-only') assert.deepEqual(s.found,[...main,'living-machine','marionettist']);
  assert.ok(save(s).finished);
  if(variant === 'deferred-bottle'){
    const carried = save(s);
    assert.ok(carried.inventory.includes('captured-slime'));
    assert.ok(!carried.found.includes('living-slime'));
    assert.equal(openWorkshopContainer(carried,'captured-slime'),false);

    // Model the shared state after a future chapter transition, without adding a room.
    carried.chapter = 6;
    carried.finished = false;
    const room = carried.room;
    assert.ok(openWorkshopContainer(carried,'captured-slime'));
    assert.equal(carried.room,room);
    assert.equal(carried.dialogue.slimeRelease,'bottle');
    assert.equal(openWorkshopContainer(carried,'captured-slime'),false);
    quiet(carried);
    assert.equal(carried.story.workshop.slime.status,'recruited');
    assert.equal(carried.found.filter(id=>id === 'living-slime').length,1);
    assert.ok(!carried.inventory.includes('captured-slime'));
  }
});

test('slime appears on genuine parking visits 1, 3 and 5, regardless of puzzle order',()=>{
  let s=openGame();s.room='factory-rear';
  for (let visit=1;visit<=6;visit++) {
    move(s,'factory-parking');
    assert.equal(workshop(s).slime.visits,visit);
    assert.equal(workshop(s).slime.status,[1,3,5].includes(visit)?'moving':'waiting');
    if (visit===1) {
      inspect(s,'slime','hand');
      advanceSlime(s,4000,false);
      assert.equal(workshop(s).slime.elapsed,0);
      quiet(s);
      advanceSlime(s,6000,true);
      advanceSlime(s,2999,false);
      assert.equal(workshop(s).slime.elapsed,0);
      advanceSlime(s,101,false);
      assert.equal(workshop(s).slime.elapsed,100);
      advanceSlime(s,24000,false);
      assert.equal(workshop(s).slime.status,'moving');
    }
    // Leave all milestone flags unset: they cannot gate any encounter.
    s=save(s);s=save(s);
    assert.equal(workshop(s).slime.visits,visit);
    assert.equal(travel(s,'factory-parking'),false);
    move(s,'factory-rear');
  }
  assert.deepEqual(workshop(s).slime.used,[1,3,5]);
});
test('legacy slime states preserve spent opportunities and capture disables all future appearances',()=>{
  let s=openGame();s.room='factory-rear';
  workshop(s).slime={used:['initial','machine'],status:'waiting',elapsed:0,hold:0};
  s=save(s);assert.equal(workshop(s).slime.visits,3);
  move(s,'factory-parking');assert.equal(workshop(s).slime.status,'waiting');
  move(s,'factory-rear');act(s,'empty-bottle');move(s,'factory-parking');
  assert.equal(workshop(s).slime.visits,5);assert.equal(workshop(s).slime.status,'moving');
  act(s,'slime',item('empty-bottle'));assert.equal(workshop(s).slime.status,'bottled');
  move(s,'factory-rear','factory-parking');s=save(s);
  assert.equal(workshop(s).slime.status,'bottled');
  assert(openWorkshopContainer(s,'captured-slime'));quiet(s);
  move(s,'factory-rear','factory-parking');assert.equal(workshop(s).slime.status,'recruited');
});

test('cabinet alternatives and flashlight reveal preserve their shared gates',()=>{
  for (const [id,itemType] of [['screwdriver',item],['banshee',ability],['skeleton',ability]]) {
    const s=openGame(['banshee','skeleton']);
    s.room='factory-basement';
    s.inventory.push('screwdriver');
    act(s,'cabinet',itemType(id));
    if(id !== 'skeleton') act(s,'glue');
    assert.ok(s.inventory.includes('glue'));
  }
  const s=openGame();
  s.room='factory-woods';
  s.inventory.push('stage-teddy');
  act(s,'wendigo',item('light'));
  assert.ok(!workshop(s).wendigoRevealed);
  workshop(s).wendigoSeen=true;
  act(s,'wendigo',item('light'));
  act(s,'wendigo',item('stage-teddy'));
  assert.ok(s.found.includes('the-hollow-stag'));
});

test('existing factory saves keep parts, recruited monsters and crow progress',()=>{
  const s = openGame();
  s.room = 'factory-interior';
  Object.assign(workshop(s),{factoryLayout:undefined,brotherLeft:true,opening:true,cogDropped:true,panel:true,machineParts:['drive-chain']});
  const restored = save(s);
  assert.equal(restored.room,'factory-basement');
  assert.deepEqual(restored.found,s.found);
  assert.deepEqual(workshop(restored).machineParts,['drive-chain']);
  assert.ok(workshop(restored).cogDropped);
  assert.equal(travel(restored,'factory-rear'),false);
  move(restored,'factory-interior','factory-rear');
  const inCrowScene = {...s,dialogue:{lines:[['Little Girl','Wait!']],index:0,after:'five-brother-left',sceneEffect:'five-crow-startle'}};
  assert.equal(save(inCrowScene).room,'factory-interior');
});

test('parking connection cannot bypass a factory entrance',()=>{
  const s = openGame();
  move(s,'factory-gate');
  cast(s,'fence','troll');
  move(s,'factory-front');
  act(s,'friend',undefined,'talk');
  move(s,'factory-rear','factory-parking');
  assert.equal(travel(s,'factory-interior'),false);
  move(s,'factory-rear');
  cast(s,'overgrowth','werewolf');
  move(s,'factory-parking','factory-interior','factory-parking');
});

test('the retired carousel location reloads at the retained Marionette Stage',()=>{
  const s = openGame();
  s.room='carousel';
  assert.equal(save(s).room,'marionette-stage');
});

test('Chapter Five scene descriptions are unique text-only lines',()=>{
  const s = openGame();
  const descriptions = new Set();
  for (const room of Object.keys(chapterFiveRooms)) {
    s.room = room;
    assert.equal(inspect(s,'environment','eye'),'');
    const [[speaker,text]] = s.dialogue.lines;
    assert.equal(speaker,'You');
    assert.ok(!text.startsWith('I look around'));
    descriptions.add(text);
    quiet(s);
  }
  assert.equal(descriptions.size,12);
});

test('both Wendigo discovery methods share the revised reveal and recruitment',()=>{
  for (const selection of [item('light'),ability('siren')]) {
    const s = openGame(['siren']);
    workshop(s).wendigoSeen = true;
    s.inventory.push('stage-teddy');
    assert.equal(inspect(s,'wendigo','hand',selection),'');
    assert.deepEqual(s.dialogue.lines[0],['Wendigo',"Don't hurt me! I'm just a baby!"]);
    quiet(s);
    assert.equal(inspect(s,'wendigo','hand',item('stage-teddy')),'');
    assert.deepEqual(s.dialogue.lines[0],['Wendigo','A teddy bear! Can I cuddle him?']);
    quiet(s);
    assert.ok(s.found.includes('the-hollow-stag'));
  }
});

test('Razor Claws clears the factory overgrowth and starts the Werewolf cameo only once',()=>{
  const s = openGame();
  s.room = 'factory-rear';
  assert.equal(inspect(s,'overgrowth','hand',ability('troll')),'That doesn’t seem to work here.');
  assert.ok(!workshop(s).opening && !s.dialogue);
  assert.equal(inspect(s,'overgrowth','hand',ability('werewolf')),'');
  assert.ok(workshop(s).opening);
  assert.equal(s.dialogue.sceneEffect,'five-clear-growth');
  assert.deepEqual(s.dialogue.lines,[
    ['Werewolf','Ach, that was nothing, lass! Much easier than scratching those blasted fleas!'],
  ]);
  const restored = save(s);
  quiet(restored);
  assert.equal(inspect(restored,'overgrowth','hand',ability('werewolf')),'');
  assert.equal(restored.dialogue,null);
  move(restored,'factory-interior');
});

test('both brothers use the appropriate Funhouse response before and after Machine recruitment',()=>{
  for (const target of ['children','fishingChild']) {
    const s = openGame();
    s.room = 'funhouse';
    Object.assign(workshop(s),{brotherLeft:true,youngerLeft:true,companion:true});
    assert.equal(inspect(s,target,'talk'),'');
    assert.deepEqual(s.dialogue.lines,[['Lottie',"Let's find my friend at the factory first."]]);
    quiet(s);

    s.found.push('living-machine');
    workshop(s).witnessed = true;
    assert.equal(inspect(s,target,'hand'),'');
    assert.deepEqual(s.dialogue.lines,[['Lottie','I bet my friend can convince her brothers to go home.']]);
    assert.ok(!workshop(s).childrenGone);
    quiet(s);
    assert.equal(inspect(s,target,'eye'),'');
    assert.equal(s.dialogue.lines[0][0],'You');
    assert.ok(!workshop(s).childrenGone);
    quiet(s);
    assert.equal(inspect(s,target,'talk'),'');
    assert.equal(s.dialogue.after,'five-children-gone');
    quiet(s);
    assert.ok(workshop(s).childrenGone);
    assert.equal(inspect(s,target,'hand'),'');
    assert.equal(s.dialogue,null);
  }
});

test('machine conditional clue follows gearbox installation and hidden Wendigo clue is not a reveal',()=>{
 const s=openGame();
 s.room='factory-basement';
 Object.assign(workshop(s),{brotherLeft:true,panel:true,machineParts:['drive-chain']});
 inspect(s,'machine','hand');assert.equal(s.dialogue.lines[0][1],"He's missing some of his insides!");quiet(s);
 workshop(s).machineParts=['drive-chain','metal-cogwheel'];
 inspect(s,'machine','hand');assert.equal(s.dialogue.lines[0][1],"I think he needs winding up, but I don't see a crank anywhere.");quiet(s);
 s.room='factory-woods';workshop(s).wendigoSeen=true;
 inspect(s,'wendigo','hand');assert.equal(s.dialogue.lines[0][1],"I saw something move!");assert(!workshop(s).wendigoRevealed);
});

test('early machine and memory puzzle flags cannot consume unused parking visits',()=>{
 const s=openGame();s.room='factory-rear';s.found.push('living-machine');workshop(s).memory=true;
 for(let i=1;i<=5;i++){move(s,'factory-parking');assert.equal(workshop(s).slime.status,[1,3,5].includes(i)?'moving':'waiting');move(s,'factory-rear');}
 assert.deepEqual(workshop(s).slime.used,[1,3,5]);
});



test('Siren notes are marked for the successful Wendigo reveal, not the flashlight alternative',()=>{
 for(const id of ['siren','light']){const s=openGame(['siren']);s.room='factory-woods';workshop(s).wendigoSeen=true;inspect(s,'wendigo','hand',id==='siren'?ability(id):item(id));assert(workshop(s).wendigoRevealed);assert.equal(s.dialogue.sceneEffect,id==='siren'?'five-hypnosis':undefined);}
});
