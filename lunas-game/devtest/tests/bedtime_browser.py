"""Bedtime reader browser tests; synthetic speech events allow deterministic timing without a voice service."""
import os, sys
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
server=None
if sys.argv[1].startswith(('http://','https://')):origin=sys.argv[1].rstrip('/')
else:
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(sys.argv[1]).resolve())))
 Thread(target=server.serve_forever,daemon=True).start()
 origin=f'http://127.0.0.1:{server.server_port}'
url=origin+'/lunas-game/adventure-lab/'
mock="""window.__said=[];window.__speech={current:null,paused:false};Object.defineProperty(window,'speechSynthesis',{value:{speak(u){__said.push(u.text);__speech.current=u;__speech.paused=false;},pause(){__speech.paused=true;},resume(){__speech.paused=false;},cancel(){__speech.current=null;__speech.paused=false;}}});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};window.__finish=()=>{const u=__speech.current;if(u&&!__speech.paused){__speech.current=null;u.onend?.();}};window.__recordings=[];window.__recorded=null;window.__recordingFail=false;window.__realWinter=false;
const NativeAudio=window.Audio;window.__NativeAudio=NativeAudio;window.Audio=function(src){if(src&&!String(src).includes('/adventure-studio/the-witch-of-wintermere/')||window.__realWinter){const a=new NativeAudio(src);if(src&&window.__realWinter)__realRecorded=a;return a;}return {src:src||'',paused:true,volume:1,play(){this.paused=false;__recorded=this;__recordings.push(this.src);if(__recordingFail){__recordingFail=false;return Promise.reject(new Error('test missing file'))}return Promise.resolve()},pause(){this.paused=true},load(){},removeAttribute(){this.src=''}}};window.__finishRecording=()=>{const a=__recorded;if(a&&!a.paused){a.paused=true;__recorded=null;a.onended?.();}};
window.__clock=0;const real=Date.now;Date.now=()=>real()+__clock;"""
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or None,args=['--no-sandbox'])
  for width,height,mobile in [(1440,900,False),(390,844,True)]:
   page=browser.new_page(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile)
   page.add_init_script(mock);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(url);page.get_by_role('button',name='Begin Adventure',exact=True).click();page.get_by_role('button',name='Visit the keeper’s cottage').click()
   # Use independent save key from actual package ID.
   manual=page.evaluate("Object.entries(localStorage).filter(([k])=>k.includes(':reader:')&&k.includes(':v'))")
   page.locator('#mode').select_option('bedtime')
   assert page.locator('[aria-label="Choose Your Journey"]').input_value()=='surprise-me'
   assert page.locator('[aria-label="Choose Your Journey"] option').count()==4
   page.get_by_role('button',name='Play',exact=True).click()
   first=page.locator('.bed-chapter').inner_text();assert page.evaluate('__speech.current.text.length>0')
   page.wait_for_timeout(100);assert page.locator('.bed-chapter').inner_text()==first
   page.get_by_role('button',name='Pause',exact=True).click();assert page.evaluate('__speech.paused')
   page.evaluate('__finish()');assert page.locator('.bed-chapter').inner_text()==first
   page.get_by_role('button',name='Play',exact=True).click();assert not page.evaluate('__speech.paused')
   page.locator('[aria-label="Narration volume"]').fill('60');page.locator('[aria-label="Music volume"]').fill('42')
   page.get_by_role('button',name='Music ON').click();assert page.get_by_role('button',name='Music OFF').is_visible()
   page.locator('[aria-label="Sleep timer"]').select_option('15');page.evaluate('__clock=15*60000+1000');page.wait_for_timeout(350)
   assert 'Sleep timer ended' in page.locator('.bed-status').inner_text();assert page.evaluate('__speech.current===null')
   page.locator('[aria-label="Sleep timer"]').select_option('0')
   page.get_by_role('button',name='Play',exact=True).click()
   for _ in range(250):
    if 'Story complete' in page.locator('.bed-status').inner_text():break
    page.evaluate('__finish()')
   assert 'Story complete' in page.locator('.bed-status').inner_text()
   assert '1 completed listening sessions' in page.locator('.bed-records').inner_text()
   assert page.evaluate("Object.entries(localStorage).filter(([k])=>k.includes(':reader:')&&k.includes(':v'))")==manual
   page.get_by_role('button',name='Black screen').click();assert page.locator('.bed-blackout').is_visible()
   page.get_by_role('button',name='Return to controls').click()
   page.reload();page.locator('#mode').select_option('bedtime');assert '1 completed listening sessions' in page.locator('.bed-records').inner_text()
   assert page.locator('[aria-label="Narration volume"]').input_value()=='60'
   # Guided session from a completed random session: choose and explicitly restart.
   page.once('dialog',lambda dialog:dialog.accept())
   page.locator('[aria-label="Choose Your Journey"]').select_option('keep-your-promise')
   assert 'courage' in page.locator('.bed-journey-description').inner_text()
   page.get_by_role('button',name='Play',exact=True).click()
   assert page.locator('[aria-label="Choose Your Journey"]').is_disabled()
   for _ in range(50):
    if page.evaluate("JSON.parse(localStorage.getItem('llw-adventure:bedtime:last-signal:v1')).history")>0:break
    page.evaluate('__finish()')
   page.get_by_role('button',name='Pause',exact=True).click()
   page.reload();page.locator('#mode').select_option('bedtime')
   assert page.locator('[aria-label="Choose Your Journey"]').input_value()=='keep-your-promise'
   page.get_by_role('button',name='Play',exact=True).click()
   for _ in range(250):
    if 'Story complete' in page.locator('.bed-status').inner_text():break
    page.evaluate('__finish()')
   saved=page.evaluate("JSON.parse(localStorage.getItem('llw-adventure:bedtime:last-signal:v1'))")
   assert saved['passage']=='rescue' and saved['flags']['lantern'] and saved['flags']['promise'] and saved['preference']=='keep-your-promise'
   assert '2 completed listening sessions' in page.locator('.bed-records').inner_text()
   assert page.evaluate("Object.entries(localStorage).filter(([k])=>k.includes(':reader:')&&k.includes(':v'))")==manual
   page.locator('#packages').select_option('1');assert '0 completed listening sessions' in page.locator('.bed-records').inner_text()
   assert page.locator('[aria-label="Choose Your Journey"] option').count()==3
   page.locator('[aria-label="Choose Your Journey"]').select_option('quiet-orbit')
   page.get_by_role('button',name='Play',exact=True).click()
   for _ in range(80):
    if 'Story complete' in page.locator('.bed-status').inner_text():break
    page.evaluate('__finish()')
   assert 'Story complete' in page.locator('.bed-status').inner_text()
   assert 'Silent Orbit' in page.locator('.bed-status').inner_text()
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
   page.get_by_role('button',name='Exit Bedtime Mode').click();assert page.locator('#mode').input_value()=='adventure'
   # Use real playback of the existing short original tone as a narration fixture.
   page.locator('#mode').select_option('bedtime')
   page.evaluate("""()=>{const d=AdventureEngine.clone(AdventurePackages[1]);d.id='recorded-fixture';delete d.listeningPreferences;const a=Object.keys(d.assets).find(k=>d.assets[k].type==='audio');d.music='';d.passages.forEach(p=>{p.audio='';p.narration=a;});const f=new File([JSON.stringify(d)],'recorded.json',{type:'application/json'});const dt=new DataTransfer();dt.items.add(f);const input=document.querySelector('#import');input.files=dt.files;input.dispatchEvent(new Event('change'));}""")
   page.wait_for_function("document.querySelector('.bed-records')?.textContent.includes('0 completed')")
   assert page.locator('[aria-label="Choose Your Journey"] option').count()==1
   page.get_by_role('button',name='Play',exact=True).click()
   page.wait_for_function("document.querySelector('.bed-status')?.textContent.includes('Story complete')",timeout=25000)
   assert '1 completed listening sessions' in page.locator('.bed-records').inner_text()
   # Imported adventure with impossible author preference and a stale session selecting it.
   page.evaluate("""()=>{const d=AdventureEngine.clone(AdventurePackages[1]);d.id='blocked-fixture';d.passages[0].choices[0].excludeFromBedtime=true;localStorage.setItem('llw-adventure:bedtime:blocked-fixture:v1',JSON.stringify({...AdventureEngine.initial(d),preference:'reach-out'}));const f=new File([JSON.stringify(d)],'blocked.json',{type:'application/json'});const dt=new DataTransfer();dt.items.add(f);const input=document.querySelector('#import');input.files=dt.files;input.dispatchEvent(new Event('change'));}""")
   page.wait_for_function("document.querySelector('[aria-label=\"Choose Your Journey\"]')?.value==='reach-out'")
   assert page.locator('[aria-label="Choose Your Journey"] option[value="reach-out"]').is_disabled()
   page.get_by_role('button',name='Play',exact=True).click()
   assert 'No compatible route' in page.locator('.bed-status').inner_text()
   assert page.locator('[aria-label="Choose Your Journey"]').input_value()=='reach-out'
   page.locator('[aria-label="Choose Your Journey"]').select_option('quiet-orbit')
   page.get_by_role('button',name='Play',exact=True).click()
   for _ in range(80):
    if 'Story complete' in page.locator('.bed-status').inner_text():break
    page.evaluate('__finish()')
   assert 'Silent Orbit' in page.locator('.bed-status').inner_text()
   # Wintermere manual narration advances linear passages, pauses at every discretionary decision, never speaks UI labels.
   page.evaluate("[AdventurePackages[2],packages[2]].forEach(d=>{delete d.pacing;d.chapters.forEach(c=>delete c.announcement);for(const k of Object.keys(d.assets))if(k.startsWith('announcement-'))delete d.assets[k]})")
   page.locator('#mode').select_option('adventure');page.locator('#packages').select_option('2')
   page.wait_for_function("document.querySelector('.scene img')?.naturalWidth===1439")
   assert page.locator('.scene img').get_attribute('src').startswith('data:image/webp;base64,')
   page.evaluate('__said=[]')
   page.get_by_role('button',name='Begin Adventure',exact=True).click()
   def finish_speech():
    page.evaluate("()=>{for(let i=0;i<600;i++){if(__speech.current)__finish();else if(__recorded&&!__recorded.paused)__finishRecording();else break;}}")
   for label in ['Examine the mysterious card more closely.','Open the door and greet the visitor.','Bring your handmade divination deck.','Join the woman with the silver birdcage.','Offer to return the forgotten wooden bird.',"Temporarily leave a small memory and examine the traveler's recollection.",'Show Rowan the dark star on the thirteenth card.','Bake a moonlit loaf to share with the passengers.','Examine the painted door and its unfamiliar details.','Paint a small image of home to carry on your journey.','Ask the lantern keeper what she witnessed when morning failed.',"Accept Rowan's invitation to dance.",'Continue the search for the Winter Star.','Examine the reflection held by the sealed lantern.','Continue with Rowan to investigate the tower of morning.','Thank him for his honesty and tell him you value his friendship.','Examine the damaged channel that once carried light to the sky.']:
    finish_speech()
    assert page.get_by_role('button',name=label,exact=True).is_enabled()
    page.get_by_role('button',name=label,exact=True).click()
   finish_speech()
   page.get_by_role('button',name='Complete the repair using the pattern you have been studying.',exact=True).click()
   finish_speech()
   assert page.get_by_role('button',name='Play Again',exact=True).is_visible()
   manual_winter=page.evaluate("JSON.parse(localStorage.getItem('llw-adventure:reader:witch-of-wintermere:v1'))")
   assert manual_winter['passage']=='C10-P20' and manual_winter['finished'] and manual_winter['flags']['heard_first_light_witness'] and manual_winter['flags']['recognized_passage_mark'] and manual_winter['flags']['packed_divination_deck']
   page.wait_for_function("document.querySelector('.scene img')?.src.includes('/artwork/chapter-10/') && document.querySelector('.scene img')?.naturalWidth>0")
   spoken=page.evaluate("__said.join(' ')")
   for forbidden in ['Examine the mysterious card more closely.','Open the door and greet the visitor.','Bring your handmade divination deck.','End of Chapter One','C01-P15','Choose Your Journey']:
    assert forbidden not in spoken
   page.locator('#mode').select_option('bedtime');page.locator('[aria-label="Listening scope"]').select_option('chapter')
   assert page.locator('[aria-label="Start chapter"]').input_value()=='C01'
   page.evaluate('__said=[]')
   page.get_by_role('button',name='Play',exact=True).click();finish_speech()
   assert 'Chapter 1 complete' in page.locator('.bed-status').inner_text()
   winter_bed=page.evaluate("JSON.parse(localStorage.getItem('llw-adventure:bedtime:witch-of-wintermere:v1'))")
   assert winter_bed['passage']=='C01-P15' and winter_bed['chapterFinished'] and not winter_bed.get('finished')
   assert page.evaluate("JSON.parse(localStorage.getItem('llw-adventure:reader:witch-of-wintermere:v1'))")==manual_winter
   assert 'Choose Your Journey' not in page.evaluate("__said.join(' ')")
   # All eight C05 sequences and both C06 choices in both UIs; historical paths are exhaustively tested by the engine suite.
   routes=page.evaluate("""()=>{const d=AdventurePackages[2],E=AdventureEngine,pm=E.map(d),results=[];
      const host=document.createElement('div');document.body.append(host);const originalRandom=Math.random;
      function run(mode,picks){const mem=new Map(),storage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};const scope='route-test';const expected=[],decisions=[],rng=[];let state=E.initial(d),n=0;const selection=picks;while(true){const p=pm.get(state.passage);expected.push(d.assets[p.narration].src);if(p.ending)break;const av=E.available(p,state);let i=av.length>1?selection[n++]:0;if(p.id==='C10-P14')i=0;else if(p.id==='C07-P12'||p.id==='C08-P12')i=0;else if(p.id==='C08-P07')i=selection.at(-2);else if(p.id==='C09-P08')i=1;else if(p.id==='C09-P12')i=selection.at(-3);if(!p.autoAdvance)decisions.push({step:expected.length-1,index:i,count:av.length});rng.push((i+.5)/av.length);state=E.advance(d,state,p.choices.indexOf(av[i]))}
       const expectedFlags=JSON.stringify(state.flags);__recordings=[];__said=[];__recorded=null;
       Math.random=()=>rng.shift()??.5;
       const view=mode==='adventure'?AdventureReader.mount(host,d,{store:storage,scope}):AdventureBedtime.mount(host,d,{store:storage,scope});
       const button=t=>Array.from(host.querySelectorAll('button')).find(b=>b.textContent===t);
       button(mode==='adventure'?'Begin Adventure':'Play').click();for(let i=0;i<expected.length;i++){if(!__recorded||__recorded.paused)throw Error('Missing live recording '+mode+' '+i);const current=__recorded.src;if(current!==expected[i])throw Error('Wrong recording '+current+' != '+expected[i]);__finishRecording();
        const decision=decisions.find(x=>x.step===i);if(mode==='adventure'&&decision){const choices=host.querySelectorAll('.choices button');if(choices.length!==decision.count||Array.from(choices).some(b=>b.disabled))throw Error('Decision unavailable');choices[decision.index].click()}}
       const saved=E.storage(d,storage,scope).load();if(saved.passage!==state.passage||!saved.finished||JSON.stringify(saved.flags)!==expectedFlags||__said.length||JSON.stringify(__recordings)!==JSON.stringify(expected))throw Error('Route mismatch '+mode+' '+picks);if(mode==='bedtime'&&!saved.finished)throw Error('No bedtime completion');view.destroy();return true}
      try{for(let f=0;f<2;f++)for(let a=0;a<2;a++)for(let h=0;h<2;h++)for(let w=0;w<2;w++)for(const mode of ['adventure','bedtime'])results.push(run(mode,[(f+a+h)%3,(f+h)%3,(a+h)%3,(f+a)%3,(f+h)%2,(a+h)%2,(f+a)%2,f,a,h,w,(f+h)%2,0,(a+w)%2,0]));}finally{Math.random=originalRandom;host.remove()}return results.length;}""")
   assert routes==32,routes
   if mobile:
    cdp=page.context.new_cdp_session(page);cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
   perf=page.evaluate("""()=>{let t=[],d=AdventurePackages[2],E=AdventureEngine;for(let i=0;i<20;i++){let start=performance.now();let errors=E.validate(d),graph=E.autoGraph(d);if(errors.length||graph.states.size!==4829||graph.truncated)throw Error('Invalid analysis');t.push(performance.now()-start)}return t.sort((a,b)=>a-b)[18]}""")
   assert perf<2500,perf
   print(f'{width}px optimized analysis p95 {perf:.2f}ms',flush=True)
   if mobile:cdp.send('Emulation.setCPUThrottlingRate',{'rate':1})

   # All production assets must decode in the browser, and a real user-gesture playback must advance.
   page.evaluate("""()=>{window.__realWinter=true;const host=document.createElement('div');document.body.append(host);window.__realHost=host;const mem=new Map();window.__realView=AdventureReader.mount(host,AdventurePackages[2],{store:{getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)},scope:'real-recorded-test'});host.id='real-recorded-test';}""")
   page.locator('#real-recorded-test').get_by_role('button',name='Begin Adventure').click()
   page.wait_for_function("window.__realRecorded?.currentTime>0 && __realRecorded.readyState>=2",timeout=30000)
   page.evaluate("()=>{__realRecorded.currentTime=__realRecorded.duration-.25;}")
   page.wait_for_function("window.__realRecorded?.src.endsWith('/C01-P02.mp3') && __realRecorded.currentTime>0",timeout=15000)
   page.evaluate("()=>{__realView.destroy();__realHost.remove();__realWinter=false;}")
   assert page.evaluate("""async()=>{const d=AdventurePackages[2];const outcomes=await Promise.all(d.passages.map(p=>new Promise(resolve=>{const a=new window.__NativeAudio();let timer=setTimeout(()=>resolve(false),60000);a.preload='metadata';a.onloadedmetadata=()=>{clearTimeout(timer);resolve(Number.isFinite(a.duration)&&a.duration>1);a.removeAttribute('src');a.load()};a.onerror=()=>{clearTimeout(timer);resolve(false)};a.src=d.assets[p.narration].src;})));return outcomes.every(Boolean)}""")
   # Simulate failed recording; fall back to the matching manuscript, never to choice labels.
   page.evaluate("""()=>{const d=AdventurePackages[2],v=AdventureNarration.create();window.__fallbackVoice=v;__said=[];__recordingFail=true;v.play(d,d.passages[0],AdventureEngine.initial(d));}""")
   page.wait_for_function("__speech.current!==null")
   assert page.evaluate("__said[0].startsWith('Snow had been falling')")
   page.evaluate("__fallbackVoice.stop()")
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
   # Synthetic test-only 3-chapter package to exercise ranges without publishing further Wintermere chapters.
   page.evaluate("""()=>{const d={schema:1,id:'chapter-range-fixture',version:1,title:'Chapter range fixture',author:'Test',description:'Test only',theme:'wintermere',cover:'',music:'',flags:['prior'],assets:{},start:'a',incomplete:true,chapters:[{id:'one',title:'One',entry:'a',completion:['a'],flags:['prior']},{id:'two',title:'Two',entry:'b',completion:['b']},{id:'three',title:'Three',entry:'c',completion:['c']}],passages:[{id:'a',chapter:'one',title:'Test one',text:'Fixture one.',art:'',ending:null,variants:[],autoAdvance:true,choices:[{label:'Test continue',to:'b',when:[],set:[{flag:'prior',value:true}]}]},{id:'b',chapter:'two',title:'Test two',text:'Fixture two.',art:'',ending:null,variants:[],autoAdvance:false,choices:[{label:'Test continue',to:'c',when:[{flag:'prior',is:true}],set:[]}]},{id:'c',chapter:'three',title:'Test three',text:'Fixture three.',art:'',ending:null,variants:[],choices:[]}]};const f=new File([JSON.stringify(d)],'chapters.json',{type:'application/json'});const dt=new DataTransfer();dt.items.add(f);const input=document.querySelector('#import');input.files=dt.files;input.dispatchEvent(new Event('change'));}""")
   page.wait_for_function("document.querySelector('.bed-panel h1')?.textContent==='Chapter range fixture'")
   page.locator('[aria-label="Listening scope"]').select_option('range')
   assert page.locator('[aria-label="Start chapter"] option[value="two"]').is_disabled()
   page.locator('[aria-label="End chapter"]').select_option('two')
   page.get_by_role('button',name='Play',exact=True).click();finish_speech()
   assert 'Chapter 2 complete' in page.locator('.bed-status').inner_text()
   assert page.evaluate("JSON.parse(localStorage.getItem('llw-adventure:bedtime:chapter-range-fixture:v1')).flags.prior")
   page.locator('[aria-label="Listening scope"]').select_option('continue')
   page.get_by_role('button',name='Play again',exact=True).click();finish_speech()
   assert 'Chapter 3 complete' in page.locator('.bed-status').inner_text()
   assert not errors,errors
   page.close();print(f'{width}px: narration sequencing, pause/resume, timer, levels, black screen, completion, save isolation, second package, guided save/resume, conditional ending, legacy compatibility and impossible preference recovery, Wintermere narration and decisions, chapter range/checkpoints passed')
  browser.close()
finally:
 if server:server.shutdown()

