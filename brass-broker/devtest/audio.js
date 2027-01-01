/* Cogs & Coin soundtrack and event-scoped Foley. No gameplay save-state dependencies. */
(() => {
  'use strict';
  const KEY = 'llw.cogscoin.audio.v1';
  const tracks = {
    menu: {title:'The Curious Collector', url:'https://assets.lastlanternworkshop.com/cogs-and-coin/audio/470d56783569042bbd46ddae2b3bbe1bef40398ae3b989260cc1aee9599cac28/the-curious-collector.mp3'},
    'rusty-cog': {title:'Clockwork Alley', url:'https://assets.lastlanternworkshop.com/cogs-and-coin/audio/88a4a92225e79be8463b08b3fa7a2187d19eab9ff0d1f7744ae019f487dd0424/clockwork-alley.mp3'},
    'shop-2': {title:'Antique Curiosities', url:'https://assets.lastlanternworkshop.com/cogs-and-coin/audio/e41d99404c18a31182a41c8f205bfc96330c94b01f2542a3c4063f3c2770a389/antique-curiosities.mp3'},
    'shop-3': {title:'The Gilded Vault', url:'https://assets.lastlanternworkshop.com/cogs-and-coin/audio/1858b8af13a01786c0400d465fd7a739c3cb89f42a1e05fcd38ef22cc1dc9387/the-gilded-vault.mp3'},
    home: {title:'The Clockwork Evening', url:'https://assets.lastlanternworkshop.com/cogs-and-coin/audio/5626054db495f46c18aa4e7e8db95e8a1b976355ebbbdf4bf637fe7638435e0a/the-clockwork-evening.mp3'}
  };
  // Add explicit auction or workbench IDs here when their tracks are approved.
  const defaults={sound:true,music:30,effects:60,effectsEnabled:true};
  const bounded=(v,f)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(100,Math.round(v))):f;
  let prefs={...defaults};
  try {const a=JSON.parse(localStorage.getItem(KEY));if(a&&typeof a==='object')prefs={sound:typeof a.sound==='boolean'?a.sound:true,music:bounded(a.music,30),effects:bounded(a.effects,60),effectsEnabled:typeof a.effectsEnabled==='boolean'?a.effectsEnabled:true}}catch{}
  let target='menu',active=null,incoming=null,raf=0,serial=0,pending=false,starting=false,ctx=null,lastTick=0;
  const effects=new Set();
  const cueNames=new Set(['register','door','gavel','restore','appraisal','lock','newspaper','acquisition','journal','chest','book-open','book-close','outbid','train','bulk-crate','page-turn','bank-coins','seal','footsteps','envelope','auction-crowd','tool-clink','backroom-door','item-place','signature']);
  const cueQueue=[];let cueMedia=null;
  const effectsOn=()=>prefs.sound&&prefs.effectsEnabled&&prefs.effects>0;
  function stopCues(){cueQueue.length=0;if(cueMedia){const m=cueMedia;cueMedia=null;m.pause();m.removeAttribute('src');m.load()}}
  function nextCue(){
    if(cueMedia||!effectsOn()||!cueQueue.length)return;
    const cue=cueQueue.shift(),m=new Audio(new URL('./sfx/'+cue+'.mp3',document.baseURI).href);cueMedia=m;m.dataset.cogsCue=cue;m.preload='auto';m.volume=prefs.effects/100;
    const done=()=>{if(cueMedia!==m)return;cueMedia=null;m.removeAttribute('src');m.load();nextCue()};
    m.addEventListener('ended',done,{once:true});m.addEventListener('error',done,{once:true});
    try{void m.play().catch(done)}catch{done()}
  }
  function effect(...names){if(!effectsOn())return false;const valid=names.filter(n=>cueNames.has(n));if(!valid.length)return false;for(const name of valid){if(cueQueue.length<8)cueQueue.push(name)}nextCue();return true}

  const status=document.getElementById('audio-status');
  function currentTrack(){return tracks[target]||tracks['rusty-cog']}
  function note(){if(status)status.textContent=!prefs.sound?'Sound is off.':pending?'Music will start when you interact.':currentTrack().title}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch{}}
  function volume(slot,weight=slot?.weight??1){if(!slot)return;weight=Math.max(0,Math.min(1,weight));slot.weight=weight;slot.audio.volume=prefs.sound?prefs.music/100*weight:0;slot.audio.muted=!prefs.sound}
  function stop(slot){if(!slot)return;slot.audio.pause();slot.audio.removeAttribute('src');slot.audio.load()}
  function make(track){const audio=new Audio();audio.loop=true;audio.preload='auto';audio.src=track.url;audio.dataset.cogsTrack=track.title;return {audio,track,weight:0}}
  function cancelFade(){cancelAnimationFrame(raf);raf=0}
  function apply(){volume(active);volume(incoming);for(const m of effects){m.volume=prefs.effects/100;m.muted=!effectsOn()}if(cueMedia){cueMedia.volume=prefs.effects/100;cueMedia.muted=!effectsOn()}if(!effectsOn())stopCues();note()}
  async function playTarget(){
    if(!prefs.sound||starting)return;
    const track=currentTrack();
    if(active?.track.url===track.url&&!incoming){
      if(active.audio.paused){starting=true;const token=serial;try{await active.audio.play();if(token===serial){pending=false;apply()}}catch{if(token===serial)pending=true}finally{if(token===serial){starting=false;note()}}}
      return;
    }
    if(incoming?.track.url===track.url)return;
    const token=++serial;cancelFade();starting=true;stop(incoming);incoming=make(track);const next=incoming;volume(next,0);
    try{await next.audio.play()}catch{if(token===serial){starting=false;pending=true;stop(next);incoming=null;note()}return}
    if(token!==serial||!prefs.sound){stop(next);return}
    starting=false;pending=false;const old=active;const initial=old?.weight??1;
    if(!old){active=next;incoming=null;volume(active,1);note();return}
    const start=performance.now();
    const fade=now=>{if(token!==serial||!prefs.sound)return;const p=Math.max(0,Math.min(1,(now-start)/1050));volume(old,initial*(1-p));volume(next,p);if(p<1)raf=requestAnimationFrame(fade);else{stop(old);active=next;incoming=null;raf=0;note()}};
    raf=requestAnimationFrame(fade);note();
  }
  function location(id,fallback){const key=tracks[id]?id:tracks[fallback]?fallback:target;if(key===target){if(pending&&!starting)note();return}target=key;++serial;starting=false;cancelFade();if(incoming){stop(incoming);incoming=null}volume(active,1);note();void playTarget()}
  function tick(){
    if(!effectsOn()||performance.now()-lastTick<60)return;
    lastTick=performance.now();
    try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx??=new C();void ctx.resume().catch(()=>{});const n=Math.floor(ctx.sampleRate*.065),b=ctx.createBuffer(1,n,ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/(n*.16));const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=b;filter.type='bandpass';filter.frequency.value=1400;filter.Q.value=.9;gain.gain.value=.23*prefs.effects/100;src.connect(filter).connect(gain).connect(ctx.destination);src.start();}catch{}
  }
  function update(change,feedback=false){
    const old=prefs.sound;Object.assign(prefs,change);save();
    if(!prefs.sound){++serial;starting=false;cancelFade();if(incoming){stop(incoming);incoming=null}if(active){active.audio.pause();volume(active,1)}if(ctx?.state==='running')void ctx.suspend().catch(()=>{})}
    apply();syncControls();if(prefs.sound&&!old)void playTarget();else if(prefs.sound&&pending&&!starting)void playTarget();if(feedback)tick();
  }
  function registerEffect(media){effects.add(media);media.volume=prefs.effects/100;media.muted=!effectsOn()}
  const controls={sound:document.getElementById('sound-master'),music:document.getElementById('music-volume'),effects:document.getElementById('effects-volume'),effectsEnabled:document.getElementById('effects-enabled')};
  const dialog=document.getElementById('audio-dialog');
  function syncControls(){controls.sound.checked=prefs.sound;controls.music.value=prefs.music;controls.effects.value=prefs.effects;controls.effectsEnabled.checked=prefs.effectsEnabled;document.getElementById('music-value').textContent=prefs.music+'%';document.getElementById('effects-value').textContent=prefs.effects+'%';note()}
  controls.sound.addEventListener('change',()=>update({sound:controls.sound.checked},controls.sound.checked));
  controls.music.addEventListener('input',()=>update({music:Number(controls.music.value)}));
  controls.effectsEnabled.addEventListener('change',()=>update({effectsEnabled:controls.effectsEnabled.checked},controls.effectsEnabled.checked));
  controls.effects.addEventListener('input',()=>update({effects:Number(controls.effects.value)},true));
  document.querySelectorAll('[data-audio-options]').forEach(b=>b.addEventListener('click',()=>{syncControls();if(!dialog.open)dialog.showModal()}));
  document.getElementById('audio-close').addEventListener('click',()=>dialog.close());
  function retry(){if(prefs.sound&&(!active||active.audio.paused||pending)&&!starting)void playTarget()}
  document.addEventListener('pointerdown',retry,{passive:true});
  document.addEventListener('keydown',retry);
  window.CogsAudio={location,registerEffect,effect,stopCues,get cueMedia(){return cueMedia},get preferences(){return {...prefs}},get track(){return currentTrack().title},get media(){return active?.audio??incoming?.audio??null},get pending(){return pending}};
  syncControls();void playTarget();
})();
