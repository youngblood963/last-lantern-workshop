"""Private-browser test, run on a browser-capable workspace. No production mutation."""
import os
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for label,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop')
  ctx.add_init_script("""window.roomClips=[];const original=window.Audio;window.Audio=function(...args){const a=new original(...args);window.roomClips.push(a);return a};window.Audio.prototype=original.prototype;""")
  page=ctx.new_page()
  page.goto(URL,wait_until='domcontentloaded')
  page.evaluate("""async()=>{const {newGame}=await import('./world.mjs');const s={...newGame(),chapter:6,room:'six-garden',story:{castle:{gameplayVersion:2,garden:true}},intro:true};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Ambient check',progress:s}));localStorage.setItem('llw-mbn-sfx-enabled','on');localStorage.setItem('llw-mbn-sfx-volume','0.6');}""")
  page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
  expect(page.locator('.round-four-ambient img')).to_have_count(1)
  assert page.locator('.round-four-ambient').evaluate("e=>getComputedStyle(e).pointerEvents==='none'")
  page.wait_for_function("window.roomClips.some(a=>a.src.includes('/ambient-assets/fountain.ogg')&&!a.paused&&a.loop&&Math.abs(a.volume-.204)<.001)")
  page.locator('[data-target=six-entrance]').click()
  page.wait_for_function("window.roomClips.filter(a=>a.src.includes('/ambient-assets/fountain.ogg')).every(a=>a.paused)")
  print(label,'fountain native playback and room exit stop passed',flush=True)
  ctx.close()
 browser.close()
