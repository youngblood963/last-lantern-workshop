import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGame,interaction,inspect} from '../world.mjs';
import {interactionHighlight} from '../interaction-highlights.mjs';
let n=0;
const reload=()=>import('../highlight-preference.mjs?test='+ ++n);
test('new, legacy and invalid preferences default OFF; choice persists across instances',async()=>{
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 let p=await reload();assert.equal(p.interactionHighlightsEnabled(),false);
 p.setInteractionHighlightsEnabled(true);assert.equal(storage.get(p.highlightPreferenceKey),'on');
 p=await reload();assert.equal(p.interactionHighlightsEnabled(),true);
 assert.equal(p.interactionHighlightsActive({suppressed:true}),false);
 assert.equal(p.interactionHighlightsEnabled(),true);assert.equal(storage.get(p.highlightPreferenceKey),'on');
 p.setInteractionHighlightsEnabled(false);p=await reload();assert.equal(p.interactionHighlightsEnabled(),false);
 storage.set(p.highlightPreferenceKey,'unknown');p=await reload();assert.equal(p.interactionHighlightsEnabled(),false);
 delete globalThis.localStorage;
});
test('blocked browser storage defaults OFF and supports a session preference',async()=>{
 globalThis.localStorage={getItem:()=>{throw Error('blocked')},setItem:()=>{throw Error('blocked')}};
 const p=await reload();assert.equal(p.interactionHighlightsEnabled(),false);p.setInteractionHighlightsEnabled(true);assert.equal(p.interactionHighlightsEnabled(),true);p.setInteractionHighlightsEnabled(false);assert.equal(p.interactionHighlightsEnabled(),false);
 delete globalThis.localStorage;
});
test('presentation preference does not affect interaction registrations or pickup mechanics',async()=>{
 const p=await reload(), state={...newGame(),room:'bedroom',intro:true};
 const before=structuredClone(state);
 const inspectFlashlight=enabled=>{p.setInteractionHighlightsEnabled(enabled);const s=structuredClone(state);const action=interaction(s,'flashlight','hand');inspect(s,'flashlight','hand');return {action,s};};
 assert.deepEqual(inspectFlashlight(false),inspectFlashlight(true));
 assert.deepEqual(state,before);
 for(const [room,id] of [['street','shadow'],['bedroom','bed'],['mausoleum','dark-floor'],['sacristy','web'],['farm-barn','silk'],['farm-woods','nest-mirror']]) assert.equal(interactionHighlight(room,id).highlight,false);
});
test('no visual gate alters hotspot registration; presentation and Easter egg are explicitly guarded',()=>{
 const app=fs.readFileSync(new URL('../app.mjs',import.meta.url),'utf8');
 const css=fs.readFileSync(new URL('../style.css',import.meta.url),'utf8');
 assert.match(app,/if \(!interactionHighlightsActive\(\)\) return;/);
 assert.match(app,/stage\.append\(node\);\n\}/);
 assert.match(app,/cue\.highlight && !cue\.secret/);
 assert.match(app,/abomination','forge-plaque','basement-wall'\]\.includes\(target\.id\)/);
 assert.match(css,/\.interaction-highlights-on \.interaction-lit/);
 assert.doesNotMatch(css,/\.interaction-highlights-on \.five-gearbox-target:hover/);
 assert.doesNotMatch(css,/\.interaction-highlights-on \.five-flight-target/);
});
