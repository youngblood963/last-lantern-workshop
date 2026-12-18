"""Real interactions on desktop and two touch layouts, with screenshot evidence."""
import os,re
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
OUT=Path(os.getenv('MBN_LAYERED_SCREENSHOTS','/tmp/mbn-layered-motion'));OUT.mkdir(parents=True,exist_ok=True)
def castle(**flags):return {'castle':{'gameplayVersion':2,**flags}}
CASES=[
 ('doll-shed',2,'gravedigger-shed',['living-doll'],{'cemetery':{'treeCleared':True,'wolf':True,'memory':True}},[],'ability','living-doll','shed-opening','room','gravedigger-shed-interior'),
 ('mumbles-shed',2,'gravedigger-shed',['mumbles'],{'cemetery':{'treeCleared':True,'wolf':True,'memory':True}},[],'ability','mumbles','shed-opening','room','gravedigger-shed-interior'),
 ('bucket-crawl',3,'cathedral-rooftop',['living-doll'],{'cathedral':{'introduced':True}},[],'ability','living-doll','bucket','story.cathedral.bucketWorm',True),
 ('bucket-shrink',3,'cathedral-rooftop',['mumbles'],{'cathedral':{'introduced':True}},[],'ability','mumbles','bucket','story.cathedral.bucketWorm',True),
 ('six-crawl',6,'six-side',['living-doll'],castle(window=3,kitchenLocked=True),[],'ability','living-doll','doggie-door','story.castle.kitchenOpen',True),
 ('six-shrink',6,'six-side',['mumbles'],castle(window=3,kitchenLocked=True),[],'ability','mumbles','doggie-door','story.castle.kitchenOpen',True),
 ('six-dog-entry',6,'six-upper',[],castle(retired=True),['six-dog-ball'],'item','six-dog-ball','housekeeper-door','story.castle.dogIn',True),
 ('six-dog-entry',6,'six-upper',[],castle(retired=True),['six-dog-biscuit'],'item','six-dog-biscuit','housekeeper-door','story.castle.dogIn',True),
 ('six-spiders',6,'six-upper',['spider-creature'],castle(retired=True,dogIn=True,dogSecured=True),[],'ability','spider-creature','bathroom-door','dialogue.after','six-spider-retreat'),
 ('six-phase-walk',6,'six-boiler',['ghost'],castle(storageFound=True),[],'ability','ghost','basement-wall','room','six-storage'),
 ('gracie',4,'farm-porch',['troll'],{'farm':{}},['stick'],'item','stick','gracie','story.farm.gracieGone',True),
 ('gracie',4,'farm-porch',['troll'],{'farm':{}},['toy'],'item','toy','gracie','story.farm.gracieGone',True),
 ('tutorial',1,'study',['mumbles'],{},[],'ability','mumbles','study-opening','acquired','study-key'),
]
def seed(page,ch,room,found,story,bag,reduce):
 page.goto(URL,wait_until='domcontentloaded')
 page.evaluate("""async ([chapter,room,found,story,bag,reduce])=>{const {newGame}=await import('./world.mjs');const s={...newGame(),chapter,room,found,story,inventory:bag,acquired:[...bag],intro:true,reduceMotion:reduce};if(room==='study'){s.tutorial=10;s.campaignTutorial=true}localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Layered animation verification',progress:s}));localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off');localStorage.setItem('llw-mbn-motion-reduced-v1',reduce?'on':'off')}""",[ch,room,found,story,bag,reduce])
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
def saved(page,field):
 return page.evaluate("""field=>field.split('.').reduce((v,k)=>v?.[k],JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress)""",field)
def activate(page,kind,actor,target):
 page.locator('#abilities-button' if kind=='ability' else '#inventory-button').click()
 page.locator(f'[data-choice="{actor}"]').click()
 page.get_by_role('button',name='Return to Scene',exact=True).click()
 page.locator(f'#stage [data-target="{target}"]').click()
def drain(page):
 for _ in range(20):
  b=page.locator('#stage .bubble')
  if not b.is_visible():return
  advance_bubble(b)
 raise AssertionError('Dialogue did not finish')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
 for label,w,h,reduce in [('desktop',1440,900,False),('portrait',390,844,False),('landscape',844,390,False),('reduced',390,844,True)]:
  for name,ch,room,found,story,bag,kind,actor,target,field,value in CASES:
   ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop',reduced_motion='reduce' if reduce else 'no-preference')
   page=ctx.new_page();page.set_default_timeout(12000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   seed(page,ch,room,found,story,bag,reduce);activate(page,kind,actor,target)
   got=saved(page,field);assert (value in got if isinstance(got,list) else value==got),(name,got,value)
   special=name in ('gracie','tutorial')
   selector='.farm-articulated-run' if name=='gracie' else '.tutorial-opening-layers' if name=='tutorial' else '.environmental-motion.'+name
   visual=page.locator(selector)
   if not reduce:
    expect(visual).to_be_visible()
    if not special:
     expect(visual).to_have_class(re.compile('playing'))
     assert visual.locator('.environmental-foreground').evaluate("e=>e.complete&&e.naturalWidth>0&&getComputedStyle(e).clipPath.startsWith('polygon')")
     assert visual.locator('.environmental-actor').first.evaluate("e=>e.complete&&e.naturalWidth>0")
     expect(page.locator('#inventory-button')).to_be_disabled()
     # Sample motion in the real stage without changing the CSS or state.
     page.wait_for_timeout(650);page.locator('#stage').screenshot(path=str(OUT/f'{label}-{name}-{actor}-mid.png'))
     page.wait_for_timeout(700);page.locator('#stage').screenshot(path=str(OUT/f'{label}-{name}-{actor}-late.png'))
     expect(visual).to_have_count(0,timeout=8000)
    else:
     page.wait_for_timeout(350);page.locator('#stage').screenshot(path=str(OUT/f'{label}-{name}-{actor}.png'))
   else:expect(visual).to_have_count(0)
   drain(page)
   if name in ('doll-shed','mumbles-shed'):
    page.get_by_role('button',name='Hand',exact=True).click();page.locator('#stage [data-target=shed-latch]').click();drain(page);assert saved(page,'story.cemetery.shedUnlocked')
    page.locator('#stage [data-target=shovel]').click();drain(page);assert 'shovel' in saved(page,'acquired')
   if name=='six-dog-entry':
    assert not saved(page,'story.castle.dogSecured')
    assert (actor in saved(page,'inventory'))==(actor=='six-dog-ball')
    page.locator('#stage [data-target="housekeeper-door"]').click()
    assert saved(page,'story.castle.dogSecured')
   if name=='six-spiders':assert saved(page,'story.castle.bathDone') and saved(page,'room')=='six-tapestry'
   if name=='six-phase-walk':assert saved(page,'story.castle.storageVisited') and not saved(page,'story.castle.storageOpen')
   assert not errors,errors
   ctx.close()
  print(label,'all environmental motion puzzle routes and motion preference passed',flush=True)
 # Deliberately fail decorative artwork loading; transaction and dialogue must survive.
 ctx=browser.new_context();page=ctx.new_page()
 page.route('**/doll-porch-layered.webp',lambda route:route.abort())
 seed(page,2,'gravedigger-shed',['living-doll'],{'cemetery':{'treeCleared':True,'wolf':True,'memory':True}},[],False)
 activate(page,'ability','living-doll','shed-opening');expect(page.locator('.environmental-motion')).to_have_count(0,timeout=8000)
 assert saved(page,'room')=='gravedigger-shed-interior';drain(page)
 page.get_by_role('button',name='Hand',exact=True).click();page.locator('#stage [data-target=shovel]').click();drain(page);assert 'shovel' in saved(page,'acquired')
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click();assert saved(page,'acquired').count('shovel')==1
 ctx.close();browser.close()
