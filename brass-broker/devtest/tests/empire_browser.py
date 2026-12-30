"""Actual desktop/mobile visual/interaction gate. Run after existing scaled fixture suite passes."""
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
        for shop,store,count in [('rusty-cog','iron-exchange',6),('shop-2','brass-emporium',12),('shop-3','imperial-cabinet',20)]:
            page.evaluate("""([shop,store,count])=>{
              s=fresh();s.shop=shop;s.cash=100000;s.xp=270;Object.assign(s,newDaySchedule(shop,s.rep));openVisit();
              const e=ensureEmpire();e.businesses[e.active].status='idle';e.active=store;e.businesses[store].owner='player';e.businesses[store].status='managed';
              s.stock=Array.from({length:count},(_,i)=>makeInstance(catalog[i]));if(shop==='shop-3')s.stock.push(...grandCatalog.slice(0,4).map(makeInstance));
              s.served=s.order.length;s.minute=1020;s.phase='closed';s.visit=null;
              if(nextShop())setShopInvitation('later'); // Fixture has already deferred the next-tier offer.
              document.getElementById('start-screen').hidden=true;document.getElementById('game-shell').hidden=false;render(true);
            }""",[shop,store,count])
            page.locator('#scene-back').evaluate('im=>im.decode()')
            assert page.locator('.crown-slot.occupied').count()==count
            contacts={'iron-exchange':[.488,.844],'brass-emporium':[.472,.472,.766,.766],'imperial-cabinet':[.322,.322,.546,.546,.852]}[store]
            geometry=page.evaluate("""()=>[...document.querySelectorAll('.crown-slot.occupied')].map((el,i)=>{const r=el.getBoundingClientRect(),x=s.stock.filter(x=>!isGrand(x))[i],g=lookup(x.id);return {top:r.top,height:r.height,width:r.width,pad:premiumArt[g.id]?.bottom_padding??bottomPad[g.art]??.03}})""")
            cases=page.locator('.crown-case-interior').all()
            for i,slot in enumerate(geometry):
                case=cases[i//len(contacts)].bounding_box()
                expected=case['y']+case['height']*contacts[i%len(contacts)]
                assert abs(slot['top']+slot['height']*(1-slot['pad'])-expected)<1.5
                assert abs(slot['width']/slot['height']-1)<.035

            assert page.locator('#crown-portfolio').is_visible()==(count==20)
            for slot in page.locator('.crown-slot.occupied').all():
                name=slot.get_attribute('aria-label');slot.click(timeout=3000);assert page.locator('#dialog-title').inner_text()==name;page.locator('#dialog-close').click()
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
        page.evaluate("""()=>{s.empire.home.id='mansion';s.empire.home.collection=Array.from({length:24},(_,i)=>makeInstance(i===0?lookup('butterfly'):i<20?catalog[i]:grandCatalog[i-20]));s.empire.home.collection[0].condition=2;homeDialog(0)}""")
        for room,count in enumerate([4,4,12,4]):
            page.evaluate('n=>homeDialog(n)',room);assert page.locator('.home-slot.occupied').count()==count
            for slot in page.locator('.home-slot.occupied').all():
                name=slot.get_attribute('aria-label');slot.click(timeout=3000);assert page.locator('#dialog-title').inner_text()==name;page.evaluate('n=>homeDialog(n)',room)
        page.evaluate('()=>homeDialog(0)')
        page.locator('.home-slot.occupied').first.click()
        page.get_by_role('button',name='Activate mechanical butterfly').click()
        page.locator('video.collectible-animation').evaluate("""v=>new Promise((resolve,reject)=>{if(v.readyState>=2)resolve(true);else{v.addEventListener('loadeddata',()=>resolve(true),{once:true});v.addEventListener('error',()=>reject(Error('video decode failed')),{once:true})}})""")
        assert not errors,errors
        print(f'PASS {width}x{height}: all 42 rival merchandise targets, 24 mansion targets and animation decode')
        page.close()
    browser.close()
