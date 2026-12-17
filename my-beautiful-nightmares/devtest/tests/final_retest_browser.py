"""Owner retest captures of real rendered gameplay; seed only checkpoints, use native actions."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
OUT=Path(os.getenv('MBN_RETEST_SCREENSHOTS','/tmp/mbn-retest'));OUT.mkdir(parents=True,exist_ok=True)
def seed(page,ch,room,found,flags,bag=(),reduce=True,enter=None):
 page.goto(URL,wait_until='domcontentloaded')
 page.evaluate("""async ([chapter,room,found,flags,items,reduce,enter])=>{const {newGame,travel}=await import('./world.mjs');let s={...newGame(),chapter,room,found,story:{[{4:'farm',5:'workshop',6:'castle'}[chapter]]:flags},inventory:items,acquired:[...items],intro:true,reduceMotion:reduce};if(enter&&!travel(s,enter))throw Error('Cannot enter '+enter);localStorage.clear();localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Owner retest',progress:s}));localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off');localStorage.setItem('llw-mbn-motion-reduced-v1',reduce?'on':'off')}""",[ch,room,found,flags,list(bag),reduce,enter])
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
 expect(page.locator('#stage .scene')).to_be_visible()
def shot(page,label,name):
 page.locator('#stage img').evaluate_all("async imgs=>{await Promise.allSettled(imgs.map(e=>e.decode()));}")
 page.screenshot(path=str(OUT/f'{label}-{name}.png'),animations='allow',full_page=True) if label=='portrait' else page.locator('#stage').screenshot(path=str(OUT/f'{label}-{name}.png'),animations='allow')
def cursor(page,name):page.get_by_role('button',name=name,exact=True).click()
def target(page,t):page.locator(f'#stage [data-target="{t}"]').click()
def pick(page,kind,id,t):
 page.locator('#abilities-button' if kind=='ability' else '#inventory-button').click()
 page.locator(f'[data-choice="{id}"]').click()
 page.get_by_role('button',name='Return to Scene',exact=True).click()
 target(page,t)
def drain(page):
 for _ in range(25):
  b=page.locator('#stage .bubble')
  if not b.is_visible():return
  b.click()
 raise AssertionError('Dialogue loop')
def sprite(page,name):expect(page.locator(f'#stage [data-scene-art="{name}"]').first).to_be_visible()
def castle(**kw):return {'gameplayVersion':2,**kw}
with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--no-sandbox'])
 for label,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop')
  page=ctx.new_page();page.set_default_timeout(12000)
  seed(page,4,'farm-porch',['gargoyle'],{'permission':True,'narrativeVersion':1},enter='farm-backyard');sprite(page,'lottie');sprite(page,'gargoyle');shot(page,label,'01-farm-backyard')
  seed(page,4,'farm-road',[],{'permission':True,'narrativeVersion':1,'scarecrowOutfit':['bonnet','work-gloves']},['worn-shoes']);pick(page,'item','worn-shoes','scarecrow');sprite(page,'farm-scarecrow');shot(page,label,'02-awakened-scarecrow')
  for _ in range(3):page.locator('.bubble').click()
  expect(page.locator('.bubble')).to_contain_text('Crows can fly');expect(page.locator('[data-scene-art=farm-scarecrow]')).to_have_count(0);shot(page,label,'03-scarecrow-explanation')
  seed(page,5,'factory-rear',[],{'factoryLayout':2,'opening':True,'companion':True},enter='factory-interior');sprite(page,'five-sister-ribbon-pointing');shot(page,label,'04-factory-sister')
  seed(page,5,'carnival-midway',[],{'factoryLayout':2},enter='marionette-stage');sprite(page,'five-brother');shot(page,label,'05-younger-brother');drain(page);expect(page.locator('[data-scene-art=five-brother]')).to_have_count(0)
  seed(page,5,'funhouse',['living-machine'],{'factoryLayout':2,'companion':True,'witnessed':True,'brotherLeft':True,'youngerLeft':True});sprite(page,'five-brother');sprite(page,'five-fisher');sprite(page,'five-sister-ribbon-worried');page.locator('[data-target=carnival-midway]').focus();shot(page,label,'06-funhouse');cursor(page,'Talk');target(page,'sister');drain(page);sprite(page,'five-brother')
  seed(page,5,'carnival-midway',[],{'factoryLayout':2});page.locator('[data-target=marionette-stage]').focus();shot(page,label,'07-midway')
  seed(page,6,'six-tapestry',[],castle(window=3));cursor(page,'Eye');target(page,'den-door');expect(page.locator('#stage .scene')).to_have_attribute('src',__import__('re').compile('six-den-occupied'));shot(page,label,'08-occupied-den')
  seed(page,6,'six-upper',['hellhound'],castle(retired=True),reduce=False);pick(page,'ability','hellhound','housekeeper-door');expect(page.locator('.ability-animation.six-furry-friends')).to_be_visible();page.wait_for_timeout(350);shot(page,label,'09-furry-friends')
  seed(page,6,'six-storage',['ghost'],castle(storageFound=True));sprite(page,'six-item-rusted-key');shot(page,label,'10-rusted-key')
  seed(page,6,'six-boiler',[],castle());cursor(page,'Eye');target(page,'forge-plaque');page.locator('.bubble').click();expect(page.locator('.bubble')).to_contain_text("Well, I hope");shot(page,label,'11-forge-plaque')
  seed(page,6,'six-garden',[],castle(dug=True));sprite(page,'six-abomination-peeking');shot(page,label,'12-abomination-peeking')
  seed(page,6,'six-garden',[],castle(dug=True,bloom=True));sprite(page,'six-abomination-silhouette');shot(page,label,'13-abomination-emerged')
  seed(page,6,'six-rooftop',['gargoyle','medusa'],castle(roof=True));sprite(page,'six-broken-gargoyle');expect(page.locator('[data-target=broken-gargoyle]')).to_have_count(0);shot(page,label,'14-rooftop-before-crossing')
  pick(page,'ability','medusa','crossing');drain(page);cursor(page,'Talk');target(page,'original-gargoyle');sprite(page,'lottie');shot(page,label,'15-rooftop-discovery');drain(page)
  pick(page,'ability','medusa','broken-gargoyle');drain(page);sprite(page,'six-restored-gargoyle');shot(page,label,'16-rooftop-restored')
  ctx.close();print(label,'16 actual gameplay screenshots and retest interactions captured',flush=True)
 browser.close()
