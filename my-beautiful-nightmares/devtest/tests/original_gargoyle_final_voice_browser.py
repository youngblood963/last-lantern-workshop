"""Exercise final recorded MP3s through the actual voice module plus a native gameplay interaction."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
archive=Path(__file__).resolve().parents[3]/'docs/audio-archive/original-gargoyle-final-batch-three'
rows=json.loads((archive/'manifest.json').read_text())['recordings']
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for w,h,mobile in [(1440,900,False),(390,844,True),(844,390,True)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
  if os.getenv('MBN_GARGOYLE_FINAL_R2')!='1':
   for row in rows:
    ctx.route(row['r2Url'],lambda route,*,row=row:route.fulfill(body=(archive/row['filename']).read_bytes(),content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'}))
  ctx.add_init_script("""localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice-volume','0.8');
  window.finalVoiceEvents=[];const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(...args){const url=this.currentSrc||this.src;
    this.addEventListener('playing',()=>window.finalVoiceEvents.push({url,duration:this.duration,volume:this.volume}),{once:true});return play.apply(this,args)};""")
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(URL,wait_until='domcontentloaded')
  # Native cathedral rooftop conversation.
  page.evaluate("""async ()=>{const {newGame}=await import('./world.mjs');const s={...newGame(),chapter:3,room:'cathedral-rooftop',story:{cathedral:{sisterGone:true}},found:[],intro:true,reduceMotion:true};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Original Gargoyle final voice',progress:s}));}""")
  page.reload(wait_until='domcontentloaded');page.locator('#continue').click();page.get_by_role('button',name='Talk',exact=True).click();page.locator('#stage [data-target=gargoyle]').click()
  text=rows[0]['text']
  expect(page.locator('#stage .bubble')).to_contain_text(text)
  url=next(r['r2Url'] for r in rows if r['text']==text)
  page.wait_for_function('url=>window.finalVoiceEvents.some(e=>e.url===url&&e.duration>0&&Math.abs(e.volume-0.8*10**(-3.5/20))<0.00001)',arg=url,timeout=20000)
  # Verify actual decoding and playing for every MP3, not merely successful URL construction.
  page.evaluate("window.finalVoiceEvents=[]")
  for r in rows:
   page.evaluate("""async ([speaker,text])=>{const voice=await import('./voice.mjs?v=undertaker-human-intro-1');voice.syncDialogueVoice({lines:[[speaker,text]],index:0});}""",[r['speaker'],r['text']])
   page.wait_for_function('url=>window.finalVoiceEvents.some(e=>e.url===url&&e.duration>0&&Math.abs(e.volume-0.8*10**(-3.5/20))<0.00001)',arg=r['r2Url'],timeout=20000)
  page.evaluate("async ()=>{(await import('./voice.mjs?v=undertaker-human-intro-1')).clearDialogueVoice()}")
  assert not errors,errors
  print(f'{w}x{h}: cathedral dialogue and all 16 original Gargoyle audio files decoded and played at approved volume',flush=True)
  ctx.close()
 browser.close()
