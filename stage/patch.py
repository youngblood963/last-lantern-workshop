from pathlib import Path
app=Path('stage/app')
p=app/'engine.js';s=p.read_text()
s=s.replace("if(i===0&&c.entry!==d.start)", "if(c.announcement!==undefined){if(!obj(c.announcement)||typeof c.announcement.text!=='string'||!c.announcement.text.trim()||!c.announcement.asset)error('announcement','Invalid chapter announcement: '+c.id);else ref(c.announcement.asset,'audio',null);}\n  if(i===0&&c.entry!==d.start)")
s=s.replace(" const conditions=(list,p,effect=false)=>{", """ if(d.pacing!==undefined){const keys=['automatic','decision','chapter','afterTitle','final'];if(!obj(d.pacing))error('pacing','Pacing must be an object.');else{for(const k of keys)if(own(d.pacing,k)&&(!Number.isInteger(d.pacing[k])||d.pacing[k]<0||d.pacing[k]>30000))error('pacing','Invalid gap: '+k);if(d.pacing.transitions!==undefined&&(!obj(d.pacing.transitions)||Object.entries(d.pacing.transitions).some(([key,v])=>{const [a,b,...rest]=key.split('>');return rest.length||!pm0.has(a)||!pm0.get(a)?.choices?.some(c=>c.to===b)||!Number.isInteger(v)||v<0||v>30000;})))error('pacing','Invalid transition override.');}}
 const conditions=(list,p,effect=false)=>{""")
s=s.replace("...(s.chapterFinished===true?{chapterFinished:true}:{})};};", "...(s.chapterFinished===true?{chapterFinished:true}:{}),...(['title','afterTitle','story'].includes(s.audioPhase)?{audioPhase:s.audioPhase}:{}),...(Number.isInteger(s.audioWait)&&s.audioWait>0&&s.audioWait<=30000?{audioWait:s.audioWait}:{})};};")
p.write_text(s)
p=app/'narration.js';s=p.read_text().replace('function create({','function createRaw({',1).replace('function play(d,p,s){stop();','function play(d,p,s,opts={}){stop();',1)
s=s.replace("const fallback=()=>{if(t!==token||audio!==a)return;","const fallback=()=>{if(t!==token||audio!==a)return;if(opts.skipFallback){stop();onError('Announcement unavailable');return;}")
s=s.replace("  startSpeech(d,p,s,t);\n }","  if(opts.skipFallback){stop();onError('Announcement unavailable');return;}startSpeech(d,p,s,t);\n }",1)
s=s.replace("root.AdventureNarration={create};", """const gap=(d,from,to,mode)=>{const cfg=d.pacing;if(!cfg)return 0;if(from.chapter!==to.chapter)return cfg.chapter||0;if(mode==='reader'&&!from.autoAdvance)return 0;return cfg.transitions?.[from.id+'>'+to.id]??(from.autoAdvance?cfg.automatic:cfg.decision)??0;};
function create(opts={}){
 const {onEnd=()=>{},onError=()=>{},onStatus=()=>{},onPhase=()=>{}}=opts;
 let d,p,s,phase='',pending=null,timer=0,remaining=0,started=0,active=false,paused=false,serial=0;
 const raw=createRaw({onEnd:()=>{if(!active)return;if(phase==='title')afterTitle();else{active=false;phase='';onEnd();}},onError:m=>{if(!active)return;if(phase==='title')afterTitle();else{active=false;phase='';onError(m);}},onStatus});
 function mark(value,wait=0){phase=value;onPhase(value,wait);}
 function stop(){serial++;clearTimeout(timer);timer=0;pending=null;remaining=0;active=false;paused=false;phase='';raw.stop();}
 function schedule(ms,fn){remaining=ms;pending=fn;const id=serial;started=Date.now();if(ms<=0){pending=null;if(active&&id===serial)fn();return;}timer=setTimeout(()=>{timer=0;pending=null;remaining=0;if(active&&!paused&&id===serial)fn();},ms);}
 function story(){mark('story');raw.play(d,p,s);}
 function afterTitle(){mark('afterTitle');onStatus('A moment of quiet');schedule(d.pacing?.afterTitle??0,story);}
 function title(c){mark('title');onStatus('Chapter announcement');raw.play(d,{title:c.title,text:c.announcement.text,narration:c.announcement.asset},s,{skipFallback:true});}
 function play(pkg,passage,state){stop();d=pkg;p=passage;s=state;active=true;const c=E.chapterOf(d,p),entry=c?.entry===p.id&&c?.announcement;
  const begin=()=>{if(entry&&s.audioPhase!=='story'){if(s.audioPhase==='afterTitle')afterTitle();else title(c);}else story();};
  if(d.pacing&&s.audioWait>0){mark(s.audioPhase||'title',s.audioWait);onStatus('A moment of quiet');schedule(s.audioWait,begin);}else begin();
 }
 function pause(){if(!active||paused)return;paused=true;if(pending){clearTimeout(timer);timer=0;remaining=Math.max(0,remaining-(Date.now()-started));}else raw.pause();}
 function resume(){if(!active||!paused)return false;paused=false;if(pending)schedule(remaining,pending);else raw.resume();return true;}
 return {play,stop,pause,resume,setVolume:raw.setVolume,get active(){return active;},get paused(){return paused;},get tts(){return raw.tts;},get phase(){return phase;}};
}
root.AdventureNarration={create,gap};""")
p.write_text(s)
p=app/'reader.js';s=p.read_text()
s=s.replace("const voice=root.AdventureNarration?.create({onEnd:", "const voice=root.AdventureNarration?.create({onPhase:(phase,wait)=>{if(!state||!d.pacing)return;state.audioPhase=phase;state.audioWait=wait;save();if(phase==='story'){if(chapterMode)for(const b of choiceButtons)b.disabled=true;}else enableChoices();},onEnd:")
s=s.replace("choose(p,p.choices.indexOf(E.available(p,state)[0]));", "choose(p,p.choices.indexOf(E.available(p,state)[0]),true);")
s=s.replace("if(chapterMode)for(const b of choiceButtons)b.disabled=true;if(listenButton)listenButton.textContent='Stop narration';", "if(chapterMode&&!d.pacing)for(const b of choiceButtons)b.disabled=true;if(listenButton)listenButton.textContent=d.pacing?'Pause narration':'Stop narration';")
s=s.replace("function choose(p,index){if(disposed||state?.passage!==p.id)return;start(E.advance(d,state,index));", "function choose(p,index,automatic=false){if(disposed||state?.passage!==p.id)return;const ns=E.advance(d,state,index),np=E.map(d).get(ns.passage);if(d.pacing)ns.audioWait=root.AdventureNarration.gap(d,p,np,'reader');start(ns);")
s=s.replace("if(voice.active){voice.stop();listenButton.textContent='Listen to passage';enableChoices();}else narrate();", "if(d.pacing&&voice.active){if(voice.paused){voice.resume();listenButton.textContent='Pause narration';}else{voice.pause();listenButton.textContent='Resume narration';}}else if(voice.active){voice.stop();listenButton.textContent='Listen to passage';enableChoices();}else narrate();")
s=s.replace("main.append(listenButton);", "main.append(listenButton);if(d.pacing)main.append(button('Stop narration',()=>{voice.stop();state.audioPhase='story';state.audioWait=0;save();listenButton.textContent='Listen to passage';enableChoices();},'quiet'));")
p.write_text(s)
p=app/'bedtime.js';s=p.read_text()
s=s.replace("let state=loaded", "let finishTimer=0;let state=loaded",1)
s=s.replace("const voice=root.AdventureNarration.create({onEnd:next,", "const voice=root.AdventureNarration.create({onPhase:(phase,wait)=>{if(d.pacing){state.audioPhase=phase;state.audioWait=wait;store.save(state);}},onEnd:next,")
s=s.replace("function start(){if(disposed||running)return;", "function start(){if(disposed||running||finishTimer)return;")
s=s.replace("store.finish(state,p.ending.id);running=false;deadline=0;stopMusic();draw();return;", "store.finish(state,p.ending.id);running=false;deadline=0;stopMusic();if(d.pacing?.final){status.textContent='A moment of quiet';play.disabled=true;finishTimer=setTimeout(()=>{finishTimer=0;if(!disposed){play.disabled=false;draw();}},d.pacing.final);}else draw();return;")
s=s.replace("state=E.advance(d,state,index);store.save(state);read();", "state=E.advance(d,state,index);if(d.pacing)state.audioWait=root.AdventureNarration.gap(d,p,passage(),'bedtime');store.save(state);read();")
s=s.replace("function reset(paint=true){voice.stop();", "function reset(paint=true){clearTimeout(finishTimer);finishTimer=0;play.disabled=false;voice.stop();")
s=s.replace("disposed=true;clearInterval(timer);", "disposed=true;clearInterval(timer);clearTimeout(finishTimer);")
p.write_text(s)
p=app/'index.html';s=p.read_text().replace('engine.js?v=c07','engine.js?v=polish1').replace('wintermere.js?v=c10','wintermere.js?v=polish1').replace('narration.js"','narration.js?v=polish1"').replace('bedtime.js?v=c05','bedtime.js?v=polish1').replace('reader.js?v=c07','reader.js?v=polish1');p.write_text(s)
