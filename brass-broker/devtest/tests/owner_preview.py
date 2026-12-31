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
        assert page.get_by_text('Gilded concert harp',exact=True).is_visible()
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
        page.evaluate("""()=>{
            document.getElementById('dialog').close();
            s=fresh();s.shop='shop-3';s.cash=100000;s.xp=300;
            Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();
            const e=ensureEmpire();e.active='shop-3';
            s.phase='buy';s.visit=sellerQuote(person(),makeInstance(lookup('automaton')));
            document.getElementById('start-screen').hidden=true;
            document.getElementById('game-shell').hidden=false;render(true)
        }""")
        page.wait_for_function("document.getElementById('dialog-title').textContent.includes('Golden Automaton') && document.getElementById('dialog').open",timeout=5000)
        page.evaluate("""async()=>{const im=new Image();im.src='merchandise.webp';await im.decode();await document.fonts.ready}""")
        assert page.locator('.oversized-room .oversized-object').evaluate("e=>getComputedStyle(e).backgroundImage.includes('merchandise.webp')"), "Original automaton atlas is missing from showroom"
        assert page.locator('.oversized-room .oversized-object').evaluate("e=>getComputedStyle(e).backgroundSize==='600% 500%'"), "Incorrect base atlas cell sizing"
        page.screenshot(path=str(out/f"emperor-automaton-{width}.png"),animations="disabled")
        assert not errors,errors
        print(f"PASS Emperor's Golden Automaton full-sized showroom preview: {width}x{height}")
        page.close()
    browser.close()
