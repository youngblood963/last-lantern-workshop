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
mock="""window.__said=[];window.__speech={current:null,paused:false};Object.defineProperty(window,'speechSynthesis',{value:{speak(u){__said.push(u.text);__speech.current=u;__speech.paused=false;},pause(){__speech.paused=true;},resume(){__speech.paused=false;},cancel(){__speech.current=null;__speech.paused=false;}}});window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};window.__finish=()=>{const u=__speech.current;if(u&&!__speech.paused){__speech.current=null;u.onend?.();}};window.__clock=0;const real=Date.now;Date.now=()=>real()+__clock;"""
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
   # Wintermere manual narration advances linear passages, pauses at three decisions, never speaks UI labels.
   page.locator('#mode').select_option('adventure');page.locator('#packages').select_option('2')
   page.evaluate('__said=[]')
   page.get_by_role('button',name='Begin Adventure',exact=True).click()
   def finish_speech():
    page.evaluate("()=>{for(let i=0;i<600&&__speech.current;i++)__finish();}")
   for label in ['Examine the mysterious card more closely.','Open the door and greet the visitor.','Bring your handmade divination deck.']:
    finish_speech()
    assert page.get_by_role('button',name=label,exact=True).is_enabled()
    page.get_by_role('button',name=label,exact=True).click()
   finish_speech()
   assert page.get_by_role('heading',name='Chapter complete',exact=True).is_visible()
   manual_winter=page.evaluate("JSON.parse(localStorage.getItem('llw-adventure:reader:witch-of-wintermere:v1'))")
   assert manual_winter['passage']=='C01-P15' and manual_winter['flags']['recognized_passage_mark'] and manual_winter['flags']['packed_divination_deck']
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
