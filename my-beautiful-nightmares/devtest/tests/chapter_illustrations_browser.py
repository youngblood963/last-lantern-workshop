"""Verify shared official chapter artwork and responsive navigation in real Chromium."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8951/')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
 for w,h in [(1440,900),(390,844),(844,390)]:
  ctx=browser.new_context(viewport={'width':w,'height':h})
  page=ctx.new_page()
  page.goto(URL,wait_until='domcontentloaded')
  page.evaluate("""()=>{localStorage.setItem('llw-mbn-collection-v1',JSON.stringify({unlocked:true,found:[]}));localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off')}""")
  page.reload(wait_until='domcontentloaded')
  page.locator('#chapter-select').click()
  cards=page.locator('.chapter-select-card')
  assert cards.count()==7
  sources=[]
  for index in range(7):
   card=cards.nth(index);card.scroll_into_view_if_needed()
   img=card.locator('img');img.evaluate('img=>img.decode()')
   source=img.get_attribute('src')
   assert 'chapter-title-' in source
   assert img.evaluate('img=>img.naturalWidth/img.naturalHeight')==1600/900
   assert card.locator('.chapter-illustration-caption').is_visible()
   assert card.bounding_box()['width']<=w
   sources.append(source)
  assert len(set(sources))==7
  assert page.get_by_role('button',name='Epilogue',exact=True).count()==1
  assert page.get_by_role('button',name='Credits',exact=True).count()==1
  page.get_by_role('button',name='Back to Main Menu').click()
  page.locator('#music-library').click()
  tracks=page.locator('.music-tracks button')
  assert tracks.count()==9
  for index in range(9):
   tracks.nth(index).click()
   img=page.locator('.music-cover');img.evaluate('img=>img.decode()')
   assert (img.get_attribute('src')==sources[index]) if index<7 else ('chapter-title-' not in img.get_attribute('src'))
  page.get_by_role('button',name='Back to Main Menu').click()
  page.locator('#chapter-select').click()
  cards.nth(1).click()
  assert page.locator('#game').is_visible()
  while page.locator('#stage .bubble').count():advance_bubble(page.locator('#stage .bubble'))
  page.locator('.chapter-title-trigger').click()
  page.locator('#panel .chapter-illustration-image').evaluate('img=>img.decode()')
  assert page.locator('#panel .chapter-illustration-image').get_attribute('src')==sources[1]
  page.get_by_role('button',name='Return to Scene').click()
  assert page.locator('#panel').is_hidden()
  print(f'{w}x{h}: all seven titles and music covers, epilogue/credits, chapter replay and title viewer verified',flush=True)
  ctx.close()
 browser.close()
