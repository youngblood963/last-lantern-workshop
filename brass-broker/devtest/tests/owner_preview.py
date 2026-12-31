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
        page.close()
    browser.close()
