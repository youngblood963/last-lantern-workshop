from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image,ImageDraw
import json,os
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8941/')
out=Path(os.getenv('MBN_VISUAL_OUT','visual'));out.mkdir(parents=True,exist_ok=True)
roster=['mumbles','living-doll','monster-under-the-bed','shadow-creature','doppelganger','undertaker','werewolf','skeleton','zombie','gargoyle','troll','banshee','siren','living-scarecrow','spider-creature','medusa','witch','living-machine','marionettist','the-hollow-stag','living-slime','ghost','abomination','vampire','hellhound']
def init(page,ids,flags,room='six-rooftop',dialogue=None,reduce=False,inventory=None):
 p=dict(version=1,chapter=6,room=room,inventory=inventory or [],acquired=inventory or [],found=ids,story={'castle':{'gameplayVersion':2,**flags}},hints={},shadow=0,knocks=0,door=False,intro=True,finished=False,dialogue=dialogue,pending=None,reduceMotion=reduce)
 page.goto(URL,wait_until='domcontentloaded')
 page.evaluate("""p=>{localStorage.clear();localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'QA fixture',progress:p}));localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off')}""",p)
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
 page.locator('#stage').wait_for()
def inside(locator,parent):
 return locator.evaluate("""e=>{let a=e.getBoundingClientRect(),b=e.closest(arguments[0])?.getBoundingClientRect();return !!b&&a.left>=b.left-1&&a.top>=b.top-1&&a.right<=b.right+1&&a.bottom<=b.bottom+1}""",parent) # unused
def rect(l):return l.bounding_box()
def contained(a,b):return a['x']>=b['x']-1 and a['y']>=b['y']-1 and a['x']+a['width']<=b['x']+b['width']+1 and a['y']+a['height']<=b['y']+b['height']+1
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for label,w,h,ids in [('desktop',1440,900,roster),('portrait',390,844,['mumbles','witch','abomination','hellhound']),('landscape',844,390,['mumbles','ghost','hellhound'])]:
  ctx=b.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop',reduced_motion='no-preference')
  page=ctx.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
  init(page,ids,{'homecoming':True,'epilogue':{'page':8,'phase':'show','complete':True}})
  page.locator('.curtain-opening').wait_for(timeout=10000)
  seq=0
  while not page.locator('.curtain-results').count():
   if page.locator('.curtain-figure').count():
    im=page.locator('.curtain-portrait');im.evaluate('e=>e.decode()')
    fig=rect(page.locator('.curtain-figure'));pic=rect(im);assert contained(pic,fig),(label,seq,fig,pic)
    assert abs((pic['x']+pic['width']/2)-(fig['x']+fig['width']/2))<=1
    assert abs((pic['y']+pic['height']/2)-(fig['y']+fig['height']/2))<=1
    page.wait_for_timeout(680);name=page.locator('.curtain-copy h2').inner_text()
    page.locator('.curtain-page').screenshot(path=str(out/f'{label}-{seq:02d}-{name}.png'),animations='allow');seq+=1
   if page.locator('.curtain-lottie-wave').count():
    im=page.locator('.curtain-farewell-portrait');im.evaluate('e=>e.decode()');assert contained(rect(im),rect(page.locator('.curtain-lottie-wave')))
    page.wait_for_timeout(1200);page.locator('.curtain-page').screenshot(path=str(out/f'{label}-farewell.png'),animations='allow')
   page.locator('.curtain-next').click()
  assert seq==len(ids);assert f'{len(ids):02d} / 25' in page.locator('.curtain-results').inner_text()
  page.get_by_role('button',name='Return to Main Menu').wait_for(timeout=12000)
  assert page.locator('.curtain-mystery').count()==0 # Superseded by the approved permanent Hide-and-Seek unlock.
  page.get_by_role('button',name='Return to Main Menu').click();assert page.locator('#chapter-select').is_visible()
  assert not errs,errs;print(label,'credits',seq,'centered and bounded',flush=True)
  # Inspect each dialogue-bearing epilogue illustration directly at three aspect ratios.
  for n in [0,3,4,5,6]:
   init(page,ids,{'homecoming':True,'epilogue':{'page':n,'phase':'show'}},reduce=True)
   bubble=page.locator('.epilogue-dialogue');bubble.wait_for(timeout=10000);page.locator('.epilogue-art').evaluate('e=>e.decode()')
   assert contained(rect(bubble),rect(page.locator('#stage'))),(label,n,rect(bubble),rect(page.locator('#stage')))
   page.locator('#stage').screenshot(path=str(out/f'{label}-epilogue-{n}.png'))
  for n in [1,2,7]:
   init(page,ids,{'homecoming':True,'epilogue':{'page':n,'phase':'show'}},reduce=True)
   page.locator('.epilogue-art').evaluate('e=>e.decode()')
   assert not page.locator('.epilogue-dialogue').count()
   page.locator('#stage').screenshot(path=str(out/f'{label}-epilogue-{n}.png'))
  print(label,'epilogue in scene',flush=True);ctx.close()
 b.close()
