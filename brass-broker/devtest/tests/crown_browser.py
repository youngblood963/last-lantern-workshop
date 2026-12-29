from pathlib import Path
from playwright.sync_api import sync_playwright
import os

file=Path(__file__).resolve().parents[1]/'index.html'
with sync_playwright() as p:
    opts={'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
    browser=p.chromium.launch(**opts)
    for width,height in [(1440,900),(390,844)]:
        page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(file.as_uri())
        page.evaluate("""()=>{
            s=fresh();s.shop='shop-3';s.cash=40000;s.xp=270;
            Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();
            s.stock=Array.from({length:20},(_,i)=>makeInstance(catalog[i])).concat(grandCatalog.slice(0,4).map(makeInstance));
            s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;
            document.getElementById('start-screen').hidden=true;document.getElementById('game-shell').hidden=false;render(true);
        }""")
        page.locator('#scene-back').evaluate('im=>im.decode()')
        page.evaluate("""async()=>Promise.all(['rooms/crown-case.webp','rooms/crown-acquisitions.webp','merchandise.webp'].map(async src=>{const im=new Image();im.src=src;await im.decode();if(!im.naturalWidth)throw Error(src)}))""")
        assert page.locator('.crown-case-interior').count()==4
        assert page.locator('.crown-slot.occupied').count()==20
        assert page.locator('.grand-photo.occupied').count()==4
        page.locator('#scene').screenshot(path=f'/tmp/crown-{width}.png',animations='disabled')
        for slot in page.locator('.crown-slot.occupied,.grand-photo.occupied').all():
            name=slot.get_attribute('aria-label')
            slot.click(timeout=2000)
            assert page.locator('#dialog-title').inner_text()==name
            page.locator('#dialog-close').click()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors,errors
        print(f'PASS {width}x{height}: 24 merchandise click targets, 4 cases, 3 asset decodes; no horizontal overflow')
        page.close()
    browser.close()
