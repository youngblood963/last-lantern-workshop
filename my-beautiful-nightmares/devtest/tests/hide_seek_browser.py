"""Rendered desktop, mobile portrait and mobile landscape checks; isolated saves."""
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
OUT=Path(os.getenv('MBN_HIDE_SCREENSHOTS','/tmp/mbn-hide-seek'));OUT.mkdir(parents=True,exist_ok=True)
KEY='llw-mbn-hide-seek-v1'
VISIT=['garden','pond','garden','exterior','living','bedroom','living','basement']
def click(page,locator,touch):
    if touch: locator.tap()
    else: locator.click()
def full_color(page):
    return page.locator('#hide-seek .hide-background').evaluate("async e=>{await e.decode();const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.filter==='none'&&s.opacity==='1'&&r.width>0&&r.height>0&&Math.abs(r.width/r.height-16/9)<.02}")
def game_entry(page,touch):
    click(page,page.locator('#title-sanctuary'),touch)
    click(page,page.get_by_role('button',name="Lottie's Hide-and-Seek",exact=True),touch)
    expect(page.locator('#hide-seek')).to_be_visible()
    assert full_color(page)
def seed(page,n,campaign=True):
    return page.evaluate("""async ([n,campaign])=>{const {rosterIds}=await import('./postgame.mjs');const {newGame}=await import('./world.mjs');const found=rosterIds.slice(0,n),s=newGame();Object.assign(s,{intro:true,found,reduceMotion:true});localStorage.setItem('llw-mbn-collection-v1',JSON.stringify({unlocked:campaign,found}));localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Protected checkpoint',progress:s}));localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off');localStorage.setItem('llw-mbn-interaction-highlights','on');return localStorage.getItem('llw-mbn-saves-v1:auto');}""",[n,campaign])
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
 for label,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
    touch=label!='desktop'
    context=browser.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,reduced_motion='reduce')
    page=context.new_page();errors=[];voices=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:voices.append(r.url) if '/voice/' in r.url else None)
    page.goto(URL,wait_until='domcontentloaded')
    seed(page,24);page.reload(wait_until='domcontentloaded')
    assert page.locator('#title-sanctuary').is_hidden()
    assert page.get_by_role('button',name="Lottie's Hide-and-Seek",exact=True).count()==0
    # Ordinary post-credits library remains unchanged at 24 monsters.
    click(page,page.locator('#music-library'),touch)
    assert page.locator('.music-tracks button').count()==9
    assert page.get_by_role('button',name='Come Out, Come Out',exact=True).count()==0
    click(page,page.get_by_role('button',name='Back to Main Menu'),touch)
    # Full collection before credits unlocks the secret track immediately,
    # while the nine original tracks retain their pre-existing completion gate.
    before=seed(page,25,False);page.reload(wait_until='domcontentloaded')
    expect(page.locator('#panel h2')).to_have_text('Easter Egg Unlocked!')
    expect(page.locator('#panel')).to_contain_text('Something special is waiting for you in the Sanctuary.')
    click(page,page.get_by_role('button',name='OK',exact=True),touch)
    assert page.evaluate("localStorage.getItem('llw-mbn-hide-notified')")=='1'
    assert page.locator('#chapter-select').is_hidden()
    click(page,page.locator('#music-library'),touch)
    assert page.locator('.music-tracks button').count()==1
    assert page.locator('.music-library h3').inner_text()=='Come Out, Come Out'
    assert page.locator('.music-library audio').get_attribute('src').endswith('Come%20Out%2C%20Come%20Out.mp3')
    cover=page.locator('.music-cover')
    cover_src=cover.get_attribute('src')
    assert urlsplit(cover_src).path.endswith('/hide-title.webp'),cover_src
    assert cover.evaluate('async e=>{await e.decode();return e.naturalWidth===1440&&e.naturalHeight===810}'),cover_src
    assert page.evaluate(f"JSON.parse(localStorage.getItem('{KEY}')).best") is None
    click(page,page.get_by_role('button',name='Back to Main Menu'),touch)
    assert page.evaluate("localStorage.getItem('llw-mbn-saves-v1:auto')")==before
    # Returning player after credits sees the new track alongside all nine.
    before=seed(page,25);page.reload(wait_until='domcontentloaded')
    click(page,page.locator('#music-library'),touch)
    assert page.locator('.music-tracks button').count()==10
    click(page,page.get_by_role('button',name='Come Out, Come Out',exact=True),touch)
    assert page.locator('.music-library audio').get_attribute('src').endswith('Come%20Out%2C%20Come%20Out.mp3')
    click(page,page.get_by_role('button',name='Back to Main Menu'),touch)
    assert page.locator('#title-sanctuary').is_visible()
    # Existing completionist: no new game or campaign mutation.
    game_entry(page,touch);page.screenshot(path=str(OUT/f'{label}-title.png'))
    # Override random only in this isolated fixture, reconstructing exact assignments.
    assignments=page.evaluate("""async()=>{const {rosterIds}=await import('./postgame.mjs'),{beginHideRound}=await import('./hide-seek.mjs');Math.random=()=>.5;return [...beginHideRound(rosterIds,{rng:Math.random,now:0}).assignment];}""")
    occupied=dict(assignments)
    click(page,page.get_by_role('button',name='Begin Round',exact=True),touch)
    expect(page.locator('.hide-intro-lottie')).to_be_visible()
    expect(page.locator('.hide-spot')).to_have_count(0)
    expect(page.get_by_text('Time: 00:00',exact=True)).to_be_visible()
    expect(page.locator('.hide-intro-lottie')).to_have_count(0,timeout=30000)
    count=0;seen=set()
    for room in VISIT:
      board=page.locator('.hide-board')
      if board.get_attribute('data-room')!=room:click(page,page.locator(f'.hide-board [data-destination="{room}"]'),touch)
      expect(board).to_have_attribute('data-room',room)
      assert full_color(page)
      assert page.evaluate("""()=>{const r=document.querySelector('.hide-board').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&document.documentElement.scrollWidth<=innerWidth+1}""")
      if room=='living':
        for destination,direction in [('bedroom','up'),('basement','down'),('exterior','right')]:
          route=board.locator(f'[data-destination="{destination}"]');expect(route).to_have_attribute('data-direction',direction)
          assert route.evaluate("e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}"),destination
      if room not in seen:page.screenshot(path=str(OUT/f'{label}-{room}.png'))
      seen.add(room)
      spots=page.locator('.hide-spot')
      ids=spots.evaluate_all("els=>els.map(e=>e.dataset.spot)")
      for id in ids:
        spot=page.locator(f'.hide-spot[data-spot="{id}"]')
        box=spot.bounding_box()
        assert box['width']>=30 and box['height']>=19,(label,room,id,box)
        assert spot.evaluate("e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(e).boxShadow==='none'")
        key=room+':'+id
        if key not in occupied:
          click(page,spot,touch);expect(page.locator('.hide-reveal')).to_have_count(0)
          expect(page.locator('.hide-counter')).to_have_text(f'Monsters Found: {count}/25')
          continue
        del occupied[key]
        click(page,spot,touch);count+=1
        expect(page.locator('.hide-counter')).to_have_text(f'Monsters Found: {count}/25')
        expect(page.locator('.hide-monster')).to_be_visible()
        page.locator('.hide-monster').evaluate('e=>e.decode()')
        if count==1:
          page.screenshot(path=str(OUT/f'{label}-discovery.png'))
          # Rapid duplicate input is ignored while reveal is active.
          spot.evaluate('e=>{e.click();e.click();e.click()}')
          expect(page.locator('.hide-counter')).to_have_text('Monsters Found: 1/25')
        expect(page.locator('.hide-reveal')).to_have_count(0,timeout=4000)
        if count==25:break
      if count==25:break
    assert count==25
    # All six are reachable even after completion; visit any rooms not yet seen.
    assert full_color(page)
    expect(page.locator('.hide-results')).to_be_visible();assert full_color(page)
    expect(page.locator('.hide-results h2')).to_have_text('All 25 monsters found!')
    assert page.evaluate(f"JSON.parse(localStorage.getItem('{KEY}')).best")>=0
    stopped=page.locator('.hide-stats output').nth(2).inner_text()
    page.wait_for_timeout(1200);assert page.locator('.hide-stats output').nth(2).inner_text()==stopped
    page.screenshot(path=str(OUT/f'{label}-complete.png'))
    best=page.evaluate(f"localStorage.getItem('{KEY}')")
    click(page,page.get_by_role('button',name='Play Again',exact=True),touch)
    page.get_by_role('button',name='Skip Introduction').click()
    expect(page.locator('.hide-spot').first).to_be_visible()
    expect(page.locator('.hide-counter')).to_have_text('Monsters Found: 0/25');assert full_color(page)
    click(page,page.get_by_role('button',name='Exit',exact=True),touch)
    expect(page.locator('#panel h2')).to_have_text('Sanctuary')
    assert page.evaluate(f"localStorage.getItem('{KEY}')")==best
    assert page.evaluate("localStorage.getItem('llw-mbn-saves-v1:auto')")==before
    assert not voices,voices
    assert not errors,errors
    print(label,'passed: full-color artwork, targets, 25 discoveries, timer, persistent best, replay and save isolation',flush=True)
    context.close()
 browser.close()
# Real soundtrack integration on the verified R2 candidate: a single loop
# remains active across navigation and replay, respects shared preference,
# and returns to adventure/title music without voice requests.
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 page=browser.new_page(viewport={'width':1440,'height':900})
 # Serve the exact release candidate under the production page origin: R2's
 # production CORS is verified independently in the upload step. Audio itself
 # is fetched directly from R2, not intercepted or mocked.
 candidate=urlsplit(URL)
 origin='https://lastlanternworkshop.com'
 def candidate_request(route):
  u=urlsplit(route.request.url)
  response=page.request.get(candidate.scheme+'://'+candidate.netloc+u.path+('?' + u.query if u.query else ''))
  route.fulfill(response=response)
 page.route(origin+'/**',candidate_request)
 page.on('console',lambda msg: print('Soundtrack browser:',msg.text,flush=True) if msg.type in ('warning','error') else None)
 page.on('requestfailed',lambda req: print('Soundtrack request failure:',req.url,req.failure,flush=True))
 page.goto(origin+candidate.path,wait_until='domcontentloaded');seed(page,25)
 page.evaluate("localStorage.setItem('llw-mbn-sound','on');localStorage.setItem('llw-mbn-music-volume','0.45')")
 page.reload(wait_until='domcontentloaded')
 expect(page.locator('#panel h2')).to_have_text('Easter Egg Unlocked!')
 page.get_by_role('button',name='OK',exact=True).click()
 page.evaluate("""()=>{window.hideAudio={fetch:[],starts:[],stops:0};const orig=window.fetch;window.fetch=function(...a){if(String(a[0]).includes('Come%20Out'))hideAudio.fetch.push(String(a[0]));return orig.apply(this,a)};const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;AudioBufferSourceNode.prototype.start=function(...args){hideAudio.starts.push({loop:this.loop,duration:this.buffer?.duration});return start.apply(this,args)};AudioBufferSourceNode.prototype.stop=function(...args){hideAudio.stops++;return stop.apply(this,args)};}""")
 game_entry(page,False)
 try:
  page.wait_for_function("hideAudio.fetch.length===1 && hideAudio.starts.some(s=>s.loop&&Math.abs(s.duration-129.36)<1)",timeout=30000)
 except Exception:
  print('Track instrumentation:',page.evaluate('hideAudio'),flush=True)
  raise
 # Allow the actual encoded MP3 to finish decoding, not merely the request.
 page.wait_for_timeout(1800)
 initial=page.evaluate("({fetch:hideAudio.fetch.length,starts:hideAudio.starts.length})")
 page.get_by_role('button',name='Begin Round').click()
 expect(page.locator('.hide-intro-lottie')).to_have_count(0,timeout=30000)
 page.locator('.hide-board [data-destination="pond"]').click()
 page.locator('.hide-board [data-destination="garden"]').click()
 page.locator('.hide-board [data-destination="exterior"]').click()
 page.wait_for_timeout(1200)
 assert page.evaluate("({fetch:hideAudio.fetch.length,starts:hideAudio.starts.length})")==initial
 assert page.evaluate("localStorage.getItem('llw-mbn-music-volume')")=='0.45'
 page.get_by_role('button',name='Exit',exact=True).click()
 expect(page.locator('#panel h2')).to_have_text('Sanctuary')
 assert page.evaluate('hideAudio.stops')>=1
 print('Shared soundtrack: one loop and no navigation restarts',flush=True)
 page.keyboard.press('Escape')
 expect(page.locator('#panel')).not_to_be_visible()
 page.locator('#music-library').click()
 page.get_by_role('button',name='Come Out, Come Out',exact=True).click()
 player=page.locator('.music-library audio')
 page.wait_for_function("document.querySelector('.music-library audio').currentTime>0",timeout=30000)
 assert player.evaluate('e=>Math.abs(e.duration-129.36)<1')
 player.evaluate('e=>e.pause()')
 assert player.evaluate('e=>e.paused')
 page.locator('.music-library input').evaluate("e=>{e.value='0.35';e.dispatchEvent(new Event('input',{bubbles:true}))}")
 assert page.evaluate("localStorage.getItem('llw-mbn-music-volume')")=='0.35'
 page.get_by_role('button',name='Back to Main Menu').click()
 expect(page.locator('#panel')).not_to_be_visible()
 print('Secret library score: native playback, pause, shared volume and exit verified',flush=True)
 browser.close()
