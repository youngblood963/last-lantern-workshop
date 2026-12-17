"""Real archived media via HTTP in desktop and touch layouts, with deterministic
random placement. No speaker/audio stubs; intercept only the CDN file transport
so the source candidate can be tested before authorized publication."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
ARCHIVE=Path(__file__).resolve().parents[3]/'docs/audio-archive/lottie-hide-seek'
rows=json.loads((ARCHIVE/'manifest.json').read_text())['recordings']
VISIT=['garden','pond','garden','exterior','living','bedroom','living','basement']
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for label,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
  touch=label!='desktop'
  ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,reduced_motion='reduce')
  def audio_handler(row):
   def fulfill(route):
    route.fulfill(path=ARCHIVE/row['filename'],content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'})
   return fulfill
  for r in rows:
   ctx.route(r['r2Url'],audio_handler(r))
  ctx.add_init_script("""window.hsClips=[];window.hsEvents=[];window.hsDucks=[];
  const Native=window.Audio;window.Audio=function(...args){const a=new Native(...args);const play=a.play;a.play=function(...p){a.hsUrl=a.src;return play.apply(a,p)};a.addEventListener('playing',()=>{if(a.hsUrl?.includes('/lottie-hide-'))hsEvents.push({event:'playing',url:a.hsUrl,t:performance.now(),volume:a.volume,other:hsClips.some(b=>b!==a&&b.hsUrl?.includes('/lottie-hide-')&&!b.paused&&!b.ended)})});a.addEventListener('ended',()=>{if(a.hsUrl?.includes('/lottie-hide-'))hsEvents.push({event:'ended',url:a.hsUrl,t:performance.now()})});hsClips.push(a);return a};window.Audio.prototype=Native.prototype;
  const target=AudioParam.prototype.setTargetAtTime;AudioParam.prototype.setTargetAtTime=function(v,...args){hsDucks.push(v);return target.call(this,v,...args)};
  """)
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(URL,wait_until='domcontentloaded')
  page.evaluate("""async best=>{const {rosterIds}=await import('./postgame.mjs');localStorage.setItem('llw-mbn-collection-v1',JSON.stringify({unlocked:true,found:rosterIds}));localStorage.setItem('llw-mbn-hide-seek-v1',JSON.stringify({unlocked:true,best}));localStorage.setItem('llw-mbn-hide-notified','1');localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-voice-volume','0.45');localStorage.setItem('llw-mbn-music-enabled','on');localStorage.setItem('llw-mbn-music-volume','0.3');localStorage.setItem('llw-mbn-sfx-enabled','off');}""",1000000 if label=='desktop' else None)
  page.reload(wait_until='domcontentloaded')
  page.locator('#title-sanctuary').click();page.get_by_role('button',name="Lottie's Hide-and-Seek",exact=True).click()
  assignment=dict(page.evaluate("""async()=>{const {rosterIds}=await import('./postgame.mjs'),{beginHideRound}=await import('./hide-seek.mjs');Math.random=()=>.3;return [...beginHideRound(rosterIds,{rng:Math.random,now:0}).assignment]}"""))
  page.get_by_role('button',name='Begin Round').click()
  sprite=page.locator('.hide-intro-lottie');bubble=page.locator('.hide-dialogue')
  expect(sprite).to_be_visible();assert sprite.evaluate("e=>getComputedStyle(e).filter.includes('drop-shadow')&&getComputedStyle(e).filter.indexOf('grayscale')===-1")
  expect(bubble).to_have_attribute('data-line','intro');expect(page.locator('.hide-spot')).to_have_count(0)
  expect(page.get_by_text('Time: 00:00',exact=True)).to_be_visible()
  page.wait_for_function("hsEvents.some(e=>e.event==='playing'&&e.url.includes('lottie-hide-intro'))")
  page.wait_for_timeout(1100);expect(page.get_by_text('Time: 00:00',exact=True)).to_be_visible()
  expect(bubble).to_have_attribute('data-line','begin',timeout=20000);expect(sprite).to_be_visible();expect(page.locator('.hide-spot')).to_have_count(0)
  expect(sprite).to_have_count(0,timeout=20000);expect(page.get_by_text('Time: 00:00',exact=True)).to_be_visible()
  assert page.evaluate("hsEvents.filter(e=>e.event==='ended').length")==2
  assert page.evaluate("hsDucks.some(x=>Math.abs(x-.075)<.0001)&&hsDucks.some(x=>Math.abs(x-.3)<.0001)")
  count=0
  for room in VISIT:
   board=page.locator('.hide-board')
   if board.get_attribute('data-room')!=room:board.locator(f'[data-destination="{room}"]').click()
   for spot in list(assignment):
    if not spot.startswith(room+':'):continue
    board.locator(f'[data-spot="{spot.split(":")[1]}"]').click();del assignment[spot];count+=1
    expect(page.locator('.hide-counter')).to_have_text(f'Monsters Found: {count}/25')
    expect(sprite).to_have_count(0)
    if count==1:
     expect(bubble).to_have_attribute('data-line','first')
     assert bubble.evaluate("e=>getComputedStyle(e).pointerEvents==='none'")
    expect(page.locator('.hide-reveal')).to_have_count(0,timeout=10000)
    if count==25:break
   if count==25:break
  assert count==25
  expect(page.locator('.hide-results')).to_be_visible()
  stopped=page.locator('.hide-stats output').nth(2).inner_text()
  expected=['intro','begin','first','half','last','complete']+(['best'] if label=='desktop' else [])
  page.wait_for_function("n=>hsEvents.filter(e=>e.event==='ended').length===n",arg=len(expected),timeout=30000)
  expect(bubble).to_have_count(0,timeout=6000)
  events=page.evaluate('hsEvents');played=[e for e in events if e['event']=='playing']
  assert [next(r['key'] for r in rows if r['r2Url']==e['url']) for e in played]==expected,events
  assert not any(e['other'] for e in played),events
  for e in played:
   r=next(r for r in rows if r['r2Url']==e['url'])
   assert abs(e['volume']-.45*10**(r['playbackTrimDb']/20))<.00001
  assert page.locator('.hide-stats output').nth(2).inner_text()==stopped
  assert page.locator('.hide-best').inner_text()==('New personal best!' if label=='desktop' else 'Personal best established!')
  page.get_by_role('button',name='Play Again').click();expect(sprite).to_be_visible();page.get_by_role('button',name='Skip Introduction').click()
  expect(sprite).to_have_count(0,timeout=5000);expect(page.locator('.hide-spot').first).to_be_visible()
  page.get_by_role('button',name='Exit',exact=True).click();expect(page.locator('#panel h2')).to_have_text('Sanctuary')
  assert page.evaluate("hsClips.filter(a=>a.hsUrl?.includes('/lottie-hide-')).every(a=>a.paused||a.ended)")
  assert not errors,errors
  print(label,'real audio, introduction clock gate, milestone sequence, no overlap, volume/ducking, best logic, skip/replay and cleanup passed',flush=True)
  ctx.close()
 browser.close()
