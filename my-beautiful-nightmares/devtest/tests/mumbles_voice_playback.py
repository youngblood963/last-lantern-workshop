"""Verify the owner-supplied Mumbles recordings through actual tutorial interactions."""
import hashlib
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = os.getenv('MBN_TEST_URL', 'http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
R2 = 'https://assets.lastlanternworkshop.com/my-beautiful-nightmares/voice'
CLIPS = [
    ('My favorite bell broke. I miss its little ring. It always made the dark feel less quiet.',
     'eafe2597a5344da29f9b828be1033b8d218edf5d6e8aad67b4c22f5c72e20f71', 'mumbles-bell.mp3'),
    ('It rings again! Thank you. I can Shrink to fit into very small places. Would you like me to come along?',
     '37f94011388871294383b6c00da7c46e01e19797a955fa911c590d2590f95732', 'mumbles-recruit.mp3'),
    ('I found a key! Being very small is rather handy.',
     '1a35854dba64047f24eaf94bf2421e569d954c91f7a1db93f32facc12c12a9df', 'mumbles-study-key.mp3')
]
for _, sha, filename in CLIPS:
    archived = Path(__file__).resolve().parents[1] / 'art' / 'voices' / 'recovered' / filename
    assert hashlib.sha256(archived.read_bytes()).hexdigest() == sha, filename

def drain(page):
    for _ in range(12):
        bubble = page.locator('#stage .bubble')
        if not bubble.count():
            return
        bubble.press('Enter')
    raise AssertionError('tutorial dialogue did not finish')

def target(page, name):
    page.locator(f'#stage [data-target="{name}"]').click()

def choose(page, category, choice):
    page.get_by_role('button', name=category, exact=True).click()
    page.locator(f'[data-choice="{choice}"]').click()
    page.get_by_role('button', name='Return to Scene', exact=True).click()

def assert_voice(page, index):
    line, sha, filename = CLIPS[index]
    expect(page.locator('#stage .bubble strong')).to_have_text('Mumbles')
    expect(page.locator('#stage .bubble span')).to_have_text(line)
    url = f'{R2}/{sha}/{filename}'
    page.wait_for_function('(url) => window.mumblesVoiceEvents.some(e => e.url === url && e.duration > 0)', arg=url, timeout=20000)
    expect(page.locator('#stage .bubble span')).to_have_text(line)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,
                                 args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    for label, width, height, mobile in [('desktop', 1440, 900, False), ('mobile', 390, 844, True)]:
        context = browser.new_context(viewport={'width':width, 'height':height},
                                      has_touch=mobile, is_mobile=mobile, reduced_motion='reduce')
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.add_init_script("""localStorage.setItem('llw-mbn-voice','on');
            window.mumblesVoiceEvents=[];
            const play=HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play=function(...args) {
              const url=this.currentSrc || this.src;
              this.addEventListener('playing',()=>window.mumblesVoiceEvents.push({url,duration:this.duration}),{once:true});
              return play.apply(this,args);
            };""")
        page.goto(URL, wait_until='domcontentloaded')
        page.get_by_role('button', name='New Game', exact=True).click()
        page.get_by_role('button', name='Begin Adventure', exact=True).click()
        expect(page.locator('.bubble')).to_be_visible()
        drain(page)
        page.get_by_role('button',name='Eye',exact=True).click()
        page.locator('#stage [data-target="environment"]').click(position={'x':10,'y':10})
        drain(page)
        page.get_by_role('button',name='Hand',exact=True).click()
        target(page, 'chest-key')
        drain(page)
        page.get_by_role('button',name='Talk',exact=True).click()
        target(page, 'mumbles')
        assert_voice(page, 0)
        drain(page)
        choose(page, 'Inventory', 'chest-key')
        target(page, 'study-chest')
        drain(page)
        target(page, 'broken-bell')
        target(page, 'clapper')
        drain(page)
        page.get_by_role('button',name='Return',exact=True).click()
        page.get_by_role('button',name='Inventory',exact=True).click()
        page.locator('[data-choice="broken-bell"]').click()
        page.locator('[data-choice="clapper"]').click()
        drain(page)
        choose(page, 'Inventory', 'repaired-bell')
        target(page, 'mumbles')
        assert_voice(page, 1)
        drain(page)
        page.get_by_role('button',name='Sanctuary',exact=True).click()
        page.get_by_role('button',name='Mumbles',exact=True).click()
        page.get_by_role('button',name='Close',exact=True).click()
        drain(page)
        choose(page, 'Abilities', 'mumbles')
        target(page, 'study-opening')
        assert_voice(page, 2)
        drain(page)
        assert not errors, errors
        print(f'{label}: all three exact original Mumbles recordings decoded and played in matching tutorial dialogues',flush=True)
        context.close()
    browser.close()
