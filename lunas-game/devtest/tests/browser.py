"""Focused desktop and touch prototype checks. Accept a staged site directory or a live URL."""
import argparse, os
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser()
parser.add_argument('site')
args=parser.parse_args()
server=None
if args.site.startswith(('http://','https://')):
    origin=args.site.rstrip('/')
else:
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(args.site).resolve())))
    Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as pw:
        executable=os.environ.get('CHROMIUM_EXECUTABLE')
        browser=pw.chromium.launch(args=['--no-sandbox'],**({'executable_path':executable} if executable else {}))
        for label,width,height,touch in [('desktop',1440,900,False),('mobile',390,844,True)]:
            page=browser.new_page(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch)
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            def click(selector):
                target=page.locator(selector)
                target.tap() if touch else target.click()
            def text(selector):return page.locator(selector).inner_text()
            def inspect(id):click(f'[data-id="{id}"]')
            def extract(word):click(f'[data-extract="{word}"]')
            def runreset():click('#reset')
            assert page.goto(origin+'/support.html').ok
            assert page.locator('footer').inner_text()=='© 2026 Last Lantern Workshop™'
            hotspot=page.locator('footer a[href="/lunas-game/devtest/"]')
            assert hotspot.inner_text()=='2' and hotspot.count()==1
            assert page.locator('nav a[href*="lunas-game"]').count()==0
            click('footer a[href="/lunas-game/devtest/"]')
            page.wait_for_url('**/lunas-game/devtest/')
            assert 'noindex' in page.locator('meta[name="robots"]').get_attribute('content')
            assert page.locator('.object').count()==6
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
            assert page.locator('#hint-box').is_hidden()
            assert text('#word-count')=='0 words held'
            inspect('gate');extract('LOCKED')
            assert 'stands open' in text('#object-description')
            assert text('#word-count')=='1 word held'
            click('#exit')
            assert page.locator('#victory').is_hidden()
            inspect('guard');click('#apply')
            assert 'stays safely' in text('#feedback') and text('#word-count')=='1 word held'
            click('#undo')
            assert text('#word-count')=='0 words held'
            inspect('guard');extract('SLEEPING');assert 'awake' in text('#object-description')
            click('#apply');assert 'asleep' in text('#object-description')
            runreset()
            # Both routes, deliberately not logged to avoid spoilers.
            inspect('gate');extract('LOCKED');inspect('statue');extract('HEAVY');click('#move');inspect('gate');click('#exit')
            assert page.locator('#victory').is_visible();click('#undo');assert page.locator('#victory').is_hidden()
            runreset()
            inspect('gate');extract('LOCKED');inspect('crystal');extract('FLOATING');inspect('statue');click('#apply')
            assert 'hovers' in text('#object-description')
            inspect('gate');click('#exit');assert page.locator('#victory').is_visible()
            runreset();assert page.locator('#victory').is_hidden();assert text('#word-count')=='0 words held'
            click('#hint');first=text('#hint-text');click('#hint');assert text('#hint-text')!=first
            runreset();assert page.locator('#hint-box').is_hidden()
            if os.environ.get('LUNA_SCREENSHOTS'):
                page.screenshot(path=f"{os.environ['LUNA_SCREENSHOTS']}/{label}.png",full_page=True)
            assert not errors,errors

            # Separate interactive adventure engine prototype: test public reader on both viewports.
            assert page.goto(origin+'/support.html').ok
            hidden=page.locator('.eyebrow a[href="/lunas-game/adventure-lab/"]')
            assert hidden.inner_text().lower()=='p' and hidden.count()==1
            click('.eyebrow a[href="/lunas-game/adventure-lab/"]')
            page.wait_for_url('**/lunas-game/adventure-lab/')
            assert 'noindex' in page.locator('meta[name="robots"]').get_attribute('content')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
            def choose(name):
                target=page.get_by_role('button',name=name,exact=True)
                target.tap() if touch else target.click()
            choose('Begin Adventure')
            choose('Visit the keeper’s cottage')
            choose('Take the lantern and promise to help')
            assert 'lantern cuts' in text('.prose')
            choose('Go directly to the tower')
            assert page.get_by_role('button',name='Enter the dark room with your lantern').is_visible()
            choose('Climb to the lamp')
            page.reload()
            choose('Continue Adventure')
            choose('Focus the seaward beam')
            assert '1 / 3 endings discovered' in text('.records')
            choose('Play Again')
            choose('Follow the cliff path')
            choose('Go directly to the tower')
            choose('Climb to the lamp')
            assert page.get_by_role('button',name='Focus the seaward beam').count()==0
            choose('Turn the beam toward the village')
            assert '2 / 3 endings discovered' in text('.records')
            choose('Play Again')
            choose('Follow the cliff path')
            choose('Go directly to the tower')
            choose('Signal with the emergency bell')
            choose('Return to the coastal road')
            assert '3 / 3 endings discovered' in text('.records')
            page.locator('#packages').select_option('1')
            choose('Begin Adventure')
            choose('Answer the signal')
            assert '1 / 2 endings discovered' in text('.records')
            click('.audio-options summary')
            assert text('.audio-options button')=='ON'
            click('.audio-options button')
            assert text('.audio-options button')=='OFF'
            page.locator('input[aria-label="Music volume"]').fill('67')
            assert '67%' in text('.audio-options')
            page.reload()
            page.locator('#packages').select_option('1')
            choose('Continue Adventure')
            click('.audio-options summary')
            assert text('.audio-options button')=='OFF'
            assert '67%' in text('.audio-options')
            page.locator('#packages').select_option('0')
            assert '3 / 3 endings discovered' in text('.records')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
            assert not errors,errors
            print(f'{label}: adventure reader, conditional route, three endings, save/continue, second package, independent records, audio preferences and responsive width passed')
            page.close()
            print(f'{label}: hidden entrance, responsive layout, token transfers, invalid actions, undo/reset, hint progression, and both completion routes passed')
        browser.close()
finally:
    if server:server.shutdown()

# Bedtime controls and recorded-audio progression on the same staged site.
import subprocess, sys
subprocess.run([sys.executable, str(Path(__file__).with_name('bedtime_browser.py')), args.site], check=True)

