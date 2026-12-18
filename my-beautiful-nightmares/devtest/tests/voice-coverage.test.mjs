import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
test('all recovered dialogue has exact source and R2 mappings; remaining gaps stay explicit', () => {
  const inv=JSON.parse(fs.readFileSync(path.join(root,'docs/audio-archive/voice-recovery/dialogue-inventory.json'),'utf8'));
  const manifestText=fs.readFileSync(path.join(root,'my-beautiful-nightmares/devtest/voice-assets.mjs'),'utf8');
  const manifest=JSON.parse(manifestText.slice(manifestText.indexOf('['),manifestText.lastIndexOf(';')).trim());
  const map=new Map(manifest.map(x=>[`${x.speaker}\0${x.text}`,x]));
  const recasts=['old-woman-final-batch-two','original-gargoyle-final-batch-three'].map(d=>JSON.parse(fs.readFileSync(path.join(root,'docs/audio-archive',d,'manifest.json'),'utf8')));
  const chapterTwo=JSON.parse(fs.readFileSync(path.join(root,'my-beautiful-nightmares/devtest/CHAPTER-TWO-VOICE-LEDGER.json'),'utf8'));
  assert.equal(inv.recovered.length,78);
  assert.equal(inv.unrecovered.length,0);
  for(const x of inv.recovered) {
    const a=map.get(`${x.speaker}\0${x.text}`);
    const recast=recasts.find(m=>m.retiredMappings.some(r=>r.speaker===x.speaker&&r.text===x.text));
    const replaced=recast?.retiredMappings.find(r=>r.speaker===x.speaker&&r.text===x.text);
    if(replaced){
      assert.equal(replaced.generationId,x.generationId);
      assert.equal(replaced.voiceId,x.voiceId);
      assert.equal(replaced.file,x.r2Url);
      assert.ok(fs.existsSync(path.join(root,x.originalPath)));
      assert.ok(fs.existsSync(path.join(root,x.productionPath)));
      const replacement=recast.recordings.find(r=>r.speaker===x.speaker&&r.text===x.text);
      if(replacement){assert.equal(a.voiceId,recast.voiceId);assert.equal(a.generationId,replacement.generationId);assert.equal(a.file,replacement.r2Url);assert.ok(fs.readFileSync(path.join(root,x.sourceFile),'utf8').includes(x.text));}
      else assert.equal(a,undefined,'superseded original must not be an active mapping');
      continue;
    }
    const replacement=chapterTwo.recordings.find(r=>r.speaker===x.speaker&&r.text===x.text&&r.priorMapping);
    if(replacement){
      assert.equal(replacement.priorMapping.generationId,x.generationId);
      assert.equal(replacement.priorMapping.voiceId,x.voiceId);
      assert.equal(replacement.priorMapping.file,x.r2Url);
      assert.ok(fs.existsSync(path.join(root,x.originalPath)));
      assert.ok(fs.existsSync(path.join(root,x.productionPath)));
      assert.equal(a.voiceId,replacement.voiceId);assert.equal(a.generationId,replacement.chosenGeneration);assert.equal(a.file,'./'+replacement.file);
      continue;
    }
    assert.ok(a, `missing mapping: ${x.speaker}: ${x.text}`);
    assert.equal(a.generationId,x.generationId);
    assert.equal(a.voiceId,x.voiceId);
    assert.equal(a.file,x.r2Url);
    assert.ok(fs.existsSync(path.join(root,x.originalPath)));
    assert.ok(fs.existsSync(path.join(root,x.productionPath)));
    // The approved spelling correction retains the original archive recording and mapping.
    const displayText=x.speaker==='Troll'&&x.text==='You heading up the road? Say hi to Gracy for me!'
      ? 'You heading up the road? Say hi to Gracie for me!' : x.text;
    const retired=JSON.parse(fs.readFileSync(path.join(root,'docs/mbn-artistic-playthrough/final-audio-manifest.json'),'utf8')).retiredDialogue??[];
    assert.ok(fs.readFileSync(path.join(root,x.sourceFile),'utf8').includes(displayText)||retired.some(r=>r.dialogue===displayText&&r.speaker===x.speaker),displayText);
  }
  for(const x of inv.unrecovered) {
    assert.ok(fs.readFileSync(path.join(root,x.sourceFile),'utf8').includes(x.text));
    assert.equal(map.has(`${x.speaker}\0${x.text}`),false);
  }
  assert.ok(manifest.some(x=>x.speaker==='Lottie'));
  assert.ok(manifest.some(x=>x.speaker==='Neighbor'));
});
