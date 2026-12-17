"""Live DOM tests on desktop and emulated touch viewports; fixture saves are isolated."""
import os
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright, expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8951/')
OUTPUT=Path(os.getenv('MBN_ACHIEVEMENT_SCREENSHOTS','/tmp/mbn-achievements'))
OUTPUT.mkdir(parents=True,exist_ok=True)
KEY='llw-mbn-achievements-v1'
def earned(page):
 return page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-achievements-v1')).earned")
def gallery(page, expected, secret=False):
 b=page.get_by_role('button',name='Achievements',exact=True)
 if page.viewport_size['width']<1440:b.tap()
 else:b.click()
 expect(page.locator('#panel h2')).to_have_text('Achievements')
 expect(page.locator('.achievement-card')).to_have_count(21 if secret else 19)
 expect(page.locator('.achievement-summary p')).to_contain_text(f'{expected} / {21 if secret else 18} unlocked')
 if secret:
  assert page.locator('[data-achievement="hide-unlock"] h3').inner_text()=='Come Out, Come Out'
  assert page.locator('[data-achievement="hide-unlock"].earned').count()==1
  assert page.locator('[data-achievement="hide-round"].locked,[data-achievement="hide-best"].locked').count()==2
 else:
  assert page.locator('[data-achievement="hide-unlock"] h3').inner_text()=='????'
  assert page.locator('[data-achievement="hide-unlock"] img').count()==0
  assert page.locator('[data-achievement="hide-round"],[data-achievement="hide-best"]').count()==0
 # Dialog scrollWidth includes its ornamental border, even when the decoration is clipped.
 # Validate the actual scrollable gallery and all card content against the usable client rect.
 bounds=page.evaluate("""()=>{const p=document.querySelector('#panel'), g=p.querySelector('.achievement-gallery'), r=p.getBoundingClientRect(), left=r.left+p.clientLeft, right=left+p.clientWidth;
 const cards=[...g.querySelectorAll('.achievement-card,.achievement-copy,.achievement-art')].map(c=>c.getBoundingClientRect());
 return {within:cards.every(b=>b.left>=left-1&&b.right<=right+1),gallery:[g.scrollWidth,g.clientWidth],dialog:[p.scrollWidth,p.clientWidth],overflow:getComputedStyle(p).overflowX};
 }""")
 assert bounds['within'] and bounds['gallery'][0]<=bounds['gallery'][1]+1 and bounds['overflow']=='hidden',bounds
 # force lazy badge art to load for the visual evidence
 page.locator('.achievement-image').evaluate_all("imgs=>Promise.all(imgs.map(i=>{i.loading='eager';return i.decode()}))")
 assert page.locator('.achievement-card.locked .achievement-art').first.evaluate("e=>getComputedStyle(e).filter")=='grayscale(1)'
def seed(page, n):
 page.evaluate("""async n=>{
 const {newGame}=await import('./world.mjs');
 const s=newGame();Object.assign(s,{chapter:2,room:'casket',intro:true,reduceMotion:true,found:['mumbles','living-doll','monster-under-the-bed','undertaker'],inventory:['bones'],acquired:['bones'],story:{chapterOneComplete:true,cemetery:{excavated:true}}});
 localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Autosave',timestamp:null,progress:s}));
 if(n===1)localStorage.setItem('llw-mbn-collection-v1',JSON.stringify({unlocked:true,found:s.found}));
 }""",n)
 page.reload(wait_until='domcontentloaded')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
 for width,height in [(1440,900),(390,844),(844,390)]:
  context=browser.new_context(viewport={'width':width,'height':height},has_touch=width!=1440,reduced_motion='reduce')
  page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(URL,wait_until='domcontentloaded')
  page.evaluate("localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off')")
  page.reload(wait_until='domcontentloaded')
  gallery(page,0)
  if width in (1440,390):page.screenshot(path=str(OUTPUT/f'gallery-locked-{width}.png'))
  page.get_by_role('button',name='Close',exact=True).click()
  seed(page,0)
  assert set(earned(page))=={'chapter-1','friends-1'}
  assert page.locator('.achievement-toast').count()==0
  gallery(page,2)
  if width in (1440,390):page.screenshot(path=str(OUTPUT/f'gallery-mixed-{width}.png'))
  page.get_by_role('button',name='Close',exact=True).click()
  page.locator('#continue').click()
  # A real successful recruitment crosses a milestone and discovers the first optional monster.
  page.locator('#inventory-button').click()
  page.locator('[data-choice="bones"]').click()
  page.get_by_role('button',name='Return to Scene',exact=True).click()
  page.locator('#stage [data-target="remains"]').click()
  expect(page.locator('#stage .bubble')).to_be_visible()
  assert page.locator('.achievement-toast:visible').count()==0
  assert {'friends-5','optional-first'}<=set(earned(page))
  for _ in range(10):
   bubble=page.locator('#stage .bubble')
   if not bubble.is_visible():break
   advance_bubble(bubble)
  toast=page.locator('.achievement-toast:visible')
  expect(toast).to_contain_text('A Growing Family',timeout=12000)
  if width in (1440,390):page.screenshot(path=str(OUTPUT/f'notification-{width}.png'))
  # Opening Options pauses the toast, not the gameplay.
  page.locator('#options').click()
  expect(toast).to_have_count(0)
  gallery(page,4)
  page.get_by_role('button',name='Back to Options',exact=True).click()
  page.get_by_role('button',name='Close',exact=True).click()
  expect(toast).to_contain_text('Curious Little Thing',timeout=12000)
  expect(toast).to_have_count(0,timeout=8000)
  page.reload(wait_until='domcontentloaded')
  assert {'friends-5','optional-first'}<=set(earned(page))
  assert page.locator('.achievement-toast').count()==0
  # Completing the collection reveals the secret achievements but cannot award a round or improved best.
  page.evaluate("""async()=>{const {rosterIds}=await import('./postgame.mjs');localStorage.setItem('llw-mbn-collection-v1',JSON.stringify({unlocked:true,found:rosterIds}));localStorage.setItem('llw-mbn-achievements-v1',JSON.stringify({earned:['chapter-0','alternate'],found:[]}));}""")
  page.reload(wait_until='domcontentloaded')
  expect(page.locator('#panel h2')).to_have_text('Easter Egg Unlocked!')
  page.get_by_role('button',name='OK',exact=True).click()
  gallery(page,18,secret=True)
  assert '86%' in page.locator('.achievement-summary').inner_text()
  assert {'hide-unlock'}<=set(earned(page)) and not {'hide-round','hide-best'}&set(earned(page))
  assert page.locator('.achievement-toast').count()==0
  if width in (1440,390):page.screenshot(path=str(OUTPUT/f'gallery-complete-{width}.png'))
  page.get_by_role('button',name='Close',exact=True).click()
  page.locator('#new-game').click()
  page.get_by_role('button',name='Start over',exact=True).click()
  page.get_by_role('button',name='Skip Tutorial',exact=True).click()
  expect(page.get_by_role('button',name='Continue to Next Chapter',exact=True)).to_be_visible(timeout=10000)
  assert len(earned(page))==18
  assert not errors,errors
  context.close()
  print(f'{width}x{height}: gallery, real recruitment, queued notifications, Options, persistence, secret unlock, and secret protection passed',flush=True)
 browser.close()

