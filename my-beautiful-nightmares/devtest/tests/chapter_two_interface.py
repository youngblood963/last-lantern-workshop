"""Play Chapter Two in desktop and mobile landscape through the game controls."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
url = os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
out = Path(os.environ['MBN_SCREENSHOTS']) if os.getenv('MBN_SCREENSHOTS') else None
if out:
    out.mkdir(parents=True,exist_ok=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
    for size,mobile in [((1440,900),False),((844,390),True)]:
        page = browser.new_page(viewport=dict(zip(('width','height'),size)),has_touch=mobile,is_mobile=mobile)
        page.set_default_timeout(5500)
        errors = []
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(url)
        page.evaluate("""async () => {
          const {newGame,localKey} = await import('./world.mjs?v=chapter-two');
          const state = Object.assign(newGame(),{
            room:'street', inventory:['key','light'], acquired:['key','light'], found:['living-doll','monster-under-the-bed','mumbles'],
            story:{endingReady:true,endingOffered:true}, reduceMotion:false, finished:true
          });
          localStorage.setItem(localKey,JSON.stringify(state));
        }""")
        page.reload()
        def b(name): return page.get_by_role('button',name=name,exact=True)
        def hit(node):
            if mobile: node.tap()
            else: node.click()
        def done():
            expect(page.locator(".ability-animation")).to_have_count(0, timeout=7000)
            while page.locator('.bubble').count(): hit(page.locator('.bubble'))
        def photo(name):
            page.locator('.scene').evaluate('img => img.decode()')
            page.locator('#stage img').evaluate_all('imgs => Promise.all(imgs.map(i => i.decode()))')
            if out:
                page.screenshot(path=out/f'{size[0]}-{name}.jpg',quality=76)
        def action(id,choice=None,ability=False,photo_id=None):
            if choice:
                hit(b('Abilities' if ability else 'Inventory'))
                hit(page.locator(f'[data-choice="{choice}"]'))
                hit(b('Return to Scene'))
            hit(page.locator(f'[data-target="{id}"]'))
            if photo_id: photo(photo_id)
            done()
        def go(name,shot=None):
            hit(b(f'Go to {name}'))
            expect(page.locator('#room')).to_have_text(name)
            done()
            if shot: photo(shot)
        hit(b('Continue'))
        hit(b('Chapter One Complete'))
        hit(b('Next Chapter'))
        expect(page.locator('#chapter-title')).to_have_text('Chapter Two — Playing With Dead Things')
        photo('entrance')
        stage = page.locator('#stage').bounding_box()
        assert abs(stage['width']/stage['height'] - 1672/941) < .03
        toe = page.locator('#stage [data-target="toe"]')
        toe_position = toe.get_attribute('style')
        expect(b('Go to Ravenwood Graveyard')).to_have_count(0)
        action('toy')
        action('gate','key')
        photo('entrance-open')
        expect(page.locator('.scene')).to_have_attribute('src','./art/cemetery-entrance-open.webp')
        page.reload()
        hit(b('Continue'))
        expect(page.locator('.scene')).to_have_attribute('src','./art/cemetery-entrance-open.webp')
        expect(page.locator('#stage [data-target="toy"]')).to_have_count(0)
        expect(toe).to_have_attribute('style',toe_position)
        go('Ravenwood Graveyard','yard')
        go('Werewolf’s Meadow','meadow-hidden')
        action('wolf','light' if mobile else 'toy',photo_id='wolf')
        if mobile:
            action('wolf','toy')
        go('Ravenwood Graveyard')
        go('Mausoleum','mausoleum')
        action('nightshade')
        action('dark-floor','light')
        action('cottage-key')
        go('Ravenwood Graveyard')
        go('Undertaker’s Cottage','porch')
        go('Behind the Cottage','rear')
        action('crowbar')
        go('Undertaker’s Cottage')
        action('cottage-door','cottage-key')
        action('porch','light')
        action('porch','mumbles' if mobile else 'living-doll',True)
        go('Inside the Cottage','interior')
        hit(b('Eye'))
        action('recipe')
        hit(b('Hand'))
        action('tonic')
        hit(b('Inventory'))
        hit(page.locator('[data-choice="shovel"]'))
        hit(b('Return to Scene'))
        hit(page.locator('[data-target="undertaker"]'))
        expect(page.locator('#panel-title')).to_have_text('Last Memory')
        hit(b('Close'))
        done()
        go('Undertaker’s Cottage')
        go('Ravenwood Graveyard')
        action('grave','monster-under-the-bed' if mobile else 'shovel',mobile)
        photo('casket')
        action('ointment')
        go('Ravenwood Graveyard')
        go('Mausoleum')
        action('coffin','crowbar',photo_id='zombie')
        go('Ravenwood Graveyard')
        go('Undertaker’s Cottage')
        go('Inside the Cottage')
        action('undertaker','shovel',photo_id='undertaker')
        hit(b('Inventory'))
        for item in ('ointment','nightshade','tonic'): hit(page.locator(f'[data-choice="{item}"]'))
        expect(page.locator('[data-choice="treatment"]')).to_be_visible()
        hit(b('Return to Scene'))
        go('Undertaker’s Cottage')
        go('Ravenwood Graveyard')
        go('Werewolf’s Meadow')
        action('wolf','treatment',photo_id='wolf-treated')
        hit(b('Abilities'))
        hit(page.locator('[data-choice="werewolf"]'))
        hit(b('Return to Scene'))
        hit(page.locator('[data-target="hedge"]'))
        expect(page.locator('.ability-animation img')).to_be_visible()
        for step in range(3):
            page.wait_for_timeout(440)
            photo(f'razor-{step}')
        done()
        expect(page.locator('#panel-title')).to_have_text('CHAPTER TWO COMPLETE')
        expect(page.locator('#panel')).to_contain_text('3 of 4')
        hit(b('Continue Exploring'))
        photo('meadow-clear')
        assert not errors, errors
        page.reload()
        hit(b('Continue'))
        expect(page.locator('#room')).to_have_text('Werewolf’s Meadow')
        assert page.locator('.scene').get_attribute('src').endswith('meadow-cleared.webp')
        print(f'{size[0]} passed',flush=True)
        page.close()
