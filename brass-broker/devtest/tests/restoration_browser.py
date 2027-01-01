from pathlib import Path
from playwright.sync_api import sync_playwright
import os
from audio_browser import setup_audio_routes, enter_game, close_showroom
file=Path(__file__).resolve().parents[1]/'index.html'
with sync_playwright() as p:
    opts={}
    if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
    browser=p.chromium.launch(**opts)
    for width,height in [(1440,900),(390,844)]:
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        setup_audio_routes(page)
        page.goto(file.as_uri())
        enter_game(page)
        close_showroom(page)
        assert not page.locator('#workbench-button').is_visible()
        page.evaluate("""()=>{s=fresh();s.shop='shop-2';s.cash=30000;openVisit();s.visit=sellerQuote(person(),makeInstance(lookup('gold_lorgnette')));s.phase='buy';render(true)}""")
        page.evaluate("""async()=>{for(const file of ['premium-atlas.webp','journal-art/premium-pages.webp','rooms/workbench.webp','rooms/rest_orrery.webp','rooms/rest_nightingale.webp','rooms/rest_clock.webp','rooms/clock-floor-patch.webp']){const i=new Image();i.src=file;await i.decode()}}""")
        close_showroom(page)
        assert not page.locator('#dialog').is_visible(), 'Unexpected modal before workbench fixture'
        page.locator('#workbench-button').click()
        assert page.get_by_role('heading',name='Restoration workbench').is_visible()
        assert page.get_by_role('button',name='Restore',exact=True).count()==4
        assert all(x.is_disabled() for x in page.get_by_role('button',name='Restore',exact=True).all())
        page.screenshot(path=f'/tmp/cogs-workbench-{width}.png')
        page.locator('#dialog-close').click()
        for i in range(12,24):
            page.evaluate('i=>journalDialog(i)',i)
            assert page.locator('.journal-card').count()==[4,4,4,5,3,3,3,2,2,3,4,5][i-12]
            assert page.locator('.journal-plate .journal-art.silhouette').count()==[4,4,4,5,3,3,3,2,2,3,4,5][i-12]
        page.locator('#dialog-close').click()
        for mask in range(8):
            page.evaluate("""mask=>{s.restoration={parts:{},completed:{},seen:{}};s.journal={};for(let i=0;i<3;i++)if(mask&(1<<i)){const q=restorationProjects[i];for(const id of q.parts)acquirePart(newPart(lookup(id)),lookup(id).lo);restoreCollectible(q.id)}s.stock=Array.from({length:12},(_,i)=>makeInstance(catalog.slice(50).filter(g=>g.art!==null&&merchandiseDisplay(g)==='ordinary')[i]));render(true)}""",mask)
            assert page.locator('.restored-display').count()==mask.bit_count()
            assert page.locator('.shelf-slot.occupied').count()==12
            assert page.locator('#counter-object').is_visible()
            for target in page.locator('.restored-display').all():
                assert target.is_visible()
                target.click()
                assert page.get_by_role('button',name='Offer to collectors…').is_visible()
                page.locator('#dialog-close').click()
            page.locator('#scene').screenshot(path=f'/tmp/cogs-restored-{width}-{mask}.png',animations='disabled')
            if mask==7:
                for minute in (480,720,960):
                    page.evaluate('m=>{s.minute=m;lighting(m)}',minute)
                    page.locator('#scene').screenshot(path=f'/tmp/cogs-restored-{width}-time-{minute}.png',animations='disabled')
        assert not errors,errors
        print(f'PASS {width}x{height}: workbench, 12 additional journal plates, all eight display combinations, clickable collectibles and shelves')
        page.close()
    browser.close()
