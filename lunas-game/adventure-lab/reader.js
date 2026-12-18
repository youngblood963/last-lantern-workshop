(function(root){
'use strict';
const E=root.AdventureEngine, q=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function format(el,text){for(const paragraph of String(text||'').split(/\n\s*\n/)){const p=q('p');for(const part of paragraph.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)){if(part.startsWith('**')&&part.endsWith('**'))p.append(q('strong',part.slice(2,-2)));else if(part.startsWith('*')&&part.endsWith('*'))p.append(q('em',part.slice(1,-1)));else p.append(document.createTextNode(part));}el.append(p);}}
function mount(host,d,options={}){
 const errors=E.validate(d).filter(i=>i.level==='error');if(errors.length)throw Error(errors.map(i=>i.message).join('\n'));
 const store=E.storage(d,options.store||localStorage,options.scope||'reader');
 let state=options.state||null, prefs=store.audio(), media=null,ctx=null,gain=null,track='',disposed=false;
 host.className='adventure-reader theme-'+d.theme;
 function audio(src){if(disposed||!prefs.enabled||!src)return;if(track!==src){stop();track=src;media=new Audio(src);media.loop=true;try{const C=root.AudioContext||root.webkitAudioContext;if(C){ctx=new C();const source=ctx.createMediaElementSource(media);gain=ctx.createGain();source.connect(gain);gain.connect(ctx.destination);}}catch{gain=null;}}apply();ctx?.resume().catch(()=>{});if(media.paused)media.play().catch(()=>{});}
 function stop(){if(media){media.pause();media.removeAttribute('src');media.load();}if(ctx)ctx.close().catch(()=>{});media=null;ctx=null;gain=null;track='';}
 function apply(){if(media){if(gain)gain.gain.value=prefs.enabled?prefs.volume/100:0;else media.volume=prefs.volume/100;media.muted=!prefs.enabled;if(!prefs.enabled)media.pause();}}
 const src=id=>d.assets[id]?.src||'';
 const currentTrack=()=>src(state?E.map(d).get(state.passage)?.audio||d.music:d.music);
 function refreshAudio(){const url=currentTrack();if(!url){stop();return;}audio(url);}
 function button(text,fn,cls=''){const b=q('button',text,cls);b.type='button';b.addEventListener('click',fn);return b;}
 function save(){store.save(state);const p=E.map(d).get(state.passage);if(p.ending)store.discover(p.ending.id);}
 function start(s){state=s;save();render();refreshAudio();}
 function render(){host.replaceChildren();const header=q('header',undefined,'reader-top');header.append(q('span','LAST LANTERN WORKSHOP™','brand'),q('span',d.title,'project-name'));
 const settings=q('details',undefined,'audio-options');settings.append(q('summary','Audio'));const label=q('label','Music: ');const toggle=button(prefs.enabled?'ON':'OFF',()=>{prefs.enabled=!prefs.enabled;store.setAudio(prefs);toggle.textContent=prefs.enabled?'ON':'OFF';toggle.setAttribute('aria-pressed',prefs.enabled);apply();if(prefs.enabled)refreshAudio();});toggle.setAttribute('aria-pressed',prefs.enabled);label.append(toggle);const vol=q('label','Music volume ');const slider=q('input');slider.type='range';slider.min=0;slider.max=100;slider.value=prefs.volume;slider.setAttribute('aria-label','Music volume');const value=q('output',prefs.volume+'%');slider.oninput=()=>{prefs.volume=Number(slider.value);store.setAudio(prefs);apply();value.textContent=prefs.volume+'%';};vol.append(slider,value);settings.append(label,vol);header.append(settings);host.append(header);
 const p=state?E.map(d).get(state.passage):null,art=src(p?p.art:d.cover);
 if(art){const figure=q('figure',undefined,'scene');const img=q('img');img.src=art;img.alt=p?p.title:d.title;img.onerror=()=>{figure.replaceChildren(q('div','Illustration unavailable','art-fallback'));};figure.append(img);host.append(figure);}
 const main=q('section',undefined,'story');main.append(q('div',p?(p.ending?'ENDING':'THE STORY'):'INTERACTIVE ADVENTURE','eyebrow'),q('h1',p?p.title:d.title));
 if(!p){main.append(q('p',d.description),q('p','By '+d.author,'byline'));const saved=store.load();if(saved)main.append(button('Continue Adventure',()=>start(saved),'primary'));main.append(button(saved?'Restart Adventure':'Begin Adventure',()=>{if(!saved||confirm('Start this adventure again? Discovered endings are retained.'))start(E.initial(d));},'primary'));}else{const prose=q('div',undefined,'prose');format(prose,E.narrative(p,state));main.append(prose);if(p.ending){main.append(q('h2',p.ending.title,'ending-title'),button('Play Again',()=>start(E.initial(d)),'primary'),button('Return to Cover',()=>{state=null;render();stop();}));}else{const choices=q('div',undefined,'choices');for(const c of E.available(p,state)){const index=p.choices.indexOf(c);choices.append(button(c.label,()=>{state=E.advance(d,state,index);save();render();refreshAudio();host.scrollIntoView({block:'start',behavior:'smooth'});}));}if(!choices.children.length)choices.append(q('p','This path has no available choices. Restart to try a different decision.'));main.append(choices);main.append(button('Restart Adventure',()=>{if(confirm('Restart? Discovered endings are retained.'))start(E.initial(d));},'quiet'));}}
 const records=q('footer',undefined,'records');const discovered=store.endings();records.append(q('span',discovered.length+' / '+d.passages.filter(p=>p.ending).length+' endings discovered'));if(discovered.length){const details=q('details');details.append(q('summary','Discovered endings'));for(const p of d.passages.filter(p=>p.ending&&discovered.includes(p.ending.id)))details.append(q('p',p.ending.title));records.append(details);}main.append(records);host.append(main);}
 const gesture=()=>refreshAudio();host.addEventListener('click',gesture,true);host.addEventListener('keydown',gesture,true);render();
 return {destroy(){disposed=true;stop();host.removeEventListener('click',gesture,true);host.removeEventListener('keydown',gesture,true);host.replaceChildren();}};
}
root.AdventureReader={mount,format};
})(globalThis);
