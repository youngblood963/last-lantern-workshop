"""Exercise actual CDN playback and Sanctuary controls in desktop and mobile Chromium."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8951/')
SCENES=[
 ('Tea Party',[('mumbles','Mumbles'),('living-doll','Living Doll'),('monster-under-the-bed','Monster Under the Bed'),('shadow-creature','Shadow Creature'),('doppelganger','Doppelgänger'),('werewolf','Werewolf'),('undertaker','Undertaker')]),
 ('Forest Picnic',[('skeleton','Skeleton'),('zombie','Zombie'),('siren','Siren'),('gargoyle','Gargoyle'),('banshee','Banshee'),('troll','Troll')]),
 ('Garden Picnic',[('witch','Witch'),('spider-creature','Spider'),('living-scarecrow','Scarecrow'),('medusa','Medusa'),('living-machine','Living Machine'),('the-hollow-stag','Wendigo')]),
 ('Enchanted Meadow',[('marionettist','Marionettist'),('living-slime','Living Slime'),('vampire','Vampire'),('abomination','Abomination'),('ghost','Ghost'),('hellhound','Hellhound')]),
]
ALL=[id for _,items in SCENES for id,_ in items]
def seed(page,ids):
 page.goto(URL,wait_until='domcontentloaded')
 page.evaluate("""ids=>{
 localStorage.clear();
 localStorage.setItem('llw-mbn-collection-v1',JSON.stringify({unlocked:true,found:ids}));
 localStorage.setItem('llw-mbn-hide-notified','1');localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','on');
 }""",ids)
 page.reload(wait_until='domcontentloaded')
 page.locator('#chapter-select').click()
 page.get_by_role('button',name='Chapter One — Things That Go Bump',exact=False).click()
 while page.locator('#stage .bubble').count():advance_bubble(page.locator('#stage .bubble'))
 page.locator('#sanctuary').click()
 page.get_by_role('heading',name='Sanctuary',exact=True).wait_for()

def verify(page,id,name):
 page.get_by_role('button',name=name,exact=True).click()
 player=page.locator('.sanctuary-speaker')
 player.wait_for()
 assert player.get_attribute('aria-pressed')=='false'
 pic=page.locator('.bio-portrait img');pic.evaluate('e=>e.decode()')
 p=player.bounding_box();r=pic.bounding_box()
 assert p['width']>=44 and p['height']>=44 and p['y']>=r['y']+r['height']-1,(name,p,r)
 rec=page.evaluate("""async id=>(await import('./voice.mjs?v=hide-dialogue-unified-1')).signatureRecording(id)""",id)
 player.click()
 try:
  page.wait_for_function("""url=>window.__sanctuaryAudio.some(a=>a.initial===url&&a.currentTime>0&&!a.paused)""",arg=rec['url'],timeout=20000)
 except Exception:
  print('Signature media diagnostics',rec,page.evaluate("""()=>window.__sanctuaryAudio.slice(-4).map(a=>({initial:a.initial,src:a.src,network:a.networkState,ready:a.readyState,error:a.error?.message,time:a.currentTime,paused:a.paused}))"""),flush=True)
  raise
 assert player.get_attribute('aria-pressed')=='true'
 assert page.evaluate("""url=>window.__sanctuaryAudio.filter(a=>a.initial===url&&!a.paused).length""",rec['url'])==1
 player.click();assert player.get_attribute('aria-pressed')=='false'
 assert page.evaluate("""url=>window.__sanctuaryAudio.every(a=>a.initial!==url||a.paused)""",rec['url'])
 player.click()
 try:
  page.wait_for_function("""url=>window.__sanctuaryAudio.some(a=>a.initial===url&&a.currentTime>0&&!a.paused)""",arg=rec['url'],timeout=20000)
 except Exception:
  print('Signature media diagnostics',rec,page.evaluate("""()=>window.__sanctuaryAudio.slice(-4).map(a=>({initial:a.initial,src:a.src,network:a.networkState,ready:a.readyState,error:a.error?.message,time:a.currentTime,paused:a.paused}))"""),flush=True)
  raise
 page.get_by_role('button',name='Back to Sanctuary').click()
 assert page.evaluate("""url=>window.__sanctuaryAudio.every(a=>a.initial!==url||a.paused)""",rec['url'])
 print(name,'actual R2 playback, stop, replay, exit verified',flush=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for w,h in [(1440,900),(390,844),(844,390)]:
  ctx=browser.new_context(viewport={'width':w,'height':h})
  ctx.add_init_script("""window.__sanctuaryAudio=[];const Native=window.Audio;window.Audio=function(...args){const a=new Native(...args);const play=a.play;a.play=function(...params){a.initial=a.src;return play.apply(a,params);};window.__sanctuaryAudio.push(a);return a;};window.Audio.prototype=Native.prototype;""")
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  seed(page,ALL)
  for scene,items in SCENES:
   page.get_by_role('button',name=scene,exact=True).click()
   for id,name in items if w==1440 else items[:1]:
    verify(page,id,name)
  page.get_by_role('button',name='Hellhound',exact=True).click()
  page.locator('.sanctuary-speaker').click()
  page.wait_for_function("window.__sanctuaryAudio.some(a=>a.initial?.endsWith('gracie-bark.mp3')&&!a.paused)")
  page.keyboard.press('Escape');page.locator('#panel').wait_for(state='hidden')
  page.wait_for_function("window.__sanctuaryAudio.every(a=>!a.initial?.endsWith('gracie-bark.mp3')||a.paused)")
  assert not errors,errors
  ctx.close()
 ctx=browser.new_context(viewport={'width':390,'height':844});page=ctx.new_page();seed(page,['mumbles'])
 assert page.locator('.collectible.locked').count()==6
 assert page.get_by_role('button',name='Living Doll',exact=True).count()==0
 page.get_by_role('button',name='Mumbles',exact=True).click()
 assert page.locator('.sanctuary-speaker').count()==1
 page.get_by_role('button',name='Close',exact=True).click()
 page.locator('#options').click()
 page.get_by_role('checkbox',name='Character Dialogue',exact=True).click()
 page.get_by_role('button',name='Close',exact=True).click()
 page.locator('#sanctuary').click();page.get_by_role('button',name='Mumbles',exact=True).click()
 assert page.locator('.sanctuary-speaker').is_disabled()
 print('discovery/voice setting/replay verification passed',flush=True)
 ctx.close();browser.close()

