const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'runtime/music.js'), 'utf8');
function setup(storage = new Map(), webAudio = true) {
  const audio = [], gains = [], events = {};
  function node(tag, cls, text) {
    return { tag, cls, textContent: text || '', children: [], attributes: {}, style: {},
      appendChild(n) { this.children.push(n); return n; },
      setAttribute(k,v) { this.attributes[k]=v; },
      querySelector(q) { return this.children.find(n => '.'+n.cls === q); },
      addEventListener(k,f) { this[k]=f; } };
  }
  class Audio {
    constructor(src) { Object.assign(this,{src,paused:true,playCalls:0}); audio.push(this); }
    play() { this.playCalls++; this.paused=false; return Promise.resolve(); }
    pause() { this.paused=true; }
  }
  class AudioContext {
    constructor() { this.destination={}; this.state='suspended'; }
    createMediaElementSource() { return {connect(){}}; }
    createGain() { const gain={gain:{value:1},connect(){}}; gains.push(gain); return gain; }
    resume() {this.state='running'; return Promise.resolve();}
  }
  const panels = { which:'options', body:node('div'), node,
    button(text,click) { const b=node('button','',text); b.click=click; return b; },
    options() { this.body=node('div'); this.body.appendChild(node('section','traveler-detail')); } };
  const ctx = vm.createContext({ URL, Audio, AudioContext:webAudio?AudioContext:undefined,
    TravelerPanels:panels,
    document:{currentScript:{src:'https://example.test/route127/runtime/music.js?v=1'},addEventListener(k,f){events[k]=f;}},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
  });
  vm.runInContext(source,ctx);
  return { ctx, panels, audio, gains, events, storage, music:ctx.Route127Music };
}
const tick = () => new Promise(resolve => setImmediate(resolve));
test('both builds load the shared player once and asset exists',()=>{
  for (const build of ['devtest','playtest']) {
    const html=fs.readFileSync(path.join(root,build,'index.html'),'utf8');
    assert.equal((html.match(/\.\.\/runtime\/music\.js\?/g)||[]).length,1);
  }
  assert(fs.statSync(path.join(root,'assets/music/the-devils-mile.mp3')).size>1000000);
});
test('defaults, one looping media instance, gain, toggle and navigation',async()=>{
  const s=setup();
  assert.equal(s.music.getPreferences().enabled,true);
  assert.equal(s.music.getPreferences().volume,30);
  assert.equal(s.audio.length,0);
  s.events.click(); s.events.keydown(); s.events.touchend();
  await tick();
  const a=s.audio[0]; assert.equal(s.audio.length,1); assert.equal(a.playCalls,1);
  assert.equal(a.loop,true); assert.equal(a.paused,false); assert.equal(s.gains[0].gain.value,.3);
  s.panels.options(); s.panels.options(); s.panels.which='menu'; s.panels.options();
  assert.equal(s.audio.length,1); assert.equal(a.playCalls,1);
  assert.equal(s.panels.body.children[0].children.length,0);
  s.music.setVolume(73); assert.equal(s.gains[0].gain.value,.73);
  s.music.setEnabled(false); assert.equal(a.muted,true); assert.equal(a.paused,true);
  s.events.click(); assert.equal(a.playCalls,1);
  s.music.setEnabled(true); await tick(); assert.equal(a.paused,false);
  assert.equal(a.playCalls,2); assert.equal(s.gains[0].gain.value,.73);
  s.music.setVolume(0); assert.equal(a.muted,true);
  s.music.setVolume(100); assert.equal(a.muted,false); assert.equal(s.gains[0].gain.value,1);
});
test('options UI, independent saves, refresh persistence and native fallback',async()=>{
  const storage=new Map([['player-save','original']]);
  const s=setup(storage,false); s.panels.options();
  const group=s.panels.body.children[0].children[0];
  const [,toggle,label,slider]=group.children;
  assert.equal(toggle.textContent,'Music: ON'); assert.equal(slider.value,'30');
  s.events.click(); await tick();
  slider.value='44'; slider.input(); assert.equal(label.textContent,'Music Volume: 44%');
  assert.equal(s.audio[0].volume,.44);
  toggle.click(); assert.equal(toggle.textContent,'Music: OFF');
  storage.set('player-save','new snapshot');
  assert.equal(s.music.getPreferences().volume,44);
  const second=setup(storage,false); second.events.click();
  assert.equal(second.audio.length,0); assert.equal(second.music.getPreferences().enabled,false);
  assert.equal(second.music.getPreferences().volume,44);
  second.music.setEnabled(true); await tick(); assert.equal(second.audio[0].volume,.44);
  assert.equal(storage.get('player-save'),'new snapshot');
});
test('invalid stored preferences and blocked storage do not break game',()=>{
  const s=setup(new Map([['route127-music-preferences-v1','{"enabled":"no","volume":400}']]));
  assert.equal(s.music.getPreferences().enabled,true); assert.equal(s.music.getPreferences().volume,100);
  s.music.setVolume(-50); assert.equal(s.music.getPreferences().volume,0);
});
