import assert from 'node:assert/strict';
import {test} from 'node:test';
import {newGame, inspect, advance, travel} from '../world.mjs';
import {castleLocations,castleTargetSpecs,castleSceneProps,castleCharacterSprites,castleFlowerCinematic,applyCastleInventoryAbility,castleExitAllowed} from '../chapter-six.mjs';
import {voiceAssets} from '../voice-assets.mjs';
const found=['ghost','undertaker','the-hollow-stag','banshee','monster-under-the-bed','troll','vampire','medusa','living-slime','spider-creature'];
const fixture=(room,flags={})=>({...newGame(),chapter:6,room,found:[...found],story:{castle:{gameplayVersion:2,...flags}}});
const use=(s,t,id,type='ability')=>inspect(s,t,'hand',{id,type});
const drain=s=>{while(s.dialogue)advance(s)};
test('basement wall is broad but discovery remains required for either entry',()=>{
 for(const discover of ['undertaker','the-hollow-stag'])for(const enter of ['ghost','banshee']){
  const s=fixture('six-boiler');const spec=castleTargetSpecs(s,{type:'ability',id:enter}).at(-1);
  assert.equal(spec.id,'basement-wall');assert(spec.bounds[2]>=20&&spec.bounds[3]>=60);
  use(s,'basement-wall',enter);drain(s);assert.equal(s.room,'six-boiler');assert(!castleExitAllowed(s,'six-storage'));
  use(s,'basement-wall',discover);drain(s);assert(s.story.castle.storageFound);
  use(s,'basement-wall',enter);drain(s);if(enter==='banshee')assert(travel(s,'six-storage'));assert.equal(s.room,'six-storage');
  assert.equal(castleLocations['six-storage'].exits['six-boiler'][0],'up');assert(travel(s,'six-boiler'));
 }
});
test('flower is picked up, transformed in inventory and cinematic is not a floating sprite',()=>{
 for(const power of ['troll','vampire']){
  const s=fixture('six-garden');use(s,'soil','monster-under-the-bed');drain(s);
  const bulb=castleTargetSpecs(s).find(x=>x.id==='six-flower-bulb').bounds;
  const body=castleCharacterSprites(s)[0].bounds; assert(bulb[0]>=body[0]+body[2]);
  inspect(s,'six-flower-bulb','hand');drain(s);assert(s.inventory.includes('six-flower-bulb'));assert(!castleSceneProps(s).some(p=>p.art==='six-prop-bulb'));
  assert(applyCastleInventoryAbility(s,power,'six-flower-bulb'));drain(s);assert(!s.inventory.includes('six-flower-bulb')&&s.inventory.includes('six-flower'));
  use(s,'abomination','six-flower','item');assert.equal(castleCharacterSprites(s)[0].art,'six-abomination');assert(castleCharacterSprites(s)[0].grayscale);
  for(let i=0;i<4;i++)advance(s);assert(castleFlowerCinematic(s).grayscale);assert.equal(castleCharacterSprites(s).length,0);
  advance(s);advance(s);assert(!castleFlowerCinematic(s).grayscale);
  advance(s);advance(s);assert(s.found.includes('abomination'));assert.equal(castleCharacterSprites(s)[0].art,'six-abomination');assert(!castleCharacterSprites(s)[0].grayscale);
 }
});
test('all five repair abilities use broad crossing and non-overlapping return arrow',()=>{
 for(const id of ['troll','medusa','vampire','living-slime','spider-creature']){
  const s=fixture('six-rooftop',{roof:true});const [x,y,w,h]=castleTargetSpecs(s).find(x=>x.id==='crossing').bounds;
  const [dir,[ax,ay,aw,ah]]=castleLocations['six-rooftop'].exits['six-tower'];
  assert.equal(dir,'down');assert(ax>=x+w||ay>=y+h||ax+aw<=x||ay+ah<=y);assert(w>=80&&h>=30);
  use(s,'crossing',id);drain(s);assert.equal(s.story.castle.crossing,id);
 }
});
test('only the punctuation Mumbles interaction uses the reused nonverbal effect',async()=>{
 const s={...newGame(),room:'living',intro:true,found:['mumbles'],inventory:[],acquired:[]};use(s,'couch','mumbles');assert.deepEqual(s.dialogue.lines[0],['Mumbles','........']);assert(s.inventory.includes('battery'));
 assert.equal(voiceAssets.filter(a=>a.speaker==='Mumbles').length,4);
 const plays=[];globalThis.localStorage={getItem:()=>null,setItem:()=>{}};globalThis.Audio=class{constructor(url){this.src=url;}addEventListener(){}pause(){}removeAttribute(){}load(){}play(){plays.push([this.src,this.playbackRate,this.volume]);return Promise.resolve()}};
 const v=await import('../voice.mjs?v=mumbles-effect-test');v.syncDialogueVoice(s.dialogue);assert.equal(plays.length,1);assert.equal(plays[0][1],1.35);assert.equal(plays[0][2],.5*.8);v.syncDialogueVoice(s.dialogue);assert.equal(plays.length,1);v.clearDialogueVoice();
});
