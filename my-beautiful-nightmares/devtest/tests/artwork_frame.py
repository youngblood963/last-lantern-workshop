"""Check the frame paints outside its images at representative viewport sizes."""
from io import BytesIO
from math import isclose
import os

from PIL import Image, ImageChops
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright

url = os.getenv('MBN_TEST_URL', 'http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
hide_frames = '.title-art::after, #stage::after { visibility: hidden !important; }'


def check_frame(page, selector):
    frame = page.locator(selector)
    image = frame.locator('img').first
    image.evaluate('(im) => im.decode()')
    # Account for Chromium's fractional layout pixels when comparing the interior.
    inset = frame.evaluate("""frame => {
        const ornament = getComputedStyle(frame, '::after');
        return [parseFloat(ornament.inset), parseFloat(ornament.borderTopWidth)];
    }""")
    assert inset[0] < 0 and inset[1] + inset[0] < 1, inset
    box = image.bounding_box()
    ratio = image.evaluate('(im) => im.naturalWidth / im.naturalHeight')
    assert isclose(box['width'] / box['height'], ratio, rel_tol=.003), selector
    framed = Image.open(BytesIO(image.screenshot(animations='disabled'))).convert('RGB')
    style = page.add_style_tag(content=hide_frames)
    unframed = Image.open(BytesIO(image.screenshot(animations='disabled'))).convert('RGB')
    style.evaluate('(node) => node.remove()')
    difference = ImageChops.difference(framed,unframed)
    assert not difference.crop((1,1,framed.width-1,framed.height-1)).getbbox(), selector


def check_start_glow(page):
    page.emulate_media(reduced_motion='no-preference')
    start = page.locator('#start')
    timing = start.evaluate("""button => {
        const animation = button.getAnimations()[0];
        const {duration,iterations} = animation.effect.getTiming();
        return [duration,iterations === Infinity];
    }""")
    assert timing == [2500,True], timing
    sampled = start.evaluate("""button => {
        const animation = button.getAnimations()[0];
        animation.pause();
        return [0,625,1250,1875,2500].map(time => {
            animation.currentTime = time;
            const {x,y,width,height} = button.getBoundingClientRect();
            const {boxShadow} = getComputedStyle(button);
            return {boxShadow, x, y, width, height};
        });
    }""")
    assert sampled[0] == sampled[-1]
    assert sampled[0]['boxShadow'] != sampled[2]['boxShadow']
    assert sampled[1]['boxShadow'] == sampled[3]['boxShadow']
    assert len({(p['x'],p['y'],p['width'],p['height']) for p in sampled}) == 1
    for selector in ('#continue','#new-game'):
        assert page.locator(selector).evaluate("el => getComputedStyle(el).animationName") == 'none'
    page.emulate_media(reduced_motion='reduce')
    assert start.evaluate("el => getComputedStyle(el).animationName") == 'none'


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
    for width,height in ((1920,1080),(390,844),(844,390)):
        page = browser.new_page(viewport={'width':width,'height':height},
                                reduced_motion='reduce',has_touch=width == 390)
        page.goto(url)
        check_frame(page,'.title-art')
        check_start_glow(page)
        page.get_by_role('button',name='Start Game',exact=True).click()
        check_frame(page,'#stage')
        assert page.evaluate('document.documentElement.scrollHeight <= innerHeight + 1')
        while page.locator('.bubble').count():
            advance_bubble(page.locator('.bubble'))
        page.get_by_role("button",name="Go to Lottie's Front Yard",exact=True).and_(page.locator(".exit-arrow")).click()
        page.get_by_role("button",name="Go to Living Room",exact=True).and_(page.locator(".exit-arrow")).click()
        page.get_by_role("button",name="Go to Bedroom",exact=True).and_(page.locator(".exit-arrow")).click()
        check_frame(page,'#stage')
        assert page.evaluate('document.documentElement.scrollHeight <= innerHeight + 1')
        assert page.locator('.shelf-dolls').is_visible()
        # The pickup must still hit the position on the uncropped bedroom scene.
        page.locator('[data-target=flashlight]').click()
        assert page.locator('.bubble').is_visible()
        print(f'{width}×{height}: external frames and accessible 2.5-second START glow verified.')
        page.close()
