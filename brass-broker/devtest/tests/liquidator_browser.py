"""Actual DEVTEST supplier UI, active checkout and staffed purchase receipt."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

game = Path(__file__).resolve().parents[1] / "index.html"
out = Path(os.environ.get("COGS_PREVIEW_DIR", "/tmp/cogs-owner-preview"))
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch()
    for width, height in [(1440, 900), (390, 844)]:
        page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(game.as_uri())
        page.evaluate("""()=>{s=fresh();s.shop='shop-3';s.cash=25000;s.day=1;ensureEmpire();const e=s.empire;for(const d of businessDefs){const b=e.businesses[d.id];b.owner='player';b.status=d.id==='shop-3'?'managed':'idle';b.cash=b.openingCapital=10000;b.revenue=b.cost=b.expenses=b.allocated=b.withdrawn=0;b.employee=null;b.stock=[];b.backroom=[];b.favorites=[]}const staff=e.businesses['rusty-cog'];staff.status='operating';staff.employee={kind:'experienced',xp:300};staff.workingCapital=10000;ensureLiquidator();s.day=2;liquidatorOpening();Object.assign(s,newDaySchedule(s.shop,s.rep,null,s));openVisit();document.getElementById('start-screen').hidden=true;document.getElementById('game-shell').hidden=false;if(auctionInvitationPending())chooseAuctionInvitation('skip');render(true);businessesDialog()}""")
        page.get_by_role('button', name='Estate Liquidator · Delivery today').click()
        assert page.locator('#dialog-title').inner_text() == 'Estate Liquidator'
        assert page.locator('.liquidator-item').count() == 6
        assert page.get_by_text('Purchased by employee', exact=True).is_visible()
        assert page.evaluate("valid(s)")
        page.evaluate("""async()=>{for(const g of s.liquidator.offers['shop-3'].items){const art=lookup(g.id);if(art.sprite){const im=new Image();im.src='./merchandise-new/'+art.id+'.webp';await im.decode()}}await document.fonts.ready;document.getElementById('dialog').scrollTop=0}""")
        page.screenshot(path=str(out / f"liquidator-offer-{width}.png"), animations="disabled")
        page.get_by_role('button', name='Purchase · £2500', exact=True).click()
        assert page.evaluate("s.cash===22500&&s.stock.length===6&&s.served===0&&s.minute===480&&valid(s)")
        assert page.locator('.business-card').first.get_by_text('Purchased',exact=True).is_visible()
        page.evaluate("document.getElementById('dialog').scrollTop=0")
        page.screenshot(path=str(out / f"liquidator-receipt-{width}.png"), animations="disabled")
        page.locator('#dialog-close').click()
        page.locator('#ledger-button').click()
        assert page.get_by_text('The Rusty Cog · Estate Liquidator:', exact=False).is_visible()
        page.screenshot(path=str(out / f"liquidator-ledger-{width}.png"), animations="disabled")
        assert not errors, errors
        print(f"PASS Estate Liquidator management offer, exact purchase, employee receipt and ledger at {width}px")
        page.close()
    browser.close()
