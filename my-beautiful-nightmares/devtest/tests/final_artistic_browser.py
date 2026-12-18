"""Final artistic work order: verify real scene art, targeting, and save-safe quest changes."""
import os
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
OUT=Path(os.getenv('MBN_FINAL_ART_SCREENSHOTS','/tmp/mbn-final-art'));OUT.mkdir(parents=True,exist_ok=True)
def seed(page,chapter,room,found,story,bag):
 page.goto(URL,wait_until='domcontentloaded')
 page.evaluate("""async ([chapter,room,found,story,bag])=>{const {newGame}=await import('./world.mjs');const s={...newGame(),chapter,room,found,story,inventory:bag,acquired:[...bag],intro:true,reduceMotion:true};localStorage.clear();localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Final artistic verification',progress:s}));localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off');localStorage.setItem('llw-mbn-motion-reduced-v1','on')}""",[chapter,room,found,story,bag])
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
def drain(page):
 for _ in range(30):
  bubble=page.locator('#stage .bubble')
  if not bubble.is_visible():return
  advance_bubble(bubble)
 raise AssertionError('Dialog failed to clear')
def saved(page,field):
 return page.evaluate("""field=>field.split('.').reduce((v,k)=>v?.[k],JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress)""",field)
def sprite(page,art):
 i=page.locator(f'#stage [data-scene-art="{art}"]').first
 expect(i).to_be_visible()
 assert i.evaluate('async e=>{await e.decode();return e.naturalWidth>0}')
 return i
def pick(page,kind,id,target):
 page.locator('#abilities-button' if kind=='ability' else '#inventory-button').click()
 page.locator(f'[data-choice="{id}"]').click()
 page.get_by_role('button',name='Return to Scene',exact=True).click()
 page.locator(f'#stage [data-target="{target}"]').click()
with sync_playwright() as p:
 browser=p.chromium.launch(args=['--no-sandbox'])
 for label,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop',reduced_motion='reduce')
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  seed(page,4,'farm-road',['troll'],{'farm':{'permission':True,'narrativeVersion':1}},['bonnet','work-gloves','worn-shoes'])
  base=sprite(page,'farm-scarecrow-dormant');target=page.locator('#stage [data-target="scarecrow"]')
  assert base.evaluate("""e=>{const a=e.getBoundingClientRect(),b=document.querySelector('[data-target="scarecrow"]').getBoundingClientRect();return a.x>=b.x-2&&a.y>=b.y-2&&a.right<=b.right+2&&a.bottom<=b.bottom+2}""")
  for item in ['bonnet','work-gloves']:
   pick(page,'item',item,'scarecrow');drain(page)
   if item=='bonnet':sprite(page,'farm-bonnet');sprite(page,'farm-scarecrow-dormant')
   else:
    sprite(page,'farm-scarecrow-dormant-gloves');sprite(page,'farm-bonnet')
    expect(page.locator('[data-scene-art=farm-scarecrow-dormant]')).to_have_count(0)
   assert item in saved(page,'story.farm.scarecrowOutfit')
  page.locator('#stage').screenshot(path=str(OUT/f'{label}-scarecrow-layers.png'))
  page.reload(wait_until='domcontentloaded');page.locator('#continue').click();sprite(page,'farm-bonnet');sprite(page,'farm-scarecrow-dormant-gloves')
  pick(page,'item','worn-shoes','scarecrow');drain(page)
  assert 'living-scarecrow' in saved(page,'found');assert page.locator('[data-scene-art=farm-scarecrow]').count()==0
  expect(page.locator('[data-scene-art=farm-scarecrow-dormant], [data-scene-art=farm-scarecrow-dormant-gloves]')).to_have_count(0)
  seed(page,6,'six-rooftop',['gargoyle','troll'],{'castle':{'gameplayVersion':2,'roof':True,'crossing':'troll'}},['light'])
  sprite(page,'six-broken-gargoyle')
  pick(page,'ability','gargoyle','sky');drain(page);assert not saved(page,'story.castle.homecoming')
  page.get_by_role('button',name='Hand',exact=True).click();page.locator('#stage [data-target="broken-gargoyle"]').click();drain(page)
  pick(page,'ability','troll','broken-gargoyle');drain(page)
  assert saved(page,'story.castle.gargoyleRestored');sprite(page,'six-restored-gargoyle');sprite(page,'gargoyle');sprite(page,'lottie')
  page.locator('#stage').screenshot(path=str(OUT/f'{label}-gargoyles.png'))
  page.reload(wait_until='domcontentloaded');page.locator('#continue').click();sprite(page,'six-restored-gargoyle')
  pick(page,'ability','gargoyle','sky');drain(page);assert saved(page,'story.castle.homecoming')
  assert not errors,errors
  ctx.close();print(label,'scarecrow layers, save-safe restoration and Flight gate passed',flush=True)
 browser.close()
