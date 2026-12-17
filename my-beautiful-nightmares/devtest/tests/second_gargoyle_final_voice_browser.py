"""Verify Callum's five recordings at their actual native rooftop dialogue beats."""
import json, os
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright, expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
archive=Path(__file__).resolve().parents[3]/'docs/audio-archive/second-gargoyle-final-batch-four'
rows=json.loads((archive/'manifest.json').read_text())['recordings']
by_text={r['text']:r for r in rows}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for w,h,mobile in [(1440,900,False),(390,844,True),(844,390,True)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
  if os.getenv('MBN_SECOND_GARGOYLE_FINAL_R2')!='1':
   for row in rows:
    ctx.route(row['r2Url'],lambda route,*,row=row:route.fulfill(body=(archive/row['filename']).read_bytes(),content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'}))
  ctx.add_init_script("""localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice-volume','0.8');
  window.finalVoiceEvents=[];const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(...args){const url=this.currentSrc||this.src;
    this.addEventListener('playing',()=>window.finalVoiceEvents.push({url,duration:this.duration,volume:this.volume}),{once:true});return play.apply(this,args)};""")
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(URL,wait_until='domcontentloaded')
  page.evaluate("""async ()=>{const {newGame}=await import('./world.mjs');const s={...newGame(),chapter:6,room:'six-rooftop',story:{castle:{gameplayVersion:2,roof:true,crossing:'troll'}},found:['gargoyle','medusa'],intro:true,reduceMotion:true};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Callum final voice',progress:s}));}""")
  page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
  seen=[]
  def drain():
   for _ in range(30):
    b=page.locator('#stage .bubble')
    if not b.is_visible():return
    text=b.locator('span').inner_text()
    if text in by_text:
     expect(b.locator('strong')).to_have_text('Broken Gargoyle' if len(seen)<2 else 'Restored Gargoyle')
     page.wait_for_function('url=>window.finalVoiceEvents.some(e=>e.url===url&&e.duration>0&&e.volume===0.8)',arg=by_text[text]['r2Url'],timeout=20000)
     seen.append(text)
    advance_bubble(b)
    # The finale now intentionally waits for the final Lottie voice to finish.
    # Do not repeatedly click (or count) the same still-visible dialogue beat.
    if text.endswith("It's almost midnight!"):
     expect(b).to_be_hidden(timeout=35000)
     return
   raise AssertionError('Dialogue loop')
  page.get_by_role('button',name='Talk',exact=True).click();page.locator('#stage [data-target=original-gargoyle]').click()
  drain()
  page.locator('#abilities-button').click();page.locator('[data-choice=medusa]').click();page.get_by_role('button',name='Return to Scene',exact=True).click();page.locator('#stage [data-target=broken-gargoyle]').click()
  drain()
  assert seen==[r['text'] for r in rows],seen
  expect(page.locator('#stage [data-scene-art=six-restored-gargoyle]').first).to_be_visible()
  assert not errors,errors
  print(f'{w}x{h}: all five Callum clips decoded and played during native discovery, restoration and farewell',flush=True)
  ctx.close()
 browser.close()
