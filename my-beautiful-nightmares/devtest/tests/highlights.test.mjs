import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { interactionHighlight, highlightMasks } from '../interaction-highlights.mjs';

test('hidden encounters and concealed items stay unlit in every chapter', () => {
  const hidden = {
    street:['shadow'], bedroom:['shelf','bed'], porch:['neighbor','elbow'], backyard:['soil'],
    'cemetery-entrance':['toe'], 'cottage-rear':['rib'], 'cottage-front':['porch'],
    mausoleum:['coffin','dark-floor'], meadow:['wolf','jaw'], casket:['remains'],
    'cathedral-exterior':['cathedral-soil'], sacristy:['web','sacristy-chest'],
    'moonlit-dock':['dock-water','dock-steps'], 'under-bridge':['troll'],
    'farm-barn':['silk'], 'farm-woods':['nest-mirror'], 'farm-basement':['bust'],
  };
  for (const [room, targets] of Object.entries(hidden)) {
    for (const target of targets) assert.deepEqual(interactionHighlight(room,target),{highlight:false,secret:true},target);
  }
});

test('reviewed scenes can reuse artwork or a traced mask and new targets default to unlit', () => {
  assert.deepEqual(interactionHighlight('study','chest-key').art,['chest-key']);
  assert.equal(interactionHighlight('living','book').mask,'book');
  assert.equal(interactionHighlight('farm-barn','wheelbarrow').highlight,true);
  assert.equal(interactionHighlight('bedroom','shelf',{dollRecruited:true}).highlight,true);
  assert.equal(interactionHighlight('living','future-target').highlight,false);
  assert.equal(interactionHighlight('future-room','future-target').highlight,false);
  for (const mask of Object.keys(highlightMasks)) {
    assert.ok(existsSync(new URL(`../art/highlights/${mask}.png`,import.meta.url)),mask);
  }
});

test('characters, doors, and scene exits stay unlit even after discovery', () => {
  const excluded = {
    study:['study-lottie','mumbles','study-door'],
    street:['lottie','shadow'], porch:['knock','neighbor'],
    'cemetery-entrance':['gate'], 'cottage-front':['cottage-door'],
    'cottage-interior':['undertaker'], meadow:['wolf'],
    'cathedral-interior':['sister'], 'cathedral-rooftop':['brother','gargoyle','roof-flight'],
    'moonlit-dock':['fisher'], 'aerial-lake':['bridge','return-roof'],
    'under-bridge':['troll','bridge-flight'],
    'farm-road':['scarecrow'], 'farm-porch':['gracie'], 'farm-backyard':['cellar'],
    'farm-woods':['woman','crow','distant-tower'], 'farm-tower':['tower'], 'farm-study':['witch'],
  };
  for (const [room, targets] of Object.entries(excluded)) {
    for (const target of targets) {
      assert.equal(interactionHighlight(room,target,{wolfRevealed:true,trollRevealed:true}).highlight,false,target);
    }
  }
  assert.deepEqual(interactionHighlight('farm-basement','bonnet').art,['farm-bonnet']);
});
