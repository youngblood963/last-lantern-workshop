from pathlib import Path
from playwright.sync_api import sync_playwright
import os
from PIL import Image

file=Path(__file__).resolve().parents[1]/'index.html'
# Measure the opaque merchandise artwork from the actual atlas, independently of
# the runtime padding table. This checks the visible bottom, not the tile edge.
atlases=[(Image.open(file.parent/'merchandise.webp').convert('RGBA'),6,5,0),(Image.open(file.parent/'merchandise-extension.webp').convert('RGBA'),5,4,30),(Image.open(file.parent/'premium-atlas.webp').convert('RGBA'),7,6,50)]
def bottom_padding(art):
    im,cols,rows,start=next(a for a in reversed(atlases) if art>=a[3])
    cell=art-start; w,h=im.width//cols,im.height//rows
    x,y=cell%cols*w,cell//cols*h
    box=im.getchannel('A').crop((x,y,x+w,y+h)).point(lambda a:255 if a>=64 else 0).getbbox()
    return (h-box[3])/h

with sync_playwright() as p:
    opts={'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
    browser=p.chromium.launch(**opts)
    for width,height in [(1440,900),(390,844)]:
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(file.as_uri())
        page.evaluate("""()=>{
            s=fresh();s.shop='shop-3';s.cash=40000;s.xp=450;
            Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();
            s.stock=['spanner','inkwell','spanner','belt','emerald_decanter'].map(id=>makeInstance(lookup(id))).concat(Array.from({length:15},(_,i)=>makeInstance(catalog.slice(12,50).filter(g=>merchandiseDisplay(g)==='ordinary')[i])),grandCatalog.slice(0,4).map(makeInstance));
            s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;
            document.getElementById('start-screen').hidden=true;document.getElementById('game-shell').hidden=false;render(true);
        }""")
        page.locator('#scene-back').evaluate('im=>im.decode()')
        page.evaluate("""async()=>Promise.all(['rooms/crown-case.webp','rooms/crown-acquisitions.webp','rooms/crown-counter.webp','rooms/crown-favorite-case.webp','merchandise.webp'].map(async src=>{const im=new Image();im.src=src;await im.decode();if(!im.naturalWidth)throw Error(src)}))""")
        assert page.locator('.crown-case-interior').count()==4
        assert page.locator('.crown-slot.occupied').count()==20
        positions=page.locator('.crown-slot.occupied').all()
        cases=page.locator('.crown-case-interior').all()
        art_indices=page.evaluate('s.stock.filter(x=>!isGrand(x)).map(x=>lookup(x.id).art)')
        for i,(slot,art) in enumerate(zip(positions,art_indices)):
            rect=slot.bounding_box();case=cases[i//5].bounding_box()
            contact=case['y']+case['height']*[.322,.322,.546,.546,.852][i%5]
            visible_bottom=rect['y']+rect['height']*(1-bottom_padding(art))
            assert abs(visible_bottom-contact)<1.5,(width,i,art,visible_bottom,contact)
            assert abs(rect['width']/rect['height']-1)<.035

        assert page.locator('.grand-photo.occupied').count()==0
        assert page.locator('#crown-portfolio').is_visible()
        display=page.get_by_role('button',name='Manage protected collectibles')
        assert display.is_visible()
        assert display.locator('.crown-favorite').count()==0
        before=page.evaluate('JSON.stringify(s)')
        display.click()
        assert page.locator('#dialog-title').inner_text()=='Personal collection'
        assert page.get_by_role('button',name='Favorite 3 · empty').is_visible()
        page.locator('#dialog-close').click()
        assert page.evaluate('JSON.stringify(s)')==before
        page.evaluate("""()=>{s.prize=makeInstance(lookup('vase'));s.prize2=makeInstance(lookup('ring'));s.prize3=makeInstance(lookup('grand_airship'));render(true)}""")
        assert display.locator('.crown-favorite.occupied').count()==1
        for art in display.locator('.crown-favorite.occupied').all():
            rect=art.bounding_box()
            assert abs(rect['width']/rect['height']-1)<.03
        before=page.evaluate('JSON.stringify(s)')
        names=page.evaluate('favoriteSlots().map(x=>lookup(x.id).name)')
        for i,name in enumerate(names):
            display.click()
            page.get_by_role('button',name=f'Favorite {i+1} · occupied').click()
            page.get_by_role('button',name='Inspect prized item').click()
            assert page.locator('#dialog-title').inner_text()==name
            page.locator('#dialog-close').click()
        assert page.evaluate('JSON.stringify(s)')==before
        page.locator('#scene').screenshot(path=f'/tmp/crown-{width}.png',animations='disabled')
        for slot in page.locator('.crown-slot.occupied').all():
            name=slot.get_attribute('aria-label')
            slot.click(timeout=2000)
            assert page.locator('#dialog-title').inner_text()==name
            page.locator('#dialog-close').click()
        page.locator('#crown-portfolio').click()
        assert page.locator('#dialog-title').inner_text()=='Grand Acquisition Portfolio & Photo Book'
        assert page.locator('.book-leaf').count()==2
        assert page.locator('.grand-photo.occupied').count()==4
        page.locator('#dialog').screenshot(path=f'/tmp/crown-book-{width}.png',animations='disabled')
        for i in range(4):
            photo=page.locator('.grand-photo.occupied').nth(i)
            name=photo.get_attribute('aria-label')
            photo.click(timeout=2000)
            assert page.locator('#dialog-title').inner_text()==name
            page.get_by_role('button',name='Back to portfolio').click()
        page.locator('#dialog-close').click()
        # Empty mounts, customer geometry, counter and book do not interfere with either trade UI.
        page.evaluate("""()=>{s.stock=s.stock.filter(x=>!isGrand(x));s.served=0;s.minute=480;s.phase='buy';s.visit=sellerQuote(person(),makeInstance(lookup('watch')));render(true)}""")
        scene=page.locator('#scene').bounding_box()
        customer=page.locator('#customer').bounding_box()
        item=page.locator('#counter-object').bounding_box()
        book=page.locator('#crown-portfolio').bounding_box()
        assert abs(customer['width']/customer['height']-2/3)<.02,(scene,customer)
        assert abs((item['x']+item['width']/2-scene['x'])/scene['width']-.5)<.02
        assert book['x']>item['x']+item['width'] and book['y']>scene['y']+scene['height']*.65
        assert page.locator('#crown-counter').is_visible()
        case=display.bounding_box()
        assert case['x']+case['width']<item['x'] and case['y']>scene['y']+scene['height']*.65
        # Verify all 20 new elite portraits decode, map precisely and preserve natural proportions.
        portrait_atlas=Image.open(file.parent/'crown-customer-roster.webp').convert('RGBA')
        assert portrait_atlas.size==(1440,2700)
        await_decode="async()=>{const im=new Image();im.src='crown-customer-roster.webp';await im.decode();return im.naturalWidth===1440&&im.naturalHeight===2700}"
        assert page.evaluate(await_decode)
        for i in range(20):
            x,y=i%4*360,i//4*540
            histogram=portrait_atlas.crop((x,y,x+360,y+540)).getchannel('A').histogram()
            assert sum(histogram[:16])>360*540*.20 and sum(histogram[129:])>360*540*.10
            actual=page.evaluate("""i=>{s.order[s.served]=crownPeople[i].id;lastCustomer='';s.visit.divertedTo=null;render(true);const c=document.getElementById('customer'),b=c.getBoundingClientRect();return {name:c.getAttribute('aria-label'),expected:crownPeople[i].name,pos:c.style.backgroundPosition,expectedPos:(i%4)/3*100+'% '+Math.floor(i/4)*25+'%',bg:getComputedStyle(c).backgroundImage,w:b.width,h:b.height}}""",i)
            assert actual['name']==actual['expected'] and all(abs(float(a.rstrip('%'))-float(b.rstrip('%')))<.01 for a,b in zip(actual['pos'].split(),actual['expectedPos'].split()))
            assert 'crown-customer-roster.webp' in actual['bg']
            assert abs(actual['w']/actual['h']-2/3)<.02
        print(f'PASS {width}x{height}: 20 unique Crown sprites, transparency, atlas positions and native proportions')
        page.locator('#scene').screenshot(path=f'/tmp/crown-active-{width}.png',animations='disabled')
        page.locator('#counter-object').click()
        if width<=800:
            assert page.locator('#mobile-trade-dialog').is_visible()
            page.locator('#mobile-trade-close').click()
        else:
            assert page.locator('#dialog-title').inner_text()==page.locator('#counter-object').get_attribute('aria-label')
            page.locator('#dialog-close').click()
        before=page.evaluate('JSON.stringify(s)')
        page.locator('#crown-portfolio').click()
        assert page.locator('.grand-photo.empty').count()==3 # Protected airship remains available in the book
        page.locator('#dialog-close').click()
        assert page.evaluate('JSON.stringify(s)')==before
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
        print(f'PASS {width}x{height}: 24 merchandise click targets, 4 cases, 5 asset decodes, protected collectible case, all items contact shelves, natural customer aspect ratio and centered trade item; no horizontal overflow')
        # Regent salon: real artwork and chest hitboxes, distinct from the Sovereign hall.
        page.evaluate("""()=>{s=fresh();s.shop='shop-3';s.day=2;s.cash=100000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render(true)}""")
        assert 'Regent' in page.locator('#dialog-title').inner_text()
        page.get_by_role('button',name='Attend Auction',exact=True).click()
        assert page.locator('#dialog-title').inner_text()=='The Regent Auction Rooms'
        room=page.locator('.regent-room')
        assert room.is_visible() and room.locator('.auction-box').count()==3
        assert page.evaluate("""async()=>{const im=new Image();im.src='rooms/regent-auction.webp';await im.decode();return im.naturalWidth===1672&&im.naturalHeight===941}""")
        assert not room.locator('.auction-box button').count()
        quantity=page.evaluate('currentLot().quantity')
        assert 2<=quantity<=4
        page.evaluate('currentLot().ceiling=currentLot().opening')
        page.locator('input[aria-label="Custom bid amount"]').fill('20000')
        assert page.get_by_role('button',name='Automatic maximum').count()==0
        page.get_by_role('button',name='Custom bid',exact=True).click()
        page.wait_for_function("auctionToday().lots[0].status==='won'",timeout=18000)
        assert page.evaluate(f's.backroom.length==={quantity}&&s.backroom.every(x=>!isGrand(x))&&valid(s)')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('#dialog').screenshot(path=f'/tmp/regent-{width}.png',animations='disabled')
        page.get_by_role('button',name='Return to Shop',exact=True).click()
        page.get_by_role('button',name='Return to Shop',exact=True).click()
        page.evaluate("""()=>{s=fresh();s.shop='shop-3';s.day=4;s.cash=100000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render(true)}""")
        page.get_by_role('button',name='Attend Auction',exact=True).click()
        assert page.locator('.sovereign-room').is_visible()
        assert page.evaluate('auctionToday().kind==="grand"&&valid(s)')
        assert not errors,errors
        print(f'PASS {width}x{height}: alternating Regent and Sovereign auctions, all three artwork hitboxes, ordinary stock receipt')
        page.close()
    browser.close()
