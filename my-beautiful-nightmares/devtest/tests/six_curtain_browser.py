"""Verify six new idle artwork paths and exact original fallback at normal and reduced motion."""
from pathlib import Path
from datetime import datetime,timezone
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8948/')
sprites={
 'living-doll':('Living Doll','doll','curtain-doll-blink'),
 'monster-under-the-bed':('Monster Under the Bed','bed-monster','curtain-bed-claws'),
 'spider-creature':('Spider','farm-spider','curtain-spider-twitch'),
 'medusa':('Medusa','farm-medusa','curtain-medusa-tongue'),
 'living-machine':('Living Machine','five-machine','curtain-machine-furnace'),
 'abomination':('Abomination','six-abomination','curtain-abomination-blink'),
}
def contained(a,b):
 return a['x']>=b['x']-1 and a['y']>=b['y']-1 and a['x']+a['width']<=b['x']+b['width']+1 and a['y']+a['height']<=b['y']+b['height']+1
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
 for w,h in [(1440,900),(390,844),(844,390)]:
  for reduce in [False,True]:
   context=browser.new_context(viewport={'width':w,'height':h},reduced_motion='reduce' if reduce else 'no-preference')
   page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(URL,wait_until='domcontentloaded')
   page.evaluate("""({ids,reduce})=>{const p={version:1,chapter:6,room:'six-rooftop',inventory:['light'],acquired:['light'],found:ids,story:{castle:{gameplayVersion:2,homecoming:true,epilogue:{page:8,phase:'show',complete:true}}},hints:{},shadow:0,knocks:0,door:false,intro:true,finished:false,dialogue:null,pending:null,reduceMotion:reduce};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Protected campaign',progress:p}));localStorage.setItem('llw-mbn-motion-reduced-v1',reduce?'on':'off');localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off');}""",{'ids':list(sprites),'reduce':reduce})
   page.reload(wait_until='domcontentloaded')
   # The ordinary curtain browser suite tests live automatic timing. This suite manually inspects each portrait.
   page.clock.install()
   page.locator('#continue').click();page.locator('.curtain-opening').wait_for()
   # Freeze only after the title-to-game transition has completed. Manual card inspection
   # must not race the separate production automatic-advance timer.
   page.clock.pause_at(datetime.fromtimestamp((page.evaluate('Date.now()')+500)/1000,timezone.utc))
   page.locator('.curtain-next').evaluate('e=>e.click()')
   for ident,(name,still,motion) in sprites.items():
    title=page.locator('.curtain-copy h2');assert title.inner_text()==name,(ident,title.inner_text())
    image=page.locator('.curtain-portrait');image.evaluate('e=>e.decode()')
    assert urlsplit(image.get_attribute('src')).path.endswith('/'+(still if reduce else motion)+'.webp'),(name,image.get_attribute('src'))
    assert contained(image.bounding_box(),page.locator('.curtain-figure').bounding_box())
    if name=='Abomination': assert 'Karl' in page.locator('.curtain-special').inner_text()
    if not reduce and os.getenv('MBN_VISUAL_OUT'):
     out=Path(os.getenv('MBN_VISUAL_OUT'));out.mkdir(parents=True,exist_ok=True)
     page.clock.run_for(1050);page.screenshot(path=str(out/f'{w}x{h}-{ident}.png'),clip=page.locator('.curtain-page').bounding_box(),animations='allow')
    page.locator('.curtain-next').evaluate('e=>e.click()')
   assert not errors,errors
   print(w,h,'reduced' if reduce else 'normal','passed six portraits',flush=True)
   context.close()
 browser.close()
