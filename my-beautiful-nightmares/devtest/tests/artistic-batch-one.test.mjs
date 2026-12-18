import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,inspect,advance,interaction,rooms} from '../world.mjs';
import {cemetery,hintChapterTwo} from '../chapter-two.mjs';
import {cathedral} from '../chapter-three.mjs';
import {alternateProbe} from '../achievements.mjs';
import {newTutorial,lessons,examineTutorial,tutorialInteraction} from '../tutorial.mjs';

const done=s=>{while(s.dialogue)advance(s)};
const state=(chapter,room,story={},found=[],inventory=[])=>({...newGame(),chapter,room,story,found,inventory,acquired:[...inventory],intro:true});
const ability=id=>({type:'ability',id});

test('bed warning is text-only before recruiting the monster',()=>{
 let s=state(1,'bedroom');
 assert.ok(interaction(s,'bed','hand'));
 inspect(s,'bed','hand');
 assert.deepEqual(s.dialogue.lines,[['You',"I wouldn't do that. Who knows what's under there?"]]);
 done(s);s.found.push('monster-under-the-bed');
 assert.equal(interaction(s,'bed','hand'),null);
});
test('cemetery display names are secret-safe without changing room keys',()=>{
 assert.equal(rooms.graveyard[0],'Ash Cemetery');
 assert.equal(rooms.meadow[0],'Meadow');
 assert.equal(rooms['cottage-front'][0],'Cottage');
});
test('cottage locked hint precedes the scripted Undertaker memory and axe clue',()=>{
 let s=state(2,'cottage-front',{cemetery:{gate:true,wolf:true}});
 hintChapterTwo(s);assert.match(s.dialogue.lines[0][1],/cottage door seems to be locked/);
 done(s);cemetery(s).door=true;s.room='cottage-interior';
 inspect(s,'undertaker','talk');assert.equal(s.dialogue.lines.length,4);assert.equal(s.dialogue.lines[0][1],'What are you doing in my house?');
 for(let i=0;i<4;i++)advance(s);
 assert.equal(s.dialogue,null);assert.equal(cemetery(s).memory,true);assert(!s.found.includes('undertaker'));done(s);
 inspect(s,'undertaker','talk');assert.equal(s.dialogue.lines.length,1);done(s);
 hintChapterTwo(s);assert.match(s.dialogue.lines[0][1],/axe by the woodpile/);
});
test('premature Burrow cannot excavate before retrieving the shovel',()=>{
 let s=state(2,'graveyard',{cemetery:{metUndertaker:true,memory:true}},['monster-under-the-bed']);
 assert.match(inspect(s,'grave','hand',ability('monster-under-the-bed')),/retrieve the shovel/);
 assert.equal(cemetery(s).excavated,undefined);
});
test('boy and bucket share exact request, and line cannot be taken until departure',()=>{
 let s=state(3,'cathedral-rooftop');
 inspect(s,'brother','talk');const lines=structuredClone(s.dialogue.lines);done(s);
 inspect(s,'bucket','hand');assert.deepEqual(s.dialogue.lines,lines);done(s);
 assert.equal(lines[0][1],'Could we borrow some of your worms, please?');assert.deepEqual(s.inventory,[]);
 inspect(s,'pole','hand');assert.deepEqual(s.dialogue.lines,[['You',"I wouldn't take that while he's still here."]]);done(s);
 assert.deepEqual(s.inventory,[]);cathedral(s).brotherGone=true;
 inspect(s,'pole','hand');done(s);inspect(s,'bucket','hand');done(s);
 assert.deepEqual(s.inventory,['fishing-line','worm']);
});
test('Hypnotic Singing is owned-only and produces the same departure and alternate achievement',()=>{
 const s=state(3,'cathedral-rooftop');
 inspect(s,'brother','hand',ability('siren'));assert.equal(cathedral(s).brotherGone,undefined);
 s.found.push('siren');const award=alternateProbe(s,'brother',ability('siren'));
 inspect(s,'brother','hand',ability('siren'));assert.equal(s.dialogue.after,'brother-gone');assert.equal(s.dialogue.sceneEffect,'three-hypnosis');assert.equal(award(),true);
 done(s);assert.equal(cathedral(s).brotherGone,true);
 inspect(s,'bucket','hand');done(s);assert.ok(s.inventory.includes('worm'));
 inspect(s,'pole','hand');done(s);assert.ok(s.inventory.includes('fishing-line'));
});
test('tutorial bell pieces remain independent and available when reopening a gather checkpoint',()=>{
 const s=newTutorial(true);s.tutorial=lessons.gather;
 assert.ok(tutorialInteraction(s,'study-chest','hand'));
 examineTutorial(s,'broken-bell','hand');assert.ok(s.acquired.includes('broken-bell'));assert.equal(s.tutorial,lessons.gather);
 examineTutorial(s,'clapper','hand');assert.ok(s.acquired.includes('clapper'));assert.equal(s.tutorial,lessons.combine);
});
