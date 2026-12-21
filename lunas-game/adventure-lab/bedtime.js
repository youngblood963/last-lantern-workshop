(function(root){
'use strict';
const E=root.AdventureEngine;
const q=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function mount(host,d,options={}){
 const store=E.storage(d,options.store||localStorage,options.scope||'bedtime'),prefs=store.audio();
 const chs=E.chapters(d),chapterMode=chs.length>0,loaded=store.load();
 let finishTimer=0;let state=loaded||E.initial(d),range=state.range||{mode:'entire',start:'',end:''},journey=state.preference??E.SURPRISE,baseGraph=E.autoGraph(d,E.initial(d)),graph=E.routeGraph(d,E.autoGraph(d,state),journey,range.end),running=false,disposed=false,deadline=0,timer=0,fade=1,music=null,track='',musicCtx=null,musicGain=null,preloads=[],dark=false;
 const pm=E.map(d),asset=id=>d.assets[id]?.src||'',passage=()=>pm.get(state.passage);
 host.className='adventure-reader bedtime-reader theme-'+d.theme;
 const header=q('header',undefined,'reader-top'),brand=q('span','BEDTIME MODE','brand'),title=q('span',d.title,'project-name');
 header.append(brand,title);const exit=button('Exit Bedtime Mode',()=>options.onExit?.());header.append(exit);
 const scene=q('figure',undefined,'scene'),img=q('img');scene.append(img);
 const panel=q('section',undefined,'bed-panel'),h=q('h1',d.title),chapter=q('p','','bed-chapter'),status=q('p','','bed-status');status.setAttribute('role','status');
 const journeyBox=q('div',undefined,'bed-journey'),journeyTitle=q('h2','Choose Your Journey'),journeyLabel=q('label','Listening preference'),journeySelect=q('select'),journeyDesc=q('p','','bed-journey-description');
 journeySelect.setAttribute('aria-label','Choose Your Journey');journeySelect.append(new Option('Surprise Me',E.SURPRISE));
 const destinationOptions=E.destinationPreferences(d);
 for(const pref of destinationOptions){const option=new Option(pref.name,pref.id);option.disabled=!E.canFinish(d,E.initial(d),E.targetGraph(d,baseGraph,pref.id));if(option.disabled)option.textContent+=' — unavailable';journeySelect.append(option);}
 if(![...journeySelect.options].some(o=>o.value===journey)){const old=new Option('Saved preference unavailable',journey);old.disabled=true;journeySelect.append(old);}
 journeySelect.value=journey;
 journeySelect.onchange=()=>{const selected=journeySelect.value;if(selected===journey)return;if((state.history||state.finished||voice.active)&&!confirm('Changing the journey starts a new listening session. Continue?')){journeySelect.value=journey;return;}journey=selected;reset();};
 journeyLabel.append(journeySelect);journeyBox.append(journeyTitle,journeyLabel,journeyDesc);
 const rangeBox=q('div',undefined,'bed-journey chapter-scope'),scope=q('select'),from=q('select'),to=q('select'),scopeDesc=q('p','','bed-journey-description');
 function labeled(text,select){const l=q('label',text+' ');select.setAttribute('aria-label',text);l.append(select);return l;}
 for(const [value,label] of [['entire','Entire Adventure'],['continue','Continue Listening'],['chapter','Individual Chapter'],['range','Custom Chapter Range']])scope.append(new Option(label,value));
 for(const [i,c] of chs.entries()){from.append(new Option('Chapter '+(i+1)+' — '+c.title,c.id));to.append(new Option('Chapter '+(i+1)+' — '+c.title,c.id));}
 const scopeLabel=labeled('Listening scope',scope),fromLabel=labeled('Start chapter',from),toLabel=labeled('End chapter',to);
 scope.value=loaded&&chapterMode?'continue':'entire';if(chapterMode){from.value=range.start||chs[0].id;to.value=range.end||chs.at(-1).id;}
 rangeBox.append(q('h2','Chapter Selection'),scopeLabel,fromLabel,toLabel,scopeDesc);
 function updateScope(){if(!chapterMode)return;fromLabel.hidden=!['chapter','range'].includes(scope.value);toLabel.hidden=scope.value!=='range';for(const o of from.options)o.disabled=!store.checkpoint(o.value);for(const o of to.options)o.disabled=E.chapterIndex(d,o.value)<E.chapterIndex(d,from.value);if(E.chapterIndex(d,to.value)<E.chapterIndex(d,from.value))to.value=from.value;scopeDesc.textContent=scope.value==='continue'?'Resume the saved listening journey and its decisions.':scope.value==='entire'?'Begin at the first chapter.':'Later chapters unlock when a valid listening checkpoint is reached.';}
 let scopeDirty=false;scope.onchange=from.onchange=to.onchange=()=>{scopeDirty=true;updateScope();};updateScope();
 const actions=q('div',undefined,'bed-actions'),play=button('Play',()=>running?pause():start()),restart=button('Restart',()=>{if(confirm('Restart this listening session?'))reset();}),screen=button('Black screen',()=>setDark(true));
 actions.append(play,restart,screen);const controls=q('div',undefined,'bed-controls'),timerLabel=q('label','Sleep timer '),duration=q('select');duration.setAttribute('aria-label','Sleep timer');
 for(const m of [0,15,30,45,60])duration.append(new Option(m?m+' minutes':'Off',String(m)));
 const countdown=q('output','');timerLabel.append(duration,countdown);duration.onchange=()=>{deadline=Number(duration.value)?Date.now()+Number(duration.value)*60000:0;fade=1;applyVolume();};
 const musicToggle=button(prefs.enabled?'Music ON':'Music OFF',()=>{prefs.enabled=!prefs.enabled;store.setAudio(prefs);musicToggle.textContent=prefs.enabled?'Music ON':'Music OFF';musicToggle.setAttribute('aria-pressed',prefs.enabled);refreshMusic();});musicToggle.setAttribute('aria-pressed',prefs.enabled);
 controls.append(volume('Narration volume','narration',80),volume('Music volume','volume',30),musicToggle,timerLabel);
 const info=q('p','','bed-records'),note=q('p','Browser voice is a temporary prototype. Screen lock and background playback depend on your device and browser.','bed-note');
 panel.append(h,journeyBox);if(chapterMode)panel.append(rangeBox);panel.append(chapter,status,actions,controls,info,note);host.replaceChildren(header,scene,panel);
 const blackout=q('div',undefined,'bed-blackout');blackout.hidden=true;blackout.append(button('Return to controls',()=>setDark(false)));host.append(blackout);
 const voice=root.AdventureNarration.create({onPhase:(phase,wait)=>{if(d.pacing){state.audioPhase=phase;state.audioWait=wait;store.save(state);}},onEnd:next,onError:message=>{pause();status.textContent=message;},onStatus:message=>{status.textContent=message;}});
 function button(t,fn){const b=q('button',t);b.type='button';b.onclick=fn;return b;}
 function volume(label,key,def){const l=q('label',label+' '),slider=q('input'),output=q('output',(prefs[key]??def)+'%');slider.type='range';slider.min=0;slider.max=100;slider.value=prefs[key]??def;slider.setAttribute('aria-label',label);slider.oninput=()=>{prefs[key]=Number(slider.value);output.textContent=prefs[key]+'%';store.setAudio(prefs);applyVolume();};l.append(slider,output);return l;}
 function stopMusic(){if(music){music.pause();music.removeAttribute('src');music.load();}if(musicCtx)musicCtx.close().catch(()=>{});music=null;musicCtx=null;musicGain=null;track='';}
 function applyVolume(){voice.setVolume((prefs.narration??80)/100*fade);if(music){const v=prefs.enabled?prefs.volume/100*fade:0;if(musicGain)musicGain.gain.value=v;else music.volume=v;music.muted=!prefs.enabled;}}
 function refreshMusic(){const url=asset(passage().audio||d.music);if(!url||!prefs.enabled){stopMusic();return;}if(track!==url){stopMusic();track=url;music=new Audio(url);music.loop=true;try{const C=root.AudioContext||root.webkitAudioContext;if(C&&(url.startsWith('data:')||new URL(url,location.href).origin===location.origin)){musicCtx=new C();const src=musicCtx.createMediaElementSource(music);musicGain=musicCtx.createGain();src.connect(musicGain);musicGain.connect(musicCtx.destination);}}catch{musicGain=null;}}applyVolume();if(running){musicCtx?.resume().catch(()=>{});music.play().catch(()=>{});}else music.pause();}
 function preload(){for(const a of preloads){a.removeAttribute('src');a.load();}preloads=[];for(const c of E.autoCandidates(d,state,graph).slice(0,4)){const ns=E.advance(d,state,c.index),p=pm.get(ns.passage),url=asset(E.narration(p,ns));if(url){const a=new Audio();a.preload='auto';a.src=url;preloads.push(a);}}}
 function draw(){const p=passage();const pref=E.preference(d,journey);
 journeySelect.value=journey;journeySelect.disabled=running;scope.disabled=running;from.disabled=running;to.disabled=running;updateScope();journeyDesc.textContent=journey===E.SURPRISE?'Let the story choose its own direction.':pref?.category==='destination'?pref.description:'This saved preference is no longer available. Choose another journey to restart.';
 if(!running&&!E.canFinish(d,state,graph)&&!state.finished)journeyDesc.textContent+=' No compatible route from this saved passage. Restart or choose another journey.';const url=asset(p.art||d.cover);if(url){img.src=url;img.alt=p.title;scene.hidden=false;}else scene.hidden=true;chapter.textContent=chapterMode?E.chapterLabel(d,p)+' · '+p.title:p.title;info.textContent=chapterMode?store.chapterCompletions().length+' / '+chs.length+' chapters listened · '+store.endings().length+' endings discovered':store.completed()+' completed listening sessions · '+store.endings().length+' / '+d.passages.filter(p=>p.ending).length+' listening endings';play.textContent=state.finished||state.chapterFinished?'Play again':running?'Pause':'Play';play.setAttribute('aria-pressed',running);if(state.chapterFinished)status.textContent='Chapter '+(E.chapterIndex(d,p.chapter)+1)+' complete · '+(E.chapterTerminal(d,p)?'Next chapter not yet available.':'Listening selection complete.');else if(state.finished)status.textContent=p.ending&&E.compatible(d,journey,p.ending.id)?'Story complete · '+p.ending.title:'Saved journey no longer matches an available destination. Choose another journey or restart.';else if(!running)status.textContent=state.history?'Ready to resume this passage':'Ready to listen';if(navigator.mediaSession){try{navigator.mediaSession.metadata=new MediaMetadata({title:p.title,artist:d.title,album:'Last Lantern Workshop'});navigator.mediaSession.playbackState=running?'playing':'paused';}catch{}}}
 function read(){if(!running||disposed)return;draw();applyVolume();refreshMusic();preload();voice.play(d,passage(),state);}
 function start(){if(disposed||running||finishTimer)return;
 if(chapterMode){
  if(scope.value!=='continue'){
   const requested=scope.value==='entire'?{mode:'entire',start:'',end:''}:{mode:scope.value,start:from.value,end:scope.value==='chapter'?from.value:to.value};
   if(requested.start&&!store.checkpoint(requested.start)){status.textContent='That chapter needs a valid listening checkpoint. Listen to the earlier chapters first.';return;}
   if(scopeDirty||JSON.stringify(requested)!==JSON.stringify(range)||state.chapterFinished||state.finished){
    if((state.history||state.finished||state.chapterFinished)&&!confirm('Start this listening selection? Later chapter checkpoints will be replaced.'))return;
    range=requested;scopeDirty=false;reset(false);
   }
  }else if(state.chapterFinished&&!state.finished&&passage().choices.length){state.chapterFinished=false;range={mode:'entire',start:'',end:''};state.range=range;graph=E.routeGraph(d,E.autoGraph(d,state),journey);}
  else if(state.chapterFinished||state.finished){reset(false);}
 }else if(state.finished){reset(false);}
if(!baseGraph.states.has(baseGraph.key(state))||!E.canFinish(d,state,graph)){status.textContent='No compatible route to the selected destination. Choose another journey or restart from the beginning; your preference has not been changed.';return;}state.preference=journey;if(chapterMode)state.range=range;store.save(state);if(Number(duration.value)&&!deadline)deadline=Date.now()+Number(duration.value)*60000;running=true;fade=1;draw();applyVolume();refreshMusic();if(!voice.resume())read();}
 function pause(){running=false;voice.pause();music?.pause();store.save(state);draw();}
 function next(){if(!running||disposed)return;const p=passage();
 if(chapterMode&&E.boundary(d,p)){store.completeChapter(p.chapter);if(!p.ending&&(E.chapterTerminal(d,p)||range.end===p.chapter)){state.chapterFinished=true;store.save(state);running=false;deadline=0;stopMusic();draw();return;}}
 if(p.ending){if(!E.compatible(d,journey,p.ending.id)){pause();status.textContent='This ending is incompatible with your selected journey. Restart or choose another preference.';return;}store.finish(state,p.ending.id);running=false;deadline=0;stopMusic();if(d.pacing?.final){status.textContent='A moment of quiet';play.disabled=true;finishTimer=setTimeout(()=>{finishTimer=0;if(!disposed){play.disabled=false;draw();}},d.pacing.final);}else draw();return;}
 const index=E.autoSelect(d,state,graph);if(index===null){pause();status.textContent='Listening stopped safely: no remaining compatible route. Restart or choose another journey.';return;}
 state=E.advance(d,state,index);if(d.pacing)state.audioWait=root.AdventureNarration.gap(d,p,passage(),'bedtime');store.save(state);read();}
 function reset(paint=true){clearTimeout(finishTimer);finishTimer=0;play.disabled=false;voice.stop();running=false;deadline=0;fade=1;stopMusic();const checkpoint=chapterMode&&range.start?store.checkpoint(range.start):E.initial(d);if(!checkpoint){status.textContent='No saved checkpoint for this chapter.';return;}if(chapterMode)store.resetChapters(range.start||chs[0].id);state={...checkpoint,preference:journey,...(chapterMode?{range:range}:{})};graph=E.routeGraph(d,E.autoGraph(d,state),journey,range.end);store.save(state);if(paint)draw();}
 function setDark(v){dark=v;blackout.hidden=!v;if(v)blackout.querySelector('button').focus();else screen.focus();}
 function tick(){if(!deadline)return;const remaining=deadline-Date.now();countdown.textContent=remaining>0?Math.ceil(remaining/60000)+' min left':'';if(remaining<=0){deadline=0;fade=0;applyVolume();if(voice.tts)voice.stop();pause();status.textContent='Sleep timer ended. Press Play to resume.';return;}if(remaining<5000){fade=remaining/5000;applyVolume();}}
 timer=setInterval(tick,200);
 if(navigator.mediaSession)for(const [action,fn] of [['play',start],['pause',pause],['stop',pause]])try{navigator.mediaSession.setActionHandler(action,fn);}catch{}
 draw();return {destroy(){disposed=true;clearInterval(timer);clearTimeout(finishTimer);voice.stop();stopMusic();for(const a of preloads){a.removeAttribute('src');a.load();}if(navigator.mediaSession){for(const action of ['play','pause','stop'])try{navigator.mediaSession.setActionHandler(action,null);}catch{}try{navigator.mediaSession.metadata=null;navigator.mediaSession.playbackState='none';}catch{}}host.replaceChildren();}};
}
root.AdventureBedtime={mount};
})(globalThis);
