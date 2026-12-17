"""Verify the illustrated ability effects through real Chapter One interactions."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright, expect

url = os.getenv('MBN_TEST_URL', 'http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
with sync_playwright() as pw:
    proxy = {'proxy': {'server': os.environ['HTTPS_PROXY']}} if os.getenv('MBN_LIVE') else {}
    browser = pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None, args=['--no-sandbox'], **proxy)
    for width,height,mobile,reduce in [(1440,1000,False,False),(844,390,True,False),(844,390,True,True)]:
        for room,target,ability,effect,reward in [
            ('living','couch','living-doll','doll-crawl','battery'),
            ('backyard','soil','monster-under-the-bed','bed-dig','key'),
        ]:
            page = browser.new_page(viewport={'width':width,'height':height}, is_mobile=mobile, has_touch=mobile,
                                    reduced_motion='no-preference', ignore_https_errors=bool(proxy))
            page.set_default_timeout(25000)
            page.goto(url, wait_until='domcontentloaded')
            page.evaluate("""([room,ability,reduceMotion]) => localStorage.setItem('llw-mbn-chapter-one-v1',JSON.stringify({
              version:1,room,found:[ability],intro:true,inventory:[],acquired:[],story:{},hints:{},reduceMotion
            }))""",[room,ability,reduce])
            page.reload(wait_until='domcontentloaded')

            def button(name):
                return page.get_by_role('button',name=name,exact=True)

            def click(node):
                node.tap() if mobile else node.click()

            def use_ability():
                click(button('Abilities'))
                click(page.locator(f'[data-choice="{ability}"]'))
                click(button('Return to Scene'))
                click(page.locator(f'[data-target="{target}"]'))

            click(button('Continue'))
            scene = page.locator('.scene')
            scene.evaluate('img => img.decode()')
            bounds = scene.bounding_box()
            use_ability()
            sprite = page.locator(f'.ability-animation.{effect}')
            if not reduce:
                expect(sprite).to_have_class(f'sprite ability-animation {effect} playing',timeout=8000)
                assert sprite.locator('img').evaluate("img => img.complete && img.naturalWidth > 0 && img.src.includes('.gif')")
                expect(page.locator('.bubble')).to_have_count(0)
                assert scene.bounding_box() == bounds
                if mobile and reward == 'key':
                    page.reload(wait_until='domcontentloaded')
                    click(button('Continue'))
            expect(sprite).to_have_count(0,timeout=8000)
            expect(page.locator('.bubble')).to_be_visible()
            if reward == 'battery':
                advance_bubble(page.locator('.bubble'))
                use_ability()
                expect(sprite).to_have_count(0)
                expect(page.locator('#status')).to_contain_text('doesn’t seem to work')
            else:
                while page.locator('.bubble').count():
                    advance_bubble(page.locator('.bubble'))
                expect(button('Leave for the Cemetery')).to_be_visible()
            click(button('Inventory'))
            expect(page.locator(f'[data-choice="{reward}"]')).to_have_count(1)
            record = page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress")
            assert record['acquired'].count(reward) == 1
            page.close()
        print(f'{width}×{height}, reduced motion {reduce}: both abilities and rewards verified.')
    browser.close()
