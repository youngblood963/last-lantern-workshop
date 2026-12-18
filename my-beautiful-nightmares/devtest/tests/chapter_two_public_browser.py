"""Run against the real, deployed game; only seed chapter-entry/legacy save fixtures."""
import json, os, re, time, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from dialogue_browser_helpers import advance_bubble

PUBLIC='https://lastlanternworkshop.com/my-beautiful-nightmares/devtest/'
URL=os.getenv('MBN_TEST_URL',PUBLIC)
OUT=Path(os.getenv('RUNNER_TEMP','/tmp'))/'mbn-ch2-production'; OUT.mkdir(exist_ok=True)
BASE={'version':1,'chapter':2,'room':'cemetery-entrance','inventory':['key','light'],'acquired':['key','light'],'found':['mumbles','living-doll','monster-under-the-bed'],'story':{'chapterOneComplete':True},'hints':{},'shadow':0,'knocks':0,'door':False,'intro':True,'finished':False,'dialogue':None,'pending':None,'reduceMotion':True}
def save(page):
 return page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress")
def seed(ctx,fixture):
 p=ctx.new_page();p.set_default_timeout(20000)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(URL,wait_until='domcontentloaded')
 p.evaluate("""s=>{localStorage.clear();localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Chapter Two production QA',progress:s}));for(const k of ['music','dialogue','sfx']) localStorage.setItem('llw-mbn-'+k+'-enabled','off');localStorage.setItem('llw-mbn-motion-reduced-v1','on');localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off')}""",fixture)
 p.reload(wait_until='domcontentloaded')
 p.locator('#continue').click();expect(p.locator('#stage .scene')).to_be_visible()
 return p,errors
def drain(p):
 lines=[]
 for _ in range(40):
  panel=p.locator('#panel-title')
  if panel.is_visible() and panel.inner_text()=='Last Memory':
   img=p.locator('.memory-art');assert img.evaluate('async e=>{await e.decode();return e.naturalWidth>0}')
   p.screenshot(path=str(OUT/'last-memory.png'))
   p.get_by_role('button',name='Close',exact=True).click()
   lines.append('[Last Memory illustration]')
  b=p.locator('#stage .bubble')
  if not b.is_visible():return lines
  lines.append(b.inner_text())
  advance_bubble(b)
 raise AssertionError('Dialogue failed to clear: '+repr(lines))
def target(p,t):
 p.locator(f'#stage [data-target="{t}"]').click()
def mode(p,m):p.get_by_role('button',name=m,exact=True).click()
def act(p,t,m='Hand'):
 mode(p,m);target(p,t);return drain(p)
def apply(p,t,i,kind='item'):
 p.locator('#inventory-button' if kind=='item' else '#abilities-button').click()
 p.locator(f'[data-choice="{i}"]').click()
 p.get_by_role('button',name='Return to Scene',exact=True).click();target(p,t)
 return drain(p)
def walk(p,*rooms):
 for r in rooms:
  loc=p.locator(f'#stage .exit-arrow[data-target="{r}"]').first
  expect(loc).to_be_visible()
  loc.click();drain(p)
  assert save(p)['room']==r,(r,save(p)['room'])
def scene(p,name):
 img=p.locator('#stage .scene');expect(img).to_have_attribute('src',re.compile(name))
 assert img.evaluate('async e=>{await e.decode();return e.naturalWidth>0}')
 p.locator('#stage').screenshot(path=str(OUT/(name+'.png')))
def absent(p,name):
 expect(p.locator(f'[data-scene-art="{name}"]')).to_have_count(0)
def mix(p,*items):
 p.locator('#inventory-button').click()
 for i in items:
  choice=p.locator(f'[data-choice="{i}"]')
  if not choice.is_visible():break
  choice.click()
 ret=p.get_by_role('button',name='Return to Scene',exact=True)
 if ret.is_visible():ret.click()
 drain(p)
def clear_selection(p):
 p.locator('#inventory-button').click()
 clear=p.get_by_role('button',name='Clear selection',exact=True)
 if clear.is_visible():clear.click()
 p.get_by_role('button',name='Return to Scene',exact=True).click()
def verify_recordings(p,ctx):
 ledger=json.loads((Path(__file__).parents[1]/'CHAPTER-TWO-VOICE-LEDGER.json').read_text())
 rows=p.evaluate("""async()=>{const u=performance.getEntriesByType('resource').find(e=>new URL(e.name).pathname.endsWith('/voice-assets.mjs'))?.name;if(!u)throw Error('Voice registry was not loaded'); return (await import(u)).voiceAssets}""")
 for rec in ledger['recordings']:
  if rec['text'].startswith('The shovel is in the gravedigger'):continue
  row=next(r for r in rows if (r['speaker'],r['text'])==(rec['speaker'],rec['text']))
  assert row['file']==rec['r2Url'] or row['file'].split('?')[0]==rec['r2Url'].split('?')[0],rec['text']
  response=ctx.request.get(row['file'],timeout=30000)
  assert response.ok and hashlib.sha256(response.body()).hexdigest()==rec['sha256'],rec['text']
 print('Live active voice registry and published recording byte hashes verified',flush=True)
def check_fresh(browser):
 ctx=browser.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
 p,errors=seed(ctx,BASE)
 if URL==PUBLIC and os.getenv('MBN_VERIFY_RECORDINGS')=='1':verify_recordings(p,ctx)
 assert not save(p)['story'].get('cemetery',{}).get('memory')
 act(p,'toe');apply(p,'gate','key');walk(p,'graveyard','meadow');act(p,'jaw');apply(p,'wolf','light')
 walk(p,'graveyard','mausoleum');act(p,'nightshade');apply(p,'dark-floor','light');act(p,'cottage-key')
 walk(p,'graveyard','cottage-front');apply(p,'cottage-door','cottage-key');walk(p,'cottage-interior')
 intro=act(p,'undertaker','Talk'); print('Undertaker introduction:',intro,flush=True)
 assert any('What are you doing in my house?' in s for s in intro)
 assert any('unfortunate skin condition' in s for s in intro)
 assert '[Last Memory illustration]' in intro
 assert not any('The shovel is in the gravedigger' in s for s in intro)
 assert all('can’t find my shovel' not in s.lower() for s in intro)
 assert 'undertaker' not in save(p)['found']
 act(p,'recipe','Eye');act(p,'tonic');walk(p,'cottage-rear','cottage-interior','cottage-rear')
 arrow=p.locator('#stage .exit-arrow[data-target="burial-grounds"]')
 expect(arrow).to_have_attribute('data-direction','down');arrow.hover()
 visual=p.locator('[data-destination="burial-grounds"]')
 expect(visual).to_be_visible();p.locator('#stage').screenshot(path=str(OUT/'south-arrow.png'))
 scene(p,'cottage-rear-axe-free');act(p,'rib')
 expect(p.locator('[data-scene-art="cemetery-axe"]')).to_be_visible();act(p,'axe');absent(p,'cemetery-axe')
 walk(p,'burial-grounds');scene(p,'burial-grounds-blocked')
 expect(p.locator('.exit-arrow[data-target="gravedigger-shed"]')).to_have_count(0)
 apply(p,'fallen-tree','axe');scene(p,'burial-grounds-cleared');assert 'axe' not in save(p)['inventory']
 walk(p,'gravedigger-shed');scene(p,'gravedigger-shed')
 expect(p.locator('.exit-arrow[data-target="gravedigger-shed-interior"]')).to_have_count(0)
 apply(p,'shed-opening','living-doll','ability');assert save(p)['room']=='gravedigger-shed-interior'
 scene(p,'gravedigger-shed-interior-toolbox');act(p,'shed-latch')
 expect(p.locator('.exit-arrow[data-target="gravedigger-shed"]')).to_have_attribute('data-direction','left')
 mode(p,'Hand');target(p,'cottage-toolbox');scene(p,'cottage-toolbox-filled')
 expect(p.locator('[data-scene-art="cemetery-crowbar-horizontal"]')).to_be_visible()
 target(p,'crowbar');drain(p);absent(p,'cemetery-crowbar-horizontal');assert 'crowbar' in save(p)['inventory']
 p.get_by_role('button',name='Return',exact=True).click()
 scene(p,'gravedigger-shed-interior-toolbox')
 expect(p.locator('[data-scene-art="cemetery-shovel"]')).to_be_visible();act(p,'shovel');absent(p,'cemetery-shovel')
 walk(p,'gravedigger-shed');expect(p.locator('#stage .hotspot[data-target="shed-door"]')).to_have_count(0);walk(p,'gravedigger-shed-interior');absent(p,'cemetery-shovel')
 walk(p,'gravedigger-shed','burial-grounds','cottage-rear','cottage-front','graveyard')
 apply(p,'grave','shovel');assert save(p)['room']=='casket';act(p,'ointment')
 mix(p,'toe','rib','jaw');assert 'bones' in save(p)['inventory'];apply(p,'remains','bones');assert 'skeleton' in save(p)['found']
 # The player may not craft a treatment before the ointment is approved.
 mix(p,'nightshade','ointment','tonic');assert 'treatment' not in save(p)['inventory'];clear_selection(p)
 walk(p,'cottage-front','cottage-interior');story=apply(p,'undertaker','ointment')
 print('Undertaker return:',story,flush=True)
 assert any('Ohhh... around...' in s for s in story)
 assert 'undertaker' in save(p)['found'] and 'werewolf' not in save(p)['found']
 assert save(p)['story']['cemetery']['ointmentApproved']
 p.locator('#abilities-button').click();expect(p.locator('[data-choice="undertaker"]')).to_be_visible();p.get_by_role('button',name='Return to Scene',exact=True).click()
 mix(p,'nightshade','ointment','tonic');assert 'treatment' in save(p)['inventory']
 walk(p,'cottage-front','graveyard','mausoleum')
 if p.locator('#stage [data-target="coffin"]').count():apply(p,'coffin','crowbar')
 assert 'zombie' in save(p)['found']
 walk(p,'graveyard','meadow');apply(p,'wolf','treatment')
 assert 'werewolf' in save(p)['found'];assert save(p)['found'].index('undertaker')<save(p)['found'].index('werewolf')
 assert not errors,errors
 p.reload(wait_until='domcontentloaded');p.locator('#continue').click()
 assert {'undertaker','werewolf','zombie','skeleton'}<=set(save(p)['found'])
 print('FRESH: full quest, both optional monsters, artwork, navigation, ordering, save/reload PASS',flush=True)
 ctx.close()
def check_legacy(browser):
 ctx=browser.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
 legacy={**BASE,'room':'cottage-interior','inventory':['light','shovel','ointment','nightshade','tonic','crowbar'],'acquired':['light','shovel','ointment','nightshade','tonic','crowbar'],'found':BASE['found']+['zombie'],'story':{'chapterOneComplete':True,'cemetery':{'wolf':True,'gate':True,'door':True,'memory':True,'borrowed':True,'excavated':True,'recipe':True,'coffin':True}}}
 p,errors=seed(ctx,legacy)
 assert {'zombie'}<=set(save(p)['found'])
 apply(p,'undertaker','ointment')
 assert {'undertaker','zombie'}<=set(save(p)['found'])
 walk(p,'cottage-front','cottage-rear','burial-grounds','gravedigger-shed','gravedigger-shed-interior');absent(p,'cemetery-shovel')
 p.reload(wait_until='domcontentloaded');p.locator('#continue').click()
 assert {'undertaker','zombie'}<=set(save(p)['found']);assert 'crowbar' in save(p)['inventory']
 assert not errors,errors
 print('LEGACY: borrowed shovel/excavated grave and existing Zombie preserved; Undertaker obtainable; new routes accessible PASS',flush=True)
 ctx.close()
 ctx=browser.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
 cured={**legacy,'inventory':['light','crowbar'],'acquired':['light','shovel','ointment','nightshade','tonic','treatment','crowbar'],'found':BASE['found']+['werewolf','zombie'],'story':{'chapterOneComplete':True,'cemetery':{'wolf':True,'gate':True,'door':True,'memory':True,'borrowed':True,'excavated':True,'cured':True,'recipe':True,'coffin':True}}}
 p,errors=seed(ctx,cured);assert {'werewolf','zombie'}<=set(save(p)['found'])
 act(p,'undertaker','Talk');assert {'werewolf','zombie','undertaker'}<=set(save(p)['found'])
 assert not errors,errors
 print('LEGACY: pre-expansion cured Werewolf and consumed ointment retained, Undertaker recoverable PASS',flush=True)
 ctx.close()
def wait_live(browser):
 ctx=browser.new_context();deadline=time.monotonic()+900
 while time.monotonic()<deadline:
  try:
   raw=ctx.request.get(URL+'chapter-two.mjs?production-qa='+str(time.time_ns()),timeout=20000)
   index=ctx.request.get(URL+'?production-qa='+str(time.time_ns()),timeout=20000)
   app=ctx.request.get(URL+'app.mjs?production-qa='+str(time.time_ns()),timeout=20000)
   if raw.ok and index.ok and app.ok and 'export const undertakerIntro' in raw.text() and "target === 'shed-door' && cemetery(state).shedUnlocked" in app.text():
    print('Public expansion entrypoint and module now visible:',raw.status,index.status,flush=True);ctx.close();return
  except Exception as e:print('Waiting for live Pages:',e,flush=True)
  time.sleep(15)
 raise AssertionError('Public site still not delivering revised Chapter Two')
def check_shed_only(browser):
 for width,height,mobile in [(1440,900,False),(844,390,True)]:
  ctx=browser.new_context(viewport={'width':width,'height':height},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
  fixture={**BASE,'room':'gravedigger-shed','story':{'chapterOneComplete':True,'cemetery':{'rework':2,'door':True,'treeCleared':True,'shedUnlocked':True}}}
  p,errors=seed(ctx,fixture)
  for _ in range(2):
   expect(p.locator('#stage .hotspot[data-target="shed-door"]')).to_have_count(0)
   walk(p,'gravedigger-shed-interior','gravedigger-shed')
  p.reload(wait_until='domcontentloaded');p.locator('#continue').click()
  walk(p,'gravedigger-shed-interior')
  assert save(p)['story']['cemetery']['shedUnlocked']
  assert not errors,errors
  print(f'Public shed reentry and reload PASS ({width}x{height})',flush=True)
  ctx.close()

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
 if URL==PUBLIC:wait_live(browser)
 if os.getenv("MBN_SHED_ONLY")=="1":check_shed_only(browser)
 else:check_fresh(browser);check_legacy(browser)
 browser.close()
