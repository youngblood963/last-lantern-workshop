"""Actual Chromium scene placement, hotspot alignment, glow and pickup checks."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright

URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
CASES=[
 (2,'cemetery-entrance',{},[('toe','toe',False,True)]),
 (2,'cottage-rear',{},[('rib','rib',False,True)]),
 (2,'cottage-interior',{},[('teddy','teddy',False,False)]),
 (5,'marionette-stage',{},[('stage-teddy','item-stage-teddy',False,True),('prop-chain','item-prop-chain',True,True),('winding-crank','item-winding-crank',True,True)]),
 (6,'six-den',{'gameplayVersion':2,'retired':True},[('six-bedroom-key','six-item-bedroom-key',True,True)]),
]
with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--no-sandbox'])
 for mobile in (False,True):
  for highlights in (False,True):
   context=browser.new_context(viewport={'width':844 if mobile else 1350,'height':390 if mobile else 900},is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
   page=context.new_page()
   def tap(loc):loc.tap() if mobile else loc.click()
   def fixture(chapter,room,flags,found=()):
    page.goto(URL,wait_until='domcontentloaded')
    story={ {2:'cemetery',5:'workshop',6:'castle'}[chapter]:flags}
    state=dict(version=1,chapter=chapter,room=room,inventory=[],acquired=[],found=list(found),story=story,hints={},shadow=0,knocks=0,door=False,intro=True,finished=False,dialogue=None,pending=None,reduceMotion=True)
    page.evaluate("""([state,highlights])=>{localStorage.clear();localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Sprite fixture',progress:state}));localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off');if(highlights)localStorage.setItem('llw-mbn-interaction-highlights','on');}""",[state,highlights])
    page.reload(wait_until='domcontentloaded')
    tap(page.get_by_role('button',name='Continue',exact=True))
    page.locator('#stage .scene').evaluate('e=>e.decode()')
   def quiet():
    for _ in range(20):
     if not page.locator('.bubble').count():return
     advance_bubble(page.locator('.bubble'))
    raise AssertionError('dialogue did not clear')
   for chapter,room,flags,items in CASES:
    fixture(chapter,room,flags)
    tap(page.get_by_role('button',name='Hand',exact=True))
    for target,art,glow,pickup in items:
     spot=page.locator(f'#stage .hotspot[data-target="{target}"]')
     sprite=page.locator(f'#stage [data-scene-art="{art}"]')
     sprite.evaluate('e=>e.decode()')
     assert spot.evaluate("""e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}"""),(room,target)
     assert sprite.evaluate("""(e,id)=>{const a=e.getBoundingClientRect(),b=document.querySelector('[data-target="'+id+'"]').getBoundingClientRect();return a.left>=b.left-2&&a.right<=b.right+2&&a.top>=b.top-2&&a.bottom<=b.bottom+2}""",target),(room,target)
     if not mobile:
      spot.hover()
      assert ('interaction-lit' in sprite.get_attribute('class')) == (highlights and glow),(room,target)
     if pickup:
      tap(spot);quiet()
      assert sprite.count()==0 and spot.count()==0,(room,target)
      assert page.evaluate("id=>JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.acquired.includes(id)",target)
    for arrow in page.locator('#stage .exit-arrow').all():
     assert arrow.evaluate("""e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}"""),room
    if any(pickup for _,_,_,pickup in items):
     page.reload(wait_until='domcontentloaded');tap(page.get_by_role('button',name='Continue',exact=True))
     for target,art,glow,pickup in items:
      if pickup:assert page.locator(f'#stage [data-scene-art="{art}"]').count()==0
   fixture(2,'cottage-interior',{},('undertaker',))
   assert page.locator('#stage [data-scene-art=teddy]').count()==0
   fixture(5,'factory-gate',{'crossing':'web'})
   web=page.locator('#stage [data-scene-art=five-web]')
   assert web.evaluate("""async e=>{await e.decode();return e.naturalWidth===443&&e.naturalHeight===456&&e.style.width==='28%'&&e.style.top==='20%';}""")
   assert page.locator('#stage [data-scene-art=five-overgrowth]').count()==0
   fixture(5,'factory-gate',{'crossing':'vines'})
   assert page.locator('#stage [data-scene-art=five-overgrowth]').count()==1
   assert page.locator('#stage [data-scene-art=five-web]').count()==0
   context.close()
   print(f'Sprite placement: {"touch" if mobile else "desktop"}, highlights {"ON" if highlights else "OFF"} passed',flush=True)
 browser.close()
