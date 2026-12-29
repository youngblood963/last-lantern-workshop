"""Private storybook smoke on a staged site only; never touches a real reader's storage."""
import argparse
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument('site', type=Path)
args = parser.parse_args()
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(args.site.resolve())))
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/reading/8f3ca47d9b6e/'
opened = 'llw-christmas:thirteenth-card:2026:opened:v1'
namespace = 'llw-gift:witch-of-wintermere:gift-2026:'
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--no-sandbox'])
        for width,height in [(1440,900),(768,1024)]:
            page = browser.new_page(viewport={'width':width,'height':height}, has_touch=width==768,
                                    reduced_motion='reduce')
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            # Reproduce the production access boundary without a real login.
            page.route('**/lunas-game/adventure-lab/**', lambda route: route.abort())
            assert page.goto(url, wait_until='domcontentloaded').ok
            expect(page.locator('#gw-skip')).to_be_visible()
            assert page.evaluate("(key)=>localStorage.getItem(key)", opened) is None
            page.locator('#gw-skip').click()
            expect(page.get_by_role('heading', name='The Thirteenth Card')).to_be_visible()
            assert page.evaluate("(key)=>localStorage.getItem(key)", opened) == 'yes'
            page.get_by_role('button', name='Begin Bedtime Story').click()
            expect(page.get_by_role('button', name='Play')).to_be_visible()
            page.get_by_text('Listening settings', exact=True).click()
            page.get_by_label('Sleep timer').select_option(label='15 minutes')
            page.get_by_label('Background atmosphere').select_option(label='Wintermere Strings')
            page.get_by_role('button', name='Play').click()
            expect(page.get_by_role('button', name='Pause')).to_be_visible()
            page.get_by_role('button', name='Pause').click()
            saved = page.evaluate("(prefix)=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>[k,localStorage.getItem(k)]))", namespace)
            assert saved and any(k.endswith('listening-preferences') for k in saved), saved
            page.reload(wait_until='domcontentloaded')
            expect(page.get_by_role('button', name='Continue Bedtime Story')).to_be_visible()
            expect(page.locator('#llw-wrap')).to_be_hidden()
            assert page.evaluate("(key)=>localStorage.getItem(key)", opened) == 'yes'
            assert page.evaluate("(keys)=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]))", list(saved)) == saved
            assert not errors, errors
            page.close()
            print(f'{width}px: private gift reveal, isolated runtime, listening controls and saved resume passed')
        browser.close()
finally:
    server.shutdown()
