"""Render and exercise the interface at desktop, portrait, and landscape sizes."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright, expect

URL = os.getenv('MBN_TEST_URL', 'http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
VIEWPORTS = (
    ('desktop', 1440, 1000, 64),
    ('portrait', 390, 844, 56),
    ('landscape', 844, 390, 60),
)


def finish_dialogue(page):
    while page.locator('.bubble').count():
        advance_bubble(page.locator('.bubble'))


def go(page, name):
    link = page.get_by_role('button', name=f'Go to {name}', exact=True)
    assert link.count() == 1
    link.click()
    assert page.locator('#room').inner_text() == name


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None, args=['--no-sandbox'])
    for label, width, height, minimum_control in VIEWPORTS:
        mobile = label != 'desktop'
        page = browser.new_page(
            viewport={'width': width, 'height': height},
            device_scale_factor=1,
            has_touch=mobile,
            is_mobile=mobile,
            reduced_motion='reduce',
        )
        errors = []
        page.on('pageerror', lambda error, current=errors: current.append(str(error)))
        page.goto(URL, wait_until='networkidle')
        page.locator('#start').click()
        page.get_by_role('button',name='Skip Tutorial',exact=True).click()
        page.get_by_role('button',name='Continue to Next Chapter',exact=True).click()
        page.locator('#stage .bubble').wait_for(state='visible')

        assert 'Oh! You can see me.' in page.locator('.bubble').inner_text()
        assert page.locator('.exit-arrow, #stage .hotspot').count() == 0
        finish_dialogue(page)

        controls = page.locator('#cursors button, .rail-right button')
        measurements = controls.evaluate_all("""nodes => nodes.map(node => {
          const rect = node.getBoundingClientRect();
          const label = node.querySelector('span').getBoundingClientRect();
          const icon = node.querySelector('img,svg').getBoundingClientRect();
          return {width:rect.width,height:rect.height,labelFits:node.querySelector('span').scrollWidth <= node.querySelector('span').clientWidth + 1,
            iconCentered:Math.abs(icon.left + icon.width/2 - (rect.left + rect.width/2)) < 2,
            labelCentered:Math.abs(label.left + label.width/2 - (rect.left + rect.width/2)) < 2};
        })""")
        assert len(measurements) == 7, measurements
        assert len({(round(item['width']),round(item['height'])) for item in measurements}) == 1, measurements
        assert min(item['width'] for item in measurements) >= minimum_control, (label, measurements)
        assert all(item['labelFits'] and item['iconCentered'] and item['labelCentered'] for item in measurements), (label, measurements)

        assert page.locator('#chapter-title').inner_text() == 'Chapter One — Things That Go Bump'
        assert page.locator('.rail-right button span').all_text_contents() == ['Inventory', 'Abilities', 'Sanctuary', 'Options']
        assert page.locator('#guide').inner_text() == 'Hint'
        stage = page.locator('#stage').bounding_box()
        configured_ratio = page.locator('#scene-layout').evaluate(
            "node => Number.parseFloat(getComputedStyle(node).getPropertyValue('--ratio'))")
        assert abs(stage['width'] / stage['height'] - configured_ratio) < .03, (label, stage, configured_ratio)
        if label == 'portrait':
            assert stage['width'] >= width - 40, ('portrait art should use the full scene width', stage)
        if label == 'landscape':
            assert stage['width'] >= width * .55, ('landscape art should not lose width to the larger rails', stage)
        for control in controls.all():
            box = control.bounding_box()
            assert (box['x'] + box['width'] <= stage['x'] + .5 or box['x'] >= stage['x'] + stage['width'] - .5
                    or box['y'] >= stage['y'] + stage['height'] - .5), (label, box, stage)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.evaluate('document.documentElement.scrollHeight <= innerHeight + 1')

        arrows = page.locator('.exit-arrow')
        assert arrows.count() == 2
        arrow_check = arrows.evaluate_all("""nodes => nodes.map(node => {
          const rect = node.getBoundingClientRect();
          const art = document.querySelector('.spectral-navigation-art[data-destination="'+node.dataset.target+'"]'); const glyph = art.querySelector('.exit-arrow-glyph').getBoundingClientRect();
          const style = getComputedStyle(node);
          return {width:rect.width,height:rect.height,glyphWidth:glyph.width,opacity:Number(art.dataset.opacity),
            bg:style.backgroundColor,border:style.borderWidth,title:node.getAttribute('title'),label:node.getAttribute('aria-label')};
        })""")
        assert all(a['width'] >= 44 and a['height'] >= 44 and a['glyphWidth'] >= 52
                   and a['bg'] == 'rgba(0, 0, 0, 0)' and a['border'] == '0px' and a['title'] is None for a in arrow_check), (label, arrow_check)

        assert all(a['opacity'] > 0 if mobile else a['opacity'] == 0 for a in arrow_check)
        if not mobile:
            arrow = arrows.first
            arrow.hover()
            expect(page.locator('.spectral-navigation-art[data-destination="'+arrow.get_attribute('data-target')+'"]')).to_have_attribute('data-opacity','65')
            page.mouse.move(0,0)
        assert page.locator('.hotspot[aria-label^="Go to "]').count() == 0

        # The portrait is always active, leaves the cursor mode alone, and keeps
        # a held item selected while delivering the existing contextual hint.
        hand = page.get_by_role('button', name='Hand', exact=True)
        assert hand.get_attribute('aria-pressed') == 'true'
        guide = page.get_by_role('button', name='Ask Lottie for a hint')
        assert guide.is_enabled()
        guide.click()
        assert page.locator('.bubble').inner_text().lower().find('forgotten things tend to end up downstairs') >= 0
        assert hand.get_attribute('aria-pressed') == 'true'
        finish_dialogue(page)
        mode = {'desktop':'Hand', 'portrait':'Talk', 'landscape':'Eye'}[label]
        control = page.get_by_role('button', name=mode, exact=True)
        control.click()
        assert control.get_attribute('aria-pressed') == 'true'
        assert page.locator('[data-target="lottie"]').count() == 0

        page.get_by_role('button', name='Eye', exact=True).click()
        scenery = page.get_by_role('button', name='Examine Street', exact=True)
        cursor = scenery.evaluate('node => getComputedStyle(node).cursor')
        assert 'cursor-eye.png' in cursor, (label, cursor)
        scenery.click()
        assert ('The night is unusually still. Moonlight glistens upon the empty street, and the houses stand silent. '
                'Something about the darkness feels strangely inviting.') in page.locator('.bubble').inner_text()
        finish_dialogue(page)
        hand.click()
        assert page.get_by_role('button', name='Examine Street', exact=True).count() == 0
        page.get_by_role('button', name='Eye', exact=True).click()
        go(page, "Lottie's Front Yard")
        assert page.get_by_role('button', name='Eye', exact=True).get_attribute('aria-pressed') == 'true'
        go(page, 'Living Room')
        go(page, 'Basement')
        page.get_by_role('button', name='Hand', exact=True).click()
        box = page.locator('[data-target="box"]')
        bounds_off = box.bounding_box()
        if not mobile:
            box.hover()
            assert page.locator('.interaction-lit').count() == 0
        page.get_by_role('button', name='Options', exact=True).click()
        page.get_by_role('checkbox', name='Interaction Highlights', exact=True).click()
        page.get_by_role('button', name='Close', exact=True).click()
        assert box.bounding_box() == bounds_off
        if not mobile:
            box.hover()
            expect(page.locator('.interaction-lit')).to_have_count(1)
            assert box.get_attribute('title') is None
            page.mouse.move(0,0)
            expect(page.locator('.interaction-lit')).to_have_count(0)
        else:
            assert page.locator('.interaction-lit').count() == 0
            # Touchscreen event delivery, not emulated mouse clicks, with assistance ON.
            page.get_by_role('button', name='Eye', exact=True).tap()
            page.locator('[data-target="box"]').tap()
            assert page.locator('.bubble').is_visible()
            assert page.locator('.interaction-lit').count() == 0
            finish_dialogue(page)
            page.get_by_role('button', name='Hand', exact=True).tap()
        page.get_by_role('button', name='Options', exact=True).click()
        page.get_by_role('checkbox', name='Interaction Highlights', exact=True).click()
        page.get_by_role('button', name='Close', exact=True).click()
        assert box.bounding_box() == bounds_off
        if mobile: box.tap()
        else: box.click()
        finish_dialogue(page)
        assert page.locator('.interaction-lit').count() == 0
        page.get_by_role('button', name='Inventory', exact=True).click()
        page.locator('[data-choice="music-left"]').click()
        page.get_by_role('button', name='Return to Scene', exact=True).click()
        assert page.get_by_role('button', name='Clear selection', exact=True).is_visible()
        page.get_by_role('button', name='Ask Lottie for a hint').click()
        assert page.locator('.bubble').is_visible()
        assert page.get_by_role('button', name='Clear selection', exact=True).is_visible()
        assert hand.get_attribute('aria-pressed') == 'true'
        finish_dialogue(page)

        # A bad use clears the selected item and opens scene dialogue. It does
        # not discard the item or write the error into the chapter header.
        page.locator('[data-target="box"]').click()
        assert page.locator(".bubble strong").inner_text() == "Lottie"
        assert page.locator(".bubble small").count() == 0
        assert not page.get_by_role('button', name='Clear selection', exact=True).is_visible()
        assert "doesn't work" not in page.locator('#status').inner_text()
        expect(page.locator(".bubble")).to_have_count(0,timeout=30000)
        page.get_by_role('button', name='Inventory', exact=True).click()
        assert page.locator('[data-choice="music-left"]').get_attribute('aria-pressed') == 'false'
        page.get_by_role('button', name='Return to Scene', exact=True).click()

        page.get_by_role('button', name='Options', exact=True).click()
        options = page.locator('.options-content')
        assert options.evaluate("""node => node.scrollWidth === node.clientWidth
                                  && (node.scrollHeight === node.clientHeight || node.clientHeight < 450)"""), label
        game_actions = options.get_by_role('navigation', name='Game options')
        assert game_actions.get_by_role('button').count() == 4
        assert game_actions.get_by_role('checkbox').count() == 5
        assert game_actions.get_by_role('slider').count() == 3
        assert game_actions.get_by_role('button',name='Achievements',exact=True).is_visible()
        highlight = game_actions.get_by_role('checkbox', name='Interaction Highlights', exact=True)
        assert not highlight.is_checked()
        assert not page.locator('html').evaluate("n=>n.classList.contains('interaction-highlights-on')")
        highlight.click()
        expect(game_actions.get_by_role('checkbox', name='Interaction Highlights', exact=True)).to_be_checked()
        assert page.evaluate("localStorage.getItem('llw-mbn-interaction-highlights')") == 'on'
        assert page.locator('html').evaluate("n=>n.classList.contains('interaction-highlights-on')")
        game_actions.get_by_role('checkbox', name='Interaction Highlights', exact=True).click()
        assert page.evaluate("localStorage.getItem('llw-mbn-interaction-highlights')") == 'off'
        assert not page.locator('html').evaluate("n=>n.classList.contains('interaction-highlights-on')")
        game_actions.get_by_role('checkbox', name='Music', exact=True).click()
        expect(game_actions.get_by_role('checkbox', name='Music', exact=True)).not_to_be_checked()
        assert page.evaluate("localStorage.getItem('llw-mbn-music-enabled')") == 'off'
        game_actions.get_by_role('checkbox', name='Music', exact=True).click()
        assert page.evaluate("localStorage.getItem('llw-mbn-music-enabled')") == 'on'
        assert options.get_by_role('button', name='Close').is_visible()
        game_actions.get_by_role('button', name='Save Game').click()
        assert page.locator('#panel-title').inner_text() == 'Save Game'
        page.get_by_role('button', name='Back to Options').click()
        assert options.is_visible()
        options.get_by_role('button', name='Close').click()

        page.get_by_role('button', name='Options', exact=True).click()
        page.get_by_role('checkbox', name='Interaction Highlights', exact=True).click()
        page.get_by_role('button', name='Close', exact=True).click()
        page.reload(wait_until='domcontentloaded')
        page.locator('#continue').click()
        page.get_by_role('button', name='Options', exact=True).click()
        expect(page.get_by_role('checkbox', name='Interaction Highlights', exact=True)).to_be_checked()
        page.get_by_role('checkbox', name='Interaction Highlights', exact=True).click()
        page.get_by_role('button', name='Close', exact=True).click()
        assert not errors, (label, errors)
        print(f'{label} {width}×{height}: controls, arrows, scene sizing, and direct hints verified.')
        page.close()
    browser.close()
