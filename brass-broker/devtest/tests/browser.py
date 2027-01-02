from pathlib import Path
from io import BytesIO
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
import os, base64
from audio_browser import setup_audio_routes, enter_game, close_showroom

file=Path(__file__).resolve().parents[1]/'index.html'

def phase2_preview(page,label):
    if os.environ.get('GITHUB_EVENT_NAME')!='pull_request':return
    pic=Image.open(BytesIO(page.screenshot(animations='disabled'))).convert('RGB')
    pic.thumbnail((1000,700),Image.Resampling.LANCZOS)
    buf=BytesIO();pic.save(buf,format='JPEG',quality=75)
    encoded=base64.b64encode(buf.getvalue()).decode()
    for i in range(0,len(encoded),4096):print(f'COGS_PREVIEW {label} {i//4096:03d} {encoded[i:i+4096]}')

def draw(locator,filename):
    assert locator.is_visible(),filename
    # Playwright visibility alone does not exclude an opaque top-layer modal.
    # A covered target cannot prove whether its artwork contributes any pixels.
    covering=locator.evaluate("""el=>Array.from(document.querySelectorAll('dialog:modal')).filter(d=>!d.contains(el)).map(d=>({id:d.id,title:d.querySelector('h2')?.textContent??''}))""")
    assert not covering, (filename, 'Artwork target covered by modal', covering)
    info=locator.evaluate("""async el=>{const url=getComputedStyle(el).backgroundImage.match(/^url\\(["']?(.*?)["']?\\)$/)?.[1];if(!url)return null;const im=new Image();im.src=url;await im.decode();return [im.src,im.naturalWidth,im.naturalHeight]}""")
    assert info and info[0].endswith('/'+filename) and info[1]>0 and info[2]>0,info
    # Wait for decoded CSS artwork to reach the compositor before comparing pixels.
    locator.evaluate("el=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
    before=Image.open(BytesIO(locator.screenshot(animations='disabled'))).convert('RGB')
    original=locator.evaluate("el=>[el.style.getPropertyValue('background-image'),el.style.getPropertyPriority('background-image')]")
    try:
        assert locator.evaluate("""async el=>{el.style.setProperty('background-image','none','important');await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));return getComputedStyle(el).backgroundImage==='none'}""")
        after=Image.open(BytesIO(locator.screenshot(animations='disabled'))).convert('RGB')
    finally:
        locator.evaluate("""async(el,original)=>{if(original[0])el.style.setProperty('background-image',original[0],original[1]);else el.style.removeProperty('background-image');await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))}""",original)
    changed=sum(1 for px in ImageChops.difference(before,after).getdata() if max(px)>12)
    assert changed>100,(filename,changed)
    return changed

def dismiss_showroom(page):
    # An unrelated UI fixture may follow a real random oversized seller.
    # Resolve that modal through its ordinary close control before the next fixture.
    close_showroom(page)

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
        known='/merchandise-new/' in r.url or '/sfx/' in r.url or r.url.startswith('https://assets.lastlanternworkshop.com/cogs-and-coin/audio/') or any(r.url.endswith('/'+f) for f in ('rooms/wandering-merchant.webp','rooms/opening-city.webp','rooms/rivals/apartment.webp','shop.png','merchandise.webp','customer-roster.webp','gilded-customer-roster.webp','cogs-and-coin-static.png','cogs-and-coin-clockwork.mp4','cogs-and-coin-transparent.png','cogs-and-coin-transparent.webm','gilded-gear.webp','gilded-gear-display.webp','gilded-gear-broad-shelves.webp','wood-materials.webp','estate-auction.webp','auction-room.webp','box-1.webp','box-2.webp','box-3.webp','journal-pages.webp','merchandise-extension.webp','journal-extension.webp'))
        if not (known and r.failure=='net::ERR_ABORTED'):
            errors.append((r.url,r.failure))
    page.on('requestfailed',request_failed)
    def decode_assets():
        sizes=page.evaluate('''async()=>Promise.all(['shop.png','merchandise.webp','customer-roster.webp','gilded-customer-roster.webp','branding/cogs-and-coin-static.png','branding/cogs-and-coin-transparent.png','rooms/gilded-gear.webp','rooms/gilded-gear-display.webp','rooms/gilded-gear-broad-shelves.webp','interface/wood-materials.webp','rooms/estate-auction.webp','rooms/auction-room.webp','rooms/box-1.webp','rooms/box-2.webp','rooms/box-3.webp','journal-art/journal-pages.webp','merchandise-extension.webp','journal-art/journal-extension.webp'].map(async f=>{const im=new Image();im.src='./'+f;await im.decode();return [im.naturalWidth,im.naturalHeight]}))''')
        assert all(w>0 and h>0 for w,h in sizes),sizes
    setup_audio_routes(page)
    page.goto(file.as_uri())
    assert page.locator('meta[name="theme-color"]').get_attribute('content')=='#2c1a12'
    assert page.evaluate("getComputedStyle(document.documentElement).scrollbarColor")=='rgb(179, 139, 83) rgb(32, 21, 15)'
    assert page.locator('#new-game').evaluate("el=>getComputedStyle(el).backgroundImage.includes('/button-art/plaque.webp')")
    assert page.locator('#new-game').evaluate("el=>getComputedStyle(el).color")=='rgb(248, 215, 139)'
    assert page.locator('#continue-game').evaluate("el=>getComputedStyle(el).opacity")=='0.52'
    assert page.locator('#continue-game').is_disabled()
    assert page.locator('#start-screen [data-audio-options]').evaluate("el=>getComputedStyle(el).backgroundImage.includes('/button-art/plaque-secondary.webp')")
    assert page.locator('#continue-game').evaluate("el=>getComputedStyle(el).backgroundImage.includes('/button-art/plaque-secondary.webp')")
    assert page.evaluate("""async()=>{const paths=['../button-art/plaque.webp','../button-art/plaque-secondary.webp','../button-art/play-now.webp'];return (await Promise.all(paths.map(async path=>{const im=new Image();im.src=path;await im.decode();return im.naturalWidth===960&&im.naturalHeight===320}))).every(Boolean)}""")
    print('PASS illustrated menu plaques, all three transparent artwork assets, native enabled and disabled states')
    for width,height in ((1440,900),(390,844)):
        page.set_viewport_size({'width':width,'height':height})
        main_menu=page.evaluate('''async()=>{const bg=getComputedStyle(document.querySelector('#start-screen')).backgroundImage,im=new Image();im.src='./rooms/opening-city.webp';await im.decode();const rects=['#menu-logo','.start-menu','#new-game','#continue-game','[data-audio-options]'].map(sel=>document.querySelector('#start-screen '+sel)?.getBoundingClientRect()??document.querySelector(sel).getBoundingClientRect());const box=document.querySelector('.start-content').getBoundingClientRect();return {bg,art:im.naturalWidth,center:rects.every(r=>Math.abs(r.left+r.width/2-innerWidth/2)<2),vertical:Math.abs(box.top+box.height/2-innerHeight/2)<2,buttonAlignment:getComputedStyle(document.querySelector('#new-game')).textAlign,transparent:getComputedStyle(document.querySelector('#brand-replay')).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(document.querySelector('#brand-replay')).borderTopWidth==='0px',logo:document.querySelector('.brand-still').getAttribute('src'),fit:document.documentElement.scrollWidth<=innerWidth}}''')
        assert 'opening-city.webp' in main_menu['bg'] and main_menu['art']>0 and main_menu['center'] and main_menu['vertical'] and main_menu['buttonAlignment']=='center' and main_menu['transparent'] and 'transparent.png' in main_menu['logo'] and main_menu['fit'],main_menu
    page.set_viewport_size({'width':1440,'height':900})
    page.locator('#new-game').click()
    assert page.locator('#opening-screen').is_visible()
    assert page.evaluate('localStorage.getItem(SAVE)') is None
    for label in ('Continue to your apartment','Read the Gazette','Review the opportunity','Accept acquisition'):
        assert page.locator('#opening-panel button').count()==1
        assert page.locator('#opening-panel button').inner_text()==label
        page.get_by_role('button',name=label,exact=True).click()
    assert page.evaluate("s.cash===2000&&s.rep===0&&s.day===1&&s.campaign.opening.acquisition===1000")
    assert not page.locator('#opening-screen').is_visible()
    assert page.locator('#options-button').evaluate("el=>getComputedStyle(el).backgroundImage.includes('radial-gradient') && !getComputedStyle(el).backgroundImage.includes('/button-art/')")
    decode_assets()
    assert page.locator('.back').evaluate('(img)=>img.complete && img.naturalWidth>0')
    assert page.locator('#time').inner_text()=='8:00 AM'
    assert page.title()=='Cogs & Coin — The Rusty Cog'
    assert page.locator('.brand-trademark').count()==0
    assert '™' not in page.locator('#brand-replay').get_attribute('aria-label')
    assert page.locator('#brand-motion').evaluate('(v)=>v.paused && !v.loop')
    assert page.locator('#brand-replay').is_visible()
    for width,height in ((1440,900),(390,844)):
        page.set_viewport_size({'width':width,'height':height})
        assert page.get_by_text('Click logo to replay with sound',exact=True).count()==0
        assert page.get_by_text('Click a piece on the shelves or the personal display case to manage your collection.',exact=True).count()==0
        assert page.locator('#saved').is_visible()
        assert page.get_by_role('button',name='Cogs & Coin — replay clockwork logo').is_visible()
    page.set_viewport_size({'width':1440,'height':900})
    dismiss_showroom(page)
    # Ambient room glows must never paint across the foreground customers.
    layers=page.evaluate("""()=>Object.fromEntries(['.lamp-glow','.furnace-glow','.customer-mask','#counter-object'].map(sel=>[sel,Number(getComputedStyle(document.querySelector(sel)).zIndex)]))""")
    assert layers['.lamp-glow'] < layers['.customer-mask'] < layers['#counter-object'],layers
    assert layers['.furnace-glow'] < layers['.customer-mask'],layers
    print('PASS ambient light layers remain behind customers')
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
        name=page.evaluate("""i=>{s.order[0]=people[i].id;if(s.order[1]===s.order[0])s.order[1]=people.find(p=>p.id!==s.order[0]&&p.id!==s.order[2]&&p.tier!==2).id;lastCustomer='';s.phase='buy';s.visit={kind:'buy',item:makeInstance(lookup('watch')),ask:400,min:200,attempts:0,counter:null};render(true);return person().name}""",i)
        assert page.locator('#customer').get_attribute('aria-label')==name
        changed=draw(page.locator('#customer'),'customer-roster.webp')
        print(f'PASS {name} sprites: {changed} changed pixels')
    # Owner regression: a low-value appraised spyglass must not keep its £410 default.
    page.evaluate("""()=>{s=fresh();s.visit={kind:'buy',item:makeInstance(lookup('spyglass')),ask:610,min:300,attempts:0,counter:null};Object.assign(s.visit.item,{auth:0,condition:2,base:800,craft:2,value:20});s.phase='buy';render(true)}""")
    assert page.locator('#offer-input').input_value()=='409'
    page.get_by_role('button',name='Appraise · £50').click()
    assert page.locator('#offer-input').input_value()=='14'
    assert page.get_by_text('Asking £610').is_visible()
    page.reload()
    enter_game(page)
    assert page.locator('#offer-input').input_value()=='14'
    assert page.locator('#time').inner_text()=='8:00 AM'
    page.evaluate("""()=>{s.visit.item.appraised=true;s.visit.item.value=800;s.visit.ask=1000;s.cash=1000;delete s.visit.offerCap;render()}""")
    assert page.locator('#offer-input').input_value()=='544'
    page.evaluate("""()=>{s.cash=0;render()}""")
    assert page.locator('#offer-input').is_disabled() and page.locator('#offer-input').input_value()==''
    print('PASS appraisal-aware live UID purchase suggestions, £409 to £14, £800 to £544 reload and no cash')
    page.evaluate("""()=>{s=fresh();s.cash=2000;s.visit={kind:'buy',item:makeInstance(lookup('watch')),ask:526,min:300,attempts:0,counter:null};Object.assign(s.visit.item,{auth:2,condition:2,base:1500,value:1500});s.phase='buy';render(true)}""")
    page.locator('#offer-input').fill('350')
    page.get_by_role('button',name='Appraise · £50').click()
    assert page.locator('#offer-input').input_value()=='350'
    page.evaluate('render()')
    assert page.locator('#offer-input').input_value()=='350'
    page.reload();enter_game(page)
    assert page.locator('#offer-input').input_value()=='350'
    # An affordable seller counter must remain available after an unaffordable offer.
    page.evaluate("""()=>{s=fresh();s.cash=899;s.visit={kind:'buy',item:makeInstance(lookup('watch')),ask:1579,min:764,attempts:1,counter:890,presented:true};s.visit.item.appraised=true;s.phase='buy';render(true)}""")
    assert page.locator('#offer-input').input_value()=='890'
    assert page.locator('label[for="offer-input"]').inner_text()=='Your offer (£) · Till £899'
    page.locator('#offer-input').fill('900')
    before=page.evaluate('JSON.stringify(s)')
    page.get_by_role('button',name='Make offer',exact=True).click()
    assert page.locator('#feedback').inner_text()=='Short on Funds'
    assert page.evaluate('JSON.stringify(s)')==before
    page.locator('#offer-input').fill('890')
    page.get_by_role('button',name='Make offer',exact=True).click()
    assert page.evaluate('s.cash===9&&s.served===1&&s.stock[0].paid===890')
    dismiss_showroom(page)
    print('PASS short on funds feedback and affordable seller counter')
    page.evaluate("""()=>{s=fresh();s.day=7;s.cash=20000;openVisit();render(true)}""")
    page.get_by_role('button',name='Visit the Wandering Merchant').click()
    assert page.locator('.merchant-carriage').evaluate('async img=>{await img.decode();return img.naturalWidth>0}')
    assert page.locator('.merchant-stock button').count()>=6
    page.locator('.merchant-stock button').first.click()
    assert page.get_by_role('button',name='Return to Shop').is_visible()
    merchant_offer=page.get_by_role('spinbutton',name='Merchant offer in pounds')
    merchant_offer.fill('1')
    page.locator('.merchant-details button').filter(has_text='Appraise').click()
    assert merchant_offer.input_value()=='1'
    assert page.locator('.merchant-carriage').evaluate('async img=>{await img.decode();return img.getBoundingClientRect().height>200&&img.naturalWidth>0}')
    phase2_preview(page,'merchant')
    page.reload();enter_game(page)
    assert page.locator('.merchant-carriage').is_visible()
    assert page.evaluate('merchantSelected()!==null&&valid(s)')
    page.get_by_role('button',name='Return to Shop').click()
    assert page.evaluate('s.merchant.status==="available"&&s.served===0')
    saved_merchant=page.evaluate('JSON.stringify(s.merchant.stock)')
    saved_selection=page.evaluate('s.merchant.selected')
    dismiss_showroom(page)
    page.get_by_role('button',name='Visit Elias Voss').click()
    assert page.evaluate('JSON.stringify(s.merchant.stock)')==saved_merchant
    assert page.evaluate('s.merchant.selected')==saved_selection
    assert merchant_offer.input_value()=='1'
    exclusive=page.evaluate('s.merchant.stock.find(row=>lookup(row.item.id).exclusive).item.id')
    page.evaluate('()=>merchantSelect(s.merchant.stock.find(row=>lookup(row.item.id).exclusive).item.uid)')
    draw(page.locator('.merchant-counter-object'),exclusive+'.webp')
    phase2_preview(page,'expansion-merchant')
    page.get_by_role('button',name='Return to Shop').click()
    assert page.evaluate('s.merchant.status==="available"&&s.served===0')
    assert page.locator('#dialog-body .item-photo').count()==0
    page.evaluate('s=fresh();openVisit();render(true)')
    print('PASS manual offer and merchant carriage, stock, selection and departure reload')
    # Visit the existing merchant on two scheduled days; order and collect through real UI.
    for width,height in ((1440,900),(390,844)):
        page.set_viewport_size({'width':width,'height':height})
        page.evaluate("""()=>{document.getElementById('dialog').close();s=fresh();s.day=7;s.cash=20000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();const p=commissionPool(s.shop)[0];s.commissions=[{customer:p.id,itemId:commissionRequests(p)[0].id,premium:175,createdDay:5,lastVisitDay:6,completedDay:null,paid:null}];render(true)}""")
        page.get_by_role('button',name='Visit the Wandering Merchant').click()
        stock=page.evaluate('JSON.stringify(s.merchant.stock)')
        page.get_by_role('button',name='Source Commission Item',exact=True).click()
        page.get_by_role('button',name='Source for £100',exact=True).click()
        assert page.evaluate('s.cash===19900&&s.expenses===100&&valid(s)')
        assert page.get_by_text('Elias Voss · Expected Day 14',exact=True).is_visible()
        assert page.get_by_role('button',name='Collect for',exact=False).count()==0
        assert page.evaluate('JSON.stringify(s.merchant.stock)')==stock
        page.reload();enter_game(page)
        page.get_by_role('button',name='Source Commission Item',exact=True).click()
        assert page.get_by_text('Elias Voss · Expected Day 14',exact=True).is_visible()
        page.evaluate("""()=>{s.merchant.status='available';s.day=14;s.served=0;s.minute=start;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render(true)}""")
        page.get_by_role('button',name='Visit the Wandering Merchant').click()
        page.get_by_role('button',name='Source Commission Item',exact=True).click()
        assert page.get_by_text('Elias Voss · Reserved for collection',exact=True).is_visible()
        price=page.evaluate('commissionSourcePrice(commissionRecords()[0])')
        page.get_by_role('button',name=f'Collect for £{price}',exact=True).click()
        assert page.evaluate('valid(s)&&!commissionRecords()[0].sourceOrder&&[...s.stock,...s.backroom].some(x=>x.id===commissionRecords()[0].itemId&&x.auth===2&&x.appraised&&x.value===x.paid)')
        assert page.evaluate('s.cash')==19900-price
        page.get_by_role('button',name='Return to Shop',exact=True).click()
        dismiss_showroom(page)
    page.set_viewport_size({'width':1440,'height':900})
    page.evaluate('s=fresh();openVisit();render(true)')
    print('PASS £100 special order through merchant desktop/mobile, next visit reservation, save reload and exact purchase')


    dismiss_showroom(page)
    # All original merchandise renders in its correct presentation. Oversized
    # merchandise automatically opens a real showroom and has a counter link,
    # never a miniaturized counter sprite. Verify both actual rendered assets.
    for i in range(50):
        info=page.evaluate("""i=>{const g=catalog[i];s.visit={kind:'buy',item:makeInstance(g),ask:500,min:300,attempts:0,counter:null};s.phase='buy';render(true);return {id:g.id,art:g.art,oversized:isOversized(s.visit.item),sprite:!!g.sprite}}""",i)
        asset=info['art']
        filename=(info['id']+'.webp' if info['sprite'] or info['id']=='cameo_necklace' else 'premium-atlas.webp' if asset is not None and asset>=50 else 'merchandise-extension.webp' if asset is not None and asset>=30 else 'merchandise.webp')
        if info['oversized']:
            assert page.locator('#dialog.oversized-inspection').is_visible(),info
            draw(page.locator('.oversized-room .oversized-object'),filename)
            page.locator('#dialog-close').click()
            assert page.locator('#counter-object.oversized-counter').inner_text()=='View showroom'
            assert page.locator('#counter-object').evaluate("e=>getComputedStyle(e).backgroundImage")== 'none'
            page.locator('#counter-object').click()
            assert page.locator('#dialog.oversized-inspection').is_visible()
            page.locator('#dialog-close').click()
            draw(page.locator('.item-photo'),filename)
        elif asset is None and not info['sprite']:
            assert page.locator('.item-photo.pending-art').inner_text()=='Art pending'
            assert page.locator('#counter-object.pending-art').inner_text()=='Art pending'
        else:
            draw(page.locator('.item-photo'),filename)
            draw(page.locator('#counter-object'),filename)
    print('PASS 50 merchandise counter, panel and showroom states')
    expansion_ids=page.evaluate("expansionCatalog.map(g=>g.id)")
    assert len(expansion_ids)==126
    for item in expansion_ids:
        with Image.open(file.parent/'merchandise-new'/(item+'.webp')) as sprite:
            alpha=sprite.getchannel('A')
            assert sprite.size==(512,512) and alpha.getextrema()[0]==0 and alpha.getextrema()[1]>=250
            assert all(alpha.getpixel(pt)==0 for pt in ((0,0),(511,0),(0,511),(511,511)))
    assert page.evaluate("""async()=>{for(const g of expansionCatalog){const im=new Image();im.src='./merchandise-new/'+g.id+'.webp';await im.decode();if(im.naturalWidth!==512||im.naturalHeight!==512)return false}return expansionCatalog.length===126}""")
    for item in ('copper_lunch_tin','silver_cake_stand','opal_tiara'):
        page.evaluate('id=>{s.visit.item=makeInstance(lookup(id));render(true)}',item)
        draw(page.locator('.item-photo'),item+'.webp')
        draw(page.locator('#counter-object'),item+'.webp')
    phase2_preview(page,'expansion-counter')
    print('PASS 126 expansion sprite browser decodes and representative counter placement')
    # Customer perception is independent of the player's appraisal, persists with the live quote.
    page.evaluate("""()=>{s=fresh();const p=people[11];s.order[0]=p.id;if(s.order[1]===p.id)s.order[1]=people.find(q=>q.id!==p.id&&q.id!==s.order[2]&&q.tier!==2).id;s.stock=[makeInstance(lookup('spyglass'))];Object.assign(s.stock[0],{auth:0,condition:2,base:800,craft:2,value:20,paid:360});const old=random;random=()=>.5;s.visit=makeBuyer(p);random=old;s.phase='market';render(true)}""")
    opening=page.locator('.asking').inner_text()
    quote=page.evaluate('JSON.stringify(s.visit)')
    page.get_by_role('button',name='Appraise · £50').click()
    assert page.locator('.asking').inner_text()==opening
    assert page.evaluate('JSON.stringify(s.visit)')==quote
    page.reload()
    enter_game(page)
    assert page.locator('.asking').inner_text()==opening
    assert page.evaluate('JSON.stringify(s.visit)')==quote
    assert page.get_by_text('Appraised resale estimate: £20.',exact=False).is_visible()
    print('PASS independent buyer quote survives paid appraisal and reload')
    page.evaluate("""()=>{s=fresh();s.intents[0]='buy';s.visit={kind:'buy',item:makeInstance(lookup('watch')),ask:400,min:200,attempts:0,counter:null};s.phase='buy';lastCustomer='';render(true)}""")
    assert page.locator('.price-guide .guide-line').count()==5
    page.get_by_role('button',name='Appraise · £50').click()
    assert page.locator('#time').inner_text()=='8:00 AM'
    expected_time=page.evaluate('timeText(480+dayDurations(s)[0])')
    schedule=page.evaluate('JSON.stringify([s.order,s.visitDurations])')
    page.get_by_role('button',name='Pay £400').click()
    assert page.locator('#time').inner_text()==expected_time
    draw(page.locator('.shelf-slot.occupied'),'merchandise.webp')
    dismiss_showroom(page)
    page.locator('.shelf-slot.occupied').click()
    page.get_by_role('button',name='Keep in personal case').click()
    draw(page.locator('#prize-art'),'merchandise.webp')
    assert page.locator('#time').inner_text()==expected_time
    page.reload()
    enter_game(page)
    dismiss_showroom(page)
    decode_assets()
    draw(page.locator('#prize-art'),'merchandise.webp')
    assert page.locator('#time').inner_text()==expected_time
    assert page.evaluate('JSON.stringify([s.order,s.visitDurations])')==schedule
    page.screenshot(path='/tmp/rusty-cog-desktop.png')
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.screenshot(path='/tmp/rusty-cog-mobile.png',full_page=True)
    assert not errors,errors
    page.set_viewport_size({'width':1440,'height':900})
    for shop in ['rusty-cog','shop-2']:
        dismiss_showroom(page)
        page.evaluate("""shop=>{s=fresh();s.shop=shop;s.cash=5000;openVisit();s.visit={kind:'buy',item:makeInstance(lookup('cufflinks')),ask:250,min:200,counter:null,attempts:0};s.phase='buy';render(true);if(!offer(250))throw Error('purchase failed')}""",shop)
        # The next random seller can open its showroom over the cabinet.
        dismiss_showroom(page)
        draw(page.locator('.shelf-slot.occupied'),'merchandise-extension.webp')
        page.evaluate("""()=>{const uid=s.stock[0].uid;if(!moveToBackroom(uid)||!moveToShelf(uid)||!keep(uid))throw Error('storage failed')}""")
        dismiss_showroom(page)
        assert not page.locator('#dialog').is_visible(), 'Unexpected modal obscures the cabinet fixture'
        draw(page.locator('#prize-art'),'merchandise-extension.webp')
        page.evaluate("""()=>{if(!returnPrize())throw Error('cabinet return failed');s.phase='market';s.visit={kind:'market',uid:s.stock[0].uid,opening:400,max:600,attempts:0,counter:null};render(true)}""")
        draw(page.locator('#counter-object'),'merchandise-extension.webp')
        page.evaluate("""()=>{if(!sell(400)||!s.journal.cufflinks)throw Error('New merchandise sale failed')}""")
    dismiss_showroom(page)
    print('PASS new merchandise purchase, shelf, cabinet, storage and resale in both shops')
    page.set_viewport_size({'width':390,'height':844})
    # Phase B: exercise the actual auction dialog on mobile, with sealed contents and persistent settlement.
    page.evaluate("()=>{s=fresh();s.day=3;s.cash=2000;openVisit();render(true)}")
    assert page.get_by_text('Day 3 — Bank auction invitation').is_visible()
    page.keyboard.press('Escape')
    assert page.get_by_role('button',name='Attend Auction',exact=True).is_visible()
    assert page.get_by_role('button',name='Attend Auction (Untimed)',exact=True).count()==0
    assert page.get_by_role('button',name='Close',exact=True).is_disabled()
    page.reload()
    enter_game(page)
    assert page.get_by_role('button',name='Attend Auction',exact=True).is_visible()
    assert page.get_by_role('button',name='Attend Auction (Untimed)',exact=True).count()==0
    page.get_by_role('button',name='Attend Auction',exact=True).click()
    assert page.get_by_text('Bank box 1 ·',exact=False).is_visible()
    quantity=page.evaluate('currentLot().quantity')
    assert 1<=quantity<=2
    assert page.locator('.auction-box.open').count()==3
    assert abs(page.locator('.auctioneer').evaluate('e=>e.getBoundingClientRect().width/e.getBoundingClientRect().height')-2/3)<.02
    page.locator('.auction-room').screenshot(path='/tmp/bank-room-mobile.png')
    assert page.locator('.auction-box button').count()==0
    assert page.locator('#auction-countdown').is_visible()
    phase2_preview(page,'phase2-bank')
    assert page.locator('#auction-status').inner_text()=='AWAITING YOUR FIRST BID'
    page.evaluate('window.__oldAuctionRandom=random;random=()=>.12;currentLot().ceiling=s.cash')
    page.get_by_role('button',name='Raise to',exact=False).click()
    assert page.locator('#auction-status').inner_text()=='YOU ARE WINNING'
    draft=page.locator('#auction-custom-amount')
    draft.fill(str(page.evaluate('nextBid(currentLot())+3*auctionConfig(auctionToday()).increment')))
    typed=draft.input_value()
    page.evaluate("window.__auctionDraftNode=document.getElementById('auction-custom-amount')")
    page.wait_for_function("document.getElementById('auction-status').textContent==='YOU HAVE BEEN OUTBID'",timeout=5000)
    assert draft.input_value()==typed
    assert page.evaluate("document.activeElement===window.__auctionDraftNode && document.getElementById('auction-custom-amount')===window.__auctionDraftNode")
    assert page.locator('#auction-bidder').inner_text()==page.evaluate('currentLot().rival')
    page.evaluate('random=window.__oldAuctionRandom;currentLot().ceiling=currentLot().bid')
    page.get_by_role('button',name='Raise to',exact=False).click()
    assert page.evaluate("currentLot().live.leader==='player'")
    page.wait_for_function("auctionToday().lots[0].status==='won'",timeout=18000)
    assert page.evaluate(f"auctionToday().lots[0].status==='won' && s.backroom.length==={quantity} && s.minute===480")
    assert page.get_by_text('LOT WON',exact=True).is_visible()
    assert page.get_by_text('Won for',exact=False).is_visible()
    page.reload()
    enter_game(page)
    assert page.evaluate(f"auctionToday().review===1 && s.backroom.length==={quantity} && valid(s)")
    page.get_by_role('button',name='Return to Shop',exact=True).click()
    page.get_by_role('button',name='Return to Shop',exact=True).click()
    dismiss_showroom(page)
    page.get_by_role('button',name=f'Inventory 0/6 · {quantity}/12').click()
    page.get_by_role('button',name='Move to shelf').first.click()
    assert page.evaluate(f"s.backroom.length==={quantity-1} && s.stock.length===1 && s.minute===480")
    page.get_by_role('button',name='Close',exact=True).click()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    # A separate scheduled opening in Shop Two; skip is explicit and persistent.
    page.evaluate("()=>{s=fresh();s.shop='shop-2';s.day=6;s.cash=0;openVisit();render(true)}")
    assert page.get_by_text('Day 6 — Estate Lockbox Auction invitation').is_visible()
    page.get_by_role('button',name='Skip Auction').click()
    assert page.evaluate("s.auctionInvitation.choice==='skip' && s.auctions.length===0 && s.minute===480 && s.served===0")
    page.reload()
    enter_game(page)
    assert not page.get_by_role('button',name='Attend Auction',exact=True).is_visible()
    dismiss_showroom(page)
    page.evaluate("()=>{s=fresh();s.day=1;s.stock=[makeInstance(lookup('automaton'))];Object.assign(s.stock[0],{auth:2,condition:2,base:11000,craft:3,value:11000,paid:5000});s.order[0]=people[0].id;if(s.order[1]===s.order[0])s.order[1]=people.find(q=>q.id!==s.order[0]&&q.id!==s.order[2]&&q.tier!==2).id;const old=random;random=()=>.5;s.visit=makeBuyer(people[0]);random=old;s.phase='market';render(true)}")
    assert page.evaluate("s.visit.opening>6440 && s.visit.max>=s.visit.opening")
    quote=page.evaluate('JSON.stringify(s.visit)')
    page.reload()
    enter_game(page)
    assert page.evaluate('JSON.stringify(s.visit)')==quote
    print('PASS automatic auction invitation and uncapped legendary quote persist across reload')
    # Resume the existing inline-panel regression on desktop; mobile uses the explicit tap-to-trade suite below.
    page.set_viewport_size({'width':1440,'height':900})
    # Workmanship is visible, adjusts the guide, and survives reload without changing an existing quote.
    page.evaluate("()=>{s=fresh();s.xp=150;s.phase='buy';s.visit={kind:'buy',item:makeInstance(lookup('watch')),ask:450,min:200,attempts:0,counter:null};Object.assign(s.visit.item,{base:400,craft:0,auth:2,condition:2,value:400});render(true)}")
    assert page.get_by_text(page.evaluate('clue(s.visit.item)'),exact=True).is_visible()
    low=page.locator('#trade-panel .price-guide .guide-line').all_text_contents()
    page.evaluate("()=>{Object.assign(s.visit.item,{base:850,craft:4,value:850});render(true)}")
    assert page.get_by_text(page.evaluate('clue(s.visit.item)'),exact=True).is_visible()
    high=page.locator('#trade-panel .price-guide .guide-line').all_text_contents()
    assert high==low
    quote=page.evaluate("JSON.stringify(s.visit)")
    page.reload()
    enter_game(page)
    assert page.evaluate("JSON.stringify(s.visit)")==quote
    assert page.get_by_text(page.evaluate('clue(s.visit.item)'),exact=True).is_visible()
    print('PASS visible workmanship, catalog-only price-guide ranges and quote continuity')
    # Urgent dialogue and fixed per-visit quote survive the paid appraisal and page reload.
    page.evaluate("""()=>{s=fresh();s.phase='buy';const x=makeInstance(lookup('watch'));Object.assign(x,{auth:2,condition:2,craft:2});s.visit=sellerQuote(person(),x,customerKnowledge[3],urgentSaleReasons[0]);render(true)}""")
    assert page.get_by_text('I need cash to feed my family today.',exact=False).is_visible()
    quote=page.evaluate("JSON.stringify([s.visit.item.uid,s.visit.ask,s.visit.min,s.visit.urgent,s.visit.urgencyReason])")
    page.get_by_role('button',name='Appraise · £50').click()
    assert page.evaluate("JSON.stringify([s.visit.item.uid,s.visit.ask,s.visit.min,s.visit.urgent,s.visit.urgencyReason])")==quote
    page.reload()
    enter_game(page)
    assert page.evaluate("JSON.stringify([s.visit.item.uid,s.visit.ask,s.visit.min,s.visit.urgent,s.visit.urgencyReason])")==quote
    assert page.get_by_text('I need cash to feed my family today.',exact=False).is_visible()
    assert page.evaluate('s.visit.item.appraised && s.cash===1950 && s.served===0')
    print('PASS urgent seller dialogue, fixed quote, appraisal and reload')
    # Full selling shelves bias the next arrival toward buyers; an active seller does not reroll.
    page.evaluate("""()=>{s=fresh();s.cash=10000;s.stock=Array.from({length:5},()=>makeInstance(lookup('watch')));s.backroom=[makeInstance(lookup('watch'))];s.phase='buy';s.visit=sellerQuote(person(),makeInstance(lookup('watch')));render(true)}""")
    quote=page.evaluate("JSON.stringify(s.visit)")
    page.get_by_role('button',name='Inventory',exact=False).click()
    page.get_by_role('button',name='Move to shelf',exact=True).click()
    page.get_by_role('button',name='Close',exact=True).click()
    assert page.evaluate("s.stock.length===6")
    assert page.evaluate("JSON.stringify(s.visit)")==quote
    page.evaluate("()=>{random=()=>.5}")
    page.get_by_role('button',name='Pass',exact=True).click()
    assert page.evaluate("s.phase==='market' && s.served===1 && s.intents[1]==='market'")
    buyer=page.evaluate("JSON.stringify(s.visit)")
    page.reload()
    enter_game(page)
    assert page.evaluate("JSON.stringify(s.visit)")==buyer
    print('PASS stock-aware next buyer, inventory move preserves active seller and buyer reload')
    # Journal: real browser reveal, black silhouettes, all pages, mobile width and two-way stock.
    page.set_viewport_size({'width':1440,'height':900})
    page.evaluate("()=>{s=fresh();s.cash=2000;openVisit();s.visit={kind:'buy',item:makeInstance(lookup('watch')),ask:400,min:200,attempts:0,counter:null};Object.assign(s.visit.item,{auth:2,condition:3});s.phase='buy';render(true)}")
    page.get_by_role('button',name='Journal 0/73').click()
    assert page.locator('.journal-card').count()==6
    assert page.locator('.journal-card h3').all_text_contents()==['???']*6
    assert page.locator('.journal-art.silhouette').first.evaluate("e=>getComputedStyle(e).filter")=='brightness(0)'
    assert not page.locator('.journal-description').count()
    page.screenshot(path='/tmp/rusty-cog-journal-undiscovered-desktop.png')
    page.get_by_role('button',name='Close',exact=True).click()
    page.get_by_role('button',name='Appraise · £50').click()
    page.get_by_role('button',name='Pay £400').click()
    dismiss_showroom(page)
    page.get_by_role('button',name='Journal 1/73').click()
    assert page.locator('.journal-card.discovered h3').inner_text()=='Brass pocket watch'
    assert page.get_by_text('Confirmed genuine · Best: Excellent').is_visible()
    assert page.locator('.journal-card.undiscovered h3').all_text_contents()==['???']*5
    page.screenshot(path='/tmp/rusty-cog-journal-revealed-desktop.png')
    for n in [6,6,4,4,4,5,5,3,3,2,2]:
        page.get_by_role('button',name='Next',exact=True).click()
        assert page.locator('.journal-card').count()==n
        assert page.locator('.journal-plate .journal-art.silhouette').count()==n
        assert page.locator('.journal-card h3').all_text_contents()==['???']*n
    for n in [6,6,3,4,4]:
        page.get_by_role('button',name='Next',exact=True).click()
        assert page.locator('.journal-card').count()==n
        assert page.locator('.expansion-journal-art.silhouette').count()==n
        assert page.locator('.journal-card h3').all_text_contents()==['???']*n
        assert page.locator('.expansion-journal-art').evaluate_all("""async els=>{for(const e of els){const im=new Image();im.src=getComputedStyle(e).backgroundImage.slice(5,-2);await im.decode();if(im.naturalWidth!==512||im.naturalHeight!==512)return false}return true}""")
    assert page.get_by_role('button',name='Next',exact=True).is_disabled()
    page.set_viewport_size({'width':390,'height':844})
    assert page.locator('.journal-paper').evaluate('e=>e.scrollWidth<=e.clientWidth')
    page.screenshot(path='/tmp/rusty-cog-journal-mobile.png')
    page.set_viewport_size({'width':1440,'height':900})
    for j in range(12):
        page.evaluate('j=>{s.journal={};journalDialog(j)}',j)
        assert page.locator('.journal-plate .journal-art.silhouette').count()==[6,6,6,4,4,4,5,5,3,3,2,2][j]
        page.locator('.journal-plate').screenshot(path=f'/tmp/merch-hidden-{j+1}.png')
        page.evaluate('j=>{for(const g of journalPages()[j])s.journal[g.id]={best:3};journalDialog(j)}',j)
        assert page.locator('.journal-plate .journal-art.silhouette').count()==0
        page.locator('.journal-plate').screenshot(path=f'/tmp/merch-revealed-{j+1}.png')
    page.evaluate('()=>{s.journal={};journalPages()[0].filter((_,i)=>i%2===0).forEach(g=>s.journal[g.id]={best:null});journalDialog(0)}')
    page.locator('.journal-dialog').screenshot(path='/tmp/merch-mixed.png')
    page.get_by_role('button',name='Close',exact=True).click()
    page.get_by_role('button',name='Inventory 1/6 · 0/12').click()
    page.get_by_role('button',name='Move to backroom').click()
    assert page.evaluate('s.stock.length===0 && s.backroom.length===1')
    page.get_by_role('button',name='Move to shelf').click()
    assert page.evaluate('s.stock.length===1 && s.backroom.length===0 && s.stock[0].appraised')
    page.screenshot(path='/tmp/rusty-cog-inventory-mobile.png')
    page.get_by_role('button',name='Close',exact=True).click()
    assert not errors,errors
    # Automatic relocation, protected decision, permanent deferral, revisit and Day 6 estate invitation.
    page.evaluate("()=>{s=fresh();s.day=4;s.cash=8000;s.xp=200;openVisit();while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}render()}")
    assert page.get_by_text('The Gilded Gear — available under new management',exact=True).is_visible()
    assert page.locator('.upgrade-preview').evaluate("async e=>{await e.decode();return e.naturalWidth>0}")
    page.reload()
    enter_game(page)
    assert page.get_by_role('button',name='Maybe Later').is_visible()
    assert page.get_by_role('button',name='Close',exact=True).is_disabled()
    page.get_by_role('button',name='Maybe Later').click()
    page.get_by_role('button',name='Pay Rent & Return Home').click()
    assert page.evaluate('s.evening.day===4&&s.cash===7850')
    phase2_preview(page,'phase2-home')
    page.get_by_role('button',name='Start Next Business Day').click()
    assert page.evaluate("s.day===5&&s.cash===7850&&s.shop==='rusty-cog'&&s.shopInvitation.choice==='later'")
    dismiss_showroom(page)
    page.get_by_role('button',name='Upgrades',exact=True).click()
    page.get_by_role('button',name='Review establishment notice',exact=True).click()
    assert page.get_by_text('Revisit Shop Upgrades at closing',exact=False).is_visible()
    page.get_by_role('button',name='Close',exact=True).click()
    page.evaluate("()=>{while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}render()}")
    assert not page.get_by_text('The Gilded Gear — available under new management',exact=True).is_visible()
    dismiss_showroom(page)
    page.get_by_role('button',name='Upgrades',exact=True).click()
    page.get_by_role('button',name='Review establishment notice',exact=True).click()
    assert page.get_by_text('Tomorrow’s till £5200',exact=False).is_visible()
    page.get_by_role('button',name='Accept & Relocate').click()
    page.get_by_role('button',name='Pay Rent & Return Home').click()
    assert page.evaluate('s.evening.day===5&&s.evening.move')
    page.get_by_role('button',name='Start Next Business Day').click()
    assert page.evaluate("s.shop==='shop-2'&&s.day===6&&s.cash===5200&&s.expenses===2800&&valid(s)")
    assert page.get_by_text('Day 6 — Estate Lockbox Auction invitation').is_visible()
    page.get_by_role('button',name='Attend Auction',exact=True).click()
    assert page.get_by_text('Estate chest 1 ·',exact=False).is_visible()
    quantity=page.evaluate('currentLot().quantity')
    assert 1<=quantity<=3
    assert page.locator('.estate-room .auction-box.open').count()==3
    page.locator('.estate-room').screenshot(path='/tmp/estate-room-mobile.png')
    page.set_viewport_size({'width':1440,'height':900})
    page.locator('.estate-room').screenshot(path='/tmp/estate-room-desktop.png')
    phase2_preview(page,'phase2-estate')
    page.evaluate('currentLot().ceiling=currentLot().opening')
    page.get_by_role('button',name='Raise to',exact=False).click()
    page.wait_for_function("auctionToday().lots[0].status==='won'",timeout=18000)
    assert page.evaluate(f"auctionToday().lots[0].status==='won'&&s.backroom.length==={quantity}&&s.served===0&&valid(s)")
    page.get_by_role('button',name='Return to Shop',exact=True).click()
    page.get_by_role('button',name='Return to Shop',exact=True).click()
    dismiss_showroom(page)
    assert page.locator('#shop-name').inner_text()=='The Gilded Gear'
    assert page.locator('#scene-back').evaluate("async e=>{await e.decode();return e.src.endsWith('/gilded-gear-display.webp')}")
    assert page.locator('.shelf-slot').count()==12
    assert page.locator('#backroom-button').inner_text()==f'Inventory 0/12 · {quantity}/24'
    page.screenshot(path='/tmp/gilded-gear-desktop.png')
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.screenshot(path='/tmp/gilded-gear-mobile.png')
    page.reload()
    enter_game(page)
    assert page.evaluate(f"s.shop==='shop-2'&&s.day===6&&s.backroom.length==={quantity}&&valid(s)")
    assert page.locator('.shelf-slot').count()==12
    assert not errors,errors
    print('PASS Gilded Gear relocation, true second shop, dynamic shelf count, reloaded save and mobile')
    # Syn Rule: every desktop routine control fits inside the actual viewport,
    # including a short laptop-height window. No hidden document overflow.
    fit=browser.new_page(viewport={'width':1366,'height':690},reduced_motion='reduce')
    setup_audio_routes(fit)
    fit.goto(file.as_uri())
    enter_game(fit)
    def assert_fit():
        report=fit.evaluate('''()=>{const selectors=['#brand-replay','#cash','#day','#knowledge','#time','#scene','.scene-tools','#options-button','#backroom-button','#journal-button','#saved','#trade-panel'];const nodes=selectors.flatMap(s=>[...document.querySelectorAll(s)]);const panel=document.querySelector('#trade-panel');const p=panel.getBoundingClientRect();const buttons=[...panel.querySelectorAll('button,input')].filter(x=>x.getClientRects().length);return {height:innerHeight,scroll:document.documentElement.scrollHeight,body:document.body.scrollHeight,fit:nodes.every(n=>{const r=n.getBoundingClientRect();return r.width>0&&r.height>0&&r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1}),panelScroll:panel.scrollHeight,panelClient:panel.clientHeight,controls:buttons.every(n=>{const r=n.getBoundingClientRect();return r.top>=p.top-1&&r.bottom<=p.bottom+1&&r.bottom<=innerHeight+1}),aspect:document.querySelector('#scene').getBoundingClientRect().width/document.querySelector('#scene').getBoundingClientRect().height,layout:[...buttons].map(n=>[n.textContent,n.getBoundingClientRect().bottom,p.bottom])}}''')
        assert report['scroll']<=report['height']+1 and report['body']<=report['height']+1,report
        assert report['fit'] and report['controls'],report
        assert report['panelScroll']<=report['panelClient']+2,report
        assert abs(report['aspect']-1672/941)<0.025,report
    for w,h in [(1440,900),(1366,690),(1280,600),(1024,600)]:
        dismiss_showroom(fit)
        fit.set_viewport_size({'width':w,'height':h})
        fit.evaluate("()=>{s=fresh();s.cash=8000;s.visit={kind:'buy',item:makeInstance(lookup('aether')),ask:1200,min:700,attempts:0,counter:null};s.phase='buy';render(true)}")
        if not fit.locator('#dialog.oversized-inspection').is_visible():
            fit.locator('#counter-object').click()
        assert fit.locator('#dialog.oversized-inspection').is_visible()
        dismiss_showroom(fit)
        assert_fit()
        if h<=800:
            fit.locator('#trade-panel .price-guide summary').click()
            assert fit.get_by_role('dialog').is_visible()
            assert fit.locator('#dialog .guide-line').count()==5
            fit.get_by_role('button',name='Close',exact=True).click()
            assert_fit()
        fit.evaluate("()=>{const x=s.visit.item;s.stock=[x];x.paid=700;s.phase='market';s.visit={kind:'market',uid:x.uid,opening:800,max:1000,attempts:0,counter:null};render(true)}")
        assert_fit()
        fit.evaluate("()=>{s.xp=199;while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}render(true)}")
        dismiss_showroom(fit)
        assert_fit()
        print(f'PASS one-screen desktop: {w}x{h}, buying, selling, closing and controls')
    # Full stock displays: perspective follows the painted boards, never the counter.
    fit.set_viewport_size({'width':1440,'height':900})
    for shop,angles in [('rusty-cog',[-6.8]*3+[11.3]*3),('shop-2',[3.7]*3+[-12.2]*3+[-5.3]*3+[14]*3)]:
        fit.evaluate("""shop=>{s=fresh();s.shop=shop;openVisit();s.visit=sellerQuote(person(),makeInstance(lookup('watch')));s.phase='buy';s.stock=Array.from({length:capacity()},(_,i)=>makeInstance(catalog.filter(g=>g.art!==null&&merchandiseDisplay(g)==='ordinary')[i]));render(true)}""",shop)
        slots=fit.locator('.shelf-slot.occupied')
        assert slots.count()==len(angles)
        matrices=slots.evaluate_all("""els=>els.map(el=>{const m=new DOMMatrixReadOnly(getComputedStyle(el).transform);return [Math.atan(m.b)*180/Math.PI,m.a,m.c,m.d]})""")
        for expected,(angle,a,c,d) in zip(angles,matrices):
            assert abs(angle-expected)<.02 and abs(a-1)<.001 and abs(c)<.001 and abs(d-1)<.001,(expected,angle,a,c,d)
        assert fit.locator('#counter-object').evaluate("""el=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(el).transform).b)<.001""")
        draw(slots.first,'merchandise.webp')
        fit.locator('#scene').screenshot(path=f'/tmp/{shop}-perspective-stock.png')
        slots.first.click()
        assert fit.get_by_role('dialog').is_visible()
        fit.get_by_role('button',name='Close',exact=True).click()
        print(f'PASS {shop} shelf perspective, all {len(angles)} populated slots, upright counter and stock interaction')
    # Actual shop-two views, with independently populated favorites and runtime hands.
    fit.evaluate("""()=>{s=fresh();s.shop='shop-2';openVisit();s.visit=sellerQuote(person(),makeInstance(lookup('watch')));s.phase='buy';s.stock=Array.from({length:12},(_,i)=>makeInstance(catalog[[0,5,10,14,22,27,30,34,37,42,45,48][i]]));s.prize=makeInstance(catalog[40]);s.prize2=makeInstance(lookup('ring'));render(true)}""")
    assert fit.locator('.shelf-slot.occupied').count()==12
    assert fit.locator('#prize-art').is_visible() and fit.locator('#prize-art-2').is_visible()
    for minute,label in [(480,'8:00 AM'),(720,'12:00 PM'),(1020,'5:00 PM')]:
        fit.evaluate('m=>{s.minute=m;renderScene(true)}',minute)
        assert fit.locator('#clock').get_attribute('aria-label')=='Wall clock, '+label
        assert fit.locator('#hour').evaluate("e=>e.style.transform")==f'rotate({minute/2:g}deg)'
        assert fit.locator('#minute').evaluate("e=>e.style.transform")==f'rotate({(minute-480)*6}deg)'
        fit.locator('#scene').screenshot(path=f'/tmp/gear-stock-clock-{minute}.png')
    fit.locator('#prize-case-2').click()
    assert fit.get_by_role('dialog').is_visible()
    fit.get_by_role('button',name='Close',exact=True).click()
    fit.set_viewport_size({'width':390,'height':844})
    assert fit.evaluate('document.documentElement.scrollWidth<=innerWidth')
    fit.screenshot(path='/tmp/gilded-gear-full-mobile.png')
    fit.evaluate('()=>{s.stock=s.stock.slice(0,5);renderScene(true)}')
    fit.screenshot(path='/tmp/gilded-gear-partial-mobile.png')
    # Visual-only interface and broadened shelf verification with genuine browser captures.
    import base64
    fit.set_viewport_size({'width':1440,'height':900})
    for shop in ('rusty-cog','shop-2'):
        fit.evaluate("""shop=>{s=fresh();s.shop=shop;s.rep=82;s.cash=shop==='shop-2'?920:420;s.day=2;s.xp=shop==='shop-2'?252:102;s.order=dailyOrder(shop,s.rep,s.order.length);s.served=0;s.minute=720;s.visit=sellerQuote(person(),makeInstance(lookup(shop==='shop-2'?'chronometer':'watch')));s.phase='buy';const ids=shop==='shop-2'?['watch','vase','locomotive','chronometer','fan','astrolabe','spyglass','musicbox','compass','silver','ring','ruby_atomizer']:['watch','vase','compass','spyglass','musicbox','astrolabe'];s.stock=ids.map(id=>makeInstance(lookup(id)));s.prize=makeInstance(lookup('watch'));if(shop==='shop-2')s.prize2=makeInstance(lookup('ring'));feedback='';render(true)}""",shop)
        dismiss_showroom(fit)
        fit.evaluate("document.fonts.ready")
        assert_fit()
        assert fit.locator('header .stat').count()==5 and all(x.is_visible() for x in fit.locator('header .stat').all())
        assert fit.locator('#game-shell').get_attribute('data-room')==shop
        design=fit.evaluate("""()=>({font:getComputedStyle(document.querySelector('#shop-name')).fontFamily,loaded:document.fonts.check('20px "Playfair Display"'),wood:getComputedStyle(document.querySelector('.trade')).backgroundImage,woodPosition:getComputedStyle(document.querySelector('.trade')).backgroundPosition,heading:getComputedStyle(document.querySelector('#trade-panel h2')).fontSize,controls:[...document.querySelectorAll('#trade-panel .offerform,#trade-panel .button-row')].map(n=>n.getBoundingClientRect().bottom),panel:document.querySelector('#trade-panel').getBoundingClientRect().bottom,shelves:getComputedStyle(document.querySelector('#scene'),'::before').backgroundImage})""")
        assert 'Playfair Display' in design['font'] and design['loaded'] and 'wood-materials.webp' in design['wood'],design
        assert float(design['heading'].replace('px',''))>=22 and design['panel']-max(design['controls'])<60,design
        assert fit.locator('.shelf-slot.occupied').count()==(12 if shop=='shop-2' else 6)
        if shop=='shop-2':
            assert 'gilded-gear-broad-shelves.webp' in design['shelves'] and '100%' in design['woodPosition'],design
            assert fit.locator('#prize-art-2').is_visible()
            assert fit.evaluate("capacity()===12&&backroomCapacity()===24&&favoriteCapacity()===2")
            for first in (0,3,6,9):
                xs=fit.locator('.shelf-slot.occupied').evaluate_all("els=>els.map(e=>parseFloat(e.style.left))")[first:first+3]
                assert xs==sorted(xs) and len(set(xs))==3,xs
        else:
            assert '0%' in design['woodPosition'] and design['shelves']=='none',design
        # Export representative screenshots from the isolated test state only.
        # Compact JPEGs in PR log permit review without a shared workflow change.
        if os.environ.get('GITHUB_EVENT_NAME')=='pull_request':
            pic=Image.open(BytesIO(fit.screenshot(animations='disabled'))).convert('RGB')
            pic.thumbnail((1120,700),Image.Resampling.LANCZOS)
            buf=BytesIO();pic.save(buf,format='JPEG',quality=82)
            encoded=base64.b64encode(buf.getvalue()).decode()
            for i in range(0,len(encoded),4096):print(f'COGS_PREVIEW {shop} {i//4096:03d} {encoded[i:i+4096]}')
        fit.evaluate("""()=>{const x=s.stock[0];s.visit={kind:'market',uid:x.uid,opening:480,max:650,attempts:0,counter:null};s.phase='market';render(true)}""")
        assert_fit()
        fit.locator('#trade-panel button').filter(has_text='Appraise').click()
        assert_fit()
        fit.locator('#backroom-button').click()
        assert fit.get_by_role('dialog').is_visible()
        fit.get_by_role('button',name='Close',exact=True).click()
        fit.locator('#journal-button').click()
        assert fit.get_by_role('dialog').is_visible()
        fit.get_by_role('button',name='Close',exact=True).click()
        fit.set_viewport_size({'width':390,'height':844})
        assert fit.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert all(x.is_visible() for x in fit.locator('header .stat').all())
        fit.locator('#trade-panel').wait_for(state='hidden')
        fit.locator('#counter-object').click()
        assert fit.locator('#mobile-trade-dialog').is_visible()
        assert fit.locator('#trade-panel .button-row').is_visible()
        fit.locator('#mobile-trade-close').click()
        fit.set_viewport_size({'width':1440,'height':900})
        print('PASS polished interface',shop,'full shelf stock, buyer, seller, appraisal, inventory, journal and mobile stats')
    fit.close()
    # Shared transaction panel, tap-to-open on mobile; no-op close and once-only trades.
    mobile=browser.new_page(viewport={'width':390,'height':700},reduced_motion='reduce',has_touch=True,is_mobile=True)
    setup_audio_routes(mobile);mobile.on('pageerror',lambda e:errors.append(str(e)))
    mobile.goto(file.as_uri());enter_game(mobile)
    for width,height,shop in ((390,700,'rusty-cog'),(360,640,'shop-2'),(412,800,'shop-3'),(320,600,'rusty-cog')):
        dismiss_showroom(mobile)
        mobile.set_viewport_size({'width':width,'height':height})
        mobile.evaluate("""shop=>{s=fresh();s.shop=shop;s.cash=10000;Object.assign(s,newDaySchedule(shop,0));s.intents[0]='buy';s.phase='buy';s.visit={kind:'buy',item:makeInstance(lookup('watch')),ask:500,min:300,attempts:0,counter:null};Object.assign(s.visit.item,{auth:2,condition:2,value:600,base:600});feedback='';render(true)}""",shop)
        assert not mobile.locator('#trade-panel').is_visible()
        mobile.locator('#mobile-trade-launch').wait_for(state='visible')
        metrics=mobile.evaluate("""()=>{const count=document.querySelector('#time').getBoundingClientRect(),box=document.querySelector('.scene-tools').getBoundingClientRect(),r=[...document.querySelectorAll('.tools-left button')].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect());return {above:count.bottom<box.top,inside:r.every(e=>e.left>=box.left&&e.right<=box.right&&e.bottom<=box.bottom&&e.height>=43),columns:new Set(r.map(x=>Math.round(x.left))).size,fit:document.documentElement.scrollWidth<=innerWidth}}""")
        assert metrics['above'] and metrics['inside'] and metrics['fit'] and metrics['columns']==3,metrics
        # Active gameplay fits the actual viewport without scrolling or scaling sprites.
        fixed=mobile.evaluate("""()=>{const shell=document.querySelector('#game-shell').getBoundingClientRect(),header=document.querySelector('#game-shell header').getBoundingClientRect(),scene=document.querySelector('#scene').getBoundingClientRect(),footer=document.querySelector('#saved').getBoundingClientRect();return {fit:shell.top>=-1&&shell.bottom<=innerHeight+1&&header.top>=0&&footer.bottom<=innerHeight+1,ratio:scene.width/scene.height,scroll:document.documentElement.scrollHeight<=innerHeight+1&&window.scrollY===0,height:scene.height}}""")
        assert fixed['fit'] and fixed['scroll'] and abs(fixed['ratio']-1672/941)<.04 and fixed['height']>90,fixed
        mobile.evaluate('window.scrollTo(0,1000)')
        assert mobile.evaluate('window.scrollY===0')
        mobile.evaluate('document.fonts.ready')
        layout_before=mobile.locator('#scene').bounding_box()
        mobile.evaluate("()=>{feedback='The next customer has arrived with an interesting item.';render()}")
        layout_after=mobile.locator('#scene').bounding_box()
        assert all(abs(layout_after[k]-layout_before[k])<1 for k in layout_before),(width,height,layout_before,layout_after)
        mobile.evaluate("()=>{feedback='';render()}")
        initial=mobile.evaluate('JSON.stringify(s)')
        mobile.locator('#counter-object').tap()
        assert mobile.locator('#mobile-trade-dialog').is_visible()
        assert mobile.locator('#mobile-trade-dialog #trade-panel').count()==1
        assert mobile.locator('#trade-panel').is_visible()
        assert mobile.locator('#mobile-trade-dialog .price-guide').evaluate('e=>!e.open')
        bounds=mobile.locator('#mobile-trade-dialog').bounding_box()
        assert bounds['x']>=0 and bounds['y']>=0 and bounds['y']+bounds['height']<=height+1,bounds
        mobile.locator('#offer-input').fill('317')
        mobile.locator('#mobile-trade-close').tap()
        assert not mobile.locator('#mobile-trade-dialog').is_visible()
        assert mobile.evaluate('JSON.stringify(s)')==initial
        mobile.locator('#counter-object').tap()
        assert mobile.locator('#offer-input').input_value()=='317'
        mobile.locator('#trade-panel button').filter(has_text='Appraise').tap()
        assert mobile.evaluate('s.cash===9950&&s.appraisals===1&&s.served===0&&s.visit.item.appraised')
        assert mobile.locator('#mobile-trade-dialog').is_visible()
        mobile.locator('#offer-input').fill('1')
        mobile.get_by_role('button',name='Make offer',exact=True).tap()
        assert mobile.evaluate('s.visit.attempts===1&&s.served===0')
        assert mobile.locator('#mobile-trade-dialog').is_visible()
        mobile.locator('#mobile-trade-dialog .price-guide summary').tap()
        assert mobile.locator('#mobile-trade-dialog .price-guide').evaluate('e=>e.open')
        mobile.locator('#mobile-trade-close').tap()
        quote=mobile.evaluate('JSON.stringify(s.visit)')
        mobile.reload();enter_game(mobile)
        assert not mobile.locator('#mobile-trade-dialog').is_visible() and mobile.evaluate('JSON.stringify(s.visit)')==quote
        mobile.locator('#counter-object').tap()
        mobile.get_by_role('button',name='Pay £500',exact=True).tap()
        assert mobile.evaluate('s.cash===9450&&s.served===1&&s.stock[0].appraised')
        assert not mobile.locator('#mobile-trade-dialog').is_visible()
        assert mobile.evaluate('window.scrollY===0&&document.documentElement.scrollHeight<=innerHeight+1')
        dismiss_showroom(mobile)
        mobile.evaluate("""()=>{s.visit={kind:'market',uid:s.stock[0].uid,opening:450,max:600,attempts:0,counter:null};s.phase='market';s.intents[s.served]='market';render()}""")
        mobile.locator('#counter-object').tap()
        assert mobile.get_by_text('Buyer offers £450',exact=True).is_visible()
        mobile.locator('#offer-input').fill('700')
        mobile.get_by_role('button',name='Make offer',exact=True).tap()
        assert mobile.locator('#mobile-trade-dialog').is_visible() and mobile.evaluate('s.visit.counter===600&&s.served===1')
        mobile.get_by_role('button',name='Accept £600',exact=True).tap()
        assert mobile.evaluate('s.cash===10050&&s.served===2&&s.stock.length===0')
        assert not mobile.locator('#mobile-trade-dialog').is_visible()
        # Declining a buyer keeps the UID and cash, and dismisses the modal.
        dismiss_showroom(mobile)
        mobile.evaluate("""()=>{const x=makeInstance(lookup('watch'));s.stock=[x];s.phase='market';s.visit={kind:'market',uid:x.uid,opening:450,max:600,attempts:0,counter:null};render()}""")
        retained=mobile.evaluate('s.stock[0].uid')
        mobile.locator('#counter-object').tap()
        mobile.get_by_role('button',name='Decline / hold item',exact=True).tap()
        assert mobile.evaluate('s.cash===10050&&s.served===3&&s.stock.length===1') and mobile.evaluate('s.stock[0].uid')==retained
        assert not mobile.locator('#mobile-trade-dialog').is_visible()
        dismiss_showroom(mobile)
        mobile.evaluate("()=>{s.phase='market';s.visit={kind:'market',uid:null,opening:0,max:0,attempts:0,counter:null};render()}")
        mobile.locator('#mobile-trade-launch').tap()
        assert mobile.get_by_role('button',name='Let customer leave',exact=True).is_visible()
        mobile.locator('#mobile-trade-close').tap()
        assert mobile.evaluate('s.served===3')
        mobile.locator('#mobile-trade-launch').tap()
        mobile.get_by_role('button',name='Let customer leave',exact=True).tap()
        assert mobile.evaluate('s.served===4')
        dismiss_showroom(mobile)
        mobile.evaluate("()=>{s.phase='buy';s.visit=sellerQuote(person(),makeInstance(lookup('watch')));render()}")
        mobile.locator('#counter-object').tap()
        mobile.set_viewport_size({'width':1440,'height':900})
        mobile.wait_for_function("!document.getElementById('mobile-trade-dialog').open&&document.getElementById('trade-panel').getClientRects().length>0")
        assert not mobile.locator('#mobile-trade-launch').is_visible()
        assert mobile.locator('#trade-panel').is_visible()
        print('PASS mobile tap-to-trade, no-op dismissal, appraisal, counters, settlement, empty visitor, reload, compact toolbar and desktop recovery',width,height,shop)
    mobile.close()
    # Verify all 20 new character sprites in the actual Tier II scene at both viewport sizes.
    import json
    manifest=json.loads((file.parent/'gilded-customer-roster.json').read_text())
    new_atlas=Image.open(file.parent/'gilded-customer-roster.webp').convert('RGBA')
    assert new_atlas.size==(1440,2700) and len(manifest['characters'])==20
    for i,c in enumerate(manifest['characters']):
        assert c['sprite']==i+12 and c['atlas_column']==i%4 and c['atlas_row']==i//4
        x,y=i%4*360,i//4*540
        alpha=new_atlas.crop((x,y,x+360,y+540)).getchannel('A')
        histogram=alpha.histogram()
        assert sum(histogram[:16])>360*540*.20 and sum(histogram[129:])>360*540*.10
    for width,height in ((1440,900),(390,844)):
        roster=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
        setup_audio_routes(roster)
        roster.on('pageerror',lambda e:errors.append(str(e)))
        roster.goto(file.as_uri());enter_game(roster)
        # A random opening seller can have an oversized item and leave a real
        # showroom dialog over the customer. Close it using the real control,
        # then create a coherent Tier II fixture instead of mutating Tier I's save.
        dismiss_showroom(roster)
        assert not roster.locator('#dialog').is_visible(), 'Unexpected opening modal before Gilded roster'
        roster.evaluate("""()=>{s=fresh();s.shop='shop-2';s.day=2;ensureEmpire();Object.assign(s,newDaySchedule(s.shop,s.rep,null,s));s.intents[0]='buy';lastCustomer=''}""")
        for i,c in enumerate(manifest['characters']):
            roster.evaluate('''id=>{s.shop='shop-2';s.day=2;s.served=0;s.minute=480;s.order=dailyOrder('shop-2',s.rep,s.order.length,id);s.order[0]=id;if(s.order[1]===id)s.order[1]=people.find(p=>p.id!==id&&p.id!==s.order[2]).id;s.visit=sellerQuote(person(),makeInstance(lookup('watch')));s.phase='buy';render(true)}''',c['id'])
            sprite=roster.locator('#customer')
            assert sprite.get_attribute('aria-label')==c['name']
            assert roster.evaluate('valid(s)&&currentBusinessId()==="shop-2"')
            assert not roster.locator('#dialog').is_visible(), (c['id'], 'Unexpected modal in roster fixture')
            metrics=sprite.evaluate('''e=>{let a=e.getBoundingClientRect(),b=document.querySelector('#scene').getBoundingClientRect(),style=getComputedStyle(e);return {ratio:a.width/a.height,position:style.backgroundPosition,size:style.backgroundSize,top:(a.top-b.top)/b.height,inside:a.left>=b.left-1&&a.right<=b.right+1,clip:getComputedStyle(e.parentElement).clipPath,layer:Number(getComputedStyle(e.parentElement).zIndex),glow:Number(getComputedStyle(document.querySelector('.lamp-glow')).zIndex)}}''')
            assert abs(metrics['ratio']-2/3)<.025 and metrics['inside'] and abs(metrics['top']-.13)<.02,metrics
            assert metrics['size']=='400% 500%' and metrics['layer']>metrics['glow'],metrics
            for minute in (480,720,900):
                roster.evaluate('m=>lighting(m)',minute)
            changed=draw(sprite,'gilded-customer-roster.webp')
            assert changed>100
            if i in (0,8,17):roster.screenshot(path=f'/tmp/gilded-customer-{width}-{i}.png')
        roster.evaluate('''()=>{s.order=dailyOrder('shop-2',s.rep,s.order.length,people[0].id);s.order[0]=people[0].id;if(s.order[1]===s.order[0])s.order[1]=gildedPeople.find(p=>p.id!==s.order[2]).id;s.visit=sellerQuote(person(),makeInstance(lookup('watch')));render(true)}''')
        assert 'gilded-visitor' not in roster.locator('#customer').get_attribute('class')
        assert draw(roster.locator('#customer'),'customer-roster.webp')>100
        assert roster.evaluate('valid(s)&&document.documentElement.scrollWidth<=innerWidth')
        roster.reload();enter_game(roster)
        assert roster.evaluate('s.shop==="shop-2"&&person().id==="street-urchin"&&valid(s)')
        print(f'PASS Gilded Gear {width}x{height}: all 20 unique transparent customer cells, correct ratio, counter mask, light layering, original visitor and saved roster')
        roster.close()
    # A separate normal-motion navigation proves once-per-load playback and replay.
    # Isolated prestige customer rendering and Journal audit. Every portrait is decoded and
    # compared against the scene without its sprite; the actual game saves never enter these test pages.
    prestige=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
    prestige.on('pageerror',lambda e:errors.append(str(e)))
    setup_audio_routes(prestige)
    prestige.goto(file.as_uri());enter_game(prestige)
    dismiss_showroom(prestige)
    assert not prestige.locator('#dialog').is_visible(), 'Unexpected opening modal before prestige roster'
    for shop in ('rusty-cog','shop-2','shop-3'):
        prestige.evaluate("""shop=>{s=fresh();s.shop=shop;s.cash=30000;s.day=1;Object.assign(s,newDaySchedule(shop,0));s.visit=null;s.commissions=[];feedback=''}""",shop)
        chars=prestige.evaluate("shop=>commissionPool(shop).map(p=>p.id)",shop)
        for i,cid in enumerate(chars):
            prestige.evaluate("""cid=>{const p=prestigePerson(cid),g=commissionRequests(p)[0],c={customer:cid,itemId:g.id,premium:175,createdDay:s.day,lastVisitDay:s.day,completedDay:null,paid:null};s.commissions.push(c);beginCommissionVisit(c,false);render(true)}""",cid)
            assert prestige.locator('#customer').get_attribute('aria-label')==prestige.evaluate("person().name")
            assert draw(prestige.locator('#customer'),cid+'.webp')>100
            assert prestige.locator('#trade-panel').get_by_text('175% of genuine market value').is_visible()
            assert prestige.evaluate("valid(s)")
            if i==0:
                # A genuine specimen in the backroom enables an immediate fixed-price offer.
                prestige.evaluate("""()=>{const g=lookup(activeCommission().itemId),x=makeInstance(g);Object.assign(x,{auth:2,condition:2,value:x.base,paid:100});s.backroom.push(x);render()}""")
                assert prestige.locator('#trade-panel').get_by_role('button',name='Accept',exact=False).is_visible()
                phase2_preview(prestige,'prestige-'+shop)
                prestige.evaluate("s.backroom=[];render()")
        assert prestige.evaluate('commissionRecords().length')==len(chars)=={'rusty-cog':4,'shop-2':8,'shop-3':12}[shop]
        prestige.locator('#journal-button').click()
        prestige.get_by_role('button',name='Private Commissions',exact=False).click()
        assert prestige.locator('.commission-card').count()==len(chars)
        assert prestige.locator('.commission-portrait').evaluate_all("async els=>{await Promise.all(els.map(e=>e.decode()));return els.every(e=>e.naturalWidth===540&&e.naturalHeight===540)}")
        if shop=='shop-3':
            phase2_preview(prestige,'prestige-journal')
            prestige.set_viewport_size({'width':390,'height':844})
            assert prestige.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert prestige.locator('.commission-card').first.is_visible()
            phase2_preview(prestige,'prestige-journal-mobile')
            prestige.set_viewport_size({'width':1440,'height':900})
        prestige.locator('#dialog-close').click()
    # New proposal controls and Journal cancellation, with no reputation penalty.
    prestige.evaluate("()=>{s=fresh();s.day=1;s.stock=[];s.backroom=[];s.commissions=[];newCommission();render(true)}")
    assert prestige.get_by_role('button',name='Accept Commission',exact=True).is_visible()
    assert prestige.get_by_role('button',name='Decline Commission',exact=True).is_visible()
    phase2_preview(prestige,'commission-offer')
    rep=prestige.evaluate('s.rep')
    prestige.get_by_role('button',name='Accept Commission',exact=True).click()
    prestige.locator('#journal-button').click()
    prestige.get_by_role('button',name='Private Commissions',exact=False).click()
    assert prestige.get_by_role('button',name='Cancel Commission',exact=True).is_visible()
    prestige.get_by_role('button',name='Cancel Commission',exact=True).click()
    assert prestige.evaluate('s.rep')==rep
    assert prestige.evaluate('commissionRecords()[0].cancelledDay===s.day&&valid(s)')
    assert prestige.get_by_text('Cancelled / declined',exact=False).is_visible()
    phase2_preview(prestige,'commission-cancelled')
    # A returning customer can forfeit directly on desktop or in the mobile trade dialog.
    # Check both missing and available genuine merchandise; forfeiting is not a sale.
    for width,height in ((1440,900),(390,844)):
        prestige.set_viewport_size({'width':width,'height':height})
        for have_item in (False,True):
            prestige.evaluate("""have=>{document.getElementById('dialog').close();s=fresh();s.day=2;s.rep=40;Object.assign(s,newDaySchedule(s.shop,s.rep));const p=commissionPool(s.shop)[0],g=commissionRequests(p)[0],c={customer:p.id,itemId:g.id,premium:175,createdDay:1,lastVisitDay:1,completedDay:null,paid:null};s.commissions=[c];if(have){const x=makeInstance(g);Object.assign(x,{auth:2,condition:2,value:x.base,paid:100});s.backroom.push(x)}beginCommissionVisit(c,true);render(true)}""",have_item)
            if width==390:
                prestige.locator('#mobile-trade-launch').click()
                assert prestige.locator('#mobile-trade-dialog').is_visible()
            button=prestige.get_by_role('button',name='Forfeit Commission',exact=True)
            assert button.is_visible()
            assert prestige.get_by_role('button',name='Keep Commission Open',exact=True).is_visible()
            before=prestige.evaluate('JSON.stringify([s.cash,s.rep,s.xp,s.stock,s.backroom,s.sold])')
            button.click()
            assert prestige.evaluate('s.served===1&&commissionRecords()[0].cancelledDay===s.day&&!isOpenCommission(commissionRecords()[0])&&valid(s)')
            assert prestige.evaluate('JSON.stringify([s.cash,s.rep,s.xp,s.stock,s.backroom,s.sold])')==before
            assert prestige.evaluate('!dueCommissions({...s,day:s.day+1}).some(c=>c.customer===commissionRecords()[0].customer)')
            assert prestige.evaluate('JSON.parse(localStorage.getItem(SAVE)).commissions[0].cancelledDay===s.day')
            if width==390:
                assert not prestige.locator('#mobile-trade-dialog').is_visible()
    print('PASS direct commission forfeiture: desktop/mobile, matching stock untouched, no penalty, saved cancellation and no return visit')
    prestige.close()
    print('PASS prestige: 12 decoded distinct customer sprites, immediate backroom offers, Journal desktop/mobile and valid save')
    motion=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='no-preference')
    motion.on('pageerror',lambda e:errors.append(str(e)))
    setup_audio_routes(motion)
    motion.goto(file.as_uri())
    motion.wait_for_function("document.querySelector('#brand-motion').currentTime > 0.2 && document.querySelector('#brand-replay').classList.contains('is-playing')",timeout=15000)
    assert motion.locator('#brand-motion').evaluate('(v)=>!v.loop && v.duration>8 && v.duration<9')
    motion.wait_for_function("document.querySelector('#brand-motion').ended && !document.querySelector('#brand-replay').classList.contains('is-playing')",timeout=15000)
    assert motion.locator('#time').text_content()=='8:00 AM'
    motion.get_by_role('button',name='Cogs & Coin — replay clockwork logo').click()
    motion.wait_for_function("(()=>{const v=document.querySelector('#brand-motion');return !v.muted && !v.paused && v.currentTime>0.1 && v.currentTime<3})()",timeout=10000)
    motion.wait_for_function("document.querySelector('#brand-motion').ended && !document.querySelector('#brand-replay').classList.contains('is-playing')",timeout=15000)
    assert motion.locator('#time').text_content()=='8:00 AM'
    assert not errors,errors
    print('PASS branding: initial playback, exact upright still, non-looping replay with audio, reduced motion and unchanged clock')
    browser.close()
print('PASS browser: clock, appraise, trade, shelf, cabinet, save/reload, mobile width and all assets.')


# Additional scoped Tier II UI regression (same workflow entry point).
import runpy
runpy.run_path(str(Path(__file__).with_name('restoration_browser.py')),run_name='__main__')

from audio_browser import test_audio
test_audio()

# Tier III, acquired stores and homes are required protected DEVTEST gates.
for suite in ('crown_browser.py','empire_browser.py'):
    runpy.run_path(str(Path(__file__).with_name(suite)),run_name='__main__')
