import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chapterIllustration,chapterIllustrations,musicIllustration} from '../chapter-illustrations.mjs';
import {replayOptions} from '../postgame.mjs';
import {musicLibraryTracks} from '../audio.mjs';
test('all seven chapter titles have unique illustrations and match replay/music ordering',()=>{
 assert.equal(chapterIllustrations.length,7);
 assert.equal(new Set(chapterIllustrations).size,7);
 for(let i=0;i<7;i++){
  assert.match(chapterIllustration(i),/^chapter-title-/);
  assert.equal(musicIllustration(i,musicLibraryTracks[i][1]),chapterIllustration(i));
  assert.ok(replayOptions[i]);
 }
 for(let i=7;i<musicLibraryTracks.length;i++){
  assert.equal(chapterIllustration(i),null);
  assert.equal(musicIllustration(i,musicLibraryTracks[i][1]),musicLibraryTracks[i][1]);
 }
});
