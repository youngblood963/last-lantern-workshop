"""Drive the actual game UI on desktop and touchscreen-sized Chromium viewports.
Serve the committed, hash-pinned sound fixtures, let native HTML audio decode/play,
and capture play/playing events rather than mocking audio playback.
"""
import os
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright

URL = os.getenv('MBN_TEST_URL','http://127.0.0.1:8887/')
FIXTURES = Path(os.getenv('MBN_SFX_DIR', str(Path(__file__).resolve().parents[3]/'docs/audio-hosting/environment-sfx')))
CAPTURE = """window.sfxEvents=[];
const native=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(){
 if(!this.src.includes('/audio/sfx/')) return native.call(this);
 const event={file:new URL(this.src).pathname.split('/').at(-1),volume:this.volume,playing:false,animation:!!document.querySelector('.ability-animation.playing')};
 sfxEvents.push(event);
 this.addEventListener('playing',()=>{event.playing=true;event.duration=this.duration;},{once:true});
 return native.call(this);
};"""
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for mobile in (False,True):
  context=browser.new_context(viewport={'width':390 if mobile else 1350,'height':844 if mobile else 900},is_mobile=mobile,has_touch=mobile)
  page=context.new_page()
  page.set_default_timeout(9000)
  page.add_init_script(CAPTURE)
  def serve(route):
   f=FIXTURES/route.request.url.split('?')[0].split('/')[-1]
   if f.is_file():route.fulfill(status=200,content_type='audio/mpeg',path=str(f),headers={'access-control-allow-origin':'*'})
   else:route.continue_()
  page.route('**/audio/sfx/**/*.mp3*',serve)
  def button(name):return page.get_by_role('button',name=name,exact=True)
  def tap(loc):loc.tap() if mobile else loc.click()
  def target(id):return page.locator(f'[data-target="{id}"]')
  def quiet():
   for _ in range(25):
    if not page.locator('.bubble').count():return
    advance_bubble(page.locator('.bubble'))
   raise AssertionError('dialogue did not finish')
  def pick(id,menu='Inventory'):
   panel_menu=page.locator('#panel[open]').get_by_role('button',name=menu,exact=True)
   tap(panel_menu if panel_menu.is_visible() else button(menu));tap(page.locator(f'[data-choice="{id}"]'))
   if button('Return to Gearbox').is_visible():tap(button('Return to Gearbox'))
   elif button('Return to Scene').is_visible():tap(button('Return to Scene'))
  def sounds():return page.evaluate('sfxEvents.map(e=>e.file)')
  def hear(name,animation=None):
   page.wait_for_function("(name)=>sfxEvents.some(e=>e.file===name&&e.playing&&e.duration>0)",arg=name)
   ev=page.evaluate('sfxEvents.at(-1)')
   assert ev['file']==name,ev
   assert ev['volume']<=.65,ev
   if animation is not None:assert ev['animation']==animation,ev
  def start(chapter,room,flags,inventory=(),found=(),muted=False,reduce=True):
   page.goto(URL,wait_until='domcontentloaded')
   story={('workshop' if chapter==5 else 'castle'):flags if chapter==5 else {'gameplayVersion':2,**flags}}
   state=dict(version=1,chapter=chapter,room=room,inventory=list(inventory),acquired=list(inventory),found=list(found),story=story,hints={},shadow=0,knocks=0,door=False,intro=True,finished=False,dialogue=None,pending=None,reduceMotion=reduce)
   page.evaluate("""([state,muted])=>{localStorage.clear();localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Test save',progress:state}));localStorage.setItem('llw-mbn-sound',muted?'off':'on');localStorage.setItem('llw-mbn-voice','off');}""",[state,muted])
   page.reload(wait_until='domcontentloaded');tap(button('Continue'));assert sounds()==[]
  start(5,'factory-rear',{},found=['werewolf'],reduce=mobile)
  tap(button('Eye'));tap(target('overgrowth'));quiet();assert sounds()==[]
  tap(button('Hand'));pick('werewolf','Abilities');tap(target('overgrowth'))
  hear('branches.mp3',animation=not mobile)
  page.wait_for_function("!document.querySelector('.ability-animation.playing')")
  page.locator('.bubble').wait_for()
  quiet();assert sounds()==['branches.mp3']
  page.reload(wait_until='domcontentloaded');tap(button('Continue'));assert sounds()==[]
  start(5,'factory-basement',{'brotherLeft':True},inventory=['screwdriver','drive-chain','metal-cogwheel','winding-crank'])
  pick('screwdriver');tap(target('machine'));hear('ratchet.mp3')
  assert page.locator('[data-gearbox-part="metal-cogwheel"]').count()
  pick('metal-cogwheel');tap(page.locator('[data-gearbox-part="metal-cogwheel"]'))
  page.wait_for_function("sfxEvents.filter(e=>e.file==='ratchet.mp3'&&e.playing).length===2")
  pick('drive-chain');tap(page.locator('[data-gearbox-part="drive-chain"]'))
  page.wait_for_function("sfxEvents.filter(e=>e.file==='ratchet.mp3'&&e.playing).length===3")
  tap(button('Close'));pick('winding-crank');tap(target('machine'))
  page.wait_for_function("sfxEvents.filter(e=>e.file==='ratchet.mp3'&&e.playing).length===4")
  quiet();tap(target('machine'));hear('mechanism.mp3');quiet()
  assert sounds()==['ratchet.mp3']*4+['mechanism.mp3']
  start(6,'six-entrance',{},inventory=['six-rusted-key','six-garden-key'])
  pick('six-rusted-key');tap(target('garden-gate'));quiet();assert sounds()==[]
  pick('six-garden-key');tap(target('garden-gate'));hear('key-turn.mp3')
  page.reload(wait_until='domcontentloaded');tap(button('Continue'));quiet();assert sounds()==[]
  start(6,'six-study',{'dogSecured':True,'bathDone':True},found=['living-machine'])
  pick('living-machine','Abilities');tap(target('contraption'));hear('mechanism.mp3')
  quiet();assert sounds()==['mechanism.mp3']
  start(6,'six-boiler',{'storageFound':True},found=['ghost','banshee'])
  pick('banshee','Abilities');tap(target('basement-wall'));hear('masonry.mp3')
  quiet();assert sounds()==['masonry.mp3']
  start(6,'six-tower',{},found=['werewolf'],muted=True)
  pick('werewolf','Abilities');tap(target('tapestry'));quiet();assert sounds()==[]
  context.close()
  print('Late-game cue native playback verified on '+('mobile' if mobile else 'desktop'),flush=True)
 browser.close()
