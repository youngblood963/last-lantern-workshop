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
            page.close()
            print(f'{label}: hidden entrance, responsive layout, token transfers, invalid actions, undo/reset, hint progression, and both completion routes passed')
        browser.close()
finally:
    if server:server.shutdown()
