import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,readProgress,inspect,advance,travel,hint} from '../world.mjs';
import {ghostDialogue,ghostDialogueWithoutBanshee} from '../chapter-six.mjs';
import {voiceAssets} from '../voice-assets.mjs';
const item=id=>({type:'item',id}), ability=id=>({type:'ability',id});
const line=s=>s.dialogue?.lines?.[0];
const quiet=s=>{while(s.dialogue)advance(s);};
const base=(chapter,room,story,found=[],inventory=[])=>({...newGame(),chapter,room,story,found,inventory:[...inventory],acquired:[...inventory],dialogue:null,finished:false});
const factory=inventory=>base(5,'factory-basement',{workshop:{crossing:'vines',opening:true,companion:true,brotherLeft:true,panel:true,machineParts:['metal-cogwheel','drive-chain']}},[],inventory);
const castle=(room='six-boiler',more={})=>base(6,room,{castle:{gameplayVersion:2,kitchenOpen:true,retired:true,dogSecured:true,bathDone:true,caretakerOpen:true,tower:true,...more}},['ghost','undertaker','the-hollow-stag','banshee'],[]);
test('Gracie farewell and legacy in-progress dialogue use corrected name',()=>{
 const s=base(3,'under-bridge',{cathedral:{trollRevealed:true}},['zombie']);
 inspect(s,'troll','hand',ability('zombie'));
 assert(s.dialogue.lines.some(([who,text])=>who==='Troll'&&text.includes('Gracie')));
 assert(s.dialogue.lines.some(([who,text])=>who==='Lottie'&&text.includes('GRACIE?!')));
 s.dialogue.lines=s.dialogue.lines.map(([who,text])=>[who,text.replaceAll('Gracie','Gracy').replaceAll('GRACIE','GRACY')]);
 const loaded=readProgress(JSON.stringify(s));
 assert(loaded.dialogue.lines.some(([who,text])=>who==='Lottie'&&text.includes('GRACIE?!')));
});
test('all three corrected Gracie subtitles dispatch the original audio URL',async()=>{
 const plays=[];
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.Audio=class{constructor(url){this.src=url;}addEventListener(){}pause(){}removeAttribute(){}load(){}play(){plays.push(this.src);return Promise.resolve();}};
 const voice=await import('../voice.mjs?v=narrative-test');
 const rows=voiceAssets.filter(r=>/Gracy|GRACY/.test(r.text));
 assert.equal(rows.length,3);
 for(const r of rows){
  voice.syncDialogueVoice({lines:[[r.speaker,r.text.replaceAll('Gracy','Gracie').replaceAll('GRACY','GRACIE')]],index:0});
  assert.equal(plays.at(-1),r.file);
 }voice.clearDialogueVoice();
});
test('open gearbox directs selected parts to the gearbox rather than reopening it',()=>{
 const s=factory(['metal-cogwheel']);s.story.workshop.machineParts=['drive-chain'];
 inspect(s,'machine','hand',item('metal-cogwheel'));
 assert.deepEqual(line(s),['You','These parts belong inside the gearbox, not on the machine itself.']);
 assert(s.inventory.includes('metal-cogwheel'));
});
test('machine & hint distinguish missing, owned, and fitted crank',()=>{
 for(const [owned,installed,expected] of [[false,false,"I think he needs winding up, but I don't see a crank anywhere."],[true,false,"We have the crank! Let's see if it fits."],[false,true,"Now I can wind him up."]]){
  const s=factory(owned?['winding-crank']:[]);
  if(installed)s.story.workshop.machineParts.push('winding-crank');
  inspect(s,'machine','eye');assert.deepEqual(line(s),['You','Look at the size of that thing! Someone must have had a rather ambitious idea of what a wind-up toy should be.']);quiet(s);
  hint(s);assert.deepEqual(line(s),['Lottie',expected]);
 }
});
test('phase entry is discovery-gated and remembered even on empty-handed return and reload',()=>{
 let s=castle();
 inspect(s,'basement-wall','hand',ability('ghost'));assert.equal(s.room,'six-boiler');quiet(s);
 inspect(s,'basement-wall','hand',ability('undertaker'));assert.match(line(s)[1],/how am I supposed/);quiet(s);
 inspect(s,'basement-wall','hand',ability('ghost'));assert.equal(s.room,'six-storage');
 assert(travel(s,'six-boiler'));s=readProgress(JSON.stringify(s));
 inspect(s,'basement-wall','eye');assert.deepEqual(line(s),['You','The hidden storage room is just beyond this wall.']);quiet(s);
 inspect(s,'basement-wall','hand',ability('the-hollow-stag'));assert.equal(line(s)[0],'You');quiet(s);
 hint(s);assert.deepEqual(line(s),['Lottie','I need to find a garden key.']);quiet(s);
 inspect(s,'basement-wall','hand',ability('ghost'));assert.equal(s.room,'six-storage');
 const legacy=castle('six-boiler',{storageFound:true});legacy.acquired.push('six-rusted-key');
 const restored=readProgress(JSON.stringify(legacy));assert(restored.story.castle.storageVisited);
});
test('housekeeper door feedback distinguishes dog absent, inside, and secured',()=>{
 const s=castle('six-upper',{dogSecured:false,dogIn:false});
 s.inventory.push('six-bedroom-key');
 inspect(s,'housekeeper-door','hand',item('six-bedroom-key'));assert.equal(line(s)[1],'The bedroom is empty.');quiet(s);
 s.story.castle.dogIn=true;
 inspect(s,'housekeeper-door','hand',item('six-bedroom-key'));assert.equal(line(s)[1],"I'd better close the door. Dogs can hear everything!");quiet(s);
 inspect(s,'housekeeper-door','hand');assert(s.story.castle.dogSecured);quiet(s);
});
test('approved Ghost conversation branches by Banshee recruitment',()=>{
 for(const recruited of [false,true]){
  const s=castle('six-tower');s.found=s.found.filter(x=>x!=='ghost'&&(recruited||x!=='banshee'));
  inspect(s,'ghost','talk');assert.deepEqual(s.dialogue.lines,recruited?ghostDialogue:ghostDialogueWithoutBanshee);assert.equal(s.dialogue.lines.length,8);
 }
});
test('approved sister dialogue appears even without the dock visit',()=>{
 const s=base(3,'cathedral-interior',{cathedral:{}});
 inspect(s,'sister','talk');
 assert(s.dialogue.lines.some(([speaker,text])=>speaker==='Lottie'&&text.includes('I saw your brother fishing by the dock')));
});
