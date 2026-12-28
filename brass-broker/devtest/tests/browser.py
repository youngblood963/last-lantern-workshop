from pathlib import Path
from io import BytesIO
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
import os

file=Path(__file__).resolve().parents[1]/'index.html'

def draw(locator,filename):
    assert locator.is_visible(),filename
    info=locator.evaluate("""async el=>{const url=getComputedStyle(el).backgroundImage.match(/^url\\(["']?(.*?)["']?\\)$/)?.[1];if(!url)return null;const im=new Image();im.src=url;await im.decode();return [im.src,im.naturalWidth,im.naturalHeight]}""")
    assert info and info[0].endswith('/'+filename) and info[1]>0 and info[2]>0,info
    before=Image.open(BytesIO(locator.screenshot(animations='disabled'))).convert('RGB')
    locator.evaluate("(el)=>el.style.backgroundImage='none'")
    after=Image.open(BytesIO(locator.screenshot(animations='disabled'))).convert('RGB')
    locator.evaluate("(el)=>el.style.removeProperty('background-image')")
    changed=sum(1 for px in ImageChops.difference(before,after).getdata() if max(px)>12)
    assert changed>100,(filename,changed)
    return changed

with sync_playwright() as p:
    opts={}
    if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
    browser=p.chromium.launch(**opts)
    page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    # The draw test deliberately removes CSS backgrounds and reloads the page;
    # Chromium can cancel an in-flight load. Only ignore explicit cancellations
    # for the three checked assets, which are independently decoded below.
    def request_failed(r):
        known=any(r.url.endswith('/'+f) for f in ('shop.png','curios.png','customer-roster.webp','cogs-and-coin-static.png','cogs-and-coin-clockwork.mp4'))
        if not (known and r.failure=='net::ERR_ABORTED'):
            errors.append((r.url,r.failure))
    page.on('requestfailed',request_failed)
    def decode_assets():
        sizes=page.evaluate('''async()=>Promise.all(['shop.png','curios.png','customer-roster.webp','branding/cogs-and-coin-static.png'].map(async f=>{const im=new Image();im.src='./'+f;await im.decode();return [im.naturalWidth,im.naturalHeight]}))''')
        assert all(w>0 and h>0 for w,h in sizes),sizes
    page.goto(file.as_uri())
    decode_assets()
    assert page.locator('.back').evaluate('(img)=>img.complete && img.naturalWidth>0')
    assert page.locator('#time').inner_text()=='8:00 AM'
    assert page.title()=='Cogs & Coin™ — The Rusty Cog'
    assert page.locator('#brand-motion').evaluate('(v)=>v.paused && !v.loop')
    assert page.locator('#brand-replay').is_visible()
    # Validate source atlas size and transparency before checking the live CSS rendering.
    atlas=Image.open(file.parent/'customer-roster.webp').convert('RGBA')
    assert atlas.size==(1440,1620)
    for i in range(12):
        x,y=(i%4)*360,(i//4)*540
        alpha=atlas.crop((x,y,x+360,y+540)).getchannel('A')
        histogram=alpha.histogram()
        assert sum(histogram[:16])>360*540*.20
        assert sum(histogram[129:])>360*540*.10
    # Each approved customer cell is visibly drawn against the actual shop.
    for i in range(12):
        name=page.evaluate("""i=>{s.order[0]=people[i].id;lastCustomer='';s.phase='buy';s.visit={kind:'buy',item:makeInstance(lookup('watch')),ask:40,min:20,attempts:0,counter:null};render(true);return person().name}""",i)
        assert page.locator('#customer').get_attribute('aria-label')==name
        changed=draw(page.locator('#customer'),'customer-roster.webp')
        print(f'PASS {name} sprites: {changed} changed pixels')
    # All catalog artwork either decodes or renders explicit placeholder (never a broken URL).
    for i in range(30):
        asset=page.evaluate("""i=>{s.visit.item=makeInstance(catalog[i]);render(true);return catalog[i].art}""",i)
        if asset is None:
            assert page.locator('.item-photo.pending-art').inner_text()=='Art pending'
            assert page.locator('#counter-object.pending-art').inner_text()=='Art pending'
        else:
            draw(page.locator('.item-photo'),'curios.png')
            draw(page.locator('#counter-object'),'curios.png')
    print('PASS 30 merchandise counter/panel states')
    page.evaluate("""()=>{s=fresh();s.intents[0]='buy';s.visit={kind:'buy',item:makeInstance(lookup('watch')),ask:40,min:20,attempts:0,counter:null};s.phase='buy';lastCustomer='';render(true)}""")
    assert page.locator('.price-guide .guide-line').count()==5
    page.get_by_role('button',name='Appraise · £15').click()
    assert page.locator('#time').inner_text()=='8:00 AM'
    page.get_by_role('button',name='Pay £40').click()
    assert page.locator('#time').inner_text()=='8:45 AM'
    draw(page.locator('.shelf-slot.occupied'),'curios.png')
    page.locator('.shelf-slot.occupied').click()
    page.get_by_role('button',name='Keep in personal case').click()
    draw(page.locator('#prize-art'),'curios.png')
    assert page.locator('#time').inner_text()=='8:45 AM'
    page.reload()
    decode_assets()
    draw(page.locator('#prize-art'),'curios.png')
    assert page.locator('#time').inner_text()=='8:45 AM'
    page.screenshot(path='/tmp/rusty-cog-desktop.png')
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.screenshot(path='/tmp/rusty-cog-mobile.png',full_page=True)
    assert not errors,errors
    # Phase B: exercise the actual auction dialog on mobile, with sealed contents and persistent settlement.
    page.evaluate("()=>{s=fresh();s.day=5;s.cash=200;openVisit();render(true)}")
    page.get_by_role('button',name='Auction today').click()
    assert page.get_by_text('Bank box 1 · 1 sealed object').is_visible()
    assert page.get_by_role('button',name='Withdraw',exact=True).count()==1
    for i in range(12):
        if page.evaluate("auctionToday().lots[0].status==='won'"):break
        page.get_by_role('button',name='Raise to',exact=False).click()
    assert page.evaluate("auctionToday().lots[0].status==='won' && s.backroom.length===1 && s.minute===480")
    assert page.get_by_text('Won for',exact=False).is_visible()
    page.get_by_role('button',name='Return to shop').click()
    page.reload()
    assert page.evaluate("auctionToday().lots[0].status==='won' && s.backroom.length===1 && valid(s)")
    page.get_by_role('button',name='Inventory 0/6 · 1/12').click()
    page.get_by_role('button',name='Move to shelf').click()
    assert page.evaluate("s.backroom.length===0 && s.stock.length===1 && s.minute===480")
    page.get_by_role('button',name='Close',exact=True).click()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    # Journal: real browser reveal, black silhouettes, all pages, mobile width and two-way stock.
    page.set_viewport_size({'width':1440,'height':900})
    page.evaluate("()=>{s=fresh();s.cash=200;openVisit();s.visit={kind:'buy',item:makeInstance(lookup('watch')),ask:40,min:20,attempts:0,counter:null};Object.assign(s.visit.item,{auth:2,condition:3});s.phase='buy';render(true)}")
    page.get_by_role('button',name='Journal 0/30').click()
    assert page.locator('.journal-card').count()==6
    assert page.locator('.journal-card h3').all_text_contents()==['???']*6
    assert page.locator('.journal-art.silhouette').first.evaluate("e=>getComputedStyle(e).filter")=='brightness(0)'
    assert not page.locator('.journal-description').count()
    page.screenshot(path='/tmp/rusty-cog-journal-undiscovered-desktop.png')
    page.get_by_role('button',name='Close',exact=True).click()
    page.get_by_role('button',name='Appraise · £15').click()
    page.get_by_role('button',name='Pay £40').click()
    page.get_by_role('button',name='Journal 1/30').click()
    assert page.locator('.journal-card.discovered h3').inner_text()=='Brass pocket watch'
    assert page.get_by_text('Confirmed genuine · Best: Excellent').is_visible()
    assert page.locator('.journal-card.undiscovered h3').all_text_contents()==['???']*5
    page.screenshot(path='/tmp/rusty-cog-journal-revealed-desktop.png')
    for n in [6,4,4,5,3,2]:
        page.get_by_role('button',name='Next',exact=True).click()
        assert page.locator('.journal-card').count()==n
        assert page.locator('.journal-card h3').all_text_contents()==['???']*n
    assert page.get_by_role('button',name='Next',exact=True).is_disabled()
    page.set_viewport_size({'width':390,'height':844})
    assert page.locator('.journal-paper').evaluate('e=>e.scrollWidth<=e.clientWidth')
    page.screenshot(path='/tmp/rusty-cog-journal-mobile.png')
    page.get_by_role('button',name='Close',exact=True).click()
    page.get_by_role('button',name='Inventory 1/6 · 0/12').click()
    page.get_by_role('button',name='Move to backroom').click()
    assert page.evaluate('s.stock.length===0 && s.backroom.length===1')
    page.get_by_role('button',name='Move to shelf').click()
    assert page.evaluate('s.stock.length===1 && s.backroom.length===0 && s.stock[0].appraised')
    page.screenshot(path='/tmp/rusty-cog-inventory-mobile.png')
    page.get_by_role('button',name='Close',exact=True).click()
    assert not errors,errors
    # A separate normal-motion navigation proves once-per-load playback and replay.
    motion=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='no-preference')
    motion.on('pageerror',lambda e:errors.append(str(e)))
    motion.goto(file.as_uri())
    motion.wait_for_function("document.querySelector('#brand-motion').currentTime > 0.2 && document.querySelector('#brand-replay').classList.contains('is-playing')",timeout=15000)
    assert motion.locator('#brand-motion').evaluate('(v)=>!v.loop && v.duration>8 && v.duration<9')
    motion.wait_for_function("document.querySelector('#brand-motion').ended && !document.querySelector('#brand-replay').classList.contains('is-playing')",timeout=15000)
    assert motion.locator('#time').inner_text()=='8:00 AM'
    motion.get_by_role('button',name='Cogs & Coin™ — replay clockwork logo').click()
    motion.wait_for_function("(()=>{const v=document.querySelector('#brand-motion');return !v.muted && !v.paused && v.currentTime>0.1 && v.currentTime<3})()",timeout=10000)
    motion.wait_for_function("document.querySelector('#brand-motion').ended && !document.querySelector('#brand-replay').classList.contains('is-playing')",timeout=15000)
    assert motion.locator('#time').inner_text()=='8:00 AM'
    assert not errors,errors
    print('PASS branding: initial playback, exact upright still, non-looping replay with audio, reduced motion and unchanged clock')
    browser.close()
print('PASS browser: clock, appraise, trade, shelf, cabinet, save/reload, mobile width and all assets.')

