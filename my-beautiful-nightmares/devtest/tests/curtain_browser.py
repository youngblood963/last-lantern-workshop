"""Exercise production post-game UI in Chromium, including save isolation."""
import os,json
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8923/my-beautiful-nightmares/devtest/')
ROSTER=['mumbles','living-doll','monster-under-the-bed','shadow-creature','doppelganger','undertaker','werewolf','skeleton','zombie','gargoyle','troll','banshee','siren','living-scarecrow','spider-creature','medusa','witch','living-machine','marionettist','the-hollow-stag','living-slime','ghost','abomination','vampire','hellhound']
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for name,w,h,ids in [('desktop',1440,900,ROSTER),('mobile',390,844,['mumbles','ghost','abomination']),('landscape',844,390,['living-doll','ghost'])]:
  ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=name!='desktop',is_mobile=name!='desktop',reduced_motion='reduce')
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(URL,wait_until='domcontentloaded')
  page.evaluate("""ids=>{const p={version:1,chapter:6,room:'six-rooftop',inventory:['light'],acquired:['light'],found:ids,story:{castle:{gameplayVersion:2,homecoming:true,epilogue:{page:8,phase:'show',complete:true}}},hints:{},shadow:0,knocks:0,door:false,intro:true,finished:false,dialogue:null,pending:null,reduceMotion:true};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Protected campaign',progress:p}));localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off');localStorage.setItem('llw-mbn-hide-notified','1');}""",ids)
  page.reload(wait_until='domcontentloaded')
  assert page.locator('#chapter-select').is_hidden()
  assert page.locator('#music-library').is_visible()==(len(ids)==25)
  page.locator('#continue').click()
  page.locator('.curtain-opening').wait_for()
  seen=[];thanks_seen=False
  while not page.locator('.curtain-results').count():
   if page.locator('.curtain-copy h2').count():
    seen.append(page.locator('.curtain-copy h2').inner_text())
    assert page.locator('.curtain-ability').inner_text()
    if seen[-1] in ('Witch','Abomination'):
     assert 'Special Voice Performances' in page.locator('.curtain-special').inner_text()
     assert ('Jen' if seen[-1]=='Witch' else 'Karl') in page.locator('.curtain-special').inner_text()
    page.locator('.curtain-figure .curtain-portrait').first.evaluate('e=>e.decode()')
    assert page.locator('.curtain-page').evaluate('e=>e.scrollWidth<=e.clientWidth+2')
   if page.locator('.curtain-thanks').count():
    assert 'To our friends and family who believed in us' in page.locator('.curtain-thanks').inner_text()
    assert "Thank you for helping bring Lottie's world to life." in page.locator('.curtain-thanks').inner_text()
    thanks_seen=True
   page.locator('.curtain-next').click()
  assert len(seen)==len(ids),seen
  assert thanks_seen
  assert f'{len(ids):02d} / 25' in page.locator('.curtain-results').inner_text()
  page.get_by_role('button',name='Return to Main Menu').wait_for(timeout=12000)
  assert page.locator('.curtain-mystery').count()==0
  assert '???' not in page.locator('.curtain-page').inner_text()
  page.get_by_role('button',name='Return to Main Menu').click()
  assert page.locator('#chapter-select').is_visible()
  assert page.locator('#music-library').is_visible()
  before=page.evaluate("localStorage.getItem('llw-mbn-saves-v1:auto')")
  page.reload(wait_until='domcontentloaded')
  page.locator('#chapter-select').click()
  page.get_by_role('button',name='Chapter One — Things That Go Bump',exact=False).click()
  # Verify replay cannot overwrite the campaign; quit after initial dialogue.
  while page.locator('#stage .bubble').count():advance_bubble(page.locator('#stage .bubble'))
  page.locator('#options').click()
  assert page.get_by_role('button',name='Save Game',exact=True).count()==0
  page.get_by_role('button',name='Return to Title').click()
  assert page.evaluate("localStorage.getItem('llw-mbn-saves-v1:auto')")==before
  page.locator('#chapter-select').click()
  page.get_by_role('button',name='Credits',exact=True).click()
  page.locator('.curtain-opening').wait_for()
  page.locator('#options').click()
  page.get_by_role('button',name='Return to Title').click()
  assert page.evaluate("localStorage.getItem('llw-mbn-saves-v1:auto')")==before
  page.locator('#music-library').click()
  assert page.locator('.music-tracks button').count()==(10 if len(ids)==25 else 9)
  assert page.get_by_role('button',name='Come Out, Come Out',exact=True).count()==(1 if len(ids)==25 else 0)
  page.get_by_role('button',name='The Monsters’ Curtain Call').click()
  assert page.locator('audio').get_attribute('src').endswith('the-monsters-curtain-call.mp3')
  if os.getenv('MBN_CURTAIN_AUDIO')=='1':
   page.wait_for_function("document.querySelector('.music-library audio').currentTime>0",timeout=30000)
   page.locator('audio').evaluate('e=>e.pause()')
   assert page.locator('audio').evaluate('e=>e.paused')
  page.locator('.music-library input').evaluate("e=>{e.value='0.4';e.dispatchEvent(new Event('input',{bubbles:true}))}")
  assert page.evaluate("localStorage.getItem('llw-mbn-music-volume')")=='0.4'
  page.get_by_role('button',name='Back to Main Menu').click()
  assert not page.locator('#panel').is_visible()
  assert page.locator('#title-screen').is_visible()
  assert not errors,errors
  print(name,'passed',len(ids),'recruits',flush=True)
  ctx.close()
 browser.close()

