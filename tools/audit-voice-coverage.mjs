#!/usr/bin/env node
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const inventory = JSON.parse(fs.readFileSync(path.join(root, 'docs/audio-archive/voice-recovery/dialogue-inventory.json'), 'utf8'));
const manifestText = fs.readFileSync(path.join(root, 'my-beautiful-nightmares/devtest/voice-assets.mjs'), 'utf8');
const manifestJson = manifestText.slice(manifestText.indexOf('['), manifestText.lastIndexOf(';')).trim();
const manifest = JSON.parse(manifestJson);
const errors = [];
const recasts=["old-woman-final-batch-two","original-gargoyle-final-batch-three"].map(d=>JSON.parse(fs.readFileSync(path.join(root,"docs/audio-archive",d,"manifest.json"),"utf8")));
const mapping = new Map();
for (const asset of manifest) {
  const key = `${asset.speaker}\0${asset.text}`;
  if (mapping.has(key)) errors.push(`duplicate exact dialogue mapping: ${asset.speaker}: ${asset.text}`);
  mapping.set(key, asset);
}
const game='my-beautiful-nightmares/devtest';
const chapterTwo=JSON.parse(fs.readFileSync(path.join(root,game,'CHAPTER-TWO-VOICE-LEDGER.json'),'utf8'));
const retired=JSON.parse(fs.readFileSync(path.join(root,'docs/mbn-artistic-playthrough/final-audio-manifest.json'),'utf8')).retiredDialogue??[];
for(const r of [...chapterTwo.recordings,chapterTwo.storageRecording]){
  const a=mapping.get(`${r.speaker}\0${r.text}`);
  const file=path.join(root,game,r.file);
  const expected=`https://assets.lastlanternworkshop.com/my-beautiful-nightmares/voice/${r.sha256}/${path.basename(r.file)}?v=chapter-two-release-2`;
  if(!a||a.file!==expected||r.r2Url!==expected||a.generationId!==r.chosenGeneration||a.voiceId!==r.voiceId||!fs.existsSync(file)||createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==r.sha256) errors.push(`new recording mismatch: ${r.text}`);
}
function sourceContains(file, text) {
  try { return fs.readFileSync(path.join(root, file), 'utf8').includes(text); }
  catch { return false; }
}
for (const item of inventory.recovered) {
  const key = `${item.speaker}\0${item.text}`;
  const asset = mapping.get(key);
  const recast=recasts.find(m=>m.retiredMappings.some(r=>r.speaker===item.speaker&&r.text===item.text));
  const replaced=recast?.retiredMappings.find(r=>r.speaker===item.speaker&&r.text===item.text);
  if(replaced){
    if(replaced.generationId!==item.generationId||replaced.voiceId!==item.voiceId||replaced.file!==item.r2Url) errors.push(`retired archive mismatch: ${item.text}`);
    if(!fs.existsSync(path.join(root,item.originalPath))||!fs.existsSync(path.join(root,item.productionPath))) errors.push(`retired archive file missing: ${item.text}`);
    const replacement=recast.recordings.find(r=>r.speaker===item.speaker&&r.text===item.text);
    if(replacement){
      if(!asset||asset.voiceId!==recast.voiceId||asset.generationId!==replacement.generationId||asset.file!==replacement.r2Url||!sourceContains(item.sourceFile,item.text)) errors.push(`authorized recast mapping mismatch: ${item.text}`);
    }else if(asset) errors.push(`superseded mapping still active: ${item.text}`);
    continue;
  }
  const updated=chapterTwo.recordings.find(r=>r.speaker===item.speaker&&r.text===item.text&&r.priorMapping);
  if(updated){
    const old=updated.priorMapping;
    if(old.generationId!==item.generationId||old.voiceId!==item.voiceId||old.file!==item.r2Url||!fs.existsSync(path.join(root,item.originalPath))||!fs.existsSync(path.join(root,item.productionPath))) errors.push(`replacement archive mismatch: ${item.text}`);
    continue;
  }
  // Owner-approved subtitle spelling correction; the archived recording and its exact
  // registry key remain unchanged. The narrative regression verifies the live alias.
  const displayText = item.speaker === 'Troll' && item.text === 'You heading up the road? Say hi to Gracy for me!'
    ? 'You heading up the road? Say hi to Gracie for me!' : item.text;
  if (!sourceContains(item.sourceFile, displayText) && !(retired.some(r=>r.speaker===item.speaker&&r.dialogue===item.text)&&asset?.legacySaveOnly)) errors.push(`source line changed or missing: ${item.speaker}: ${displayText}`);
  if (!asset) errors.push(`recovered line is unregistered: ${item.speaker}: ${item.text}`);
  else {
    if (asset.generationId !== item.generationId || asset.voiceId !== item.voiceId) errors.push(`history/voice mismatch: ${item.speaker}: ${item.text}`);
    if (asset.file !== item.r2Url) errors.push(`R2 URL mismatch: ${item.speaker}: ${item.text}`);
    if (!/^https:\/\/assets\.lastlanternworkshop\.com\/my-beautiful-nightmares\/voice\/[a-f0-9]{64}\//.test(asset.file)) errors.push(`invalid production R2 URL: ${asset.file}`);
    if (!fs.existsSync(path.join(root, item.productionPath))) errors.push(`production audio missing: ${item.productionPath}`);
    if (!fs.existsSync(path.join(root, item.originalPath))) errors.push(`original generation audio missing: ${item.originalPath}`);
  }
}
for (const item of inventory.unrecovered) {
  if (!sourceContains(item.sourceFile, item.text)) errors.push(`known-gap source text changed or missing: ${item.speaker}: ${item.text}`);
  if (mapping.has(`${item.speaker}\0${item.text}`)) errors.push(`unrecovered line has been mapped to an unverified recording: ${item.speaker}: ${item.text}`);
}
const byCharacter = new Map();
for (const item of inventory.recovered) {
  const row = byCharacter.get(item.character) ?? {expected:0,recovered:0,registered:0};
  row.expected++; row.recovered++;
  if (mapping.has(`${item.speaker}\0${item.text}`)) row.registered++;
  byCharacter.set(item.character,row);
}
for (const item of inventory.unrecovered) {
  const row = byCharacter.get(item.speaker) ?? {expected:0,recovered:0,registered:0};
  row.expected++;
  byCharacter.set(item.speaker,row);
}
console.log('Voice recovery dialogue audit');
console.log(`Recovered archive entries: ${inventory.recovered.length}; registered: ${inventory.recovered.filter(x=>mapping.has(`${x.speaker}\0${x.text}`)).length}`);
console.log(`Known unrecovered source lines: ${inventory.unrecovered.length}`);
for (const [character,row] of [...byCharacter].sort(([a],[b])=>a.localeCompare(b))) console.log(`- ${character}: expected ${row.expected}, recovered ${row.recovered}, mapped ${row.registered}`);
for (const item of inventory.unrecovered) console.log(`MISSING RECORDING | ${item.speaker} | ${item.sourceFile} | no generation history ID | ${item.text}`);
for (const error of errors) console.error(`ERROR | ${error}`);
if (errors.length) process.exitCode = 1;
