"""Small owner-facing capture of actual DEVTEST presentation; no deployment."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

game = Path(__file__).resolve().parents[1] / "index.html"
out = Path(os.environ.get("COGS_PREVIEW_DIR", "/tmp/cogs-owner-preview"))
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height in [(1440,900), (390,844)]:
        page = browser.new_page(viewport={"width":width, "height":height}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(game.as_uri())
        page.evaluate("""()=>{
            s=fresh();s.shop='shop-2';s.cash=10000;
            Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();
            const e=ensureEmpire();e.active='shop-2';
            s.stock=[makeInstance(lookup('ring')),makeInstance(lookup('cane'))];
            s.prize=makeInstance(lookup('cane'));
            s.phase='buy';s.visit=sellerQuote(person(),makeInstance(lookup('gilded_harp')));
            document.getElementById('start-screen').hidden=true;
            document.getElementById('game-shell').hidden=false;
            render(true)
        }""")
        page.wait_for_function("document.getElementById('dialog-title').textContent.endsWith('Showroom') && document.getElementById('dialog').open",timeout=5000)
        page.evaluate("""async()=>{for(const path of ['rooms/oversized-showroom.webp','premium-atlas.webp','merchandise.webp','merchandise-extension.webp']){const im=new Image();im.src=path;await im.decode()}await document.fonts.ready}""")
        page.screenshot(path=str(out/f"showroom-{width}.png"),animations="disabled")
        before = page.evaluate("JSON.stringify([s.cash,s.minute,s.served,s.visit])")
        page.locator('#dialog-close').click()
        page.evaluate("render()")
        assert not page.locator('#dialog').is_visible()
        page.locator('#counter-object').click()
        assert page.locator('#dialog').is_visible()
        page.locator('#dialog-close').click()
        assert page.evaluate("JSON.stringify([s.cash,s.minute,s.served,s.visit])")==before
        uid = page.evaluate("s.visit.item.uid")
        assert page.evaluate("offer(s.visit.ask)")
        assert page.evaluate("uid=>s.stock.some(x=>x.uid===uid)",uid)
        assert page.evaluate("uid=>!Array.from(document.querySelectorAll('.shelf-slot.occupied')).some(e=>e.getAttribute('aria-label')==='Gilded concert harp')",uid)
        if page.locator('#dialog').is_visible():
            page.locator('#dialog-close').click()
        page.locator('#crown-portfolio').click()
        assert page.locator('#dialog-body .book-card').get_by_text('Gilded concert harp',exact=True).first.is_visible()
        page.screenshot(path=str(out/f"photo-book-{width}.png"),animations="disabled")
        page.locator('#dialog-close').click()
        page.evaluate("""()=>{
            for(let i=0;i<100&&s.phase!=='closed';i++){if(s.phase==='buy')pass();else if(s.phase==='market')skipBuyer();else throw Error('Unexpected phase '+s.phase)}
            if(s.phase!=='closed')throw Error('Closing failed')
            s.empire.home.id='townhouse';
            const harp=s.stock.find(x=>x.id==='gilded_harp');
            if(!moveHome(harp.uid))throw Error('move home failed');
            homeOversizedDialog()
        }""")
        assert page.locator('.oversized-room.residential .oversized-object').count()==1
        page.evaluate("""async()=>{const im=new Image();im.src='rooms/oversized-study.webp';await im.decode()}""")
        page.screenshot(path=str(out/f"private-study-{width}.png"),animations="disabled")
        assert not errors, errors
        print(f"PASS real oversized inspection, transaction, purchased photo-book entry, and home display: {width}x{height}")
        # Director-approved round three: actual showroom rendering and decoded artwork.
        for item_id in ['clockworkdragon','imperial_elephant','rest_orrery','automated_puppet_stage','bronze_stallion','marble_urn','silver_candelabrum','jeweled_reliquary','voss_batik_panel']:
            page.evaluate("id=>oversizedInspection(makeInstance(lookup(id)))",item_id)
            art=page.locator('.oversized-room .oversized-object')
            assert art.count()==1 and art.is_visible()
            assert page.evaluate(r"""async()=>{const e=document.querySelector('.oversized-room .oversized-object');const url=getComputedStyle(e).backgroundImage.match(/url\(["']?(.*?)["']?\)/)[1];const im=new Image();im.src=url;await im.decode();return im.naturalWidth>0}""")
            if item_id in ['clockworkdragon','imperial_elephant','bronze_stallion','marble_urn','jeweled_reliquary','voss_batik_panel']:
                assert page.locator('img.display-pedestal').is_visible()
                assert page.locator('img.display-pedestal').evaluate("async img=>{await img.decode();return img.naturalWidth>0}")
                assert 'pedestal-mounted' in art.get_attribute('class')
            if (width==1440 and item_id in ['clockworkdragon','imperial_elephant','bronze_stallion','voss_batik_panel']) or (width==390 and item_id in ['clockworkdragon','bronze_stallion']):
                page.screenshot(path=str(out/f"round-three-{item_id}-{width}.png"),animations="disabled")
            page.locator('#dialog-close').click()
        page.evaluate("""()=>{const horse=makeInstance(lookup('bronze_stallion'));s.stock.push(horse);if(!moveHome(horse.uid))throw Error('pedestal item home transfer failed');homeOversizedDialog()}""")
        home_pedestal=page.locator('.oversized-room.residential img.display-pedestal')
        assert home_pedestal.count()==1 and home_pedestal.is_visible()
        assert home_pedestal.evaluate("async img=>{await img.decode();return img.naturalWidth>0}")
        page.screenshot(path=str(out/f"pedestal-home-{width}.png"),animations="disabled")
        assert not errors, errors
        print(f"PASS round three: all nine displayed with decoded artwork; mounts verified at {width}px")
        # Mansion estate: real transfers, full physical destinations and all eight sprites.
        page.evaluate("""()=>{
            s=fresh();s.shop='shop-3';s.cash=150000;s.xp=300;
            Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();ensureEmpire();
            s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;
            if(!buyResidence('mansion'))throw Error('mansion upgrade failed');
            for(const id of ['grand_organ','automaton','clockworkdragon','gilded_harp','grand_motorcar','grand_motorcycle','grand_carriage','grand_yacht','grand_flyer']){
                const x=makeInstance(lookup(id));s.backroom.push(x);if(!moveHome(x.uid))throw Error('transfer failed '+id);
            }
            if(!valid(s))throw Error('invalid mansion fixture');
            homeDialog()
        }""")
        assert page.get_by_text('Photo album',exact=True).count()==0
        assert page.get_by_role('button',name='Motor House · 2/2').is_visible()
        assert page.get_by_role('button',name='Private Exhibition Gallery · 4/4').is_visible()
        for destination, num, sprite_num in [('gallery',4,1),('garage',2,2),('railway',1,1),('harbor',1,1),('hangar',1,1)]:
            page.evaluate("key=>homeEstateDialog(0,key)",destination)
            assert page.locator('.mansion-estate-room .estate-sprite,.mansion-estate-room .oversized-object').count()==num
            assert page.locator('.mansion-estate-room .estate-sprite img').count()==sprite_num
            assert page.locator('.mansion-estate-room .estate-sprite img').evaluate_all("async imgs=>{await Promise.all(imgs.map(x=>x.decode()));return imgs.every(x=>x.naturalWidth>0)}")
            assert page.locator('.mansion-estate-room .estate-photo').count()==0
            await_room = page.locator('.mansion-estate-room')
            expected_bg={'gallery':'oversized-gallery','garage':'estate-garage','railway':'estate-railway','harbor':'estate-harbor','hangar':'estate-hangar'}[destination]
            assert await_room.evaluate(r"""async (e,name)=>{const u=getComputedStyle(e).backgroundImage.match(/url\(["']?(.*?)["']?\)/)[1];const i=new Image();i.src=u;await i.decode();return i.naturalWidth>0&&u.endsWith('/rooms/'+name+'.webp')}""",expected_bg)
            if width==1440 or destination in ['garage','gallery','hangar']:
                page.screenshot(path=str(out/f"mansion-{destination}-{width}.png"),animations="disabled")
        page.locator('.mansion-estate-room .estate-sprite').click()
        assert page.get_by_text('Ownership certificate',exact=False).is_visible()
        assert page.locator('img.estate-inspection-art').evaluate("async img=>{await img.decode();return img.naturalWidth>0}")
        page.get_by_role('button',name='Back',exact=True).click()
        for item_id, target in [('grand_dirigible',.73),('grand_airship',.94)]:
            page.evaluate("""id=>{const x=makeInstance(lookup(id));s.backroom.push(x);if(moveHome(x.uid))throw Error('second aircraft accepted');const prior=estateItems('hangar')[0];if(!returnHome(prior.uid)||!moveHome(x.uid))throw Error('replace aircraft failed');homeEstateDialog(0,'hangar')}""",item_id)
            assert page.locator('.mansion-estate-room .estate-sprite').count()==1
            assert page.locator('.mansion-estate-room .estate-sprite img').evaluate("async img=>{await img.decode();return img.naturalWidth>0}")
            ratio=page.locator('.mansion-estate-room .estate-sprite').evaluate("e=>e.offsetWidth/e.parentElement.clientWidth")
            assert abs(ratio-target)<.02
            if width==1440 or item_id=='grand_airship':
                page.screenshot(path=str(out/f"mansion-{item_id}-{width}.png"),animations="disabled")
        assert page.evaluate("valid(s)")
        assert not errors, errors
        print(f"PASS mansion dedicated destinations, both road vehicles, filled gallery, three aircraft sizes, sprite inspection, blocked second aircraft and replacement: {width}px")
        page.close()
    browser.close()
