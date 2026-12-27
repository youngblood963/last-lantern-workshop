"""Exercise explicit feedback dismissal, menu access and protected dialogue in
desktop, mobile portrait and mobile landscape Chromium."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
GAME=Path(__file__).resolve().parents[1]
ARCHIVE=GAME.parents[1]/'docs/audio-archive'
rows=json.loads((GAME/'voice-assets.mjs').read_text().split('=',1)[1].strip().rstrip(';'))
ledger=json.loads((GAME/'CHAPTER-TWO-VOICE-LEDGER.json').read_text())
recording=next(r for r in ledger['recordings'] if r['id']=='ch2-12')
row=next(r for r in rows if r.get('generationId')==recording['chosenGeneration'])
file=GAME/recording['file']
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for w,h,mobile in [(1440,900,False),(390,844,True),(844,390,True)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile,reduced_motion='reduce' if mobile else 'no-preference')
  ctx.route(row['file'],lambda r:r.fulfill(path=file,content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'}))
  ctx.add_init_script("""localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-music-enabled','off');localStorage.setItem('llw-mbn-sfx-enabled','off');
  window.flowClips=[];const Native=window.Audio;window.Audio=function(...args){const a=new Native(...args);const play=a.play;a.play=function(...p){a.flowUrl=a.src;a.flowPlays=(a.flowPlays||0)+1;a.playbackRate=.25;return play.apply(a,p)};a.addEventListener('ended',()=>a.flowEnded=performance.now());flowClips.push(a);return a};window.Audio.prototype=Native.prototype;""")
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(URL,wait_until='domcontentloaded')
  def seed(met):
   page.evaluate("""async met=>{const {newGame}=await import('./world.mjs');const s={...newGame(),chapter:2,room:'cottage-interior',intro:true,found:['mumbles'],inventory:met?['ointment']:[],acquired:met?['shovel','ointment']:[],story:{cemetery:{door:true,wolf:true,memory:met,excavated:met,metUndertaker:met}}};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Dialogue flow fixture',progress:s}));}""",met)
   page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
  seed(True)
  bubble=page.locator('#stage .ordinary-dialogue')
  def talk():
   page.get_by_role('button',name='Talk',exact=True).click();page.locator('#stage [data-target=undertaker]').click()
   expect(bubble).to_contain_text('Any luck at the grave?');expect(bubble.locator('small')).to_have_count(0)
  talk()
  page.wait_for_function("url=>flowClips.some(a=>a.flowUrl===url&&a.currentTime>0&&!a.paused)",arg=row['file'],timeout=15000)
  # Non-interrupting menus preserve ordinary text; no timed dismissal.
  for menu in ('sanctuary','options'):
   page.locator('#'+menu).click();expect(page.locator('#panel')).to_be_visible();expect(bubble).to_have_count(1)
   page.get_by_role('button',name='Close',exact=True).click();expect(page.locator('#panel')).to_be_hidden()
  page.wait_for_function("url=>flowClips.some(a=>a.flowUrl===url&&a.flowEnded)",arg=row['file'],timeout=30000)
  page.wait_for_timeout(2000);expect(bubble).to_have_count(1)
  page.locator('#inventory-button').click();expect(page.locator('#panel')).to_be_visible();expect(bubble).to_have_count(0)
  expect(page.locator('#panel [data-choice=ointment]')).to_be_enabled()
  page.get_by_role('button',name='Close',exact=True).click()
  talk();page.locator('#abilities-button').click();expect(page.locator('#panel')).to_be_visible();expect(bubble).to_have_count(0)
  expect(page.locator('#panel [data-choice=mumbles]')).to_be_enabled()
  page.get_by_role('button',name='Close',exact=True).click()
  talk();page.get_by_role('button',name='Eye',exact=True).click();page.locator('#stage [data-target=recipe]').click()
  expect(bubble).to_have_count(1)
  page.locator('#stage .exit-arrow[data-target=cottage-front]').click();expect(bubble).to_have_count(0)
  assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.room")=='cottage-front'
  # First conversation must retain manual sequencing and never auto-advance.
  seed(False);page.get_by_role('button',name='Talk',exact=True).click();page.locator('#stage [data-target=undertaker]').click()
  protected=page.locator('#stage button.bubble');expect(protected).to_contain_text('What are you doing in my house?');expect(protected.locator('small')).to_have_text('Continue')
  page.wait_for_timeout(2500);expect(protected).to_contain_text('What are you doing in my house?')
  expect(page.locator('#inventory-button')).to_be_disabled();expect(page.locator('#abilities-button')).to_be_disabled()
  # A click/tap on the scene advances exactly one beat, without using a hotspot
  # or exiting. The dedicated Continue button remains usable.
  box=page.locator('#stage').bounding_box()
  x,y=box['x']+box['width']*.93,box['y']+box['height']*.75
  if mobile:page.touchscreen.tap(x,y)
  else:page.mouse.click(x,y)
  expect(protected).to_contain_text("Oh! I'm terribly sorry")
  assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.room")=='cottage-interior'
  protected.click();expect(protected).not_to_contain_text("Oh! I'm terribly sorry")
  assert not errors,errors
  print(f'{w}x{h}: ordinary text persistence, immediate loadout access, replacement, navigation, and protected scene-tap sequencing passed',flush=True)
  ctx.close()
 browser.close()
