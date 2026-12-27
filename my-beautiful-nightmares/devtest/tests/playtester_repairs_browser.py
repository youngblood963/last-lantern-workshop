"""Targeted desktop/touch UI regression using local game sources only."""
import os,threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright,expect
GAME=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(GAME)))
threading.Thread(target=server.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--no-proxy-server'])
 for w,h,mobile in [(1440,900,False),(390,844,True),(844,390,True)]:
  ctx=b.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce' if mobile else 'no-preference')
  ctx.route('https://**/*',lambda r:r.abort())
  ctx.add_init_script("localStorage.setItem('llw-mbn-voice','off');localStorage.setItem('llw-mbn-music-enabled','off');localStorage.setItem('llw-mbn-sfx-enabled','off')")
  p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(URL,wait_until='domcontentloaded')
  def seed(room,flags,found=[],inv=[],intro=False):
   p.evaluate("""async ([room,flags,found,inv,intro])=>{const {newGame}=await import('./world.mjs');const s={...newGame(),chapter:4,room,intro:true,found,inventory:inv,acquired:inv,story:{farm:{narrativeVersion:1,...flags}}};if(intro){const {startChapterFour}=await import('./chapter-four.mjs');startChapterFour(s);}localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Playtester fixture',progress:s}));}""",[room,flags,found,inv,intro])
   p.reload(wait_until='domcontentloaded');p.locator('#continue').click()
  def bounds(node):
   return node.evaluate("n=>['left','top','width','height'].map(k=>parseFloat(n.style[k]))")
  def tap_scene(rx,ry):
   box=p.locator('#stage').bounding_box()
   x,y=box['x']+box['width']*rx,box['y']+box['height']*ry
   if mobile:p.touchscreen.tap(x,y)
   else:p.mouse.click(x,y)
  seed('farm-woods',{},[],['dog-bone'])
  woman=p.locator('[data-scene-art=farm-woman-stones]');expect(woman).to_be_visible()
  assert bounds(woman)==[42.7,40.4,15.6,45.6]
  assert bounds(p.locator('.hotspot[data-target=woman]'))==bounds(woman)
  woman.evaluate('img=>img.decode()')
  p.get_by_role('button',name='Talk',exact=True).click();p.locator('.hotspot[data-target=woman]').click()
  protected=p.locator('#stage button.bubble');expect(protected).to_be_visible()
  expect(p.locator('#inventory-button')).to_be_disabled()
  initial=p.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress")
  tap_scene(.92,.78)
  after=p.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress")
  assert after['room']==initial['room'] and after['dialogue']['index']==initial['dialogue']['index']+1
  expect(protected).to_be_visible()
  protected.click()
  after2=p.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress")
  assert after2['room']==initial['room']
  # The dog stays grounded on the porch and has a matching interaction target.
  seed('farm-porch',{},[],['dog-bone'])
  dog=p.locator('[data-scene-art=farm-gracie]');expect(dog).to_be_visible()
  assert bounds(dog)==[46.8,61.4,14.4,21.6]
  assert bounds(p.locator('.hotspot[data-target=gracie]'))==bounds(dog)
  dog.evaluate('img=>img.decode()')
  seed('cornfield-road',{},[],[],True)
  intro=p.locator('[data-scene-art=farm-gracie-bone]');expect(intro).to_be_visible();assert bounds(intro)==[50.7,59.8,21.6,23.2]
  # The clue is ordinary feedback. Its text persists after the visual cue ends,
  # and opening Inventory retires it immediately without changing story.
  seed('farm-woods',{'womanGone':True,'permission':True,'secondRequest':True},['living-scarecrow'],['dog-bone'])
  p.locator('#abilities-button').click();p.locator('#panel [data-choice=living-scarecrow]').click()
  p.get_by_role('button',name='Return to Scene',exact=True).click();p.locator('.hotspot[data-target=crow]').click()
  clue=p.locator('#stage .tower-clue-dialogue');expect(clue).to_contain_text('That crow must have a much better view of the tower than I do.')
  cue=p.locator('.farm-tower-window-cue');expect(cue).to_have_count(1,timeout=3500);assert bounds(cue)==[72.5,8,2.2,6.5]
  expect(cue).to_have_count(0,timeout=3500);expect(clue).to_have_count(1)
  p.wait_for_timeout(1800);expect(clue).to_have_count(1)
  p.locator('#inventory-button').click();expect(p.locator('#panel')).to_be_visible();expect(clue).to_have_count(0)
  expect(p.locator('#panel [data-choice=dog-bone]')).to_be_enabled()
  assert not errors,errors
  print(f'{w}x{h}: sprite anchors, scene-tap Continue, loadout gating, one tower cue and ordinary feedback dismissal passed',flush=True)
  ctx.close()
 b.close()
server.shutdown()
