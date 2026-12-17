import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newGame,inspect,advance,travel,readProgress,interaction} from '../world.mjs';
import {workshopTargetVisible,workshopTargets} from '../chapter-five.mjs';
import {castleCharacterSprites} from '../chapter-six.mjs';
const state=(chapter,room,story,found=[])=>({...newGame(),chapter,room,story,found,intro:true,inventory:[],acquired:[]});
const drain=s=>{while(s.dialogue)advance(s)};
test('siblings relocate separately and reunion survives reload without duplicated rewards',()=>{
 let s=state(5,'carnival-midway',{workshop:{factoryLayout:2,companion:true,witnessed:true}},['living-machine']);
 assert(travel(s,'funhouse'));assert(!workshopTargetVisible(s,'children'));assert(!workshopTargetVisible(s,'fishingChild'));
 assert(travel(s,'carnival-midway'));assert(travel(s,'marionette-stage'));assert.equal(s.dialogue,null);assert(!workshopTargets['marionette-stage'].youngerBrother);assert(!workshopTargets['marionette-stage'].puppet);
 assert(travel(s,'carousel-rear'));assert(workshopTargetVisible(s,'youngerBrother'));assert.deepEqual(workshopTargets['carousel-rear'].puppet.bounds,[50,66,21.25,27.5]);assert.equal(s.dialogue.lines[0][1],'What are you looking at?');
 s=readProgress(JSON.stringify(s));assert(s);drain(s);assert(s.story.workshop.youngerLeft);assert(!workshopTargetVisible(s,'youngerBrother'));assert(workshopTargetVisible(s,'puppet'));
 assert(travel(s,'marionette-stage'));assert(travel(s,'carnival-midway'));assert(travel(s,'funhouse'));assert(workshopTargetVisible(s,'children'));assert(!workshopTargetVisible(s,'sister'));assert(!workshopTargetVisible(s,'fishingChild'));
 s.story.workshop.brotherLeft=true;assert(workshopTargetVisible(s,'sister'));inspect(s,'sister','talk');drain(s);assert(s.story.workshop.childrenGone);
 assert(travel(s,'carnival-midway'));assert(travel(s,'funhouse'));assert(s.story.workshop.funhouseReentered);assert(!workshopTargetVisible(s,'sister'));assert(!workshopTargetVisible(s,'children'));
});
for(const id of ['troll','vampire','living-slime','medusa'])test('rooftop continuous farewell and departure via '+id,()=>{
 let s=state(6,'six-rooftop',{castle:{gameplayVersion:2,roof:true}},['gargoyle',id]);
 assert(!interaction(s,'broken-gargoyle','talk'));s.story.castle.crossing='troll';inspect(s,'original-gargoyle','talk');drain(s);assert(s.story.castle.gargoyleMet);
 inspect(s,'broken-gargoyle','hand',{type:'ability',id});assert.equal(s.dialogue.lines.length,10);s=readProgress(JSON.stringify(s));assert(s);drain(s);
 assert(s.story.castle.gargoyleRestored&&s.story.castle.gargoyleFarewell);inspect(s,'sky','hand',{type:'ability',id:'gargoyle'});assert(s.story.castle.homecoming);assert.equal(s.dialogue,null);
});
test('legacy restored save resumes farewell, garden silhouette responds to bloom',()=>{
 const s=readProgress(JSON.stringify(state(6,'six-rooftop',{castle:{gameplayVersion:2,roof:true,crossing:'troll',gargoyleRestored:true}},['gargoyle'])));assert.equal(s.dialogue.after,'six-gargoyle-ready');drain(s);assert(s.story.castle.gargoyleFarewell);
 const g=state(6,'six-garden',{castle:{dug:true}});assert.equal(castleCharacterSprites(g)[0].art,'six-abomination-silhouette');assert(castleCharacterSprites(g)[0].peeking);g.story.castle.bloom=true;assert.equal(castleCharacterSprites(g)[0].art,'six-abomination-silhouette');assert(!castleCharacterSprites(g)[0].peeking);
});
