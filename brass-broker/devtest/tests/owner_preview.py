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
        # Expansion: every new sprite and matching photographed lot decodes in the actual engine.
        assert page.evaluate("""async()=>{for(const g of [...grandExpansionOrdinary,...grandExpansionRestorations]){const im=new Image();im.src='./merchandise-new/'+g.id+'.webp';await im.decode();if(im.naturalWidth!==512||im.naturalHeight!==512)return false}for(const g of grandExpansionAcquisitions){for(const path of ['estate-sprites','grand-expansion-photos']){const im=new Image();im.src='./rooms/'+path+'/'+g.id+'.webp';await im.decode();if(im.naturalWidth<1)return false}}return true}""")
        for item_id in ['antique_violoncello','concert_double_bass','gilded_grand_piano','historic_inn_sign','imperial_landscape','carousel_horse','rest_cartographer','rest_monarch_chess','rest_atlas_colossus','rest_empress_loom']:
            page.evaluate("""id=>{const g=lookup(id);if(g.restored){const q=restorationProjects.find(q=>q.id===id);for(const p of q.parts){if(!acquirePart(newPart(lookup(p)),lookup(p).lo))throw Error('component acquisition failed '+p)}if(!restoreCollectible(id))throw Error('restoration failed '+id);oversizedInspection(s.restoration.completed[id].item)}else oversizedInspection(makeInstance(g))}""",item_id)
            assert page.locator('.oversized-room .oversized-object').is_visible()
            if item_id in ['historic_inn_sign','imperial_landscape']:
                assert page.locator('.oversized-room .wall-mounted').count()==1
            if item_id=='gilded_grand_piano':
                assert page.locator('.oversized-room .oversized-object').evaluate("e=>e.style.height==='72%'&&e.style.bottom==='4%'")
            if item_id=='carousel_horse':
                assert page.locator('.oversized-room .display-pedestal').count()==1
            if (width==1440 and item_id in ['antique_violoncello','gilded_grand_piano','imperial_landscape','rest_atlas_colossus','rest_empress_loom']) or (width==390 and item_id in ['antique_violoncello','gilded_grand_piano','rest_atlas_colossus']):
                page.screenshot(path=str(out/f"expansion-{item_id}-{width}.png"),animations="disabled")
            page.locator('#dialog-close').click()
        for item_id,destination in [('grand_state_coach','garage'),('grand_landaulette','garage'),('grand_electric_carriage','garage'),('grand_steam_railcar','railway'),('grand_express_locomotive','railway'),('grand_steam_launch','harbor'),('grand_paddle_steamer','harbor'),('grand_aetherwing','hangar'),('grand_dragon_airship','hangar'),('grand_orchestrion','gallery')]:
            page.evaluate("""([id,dest])=>{for(const prior of [...estateItems(dest)])if(!returnHome(prior.uid))throw Error('return failed '+prior.id);const x=makeInstance(lookup(id));s.backroom.push(x);if(!moveHome(x.uid))throw Error('move failed '+id);if(!valid(s))throw Error('invalid estate '+id);homeEstateDialog(0,dest)}""",[item_id,destination])
            assert page.locator('.mansion-estate-room .estate-sprite').count()==1
            assert page.locator('.mansion-estate-room .estate-sprite img').evaluate("async img=>{await img.decode();return img.naturalWidth>0}")
            if item_id=='grand_express_locomotive':
                assert page.locator('.mansion-estate-room .estate-sprite').evaluate("e=>{const a=e.getBoundingClientRect(),b=e.parentElement.getBoundingClientRect();return Math.abs(a.width/b.width-.96)<.02&&a.left>=b.left&&a.right<=b.right&&e.style.bottom==='16%'}")
            if width==1440 or item_id in ['grand_express_locomotive','grand_dragon_airship']:
                page.screenshot(path=str(out/f"expansion-{item_id}-{width}.png"),animations="disabled")
        page.evaluate("""()=>{for(const g of grandCatalog)s.journal[g.id]={best:2};const i=journalPages().findIndex(p=>p.some(g=>g.id==='grand_express_locomotive'));journalDialog(i)}""")
        assert page.locator('.grand-journal-photo').count()==6
        page.screenshot(path=str(out/f"expansion-portfolio-{width}.png"),animations="disabled")
        page.locator('#dialog-close').click()
        page.evaluate("""()=>{for(let seed=1;seed<1000;seed++){let a=seed;random=()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296);s=fresh();s.shop='shop-3';s.day=4;s.cash=200000;Object.assign(s,newDaySchedule(s.shop,s.rep));openVisit();const auct=openAuction('timed');if(auct?.lots[0].catalogId==='grand_express_locomotive'){render(true);auctionDialog();return}}throw Error('could not seed locomotive lot')}""")
        assert page.get_by_text('Imperial Express Locomotive',exact=False).first.is_visible()
        assert page.evaluate("valid(s)")
        page.screenshot(path=str(out/f"expansion-auction-{width}.png"),animations="disabled")
        assert not errors, errors
        print(f"PASS expansion showroom, ten estate sprites, six-entry grand portfolio, auction and all new art at {width}px")
        # The wholesale route is exercised through real management controls, not a mockup.
        page.locator('#dialog-close').click()
        page.evaluate("""()=>{s=fresh();s.shop='shop-3';s.cash=25000;s.day=1;ensureEmpire();const e=s.empire;for(const d of businessDefs){const b=e.businesses[d.id];b.owner='player';b.status=d.id==='shop-3'?'managed':'idle';b.cash=b.openingCapital=10000;b.revenue=b.cost=b.expenses=b.allocated=b.withdrawn=0;b.employee=null;b.stock=[];b.backroom=[];b.favorites=[]}const staff=e.businesses['rusty-cog'];staff.status='operating';staff.employee={kind:'experienced',xp:300};staff.workingCapital=10000;ensureLiquidator();s.day=2;liquidatorOpening();Object.assign(s,newDaySchedule(s.shop,s.rep,null,s));openVisit();if(auctionInvitationPending())chooseAuctionInvitation('skip');render(true);businessesDialog()}""")
        page.get_by_role('button',name='Estate Liquidator · Delivery today').click()
        assert page.locator('#dialog-title').inner_text()=='Estate Liquidator'
        assert page.locator('.liquidator-item').count()==6
        assert page.get_by_text('Purchased by employee',exact=True).is_visible()
        assert page.evaluate("valid(s)")
        page.screenshot(path=str(out/f"liquidator-offer-{width}.png"),animations="disabled")
        page.get_by_role('button',name='Purchase · £2500',exact=True).click()
        assert page.evaluate("s.cash===22500&&s.stock.length===6&&s.served===0&&s.minute===480&&valid(s)")
        page.locator('#dialog-close').click()
        page.locator('#ledger-button').click()
        assert page.get_by_text('The Rusty Cog · Estate Liquidator:',exact=False).is_visible()
        page.screenshot(path=str(out/f"liquidator-ledger-{width}.png"),animations="disabled")
        assert not errors, errors
        print(f"PASS Estate Liquidator management offer, exact purchase, employee receipt and ledger at {width}px")
        page.close()
    browser.close()
