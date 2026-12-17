"""Exercise actual contextual Lottie dialogue and MP3 playback at three viewport sizes."""
import os,json
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8951/')
archive=Path(__file__).resolve().parents[3]/'docs/audio-archive/lottie-clue-corrections'
manifest=json.loads((archive/'manifest.json').read_text())
clips={r['text']:r for r in manifest['recordings']}
def load(page,chapter,room,story,inventory,found):
 page.evaluate("""async ([chapter,room,story,inventory,found])=>{
 const {newGame}=await import('./world.mjs?v=clue-corrections-1');
 const progress={...newGame(),chapter,room,story,inventory,acquired:inventory,found,intro:true,reduceMotion:true};
 localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Clue fixture',progress}));
 }""",[chapter,room,story,inventory,found])
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
def spoken(page,text):
 expect(page.locator('#stage .bubble span')).to_have_text(text)
 expect(page.locator('#stage .bubble strong')).to_have_text('Lottie')
 url=clips[text]['r2Url']
 page.wait_for_function('url=>window.clueEvents.some(e=>e.url===url&&e.duration>0)',arg=url,timeout=20000)
 advance_bubble(page.locator('#stage .bubble'))
with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for w,h in [(1440,900),(390,844),(844,390)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},reduced_motion='reduce')
  if os.getenv('MBN_CLUE_R2')!='1':
   for row in clips.values():
    ctx.route(row['r2Url'],lambda route,*,row=row:route.fulfill(body=(archive/row['filename']).read_bytes(),content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'}))
  ctx.add_init_script("""localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-sound','off');window.clueEvents=[];
  const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){const url=this.currentSrc||this.src;this.addEventListener('playing',()=>window.clueEvents.push({url,duration:this.duration}),{once:true});return play.apply(this,args)};""")
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(URL,wait_until='domcontentloaded')
  load(page,1,'street',{'endingReady':True,'endingOffered':True},['light','key'],['mumbles','monster-under-the-bed'])
  page.locator('#stage .exit-arrow[data-target=cemetery-entrance]').click()
  spoken(page,"Wait! We can't leave yet. I promised my little friend in the bedroom we'd take her with us.")
  load(page,3,'sacristy',{'cathedral':{'introduced':True,'sirenReliability':1}},[],['mumbles'])
  page.locator('#stage [data-target=web]').click()
  spoken(page,"I'd rather leave that little fellow alone for now.")
  load(page,5,'factory-basement',{'workshop':{'opening':True,'crossing':'vines'}},['wooden-cogwheel','prop-chain'],['witch'])
  page.locator('#guide').click()
  spoken(page,"These look like the right pieces, but they're not made of metal. I wonder if one of our friends could change that.")
  page.locator('#guide').click()
  spoken(page,"Try Transmutation on the pieces in Inventory.")
  load(page,6,'six-side',{'castle':{'gameplayVersion':2,'kitchenLocked':True}},[],['mumbles'])
  page.locator('#guide').click()
  spoken(page,"I wonder if she's still in there. Maybe we should peek through the window.")
  page.locator('[data-mode=eye]').click();page.locator('#stage [data-target=kitchen-window]').click()
  expect(page.locator('#stage .bubble span')).to_have_text("I can see the housekeeper. She's making bread.")
  advance_bubble(page.locator('#stage .bubble'))
  spoken(page,"Maybe we should check again in a little while.")
  assert not errors,errors
  print(f'{w}x{h}: actual departure, premature spider, progressive Transmutation and kitchen window clue playback verified',flush=True)
  ctx.close()
 browser.close()
