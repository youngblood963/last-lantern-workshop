"""Private owner-approved ambient presentation checks. Actual Chromium; no live deployment."""
import os
from playwright.sync_api import sync_playwright,expect
from dialogue_browser_helpers import advance_bubble
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
def seed(page,ch,room,flags,reduce=False,enter=None):
 page.goto(URL,wait_until='domcontentloaded')
 page.evaluate("""async ([chapter,room,flags,reduce,enter])=>{const {newGame,travel}=await import('./world.mjs');let s={...newGame(),chapter,room,found:[],story:{[{1:'one',2:'cemetery',3:'cathedral',4:'farm',5:'workshop',6:'castle'}[chapter]]:flags},intro:true,reduceMotion:reduce};if(enter&&!travel(s,enter))throw Error('Cannot enter '+enter);localStorage.clear();localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Owner retest',progress:s}));localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off');localStorage.setItem('llw-mbn-motion-reduced-v1',reduce?'on':'off')}""",[ch,room,flags,reduce,enter])
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click();expect(page.locator('#stage .scene')).to_be_visible()
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for name,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=name!='desktop',has_touch=name!='desktop')
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  seed(page,5,'carnival-midway',{'factoryLayout':2});expect(page.locator('.approved-ambient img')).to_have_count(5);assert page.locator('.approved-ambient').evaluate("e=>getComputedStyle(e).pointerEvents==='none'");expect(page.locator('[data-target=marionette-stage]')).to_be_visible()
  seed(page,5,'marionette-stage',{'factoryLayout':2},enter='carousel-rear');expect(page.locator('[data-scene-art=five-brother]')).to_be_visible();expect(page.locator('[data-scene-art=item-broken-marionette]')).to_have_count(0);advance_bubble(page.locator('.bubble'));expect(page.locator('[data-scene-art=five-brother]')).to_have_count(0);expect(page.locator('[data-scene-art=item-broken-marionette]')).to_have_count(0);page.wait_for_timeout(5800);expect(page.locator('[data-scene-art=item-broken-marionette]')).to_have_count(0);expect(page.locator('[data-scene-art=item-broken-marionette]')).to_be_visible(timeout=4000)
  seed(page,5,'marionette-stage',{'factoryLayout':2},reduce=True,enter='carousel-rear');advance_bubble(page.locator('.bubble'));expect(page.locator('[data-scene-art=item-broken-marionette]')).to_be_visible()
  seed(page,5,'carnival-midway',{'factoryLayout':2},reduce=True);expect(page.locator('.approved-ambient')).to_have_count(0)
  assert not errors,errors
  print(name,'approved ambient, pointer transparency, hidden/revealed puppet, reduced motion passed',flush=True);ctx.close()
 browser.close()
