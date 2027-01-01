"""Actual desktop/mobile visual/interaction gate. Run after existing scaled fixture suite passes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, base64
from io import BytesIO
from PIL import Image

def preview(locator,label):
    if os.environ.get('GITHUB_EVENT_NAME')!='pull_request':return
    pic=Image.open(BytesIO(locator.screenshot(animations='disabled'))).convert('RGB')
    pic.thumbnail((1000,700),Image.Resampling.LANCZOS)
    buf=BytesIO();pic.save(buf,format='JPEG',quality=75)
    encoded=base64.b64encode(buf.getvalue()).decode()
    for i in range(0,len(encoded),4096):print(f'COGS_PREVIEW {label} {i//4096:03d} {encoded[i:i+4096]}')

def dismiss_showroom(page):
    if page.locator('#dialog.oversized-inspection').is_visible():
        page.locator('#dialog-close').click()
        page.locator('#dialog').wait_for(state='hidden')

file=Path(__file__).resolve().parents[1]/'index.html'
with sync_playwright() as p:
    opts={'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
    browser=p.chromium.launch(**opts)
    for width,height in [(1440,900),(390,844)]:
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(file.as_uri())
        for shop,store,count in [('rusty-cog','iron-exchange',6),('shop-2','brass-emporium',12),('shop-3','imperial-cabinet',20)]:
            page.evaluate("""([shop,store,count])=>{
              s=fresh();s.shop=shop;s.cash=100000;s.xp=270;Object.assign(s,newDaySchedule(shop,s.rep));openVisit();
              const e=ensureEmpire();e.businesses[e.active].status='idle';e.active=store;e.businesses[store].owner='player';e.businesses[store].status='managed';
              s.stock=Array.from({length:count},(_,i)=>makeInstance(catalog[i]));s.prize=makeInstance(lookup('watch'));if(shop!=='rusty-cog')s.prize2=makeInstance(lookup('compass'));if(shop==='shop-3')s.prize3=makeInstance(lookup('ring'));if(shop==='shop-3')s.stock.push(...grandCatalog.slice(0,4).map(makeInstance));
              s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;
              if(nextShop())setShopInvitation('later'); // Fixture has already deferred the next-tier offer.
              document.getElementById('start-screen').hidden=true;document.getElementById('game-shell').hidden=false;render(true);
            }""",[shop,store,count])
            page.locator('#scene-back').evaluate('im=>im.decode()')
            assert page.locator('.crown-slot.occupied').count()==count
            # Actual painted shelf contacts, measured against the new empty room artwork.
            contacts={'iron-exchange':[.436,.627],'brass-emporium':[.349,.349,.543,.543],'imperial-cabinet':[.333,.333,.435,.435,.535]}[store]
            geometry=page.evaluate("""()=>[...document.querySelectorAll('.crown-slot.occupied')].map((el,i)=>{const r=el.getBoundingClientRect(),x=s.stock.filter(x=>!isGrand(x))[i],g=lookup(x.id);return {top:r.top,height:r.height,width:r.width,pad:premiumArt[g.id]?.bottom_padding??bottomPad[g.art]??.03}})""")
            scene=page.locator('#scene-back').bounding_box()
            for i,slot in enumerate(geometry):
                expected=scene['y']+scene['height']*contacts[i%len(contacts)]
                assert abs(slot['top']+slot['height']*(1-slot['pad'])-expected)<2.5,(store,i,slot,expected)
                assert abs(slot['width']/slot['height']-1)<.035
            assert page.locator('#scene-back').get_attribute('src').endswith('-furnished.webp')
            protected=page.locator('#crown-favorites .occupied')
            cap={'iron-exchange':1,'brass-emporium':2,'imperial-cabinet':3}[store]
            assert protected.count()==cap
            # Check the actual glass window geometry, square sprites, no overlap, and artwork decode.
            fit=page.evaluate("""async()=>{const caseEl=document.querySelector('#crown-favorites'),box=caseEl.getBoundingClientRect(),surface=caseEl.querySelector('.crown-favorites-open')||caseEl,r=getComputedStyle(surface).backgroundImage,im=new Image();im.src=r.slice(5,-2);await im.decode();return {asset:im.src,ratio:im.naturalWidth/im.naturalHeight,items:[...caseEl.querySelectorAll('.occupied')].map((e,i)=>{const b=e.getBoundingClientRect(),g=lookup(favorites()[i].id),pad=premiumArt[g.id]?.bottom_padding??bottomPad[g.art]??.03;return {x:(b.left-box.left)/box.width,right:(b.right-box.left)/box.width,top:(b.top-box.top)/box.height,bottom:(b.bottom-box.top)/box.height,contact:(b.bottom-box.top-b.height*pad)/box.height,square:b.width/b.height}})}}""")
            assert fit['asset'].endswith(store.split('-')[0]+'-protected.webp'),fit
            assert abs(fit['ratio']-{'iron-exchange':760/425,'brass-emporium':832/344,'imperial-cabinet':1000/330}[store])<.015,fit
            contact={'iron-exchange':.72,'brass-emporium':.70,'imperial-cabinet':.73}[store]
            for i,item in enumerate(fit['items']):
                assert .12<item['x']<item['right']<.88 and .20<item['top']<item['bottom']<.85 and abs(item['square']-1)<.04, (store,item)
                assert abs(item['contact']-contact)<.02,(store,item)
                if i:assert fit['items'][i-1]['right']<item['x'],(store,fit)
            before=page.evaluate('JSON.stringify(favoriteSlots())')
            page.evaluate('()=>render(true)')
            assert page.evaluate('JSON.stringify(favoriteSlots())')==before
            print(f'PASS {width}x{height}: {store} {cap}/{cap} protected items inside glass, no overlaps, case/room decoded, identities preserved')
            preview(page.locator('#scene'),f'{store}-full-{width}')
            assert page.locator('#crown-portfolio').is_visible()
            for slot in page.locator('.crown-slot.occupied').all():
                name=slot.get_attribute('aria-label');slot.click(timeout=3000);assert page.locator('#dialog-title').inner_text()==name;page.locator('#dialog-close').click()
            if count<20:
                protected=page.locator('.crown-protected-slot.occupied')
                assert protected.count()==cap
                for i in range(cap):
                    item=protected.nth(i)
                    assert item.evaluate("e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'")
                    name=item.get_attribute('aria-label');item.click()
                    assert page.locator('#dialog-title').inner_text()==name
                    page.locator('#dialog-close').click()
            if count==20:
                page.get_by_role('button',name='Manage protected collectibles').click()
                assert page.locator('#dialog-title').inner_text()=='Personal collection'
                page.locator('#dialog-close').click()
                page.locator('#crown-portfolio').click()
                assert page.locator('.grand-photo.occupied').count()==4
                for i in range(4):
                    photo=page.locator('.grand-photo.occupied').nth(i)
                    name=photo.get_attribute('aria-label');photo.click(timeout=3000);assert page.locator('#dialog-title').inner_text()==name
                    page.get_by_role('button',name='Back to portfolio').click()
                page.locator('#dialog-close').click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.locator('#scene').screenshot(path=f'/tmp/{store}-{width}.png',animations='disabled')
            if width==1440:preview(page.locator('#scene'),store+'-protected')
            # Oversized seller popup is distinct from a permanent room; inventory is unchanged by viewing.
            if shop!='rusty-cog':
                page.evaluate("""()=>{s.served=0;s.minute=480;s.phase='buy';s.visit=sellerQuote(person(),makeInstance(lookup('gilded_harp')));render(true)}""")
                assert page.locator('#dialog-title').inner_text().endswith('Showroom')
                snap=page.evaluate('JSON.stringify([s.cash,s.minute,s.served,s.visit])')
                page.locator('#dialog').screenshot(path=f'/tmp/{store}-showroom-{width}.png')
                page.locator('#dialog-close').click()
                page.evaluate('()=>render()')
                assert not page.locator('#dialog').is_visible()
                page.locator('#counter-object').click()
                assert page.locator('#dialog-title').inner_text().endswith('Showroom')
                page.locator('#dialog-close').click()
                assert page.evaluate('JSON.stringify([s.cash,s.minute,s.served,s.visit])')==snap
                page.evaluate("""()=>{s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;render(true)}""")
            if store=='brass-emporium':
                # Regular and prestige portraits must reach the painted rear edge of the counter.
                page.evaluate("""()=>{s.served=0;s.minute=480;s.order[0]=gildedPeople[0].id;s.visit={kind:'buy',item:makeInstance(lookup('ring')),ask:500,min:300,attempts:0,counter:null};s.phase='buy';lastCustomer='';render(true)}""")
                assert page.locator('#customer').get_attribute('aria-label')
                def brass_contact():
                    return page.evaluate("""()=>{const s=document.querySelector('#scene').getBoundingClientRect(),p=document.querySelector('#customer').getBoundingClientRect(),f=document.querySelector('#crown-favorites').getBoundingClientRect(),m=getComputedStyle(document.querySelector('.customer-mask')).clipPath;return {bottom:(p.bottom-s.top)/s.height,caseBottom:(f.bottom-s.top)/s.height,clip:m}}""")
                geom=brass_contact()
                assert geom['bottom']>=.882 and .94<=geom['caseBottom']<=.96 and '11.8%' in geom['clip'],geom
                preview(page.locator('#scene'),f'brass-regular-{width}')
                page.evaluate("""()=>{const p=prestigePerson('aether-jeweler'),g=commissionRequests(p)[0],c={customer:p.id,itemId:g.id,premium:175,createdDay:s.day,lastVisitDay:s.day,completedDay:null,paid:null,accepted:false};s.commissions=[c];beginCommissionVisit(c,false);render(true)}""")
                assert page.locator('#customer').get_attribute('aria-label')=='Aether Jeweler'
                geom=brass_contact();assert geom['bottom']>=.882 and .94<=geom['caseBottom']<=.96,geom
                preview(page.locator('#scene'),f'brass-prestige-{width}')

            if store=='imperial-cabinet':
                page.evaluate("""()=>{s.served=0;s.minute=480;s.order[0]=crownPeople[0].id;s.visit={kind:'buy',item:makeInstance(lookup('ring')),ask:500,min:300,attempts:0,counter:null};s.phase='buy';lastCustomer='';render(true)}""")
                def imperial_contact():
                    return page.evaluate("""()=>{const scene=document.querySelector('#scene').getBoundingClientRect(),r=id=>{const e=document.querySelector(id),b=e.getBoundingClientRect();return {left:(b.left-scene.left)/scene.width,top:(b.top-scene.top)/scene.height,bottom:(b.bottom-scene.top)/scene.height,right:(b.right-scene.left)/scene.width,z:+getComputedStyle(e).zIndex}};return {customer:r('#customer'),mask:r('.customer-mask'),counter:r('#crown-counter'),object:r('#counter-object'),case:r('#crown-favorites'),book:r('#crown-portfolio')}}""")
                geom=imperial_contact()
                assert geom['customer']['bottom']>.68 and geom['mask']['z']<geom['counter']['z']<geom['case']['z'] and geom['object']['z']>geom['counter']['z'],geom
                assert .84<geom['object']['bottom']<.90 and .86<geom['case']['bottom']<.92 and .69<geom['book']['top']<.74,geom
                preview(page.locator('#scene'),f'imperial-regular-{width}')
                page.evaluate("""()=>{const p=prestigePerson('airship-duchess'),g=commissionRequests(p)[0],c={customer:p.id,itemId:g.id,premium:175,createdDay:s.day,lastVisitDay:s.day,completedDay:null,paid:null,accepted:false};s.commissions=[c];beginCommissionVisit(c,false);render(true)}""")
                assert page.locator('#customer').get_attribute('aria-label')=='Airship Duchess'
                assert imperial_contact()['customer']['bottom']>.68
                preview(page.locator('#scene'),f'imperial-prestige-{width}')
                page.evaluate("()=>{s.commissions=[];s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;render(true)}")
        page.evaluate("""()=>{s.empire.home.id='mansion';s.empire.home.collection=Array.from({length:24},(_,i)=>makeInstance(i===0?lookup('butterfly'):i<20?catalog[i]:grandCatalog[i-20]));s.empire.home.collection[0].condition=2;homeDialog(0)}""")
        for room,count in enumerate([4,4,12,0]):
            page.evaluate('n=>homeDialog(n)',room);assert page.locator('.home-slot.occupied').count()==count
            assert page.locator('.home-scene').count()==1
            assert page.get_by_role('button',name='Personal Collection',exact=True).is_visible()
            if room==2 and width==1440:preview(page.locator('#dialog'),'residence-cleanup')
            for slot in page.locator('.home-slot.occupied').all():
                name=slot.get_attribute('aria-label');slot.click(timeout=3000);assert page.locator('#dialog-title').inner_text()==name;page.evaluate('n=>homeDialog(n)',room)
        page.evaluate('()=>homeDialog(0)')
        page.locator('.home-slot.occupied').first.click()
        page.get_by_role('button',name='Activate mechanical butterfly').click()
        page.locator('video.collectible-animation').evaluate("""v=>new Promise((resolve,reject)=>{if(v.readyState>=2)resolve(true);else{v.addEventListener('loadeddata',()=>resolve(true),{once:true});v.addEventListener('error',()=>reject(Error('video decode failed')),{once:true})}})""")
        # The player selects a room and transfers actual completed workbench items.
        page.evaluate("""()=>{document.getElementById('dialog').close();s=fresh();s.shop='shop-3';s.cash=150000;s.xp=300;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();for(const q of restorationProjects.slice(0,6)){for(const id of q.parts)acquirePart(newPart(lookup(id)),lookup(id).lo);if(!restoreCollectible(q.id))throw Error('restore failed')}while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}ensureEmpire().home.id='mansion';homeDialog(2)}""")
        names=page.evaluate('restorationProjects.slice(0,6).map(q=>lookup(q.id).name)')
        assert len(names)==6 and len(set(names))==6
        for name in names:
            page.evaluate('()=>homeDialog(2)')
            page.get_by_role('button',name='Personal Collection').click()
            page.locator('.collection-row').filter(has_text=name).get_by_role('button',name='Display at home').click()
            assert 'Exhibition cabinets' in page.locator('#dialog-title').inner_text() or page.locator('#dialog-title').inner_text()=='Private Exhibition Gallery'
        page.evaluate('()=>homeDialog(2)')
        assert page.locator('.home-slot.occupied').count()==2
        page.get_by_role('button',name='Private Exhibition Gallery · 4/4').click()
        assert page.locator('.oversized-room .oversized-object').count()==4
        page.locator('#dialog').screenshot(path=f'/tmp/mansion-oversized-{width}.png')
        page.get_by_role('button',name='Return home',exact=True).click()
        page.evaluate('()=>homeDialog(2)')
        page.locator('.home-slot.occupied').first.click()
        assert page.get_by_text('Completed restoration · Protected at home',exact=False).is_visible()
        page.get_by_role('button',name='Return to protected workbench').click()
        assert page.locator('.home-slot.occupied').count()==1
        assert page.evaluate('valid(s)')
        assert page.evaluate('availableRestored().length')==0
        print(f'PASS {width}x{height}: all six completed restorations in gallery, protected workbench return')
        # Every estate image is fully framed at both desktop and mobile widths.
        for item in page.evaluate('grandCatalog.map(g=>[g.id,estateDestination(g).key])'):
            page.evaluate("""([id,room])=>{s.empire.home.collection=[makeInstance(lookup(id))];homeEstateDialog(0,room)}""",item)
            scene=page.locator('.mansion-estate-room')
            sprite=scene.locator('.estate-sprite img')
            sprite.evaluate('im=>im.decode()')
            bounds=sprite.evaluate("""im=>{const a=im.getBoundingClientRect(),b=im.closest('.mansion-estate-room').getBoundingClientRect();return {left:a.left-b.left,right:b.right-a.right,top:a.top-b.top,bottom:b.bottom-a.bottom,width:a.width,height:a.height}}""")
            assert min(bounds['left'],bounds['right'],bounds['top'],bounds['bottom'])>=-1 and bounds['width']>0 and bounds['height']>0,(item,bounds)
            if item[0]=='grand_yacht':
                preview(scene,f'waterfront-scale-{width}')
                scene.locator('.estate-sprite').click()
                detail=page.locator('.estate-detail-scroll')
                detail.locator('img').evaluate('im=>im.decode()')
                assert page.get_by_text('Ownership certificate',exact=False).count()==1
                if width==390:
                    assert detail.evaluate('e=>e.scrollWidth>e.clientWidth')
                    assert detail.evaluate('e=>{e.scrollLeft=e.scrollWidth;return e.scrollLeft>0}')
                assert page.locator('#dialog').evaluate('e=>e.scrollWidth<=e.clientWidth+2')
                page.get_by_role('button',name='Back',exact=True).click()
                assert scene.locator('.estate-sprite.grand_yacht').count()==1
        # Align the visible (nontransparent) bottom of every floor sprite.
        floors=page.evaluate("""()=>{const out=[];for(const id of oversizedMerchandise){const g=lookup(id);if(oversizedWallMount.has(id)||oversizedPedestal.has(id))continue;for(const cap of [0,2,4]){const scene=el('div','','oversized-room'+(cap?' residential':'')+(cap===4?' gallery':''));const art=crownButton(makeInstance(g),'oversized-object','',()=>{});placeOversized(scene,art,g,50,cap);showDialog(g.name,[scene]);$('dialog').className='oversized-inspection';const a=art.getBoundingClientRect(),b=scene.getBoundingClientRect();out.push({id,cap,contact:(a.bottom-a.height*showroomBottomPad(g)-b.top)/b.height,shadow:!!scene.querySelector('.showroom-contact-shadow')})}}return out}""")
        assert all(abs(f['contact']-.92)<.02 and f['shadow'] for f in floors),[f for f in floors if abs(f['contact']-.92)>=.02 or not f['shadow']]
        print(f'PASS {width}x{height}: all estate sprites framed, yacht inspection scroll and every floor sprite grounded')
        # Direct toolbar banking must preserve the active transaction and clock.
        page.evaluate("""()=>{document.getElementById('dialog').close();s=fresh();openVisit();s.xp=45;render(true)}""")
        dismiss_showroom(page)
        assert '45/50 XP' in page.locator('#knowledge').inner_text()
        before_visit=page.evaluate('JSON.stringify([s.visit,s.minute,s.served])')
        page.locator('#bank-button').click()
        page.get_by_role('spinbutton',name='Deposit amount').fill('1000')
        page.get_by_role('button',name='Deposit',exact=True).click()
        assert page.get_by_text('Savings Balance: £1,000',exact=True).is_visible()
        page.get_by_role('spinbutton',name='Withdraw amount').fill('100')
        page.get_by_role('button',name='Withdraw',exact=True).click()
        assert page.get_by_text('Savings Balance: £900',exact=True).is_visible()
        assert page.get_by_text('Personal Till: £1,100',exact=True).is_visible()
        assert page.get_by_text('3% interest each business day, credited when opening the next business day.',exact=True).is_visible()
        preview(page.locator('#dialog'),f'bank-clean-{width}')
        assert page.evaluate('s.cash===1100 && valid(s)')
        assert page.evaluate('JSON.stringify([s.visit,s.minute,s.served])')==before_visit
        assert page.evaluate("document.querySelector('#dialog').scrollWidth<=document.querySelector('#dialog').clientWidth+1")
        page.locator('#dialog-close').click()
        page.get_by_role('button',name='Businesses',exact=True).click()
        page.get_by_role('button',name='Bank · £900',exact=True).click()
        assert page.get_by_text('Savings Balance: £900',exact=True).is_visible()
        page.locator('#dialog-close').click()
        page.evaluate("""()=>{while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}closeDay();bankDialog()}""")
        assert page.evaluate('s.bank.balance===927 && s.bank.remainder===0')
        assert page.get_by_text('Savings Balance: £927',exact=True).is_visible()
        print(f'PASS {width}x{height}: bank deposit, withdrawal, interest and 50 XP knowledge display')
        # Gazette's actual ink must remain legible on paper, including archived opening issue.
        page.evaluate("""()=>{document.getElementById('dialog').close();s=fresh();openVisit();while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}s.rep=100;merit(0,'Verified achievement','Actual event for the reader.',5);gazetteDialog()}""")
        paper=page.locator('.gazette-paper')
        assert paper.locator('table').count()==0
        page.evaluate('gazetteDialog(0,false,1)')
        assert paper.locator('table').count()==1
        page.evaluate('gazetteDialog()')
        assert paper.get_by_text('Verified achievement',exact=True).count()==1
        assert paper.locator('.gazette-feedback').count()==1
        before=page.evaluate('JSON.stringify(s)')
        for view in ([width,height], [320,600]) if width==390 else ([width,height],):
            page.set_viewport_size({'width':view[0],'height':view[1]})
            for placement in range(11):
                page.evaluate('n=>{s.empire.gazette[0].editorial.placement=n;gazetteDialog()}',placement)
                metrics=paper.evaluate("""e=>{const luminance=c=>{const a=c.match(/[0-9.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]};const bg=luminance('rgb(240,225,187)');const nodes=[...e.querySelectorAll('h2,h3,h4,p,th,td,strong,small')];return {contrast:Math.min(...nodes.map(n=>(bg+.05)/(luminance(getComputedStyle(n).color)+.05))),overflow:e.scrollWidth-e.clientWidth,dialogOverflow:document.querySelector('#dialog').scrollWidth-document.querySelector('#dialog').clientWidth,bodyFont:parseFloat(getComputedStyle(e.querySelector('article p')).fontSize)}}""")
                assert metrics['contrast']>=4.5,metrics
                assert metrics['overflow']<=1 and metrics['dialogOverflow']<=1,metrics
                assert metrics['bodyFont']>=16,metrics
            page.locator('#dialog').screenshot(path=f'/tmp/gazette-{view[0]}.png',animations='disabled')
        page.evaluate('saved=>{s=JSON.parse(saved);gazetteDialog(s.empire.gazette.length)}',before)
        assert paper.locator('.gazette-masthead').inner_text()=='The Clockwork Gazette'
        assert paper.get_by_text('A city of merchants',exact=True).count()==1
        assert page.evaluate('JSON.stringify(s)')==before
        page.locator('#dialog-close').click()
        print(f'PASS {width}x{height}: Gazette masthead, all eleven editorial layouts, dark-ink contrast, mobile fit, market tables and immutable opening archive')
        # Real final buyout from the Businesses UI; the special edition is immutable and frameable.
        page.set_viewport_size({'width':width,'height':height})
        page.evaluate("""()=>{s=fresh();s.shop='shop-3';s.xp=450;s.cash=150000;hadSavedProgress=true;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();ensureEmpire();for(const d of businessDefs.filter(d=>!d.primary)){const b=s.empire.businesses[d.id];b.withdrawn=b.openingCapital;b.cash=0}while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}acquireBusiness('iron-exchange');acquireBusiness('brass-emporium');s.empire.home.id='mansion';businessesDialog()}""")
        assert page.evaluate('s.campaign.monopoly===undefined')
        page.get_by_role('button',name='Read commercial notice',exact=True).click()
        page.get_by_role('button',name='Acquire establishment',exact=True).click()
        assert page.locator('#dialog-title').inner_text()=='The Clockwork Monopoly'
        assert page.get_by_role('heading',name='MONOPOLY!',exact=True).is_visible()
        assert page.get_by_text('Six establishments · One empire',exact=True).is_visible()
        assert page.locator('.monopoly-stats > div').count()==8
        page.locator('.monopoly-front img').evaluate('im=>im.decode()')
        assert page.evaluate("document.querySelector('.gazette-paper').scrollWidth<=document.querySelector('.gazette-paper').clientWidth+1")
        assert page.evaluate("document.querySelector('#dialog').scrollWidth<=document.querySelector('#dialog').clientWidth+1")
        assert page.evaluate('s.rep<100 && s.phase==="closed" && valid(s)')
        victory=page.evaluate('JSON.stringify(s.empire.gazette[0].monopoly)')
        page.locator('#dialog').screenshot(path=f'/tmp/monopoly-{width}.png',animations='disabled')
        if width==1440:
            page.get_by_role('button',name='Return to Main Menu',exact=True).click()
            assert page.locator('#start-screen').is_visible()
            page.get_by_role('button',name='Continue',exact=True).click()
        else:
            page.get_by_role('button',name='Continue Your Empire',exact=True).click()
        assert page.locator('#game-shell').is_visible()
        assert not page.locator('#dialog').is_visible()
        assert page.evaluate('s.campaign.monopoly.acknowledged && s.day===1 && s.phase==="closed"')
        page.reload()
        page.get_by_role('button',name='Continue',exact=True).click()
        assert not page.locator('#dialog').is_visible()
        page.get_by_role('button',name='Businesses',exact=True).click()
        page.get_by_role('button',name='The Clockwork Monopoly',exact=True).click()
        assert page.get_by_role('heading',name='MONOPOLY!',exact=True).is_visible()
        page.get_by_role('button',name='Frame this edition',exact=True).click()
        assert page.evaluate('s.empire.home.framedEdition===1 && valid(s)')
        page.get_by_role('button',name='The Clockwork Gazette · Day 1',exact=True).click()
        assert page.get_by_role('heading',name='MONOPOLY!',exact=True).is_visible()
        assert page.evaluate('JSON.stringify(s.empire.gazette[0].monopoly)')==victory
        page.locator('#dialog-close').click()
        assert page.evaluate('closeDay() && s.day===2 && s.phase!=="end" && valid(s)')
        print(f'PASS {width}x{height}: sixth buyout, Monopoly front page, acknowledgement, menu/sandbox reload and framed archive')
        # Actual management and funding surfaces, both desktop and narrow mobile.
        page.evaluate("""()=>{document.getElementById('dialog').close();homeListening=false;s=fresh();s.day=1;s.shop='shop-3';s.cash=180000;s.xp=500;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();const e=ensureEmpire();e.businesses['shop-3'].status='idle';e.active='iron-exchange';s.shop='rusty-cog';const iron=e.businesses[e.active];iron.owner='player';iron.status='managed';iron.cash=iron.openingCapital=5000;iron.stock=[];iron.backroom=[];const crown=e.businesses['shop-3'];crown.owner='player';crown.status='operating';crown.cash=crown.openingCapital=5000;crown.employee={kind:'experienced',xp:630};crown.workingCapital=5000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();render(true)}""")
        dismiss_showroom(page)
        page.get_by_role('button',name='Businesses',exact=True).click()
        card=page.locator('.business-card').filter(has=page.get_by_role('heading',name='The Crown & Cog',exact=True))
        card.get_by_role('button',name='Manage Here').click()
        assert card.get_by_text('You’re Working Here Tomorrow',exact=True).is_visible()
        card.scroll_into_view_if_needed()
        preview(card,f'transfer-destination-{width}')
        outgoing=page.locator('.business-card').filter(has=page.get_by_role('heading',name='The Iron Exchange',exact=True))
        assert outgoing.get_by_text('Experienced merchant Starting Tomorrow',exact=True).is_visible()
        outgoing.get_by_text('Experienced merchant Starting Tomorrow',exact=True).scroll_into_view_if_needed()
        preview(outgoing,f'transfer-outgoing-{width}')
        assert outgoing.get_by_role('button',name='Reassign Experienced merchant',exact=False).is_disabled()
        assert page.get_by_text('Management transfer scheduled',exact=True).count()==0
        assert page.evaluate("s.empire.managementPlan.mode==='reassign'&&s.empire.businesses['shop-3'].employee.xp===630")
        page.get_by_role('button',name='Cancel Transfer',exact=True).click()
        assert page.evaluate('s.empire.nextActive===null')
        page.locator('#dialog-close').click()
        page.evaluate("""()=>{const b=s.empire.businesses['shop-2'];b.owner='player';b.employee={kind:'apprentice',xp:150};b.status='suspended';b.cash=b.openingCapital=0;suspensionDialog(true)}""")
        assert page.get_by_role('heading',name='The Gilded Gear — Operations Suspended').is_visible()
        preview(page.locator('#dialog'),f'suspended-{width}')
        page.get_by_role('button',name='Allocate Funds & Resume').click()
        assert page.get_by_text('The Gilded Gear — Funded; resumes next business day.',exact=True).is_visible()
        page.get_by_role('button',name='Remind Me Later').click()
        page.locator('#upgrades-button').click()
        assert page.get_by_role('heading',name='Property Ownership').is_visible()
        page.get_by_role('heading',name='Property Ownership').scroll_into_view_if_needed()
        preview(page.locator('#dialog'),f'property-{width}')
        page.locator('#dialog-close').click()
        page.evaluate("""()=>{random=()=>0;s.stock=[];s.backroom=[];newCommission();const c=activeCommission(),b=s.empire.businesses['shop-3'];const x=makeInstance(lookup(c.itemId));Object.assign(x,{auth:2,condition:2,value:2000,paid:900});b.backroom=[x];render()}""")
        page.evaluate('commissionSearchDialog()')
        assert page.get_by_text('The Crown & Cog · Backroom',exact=True).is_visible()
        assert page.get_by_text('Original acquisition cost £900',exact=True).is_visible()
        preview(page.locator('#dialog'),f'commission-search-{width}')
        page.get_by_role('button',name='Present to customer',exact=True).click()
        page.get_by_role('button',name='Fulfill for £3000',exact=True).click()
        assert page.evaluate("s.empire.businesses['shop-3'].backroom.length===0&&commissionRecords()[0].paid===3000")
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print(f'PASS {width}x{height}: management scheduling, suspension funding, property panel and cross-shop commission')
        # Counteroffer input: both roles, across real desktop and mobile controls.
        page.evaluate("""()=>{document.getElementById('dialog').close();s=fresh();s.cash=5000;openVisit();s.visit={kind:'buy',item:makeInstance(lookup('ring')),ask:500,min:300,attempts:0,counter:null};s.visit.item.appraised=true;s.visit.item.value=100;s.phase='buy';render(true)}""")
        if width<720: page.evaluate('openMobileTrade()')
        page.locator('#offer-input').fill('100')
        page.get_by_role('button',name='Make offer',exact=True).click()
        counter=page.evaluate('s.visit.counter')
        assert page.locator('#offer-input').input_value()==str(counter)
        assert page.evaluate('s.cash===5000&&s.served===0')
        page.locator('#offer-input').fill('299')
        page.evaluate('render()')
        assert page.locator('#offer-input').input_value()=='299'
        page.locator('#offer-input').fill(str(counter))
        preview(page.locator('#trade-panel'),f'counter-buy-{width}')
        page.get_by_role('button',name='Make offer',exact=True).click()
        assert page.evaluate('s.stock[0].paid')==counter
        dismiss_showroom(page)
        page.evaluate("""()=>{s.phase='market';s.visit={kind:'market',uid:s.stock[0].uid,opening:350,max:500,attempts:0,counter:null};render()}""")
        if width<720: page.evaluate('openMobileTrade()')
        page.locator('#offer-input').fill('600');page.get_by_role('button',name='Make offer',exact=True).click()
        assert page.locator('#offer-input').input_value()=='500'
        page.locator('#offer-input').fill('525');page.evaluate('render()');assert page.locator('#offer-input').input_value()=='525'
        page.locator('#offer-input').fill('500');preview(page.locator('#trade-panel'),f'counter-sell-{width}')
        page.get_by_role('button',name='Make offer',exact=True).click();assert page.evaluate('s.revenue===500&&s.stock.length===0')
        # Merchant counteroffer also supersedes appraisal-based default.
        page.evaluate("""()=>{s=fresh();s.day=7;s.cash=5000;openVisit();chooseMerchant(true);merchantSelect(s.merchant.stock[0].item.uid);Object.assign(merchantSelected(),{ask:500,min:300});merchantSelected().item.appraised=true;merchantSelected().item.value=100;merchantDialog()}""")
        field=page.get_by_label('Merchant offer in pounds');field.fill('100');page.get_by_role('button',name='Make offer',exact=True).click()
        merchant_counter=page.evaluate('merchantSelected().counter');assert field.input_value()==str(merchant_counter)
        field.fill('295');page.evaluate('merchantDialog()');assert field.input_value()=='295'
        field.fill(str(merchant_counter));preview(page.locator('#dialog'),f'counter-merchant-{width}');page.get_by_role('button',name='Make offer',exact=True).click()
        assert page.evaluate('s.cash')==5000-merchant_counter
        page.get_by_role('button',name='Return to Shop',exact=True).click()
        # All rarity levels are independent of appraisal and common is unbadged.
        page.evaluate("""()=>{s=fresh();openVisit();s.stock=[0,1,2,3,4].map(t=>makeInstance(catalog.find(g=>g.tier===t&&!g.minimumShop)));s.stock.forEach(x=>x.appraised=false);render(true);backroomDialog()}""")
        for grade in ['Uncommon','Rare','Epic','Legendary']:
            assert page.locator('.collection-row .rarity').filter(has_text=grade).count()==1
        assert page.locator('.collection-row .rarity').count()==4
        preview(page.locator('#dialog'),f'rarity-inventory-{width}')
        page.locator('#dialog-close').click()
        # Notice remains accessible while unaffordable, and lists the unpaid reserve.
        page.evaluate("""()=>{s=fresh();s.cash=1;ensureEmpire();s.empire.businesses['iron-exchange'].status='closed';businessesDialog()}""")
        rival=page.locator('.business-card').filter(has=page.get_by_role('heading',name='The Iron Exchange',exact=True))
        rival.get_by_role('button',name='Read commercial notice').click()
        assert page.get_by_text('Required rent reserve: £150',exact=True).is_visible()
        assert page.get_by_role('button',name='Acquire establishment').is_disabled()
        assert page.get_by_text('Insufficient funds',exact=False).is_visible()
        preview(page.locator('#dialog'),f'acquisition-required-{width}')
        page.locator('#dialog-close').click()
        print(f'PASS {width}x{height}: real counteroffer input/acceptance, merchant, rarity and insufficient-funds acquisition notice')
        # Public chest ranges and capacity messaging are independent of hidden quantities.
        for kind,shop,day,lo,hi in [('bank','rusty-cog',3,1,2),('estate','shop-2',3,1,3),('regent','shop-3',2,2,4),('sovereign','shop-3',4,2,4)]:
            page.evaluate("""([shop,day,hi])=>{document.getElementById('dialog').close();s=fresh();s.shop=shop;s.day=day;s.cash=200000;Object.assign(s,newDaySchedule(shop,s.rep));openVisit();openAuction('timed');while(currentLot().catalogId){resolveLive(currentLot(),true);continueAuction()}s.backroom=Array.from({length:backroomCapacity()-hi+1},()=>makeInstance(lookup('watch')));phaseTwoAuctionDialog()}""",[shop,day,hi])
            assert page.get_by_role('heading',name=f'{lo}–{hi} sealed objects',exact=False).is_visible()
            assert page.get_by_text(f'Reserve {hi} backroom spaces for this sealed lot before bidding.',exact=True).is_visible()
            assert page.locator('#auction-raise').is_disabled()
            if kind=='sovereign':preview(page.locator('#dialog'),f'sovereign-sealed-{width}')
            page.evaluate("()=>{stopAuctionClock();document.getElementById('dialog').close()}")
        assert not errors,errors
        print(f'PASS {width}x{height}: all 42 rival merchandise targets, 24 mansion targets and animation decode')
        page.close()
    browser.close()
