"""Rendered regression for ability visuals and interruption. Uses isolated save fixtures."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
OUT=Path(os.getenv('MBN_ABILITY_SCREENSHOTS','/tmp/mbn-ability-feedback'));OUT.mkdir(parents=True,exist_ok=True)
CASES=[
 ('shrink',3,'cathedral-rooftop',['mumbles'],{'cathedral':{'introduced':True,'sirenReliability':1}},'bucket','mumbles','.ability-animation.bucket-shrink','story.cathedral.bucketWorm',True,[]),
 ('growth',4,'farm-tower',['troll'],{'farm':{'sawTower':True}},'tower','troll','.ability-feedback.feedback-grow','story.farm.towerAccess',True,[]),
 ('web',5,'factory-gate',['spider-creature'],{'workshop':{'factoryLayout':2}},'fence','spider-creature','.ability-feedback.feedback-web','story.workshop.crossing','web',[]),
 ('hand',6,'six-upper',['ghost','skeleton'],{'castle':{'gameplayVersion':2,'floorFound':True}},'floorboard','skeleton','.ability-animation.six-hand-closeup','acquired','six-garden-key',[]),
 ('rot',6,'six-upper',['ghost','zombie'],{'castle':{'gameplayVersion':2,'floorFound':True}},'floorboard','zombie','.ability-feedback.feedback-decay','story.castle.floorRot',True,[]),
 ('strings',6,'six-tapestry',['marionettist'],{'castle':{'gameplayVersion':2,'window':3}},'den-door','marionettist','.ability-animation.six-marionettist','dialogue.after','six-retire',[]),
 ('machine',6,'six-study',['living-scarecrow'],{'castle':{'gameplayVersion':2,'retired':True,'dogSecured':True,'bathDone':True}},'contraption','living-scarecrow','.ability-animation.six-mechanical','story.castle.observatory',True,[]),
 ('chase',6,'six-upper',['hellhound'],{'castle':{'gameplayVersion':2,'retired':True}},'housekeeper-door','hellhound','.ability-animation.six-furry-friends','story.castle.dogIn',True,[]),
 ('repair',6,'six-rooftop',['living-slime'],{'castle':{'gameplayVersion':2,'roof':True}},'crossing','living-slime','.ability-feedback.feedback-slime','story.castle.crossing','living-slime',[]),
 ('transmutation',6,'six-storage',['witch'],{'castle':{'gameplayVersion':2,'storageVisited':True}},'six-rusted-key','witch','.ability-feedback.feedback-magic','acquired','six-garden-key',['six-rusted-key']),
]
def seed(page,chapter,room,found,story,bag,reduce):
 page.goto(URL,wait_until='domcontentloaded')
 page.evaluate("""async ([chapter,room,found,story,bag,reduce])=>{const {newGame}=await import('./world.mjs');const s={...newGame(),chapter,room,found,story,inventory:bag,acquired:bag,intro:true,reduceMotion:reduce};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Ability audit',progress:s}));localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off')}""",[chapter,room,found,story,bag,reduce])
 page.reload(wait_until='domcontentloaded')
 page.locator('#continue').click()
def saved(page,field,expected):
 val=page.evaluate("""field=>field.split('.').reduce((o,k)=>o?.[k],JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress)""",field)
 assert (expected in val if isinstance(val,list) else val==expected),(field,val,expected)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
 for label,w,h,reduce in [('desktop',1440,900,False),('mobile',844,390,False),('reduced',390,844,True)]:
  for name,chapter,room,found,story,target,actor,selector,field,expected,bag in CASES:
   context=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop',reduced_motion='reduce' if reduce else 'no-preference')
   page=context.new_page();page.set_default_timeout(12000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   seed(page,chapter,room,found,story,bag,reduce)
   page.locator('#abilities-button').click();page.locator(f'[data-choice="{actor}"]').click()
   page.get_by_role('button',name='Return to Scene',exact=True).click()
   if bag:
    page.locator('#inventory-button').click();page.locator(f'[data-choice="{target}"]').click()
   else:page.locator(f'[data-target="{target}"]').click()
   saved(page,field,expected)
   if not reduce:
    visual=page.locator(selector)
    expect(visual).to_be_visible()
    if selector.startswith('.ability-animation'):
     expect(visual).to_have_class(__import__('re').compile('playing'))
     assert visual.locator('img').first.evaluate('e=>e.complete&&e.naturalWidth>0')
    expect(page.locator('#inventory-button')).to_be_disabled()
    page.screenshot(path=str(OUT/f'{label}-{name}.png'))
    if name in ('hand','growth','transmutation'):
     page.reload(wait_until='domcontentloaded');page.locator('#continue').click();saved(page,field,expected)
    else:expect(visual).to_have_count(0,timeout=12000)
   else:expect(page.locator(selector)).to_have_count(0)
   if name=='strings':
    while page.locator('.bubble').count():advance_bubble(page.locator('.bubble'))
    saved(page,'story.castle.retired',True)
   assert not errors,errors
   context.close()
  # Siren: actual art coordinate and click target are the same on both layouts.
  context=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop')
  page=context.new_page()
  seed(page,3,'moonlit-dock',['mumbles'],{'cathedral':{'introduced':True,'sirenReliability':1,'fisherGone':True,'sirenActive':True,'sirenArmed':True,'sirenOpportunities':1}},['worm'],True)
  page.locator('#inventory-button').click();page.locator('[data-choice="worm"]').click();page.get_by_role('button',name='Return to Scene',exact=True).click()
  hit=page.locator('[data-target="dock-water"]');expect(hit).to_be_visible()
  pos=hit.evaluate("e=>[e.style.left,e.style.top,e.style.width,e.style.height]")
  assert pos==['65%','50%','18%','12%'],pos
  page.screenshot(path=str(OUT/f'{label}-siren.png'));hit.click()
  assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.story.cathedral.siren")
  context.close();print(label,'ability visuals, saved outcomes, reduced motion / refresh and Siren target passed',flush=True)
 browser.close()
