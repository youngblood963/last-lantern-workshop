"""Estate supplier opening visit, sealed lot and actual six-shop presentation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

game = Path(__file__).resolve().parents[1] / "index.html"
out = Path(os.environ.get("COGS_PREVIEW_DIR", "/tmp/cogs-owner-preview"))
out.mkdir(parents=True, exist_ok=True)
shops = [('rusty-cog', 3, 500), ('iron-exchange', 3, 500), ('shop-2',4,1100),
         ('brass-emporium',4,1100), ('shop-3',6,2500), ('imperial-cabinet',6,2500)]
fixture = """id=>{s=fresh();s.shop=businessDef(id).tier;s.cash=25000;s.day=1;ensureEmpire();const e=s.empire;e.active=id;for(const d of businessDefs){const b=e.businesses[d.id];b.owner='player';b.status=d.id===id?'managed':'idle';b.cash=b.openingCapital=10000;b.revenue=b.cost=b.expenses=b.allocated=b.withdrawn=0;b.employee=null;b.stock=[];b.backroom=[];b.favorites=[]}const staff=e.businesses[id==='rusty-cog'?'iron-exchange':'rusty-cog'];staff.status='operating';staff.employee={kind:'experienced',xp:300};staff.workingCapital=10000;ensureLiquidator();s.day=2;s.served=0;s.minute=480;s.visit=null;liquidatorOpening();Object.assign(s,newDaySchedule(s.shop,s.rep,null,s));openVisit();document.getElementById('start-screen').hidden=true;document.getElementById('game-shell').hidden=false;render(true)}"""
with sync_playwright() as p:
    executable = os.environ.get("CHROMIUM_EXECUTABLE")
    browser = p.chromium.launch(**({"executable_path": executable} if executable else {}))
    for width, height in [(1440,900),(390,844)]:
        for idx,(shop,count,price) in enumerate(shops):
            page=browser.new_page(viewport={"width":width,"height":height},reduced_motion="reduce")
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.goto(game.as_uri())
            page.evaluate(fixture,shop)
            assert page.evaluate("liquidatorPending()&&valid(s)&&s.served===0&&s.minute===480")
            assert page.locator('#customer.estate-liquidator-visitor').is_visible()
            assert page.locator('#liquidator-crate').is_visible()
            page.evaluate("""async()=>{for(const file of ['estate-liquidator.webp','estate-crate.webp']){const im=new Image();im.src='./visitors/'+file;await im.decode()}await document.fonts.ready}""")
            assert page.locator('#liquidator-crate').evaluate("im=>im.naturalWidth>0")
            lot=page.evaluate("s.liquidator.offers[currentBusinessId()].items.map(x=>({uid:x.uid,name:lookup(x.id).name}))")
            quote=page.evaluate("JSON.stringify(s.visit)")
            if idx==4:
                page.reload()
                page.evaluate("()=>{document.getElementById('start-screen').hidden=true;document.getElementById('game-shell').hidden=false;render(true)}")
                assert page.evaluate("liquidatorPending()&&valid(s)")
                assert page.evaluate("s.liquidator.offers[currentBusinessId()].items.map(x=>({uid:x.uid,name:lookup(x.id).name}))")==lot
            page.screenshot(path=str(out/f"visit-{shop}-{width}.png"),animations="disabled")
            if width==390:
                page.get_by_role('button',name='View estate lot',exact=True).click()
            panel=page.locator('#trade-panel')
            assert panel.get_by_text(f'{count} unseen antiques · £{price} fixed price',exact=True).is_visible()
            for item in lot:
                assert item['name'] not in panel.inner_text()
            assert panel.locator('.liquidator-item').count()==0
            assert panel.get_by_role('button',name='Appraise',exact=False).count()==0
            if width==390 and idx==4:
                page.screenshot(path=str(out/f"visit-{shop}-offer-{width}.png"),animations="disabled")
            if idx%2==0:
                page.get_by_role('button',name=f'Purchase Lot · £{price}',exact=True).click()
                assert page.evaluate("s.cash===25000-"+str(price)+"&&s.stock.length==="+str(count)+"&&valid(s)")
                assert page.evaluate("s.stock.map(x=>x.uid)")==[x['uid'] for x in lot]
            else:
                page.get_by_role('button',name='Decline',exact=True).click()
                assert page.evaluate("s.cash===25000&&s.stock.length===0&&valid(s)")
            assert page.evaluate("!liquidatorPending()&&s.served===0&&s.minute===480")
            assert not page.locator('#liquidator-crate').is_visible()
            assert page.evaluate("JSON.stringify(s.visit)")==quote
            assert page.evaluate("!liquidatorPurchase(currentBusinessId())")
            assert page.evaluate("Object.values(s.liquidator.offers).some(o=>o.automatic&&o.status==='purchased')")
            assert not errors,errors
            print(f"PASS opening supplier {shop} {width}px, sealed lot, decision, employee purchase and held visitor")
            page.close()
    browser.close()
