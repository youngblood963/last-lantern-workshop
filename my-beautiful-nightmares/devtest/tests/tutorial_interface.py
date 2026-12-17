"""Exercise the complete optional tutorial using the real sidebar and scene."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright, expect

url = os.getenv('MBN_TEST_URL', 'http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
with sync_playwright() as pw:
    proxy = {'proxy': {'server': os.environ['HTTPS_PROXY']}} if os.getenv('MBN_LIVE') else {}
    browser = pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None, args=['--no-sandbox'], **proxy)
    for mobile,size in [(False,(1440,1000)),(True,(844,390))]:
        page = browser.new_page(viewport={'width':size[0],'height':size[1]}, has_touch=mobile, is_mobile=mobile,
                                reduced_motion='reduce', ignore_https_errors=bool(proxy))
        page.set_default_timeout(14000)
        page.goto(url,wait_until='domcontentloaded')

        def click(node):
            node.tap() if mobile else node.click()

        def b(name):
            return page.get_by_role('button',name=name,exact=True)

        def target(id):
            click(page.locator(f'#stage [data-target="{id}"]'))

        def done():
            while page.locator('.bubble').count():
                advance_bubble(page.locator('.bubble'))

        def select(id,menu='Inventory',close=True):
            if not page.locator('#panel').is_visible():
                click(b(menu))
            click(page.locator(f'[data-choice="{id}"]'))
            if close and page.locator('#panel').is_visible():
                click(b('Return to Scene'))

        def inventory(*ids):
            click(b('Inventory'))
            assert set(page.locator('[data-choice]').evaluate_all('nodes => nodes.map(n=>n.dataset.choice)')) == set(ids)
            for asset in page.locator('[data-choice] img').all():
                asset.evaluate('img => img.decode()')
            click(b('Return to Scene'))

        click(b('Tutorial'))
        expect(page.locator('#chapter-title')).to_have_text('A Little Nightmare')
        assert page.evaluate('localStorage.length') == 0
        scene = page.locator('#stage .scene')
        assert scene.evaluate('async img => {await img.decode(); return img.naturalWidth === 1672 && img.naturalHeight === 941;}')
        page.locator('#stage img[src$="study-door-opening.webp"]').evaluate('img => img.decode()')
        assert page.locator('[data-target=study-opening]').count() == 0
        assert page.locator('#stage img[src*="item-study-key"]').count() == 0
        original = page.locator('#stage').bounding_box()
        assert abs(original['width']/original['height'] - 1672/941) < .003
        assert scene.evaluate('img => getComputedStyle(img).objectFit') == 'contain'
        click(b('Sanctuary'))
        expect(page.locator('.collection > img').first).to_have_attribute('src','./art/tea.webp')
        assert page.locator('.collection .mask polygon').count() == 6
        assert page.locator('.sanctuary-mumbles.unrecruited').count() == 1
        click(b('Close'))
        target('study-lottie')
        expect(page.locator('.bubble')).to_contain_text("You've never been inside a nightmare before? Hehehe... I'll show you around.")
        done()
        click(b('Eye'))
        backdrop = page.locator('[data-target=environment]')
        spot = backdrop.bounding_box()
        point = (spot['x'] + spot['width']*.53, spot['y'] + spot['height']*.18)
        page.touchscreen.tap(*point) if mobile else page.mouse.click(*point)
        expect(page.locator('.bubble')).to_contain_text('Moonlight spills')
        done()
        target('chest-key')
        expect(page.locator('.bubble')).to_contain_text('Pick Hand')
        done()
        click(b('Hand'))
        target('chest-key')
        done()
        inventory('chest-key')
        click(b('Talk'))
        target('mumbles')
        expect(page.locator('.bubble')).to_contain_text('My favorite bell broke')
        done()
        select('chest-key')
        target('study-chest')
        page.locator('#stage img[src$="study-chest-open.webp"]').evaluate('img => img.decode()')
        done()
        inventory()
        target('broken-bell')
        target('clapper')
        done()
        inventory('broken-bell','clapper')
        select('broken-bell',close=False)
        select('clapper')
        done()
        inventory('repaired-bell')
        select('repaired-bell')
        target('mumbles')
        done()
        inventory()
        click(b('Sanctuary'))
        click(b('Mumbles'))
        expect(page.locator('#panel')).to_contain_text('Shrink')
        click(b('Close'))
        done()
        page.locator('#stage img[src$="study-door-opening.webp"]').evaluate('img => img.decode()')
        expect(page.locator('#stage img[src$="mumbles.webp"], [data-target=mumbles]')).to_have_count(0)
        click(b('Abilities'))
        page.locator('[data-choice=mumbles] img').evaluate('img => img.decode()')
        select('mumbles','Abilities')
        target('study-opening')
        expect(page.locator('.mumbles-shrink')).to_have_count(1)
        assert page.locator('.mumbles-shrink').evaluate("el => getComputedStyle(el).animationName") == 'none'
        done()
        inventory('study-key')
        click(b('Ask Lottie for a hint'))
        expect(page.locator('.bubble')).to_contain_text('little key fits the door')
        done()
        select('study-key')
        target('study-door')
        expect(page.locator('.bubble')).to_contain_text('just tap the arrow')
        done()
        inventory()
        assert page.locator('#stage').bounding_box() == original
        exit_button = b('Exit the Study')
        if not mobile:
            exit_button.hover()
            assert exit_button.locator('span').evaluate('node => Number(getComputedStyle(node).opacity)') > 0
        click(exit_button)
        expect(page.locator('.bubble')).to_contain_text("That was fun! Ready for a REAL nightmare?")
        done()
        assert page.evaluate('Object.keys(localStorage)') == ['llw-mbn-mumbles-unlocked']
        click(b('Begin Adventure'))
        expect(page.locator('#room')).to_have_text('Street')
        expect(page.locator('.bubble')).to_contain_text('Oh! You can see me.')
        done()
        inventory()
        click(b('Abilities'))
        expect(page.locator('[data-choice=mumbles]')).to_have_text('Shrink')
        click(b('Close'))
        click(b('Sanctuary'))
        assert page.locator('.collection .mask polygon').count() == 6
        expect(b('Mumbles')).to_be_visible()
        assert page.locator('.sanctuary-mumbles.unrecruited').count() == 0
        click(b('Close'))
        click(b('Options'))
        click(b('Save Game'))
        click(b('Save to Slot 1'))
        page.get_by_label('Save name').fill('Before the tutorial')
        click(b('Save Game'))
        click(b('Close'))
        snapshot = page.evaluate('JSON.stringify(localStorage)')
        click(b('Eye'))
        click(b('Options'))
        click(b('Replay Tutorial'))
        expect(page.locator('#room')).to_have_text('The Study')
        target('study-lottie')
        click(b('Options'))
        assert b('Save Game').count() == 0
        click(b('Replay Tutorial'))
        expect(page.locator('.bubble')).to_have_count(0)
        click(b('Options'))
        click(b('Skip Tutorial'))
        expect(page.locator('#room')).to_have_text('Street')
        expect(b('Eye')).to_have_attribute('aria-pressed','true')
        assert page.evaluate('JSON.stringify(localStorage)') == snapshot
        click(b('Options'))
        click(b('Return to Title'))
        click(b('Tutorial'))
        click(b('Options'))
        click(b('Skip Tutorial'))
        expect(b('Continue')).to_be_visible()
        assert page.evaluate('JSON.stringify(localStorage)') == snapshot
        page.reload(wait_until='domcontentloaded')
        click(b('Continue'))
        click(b('Abilities'))
        assert page.locator('[data-choice=mumbles]').count() == 1
        click(b('Close'))
        click(b("Go to Lottie's Front Yard"))
        click(b('Go to Living Room'))
        select('mumbles','Abilities')
        target('couch')
        expect(page.locator('.bubble')).to_contain_text('I found your battery!')
        page.locator('.mumbles-couch img[src*="item-battery"]').evaluate('img => img.decode()')
        done()
        inventory('battery')
        select('mumbles','Abilities')
        target('couch')
        expect(page.locator('#status')).to_contain_text('doesn’t seem to work')
        inventory('battery')
        page.close()
        print(f'{size[0]}×{size[1]}: completed all lessons, verified portrait hints, replay, skipping, and save isolation.')
    browser.close()
