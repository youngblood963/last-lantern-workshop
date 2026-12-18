"""Owner retest captures of real rendered gameplay; seed only checkpoints, use native actions."""
import os
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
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
  advance_bubble(b)
 raise AssertionError('Dialogue loop')
def sprite(page,name):expect(page.locator(f'#stage [data-scene-art="{name}"]').first).to_be_visible()
def castle(**kw):return {'gameplayVersion':2,**kw}
def check_street_gust(page):
 # Accelerate only the idle scheduler, never the gust itself or other animations.
 page.add_init_script("""(()=>{const schedule=window.setTimeout.bind(window);window.setTimeout=(fn,ms,...args)=>schedule(fn,ms>=15000&&ms<=40000&&new Error().stack.includes('street-gust.mjs')?2200:ms,...args);const NativeAudio=window.Audio;window.windClips=[];window.Audio=function(...args){const a=new NativeAudio(...args);if(String(args[0]).includes('street-wind.ogg'))window.windClips.push(a);return a};window.Audio.prototype=NativeAudio.prototype;})()""")
 page.goto(URL,wait_until='domcontentloaded')
 page.evaluate("""async()=>{const {newGame}=await import('./world.mjs');localStorage.clear();const s={...newGame(),chapter:1,room:'street',intro:true,reduceMotion:false};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Street gust check',progress:s}));localStorage.setItem('llw-mbn-music-enabled','off');localStorage.setItem('llw-mbn-dialogue-enabled','off');localStorage.setItem('llw-mbn-sfx-enabled','on');localStorage.setItem('llw-mbn-sfx-volume','0.6');localStorage.setItem('llw-mbn-motion-reduced-v1','off')}""")
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
 expect(page.locator('.street-gust-leaf')).to_have_count(5)
 assert page.locator('.round-four-ambient').evaluate("e=>getComputedStyle(e).pointerEvents==='none'")
 before=page.locator('.street-gust-leaf').first.evaluate("e=>e.style.left")
 page.wait_for_function("windClips.some(a=>!a.paused&&!a.loop&&a.volume>0)",timeout=10000)
 expect(page.locator('.street-gust-foliage')).to_be_visible(timeout=10000)
 page.wait_for_function("(before)=>document.querySelector('.street-gust-leaf').style.left!==before",arg=before,timeout=10000)
 expect(page.locator('.approved-ambient .cloud')).to_be_visible()
 # The new yard ambience deliberately uses the same wind asset as a loop.
 # Snapshot the actual Street one-shot before navigation, then verify its cleanup
 # independently of the newly mounted yard room loop.
 page.evaluate("window.streetGustClips=windClips.filter(a=>!a.loop)")
 assert page.evaluate("streetGustClips.length>0")
 page.locator('[data-target=yard]').click()
 expect(page.locator('.street-gust-leaf')).to_have_count(0)
 page.wait_for_function("streetGustClips.every(a=>a.paused)")
 page.wait_for_function("windClips.some(a=>a.loop&&!a.paused&&a.volume>0)")
 print('Street gust: real browser audio, canvas, delayed leaves, independent cloud, navigation cleanup passed',flush=True)

with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--no-sandbox'])
 for label,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop')
  page=ctx.new_page();page.set_default_timeout(12000)
  check_street_gust(page)
  seed(page,4,'farm-porch',['gargoyle'],{'permission':True,'narrativeVersion':1},enter='farm-backyard');sprite(page,'lottie');sprite(page,'gargoyle');shot(page,label,'01-farm-backyard')
  seed(page,4,'farm-road',[],{'permission':True,'narrativeVersion':1,'scarecrowOutfit':['bonnet','work-gloves']},['worn-shoes']);pick(page,'item','worn-shoes','scarecrow');sprite(page,'farm-scarecrow');shot(page,label,'02-awakened-scarecrow')
  for _ in range(3):advance_bubble(page.locator('.bubble'))
  expect(page.locator('.bubble')).to_contain_text('Crows can fly');expect(page.locator('[data-scene-art=farm-scarecrow]')).to_have_count(0);shot(page,label,'03-scarecrow-explanation')
  seed(page,5,'factory-rear',[],{'factoryLayout':2,'opening':True,'companion':True},enter='factory-interior');sprite(page,'five-sister-ribbon-pointing');shot(page,label,'04-factory-sister')
  seed(page,5,'carnival-midway',[],{'factoryLayout':2},enter='marionette-stage');expect(page.locator('[data-scene-art=five-brother]')).to_have_count(0);expect(page.locator('[data-scene-art=item-broken-marionette]')).to_have_count(0)
  seed(page,5,'marionette-stage',[],{'factoryLayout':2},enter='carousel-rear');sprite(page,'five-brother');expect(page.locator('[data-scene-art=item-broken-marionette]')).to_have_count(0);expect(page.locator('.bubble')).to_contain_text('What are you looking at?');shot(page,label,'05-younger-brother');drain(page);expect(page.locator('[data-scene-art=five-brother]')).to_have_count(0);sprite(page,'item-broken-marionette')
  seed(page,5,'funhouse',['living-machine'],{'factoryLayout':2,'companion':True,'witnessed':True,'brotherLeft':True,'youngerLeft':True});sprite(page,'five-brother');sprite(page,'five-fisher');sprite(page,'five-sister-ribbon-worried');page.locator('[data-target=carnival-midway]').focus();shot(page,label,'06-funhouse');cursor(page,'Talk');target(page,'sister');drain(page);expect(page.locator('[data-scene-art=five-brother]')).to_have_count(0);sprite(page,'five-marionettist-grief')
  seed(page,5,'funhouse',['living-machine'],{'factoryLayout':2,'companion':True,'witnessed':True,'brotherLeft':True,'youngerLeft':True},reduce=False);cursor(page,'Talk');target(page,'sister')
  for _ in range(5):advance_bubble(page.locator('.bubble'))
  motion=page.locator('.funhouse-sibling-departure');expect(motion).to_be_visible();assert motion.evaluate("e=>getComputedStyle(e).pointerEvents==='none'");expect(page.locator('[data-scene-art=five-marionettist-grief]')).to_have_count(0);expect(page.locator('[data-target=carnival-midway]')).to_be_visible();expect(motion).to_have_count(0,timeout=15000);sprite(page,'five-marionettist-grief')
  seed(page,5,'carnival-midway',[],{'factoryLayout':2});page.locator('[data-target=marionette-stage]').focus();shot(page,label,'07-midway')
  seed(page,6,'six-tapestry',[],castle(window=3));cursor(page,'Eye');target(page,'den-door');expect(page.locator('#stage .scene')).to_have_attribute('src',__import__('re').compile('six-den-occupied'));shot(page,label,'08-occupied-den')
  seed(page,6,'six-upper',[],castle(retired=True),['six-dog-ball'],reduce=False);sprite(page,'six-dog-awake');shot(page,label,'17-shepherd-standing');pick(page,'item','six-dog-ball','housekeeper-door');motion=page.locator('.environmental-motion.six-dog-entry.playing');expect(motion).to_be_visible();actor=motion.locator('.environmental-actor');assert actor.evaluate("e=>parseFloat(e.style.getPropertyValue('--start-w'))===29");page.wait_for_timeout(500);shot(page,label,'18-shepherd-running');page.wait_for_timeout(1000);shot(page,label,'19-shepherd-doorway');expect(motion).to_have_count(0,timeout=8000);drain(page)
  seed(page,6,'six-upper',['hellhound'],castle(retired=True),reduce=False);pick(page,'ability','hellhound','housekeeper-door');expect(page.locator('.ability-animation.six-furry-friends')).to_be_visible();page.wait_for_timeout(350);shot(page,label,'09-furry-friends')
  seed(page,6,'six-storage',['ghost'],castle(storageFound=True,storageLit=True));sprite(page,'six-item-rusted-key');shot(page,label,'10-rusted-key')
  seed(page,6,'six-boiler',[],castle());cursor(page,'Eye');target(page,'forge-plaque');advance_bubble(page.locator('.bubble'));expect(page.locator('.bubble')).to_contain_text("Well, I hope");shot(page,label,'11-forge-plaque')
  seed(page,6,'six-garden',[],castle(dug=True));sprite(page,'six-abomination-silhouette');expect(page.locator('.castle-peeking')).to_be_visible();expect(page.locator('.castle-garden-foreground')).to_be_visible();assert page.locator('.castle-peeking').evaluate("e=>getComputedStyle(e).clipPath==='none'");expect(page.locator('[data-target=six-entrance]')).to_be_visible();shot(page,label,'12-abomination-peeking')
  seed(page,6,'six-garden',[],castle(dug=True,bloom=True));sprite(page,'six-abomination-silhouette');shot(page,label,'13-abomination-emerged')
  seed(page,6,'six-rooftop',['gargoyle','medusa'],castle(roof=True));sprite(page,'six-broken-gargoyle');expect(page.locator('[data-target=broken-gargoyle]')).to_have_count(0);shot(page,label,'14-rooftop-before-crossing')
  pick(page,'ability','medusa','crossing');drain(page);cursor(page,'Talk');target(page,'original-gargoyle');sprite(page,'lottie');shot(page,label,'15-rooftop-discovery');drain(page)
  pick(page,'ability','medusa','broken-gargoyle');drain(page);sprite(page,'six-restored-gargoyle');shot(page,label,'16-rooftop-restored')
  ctx.close();print(label,'19 actual gameplay screenshots and retest interactions captured',flush=True)
 browser.close()
