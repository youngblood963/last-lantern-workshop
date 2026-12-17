"""Exercise environmental one-shots through the real browser controls."""
import json
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright

URL = os.getenv('MBN_TEST_URL', 'http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
CAPTURE = """window.environmentPlays = [];
const nativePlay = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () {
  if (!this.src.includes('/audio/sfx/')) return nativePlay.call(this);
  window.environmentPlays.push({
    file: this.src.split('/').at(-1),
    animation: Boolean(document.querySelector('.ability-animation.playing')),
  });
  return Promise.resolve();
};"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None, args=['--no-sandbox'])
    for mobile in (False, True):
        context = browser.new_context(
            viewport={'width': 390 if mobile else 1350, 'height': 844 if mobile else 900},
            is_mobile=mobile, has_touch=mobile,
        )
        page = context.new_page()
        page.set_default_timeout(7000)
        page.add_init_script(CAPTURE)

        def button(name):
            return page.get_by_role('button', name=name, exact=True)

        def click(locator):
            locator.tap() if mobile else locator.click()

        def target(name):
            return page.locator(f'[data-target="{name}"]')

        def finish_dialogue():
            while page.locator('.bubble').count():
                advance_bubble(page.locator('.bubble'))

        def pick(id, menu='Inventory'):
            click(button(menu))
            click(page.locator(f'[data-choice="{id}"]'))
            if button('Return to Scene').is_visible():
                click(button('Return to Scene'))

        def sounds():
            return [x['file'] for x in page.evaluate('environmentPlays')]

        def start(room, chapter, inventory=(), found=(), story=None, muted=False,
                  reduce_motion=True):
            page.goto(URL, wait_until='domcontentloaded')
            state = dict(
                version=1, chapter=chapter, room=room, inventory=list(inventory),
                acquired=list(inventory), found=list(found), story=story or {}, hints={},
                shadow=0, knocks=0, door=False, intro=True, finished=False,
                dialogue=None, pending=None, reduceMotion=reduce_motion,
            )
            page.evaluate("""([state, muted]) => {
                localStorage.setItem('llw-mbn-saves-v1:auto', JSON.stringify({
                    version: 1, name: 'Test save', progress: state
                }));
                localStorage.setItem('llw-mbn-sound', muted ? 'off' : 'on');
            }""", [state, muted])
            page.reload(wait_until='domcontentloaded')
            click(button('Continue'))
            assert sounds() == []

        start('cemetery-entrance', 2, ['key', 'toy'])
        click(button('Eye'))
        if not mobile:
            target('gate').hover()
        click(target('gate'))
        finish_dialogue()
        assert sounds() == []
        click(button('Hand'))
        pick('toy')
        click(target('gate'))
        finish_dialogue()
        assert sounds() == []
        pick('key')
        click(target('gate'))
        assert sounds() == ['cemetery-gate.mp3']
        page.reload(wait_until='domcontentloaded')
        click(button('Continue'))
        finish_dialogue()
        assert sounds() == []
        click(button('Go to Ash Cemetery'))
        assert sounds() == []

        start('farm-basement', 4)
        click(button('Eye'))
        click(target('farm-window'))
        finish_dialogue()
        assert sounds() == []
        click(button('Hand'))
        click(target('farm-window'))
        assert sounds() == ['basement-window.mp3']
        finish_dialogue()
        click(target('farm-window'))
        finish_dialogue()
        assert sounds() == ['basement-window.mp3']

        start('farm-basement', 4, story={'farm': {'bonnetTaken': True}})
        click(target('farm-window'))
        assert sounds() == ['basement-window.mp3']
        start('farm-basement', 4, muted=True)
        click(target('farm-window'))
        assert sounds() == []

        start('living', 1, found=['living-doll'], reduce_motion=mobile)
        pick('living-doll', 'Abilities')
        click(target('couch'))
        page.wait_for_function("environmentPlays.length === 1")
        assert sounds() == ['doll-crawl.mp3']
        assert page.evaluate('environmentPlays[0].animation') == (not mobile)

        start('backyard', 1, found=['monster-under-the-bed'])
        pick('monster-under-the-bed', 'Abilities')
        click(target('soil'))
        assert sounds() == ['dig-earth.mp3']

        start('graveyard', 2, ['shovel'], story={'cemetery': {'memory': True}})
        pick('shovel')
        click(target('grave'))
        assert sounds() == ['dig-earth.mp3']

        start('sacristy', 3, ['sacristy-key'])
        click(target('sacristy-chest'))
        finish_dialogue()
        assert sounds() == []
        pick('sacristy-key')
        click(target('sacristy-chest'))
        assert sounds() == ['chest-open.mp3']

        page.evaluate('localStorage.clear()')
        page.reload(wait_until='domcontentloaded')
        click(button('Tutorial'))
        click(target('study-lottie'))
        finish_dialogue()
        click(button('Eye'))
        click(target('environment'))
        finish_dialogue()
        click(button('Hand'))
        click(target('chest-key'))
        finish_dialogue()
        click(button('Talk'))
        click(target('mumbles'))
        finish_dialogue()
        pick('chest-key')
        click(target('study-chest'))
        assert sounds() == ['chest-open.mp3']
        context.close()
        print(f'Environmental sound effects verified on {"mobile" if mobile else "desktop"}.', flush=True)
    browser.close()
