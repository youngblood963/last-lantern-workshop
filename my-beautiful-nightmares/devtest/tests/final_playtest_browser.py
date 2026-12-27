"""Consolidated correction browser regression, local server only."""
import os,re,threading,subprocess,sys
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright,expect
from dialogue_browser_helpers import advance_bubble
root=Path(__file__).resolve().parents[3]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{server.server_port}/my-beautiful-nightmares/devtest/'
out=Path(os.environ.get('MBN_PREVIEW_DIR','/tmp/mbn-final-previews'));out.mkdir(parents=True,exist_ok=True)
def seed(ctx,ch,room,story={},found=[],inv=[],reduce=False):
 p=ctx.new_page();p.goto(URL,wait_until='domcontentloaded')
 p.evaluate("""async ([ch,room,story,found,inv,reduce])=>{const {newGame}=await import('./world.mjs');let s={...newGame(),chapter:ch,room,story,found,inventory:inv,acquired:inv,intro:true,reduceMotion:reduce};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Review fixture',progress:s}));localStorage.setItem('llw-mbn-sfx-enabled','on');localStorage.setItem('llw-mbn-sfx-volume','0.6');}""",[ch,room,story,found,inv,reduce])
 p.reload(wait_until='domcontentloaded');p.locator('#continue').click();return p
def drain(p):
 for _ in range(16):
  b=p.locator('#stage .bubble')
  if not b.is_visible():return
  advance_bubble(b)
 raise AssertionError('dialogue stalled')
def decode(p,selector):
 p.locator(selector).evaluate_all('imgs=>Promise.all(imgs.map(i=>i.decode()))')
def clip(p,fn,gain):
 p.wait_for_function("""([name,gain])=>window.roomClips.some(a=>a.src.endsWith(name)&&!a.paused&&a.loop&&Math.abs(a.volume-gain)<0.001)""",arg=[fn,gain])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--no-proxy-server'])
 for label,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
  ctx=b.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop')
  ctx.add_init_script("""window.roomClips=[];const original=window.Audio;window.Audio=function(...args){const a=new original(...args);window.roomClips.push(a);return a};window.Audio.prototype=original.prototype;""")
  ctx.route('https://**/*',lambda route:route.abort())
  ctx.add_init_script("localStorage.setItem('llw-mbn-voice','off');localStorage.setItem('llw-mbn-music-enabled','off')")
  for ch,room,story,file in [(1,'living',{},'living-fire-corrected.webp'),(2,'cottage-interior',{'cemetery':{'rework':2,'door':True}},'cottage-fire-corrected.webp'),(6,'six-den',{'castle':{'gameplayVersion':2,'retired':True}},'six-den-fire-corrected.webp'),(4,'farm-road',{'farm':{'narrativeVersion':1}},'farm-road-empty-windmill.webp'),(4,'cornfield-road',{'farm':{'narrativeVersion':1}},'cornfield-road-windmill.webp'),(4,'farm-barn',{'farm':{'narrativeVersion':1}},'farm-barn-windmill.webp'),(5,'ferris-wheel',{'workshop':{}},'wheel-gondola-0.webp')]:
   p=seed(ctx,ch,room,story);loc=p.locator(f'.round-four-ambient img[src$="{file}"]');expect(loc).to_have_count(1);decode(p,'.scene,.round-four-ambient img')
   if room=='ferris-wheel':expect(p.locator('.round-four-ambient img[src*="wheel-gondola"]')).to_have_count(4)
   if room in ('farm-road','cornfield-road'):expect(p.locator('.polish-local-corn')).to_have_count(1)
   p.locator('#stage').screenshot(path=str(out/f'{label}-{room}.png'));p.close()
  st={'cemetery':{'rework':2,'door':True,'treeCleared':True,'shedUnlocked':True}}
  p=seed(ctx,2,'gravedigger-shed',st)
  expect(p.locator('.hotspot[data-target=shed-door]')).to_have_count(0)
  for _ in range(2):
   p.locator('.exit-arrow[data-target=gravedigger-shed-interior]').click()
   expect(p.locator('.scene')).to_have_attribute('src',re.compile('gravedigger-shed-interior-toolbox'))
   p.locator('.exit-arrow[data-target=gravedigger-shed]').click()
   expect(p.locator('.exit-arrow[data-target=gravedigger-shed-interior]')).to_be_visible()
  p.close()
  p=seed(ctx,2,'gravedigger-shed-interior',st);expect(p.locator('.scene')).to_have_attribute('src',re.compile('gravedigger-shed-interior-toolbox'))
  expect(p.locator('[data-target=gravedigger-shed].exit-arrow')).to_have_attribute('data-direction','left')
  p.locator('.hotspot[data-target=cottage-toolbox]').click();expect(p.locator('.scene')).to_have_attribute('src',re.compile('cottage-toolbox-filled'))
  expect(p.locator('[data-scene-art=cemetery-crowbar-horizontal]')).to_have_count(1)
  p.locator('#stage').screenshot(path=str(out/f'{label}-toolbox.png'))
  p.locator('.hotspot[data-target=crowbar]').click();drain(p);expect(p.locator('[data-scene-art=cemetery-crowbar-horizontal]')).to_have_count(0)
  p.get_by_role('button',name='Return',exact=True).click();expect(p.locator('.scene')).to_have_attribute('src',re.compile('gravedigger-shed-interior-toolbox'));p.close()
  for room,sfx,gain in [('six-kitchen','polish-simmer.ogg',.88),('six-boiler','polish-furnace.ogg',.37),('six-caretaker','polish-snore.ogg',.48)]:
   p=seed(ctx,6,room,{'castle':{'gameplayVersion':2,'retired':True,'caretakerOpen':True}});clip(p,sfx,gain*.6);p.close()
  print(f'{label}: fireplace/rotor/gondola assets decoded, corn scope, shed inspection and native ambience playback passed',flush=True);ctx.close()
 b.close()
server.shutdown()

# The playtester repair regression uses its own local-only server.
subprocess.run([sys.executable,str(Path(__file__).with_name('playtester_repairs_browser.py'))],check=True)
