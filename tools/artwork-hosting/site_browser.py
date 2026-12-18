"""Fast, real-browser release smoke checks against the staged Pages tree."""
import argparse
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('site', type=Path)
parser.add_argument('games', nargs='*')
args = parser.parse_args()
site = args.site.resolve()
server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(site)))
Thread(target=server.serve_forever,daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}'
pages = {'mbn':'/my-beautiful-nightmares/devtest/', 'route127':'/route127/playtest/',
         'neon':'/neon-in-the-snow/devtest/', 'chess':'/combat-chess/play/',
         'veiled':'/veiled-moon/', 'metalkeep':'/metalkeep/', 'lantern':'/lantern/'}
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--no-sandbox'])
        for width,height in [(1440,900),(390,844)]:
            page=browser.new_page(viewport={'width':width,'height':height})
            response=page.goto(origin+'/',wait_until='domcontentloaded')
            assert response.ok
            assert page.locator('body').is_visible()
            for href in page.locator('a[href]').evaluate_all('a=>a.map(e=>e.href)'):
                parsed=urlsplit(href)
                if parsed.netloc != urlsplit(origin).netloc: continue
                path=site/unquote(parsed.path).lstrip('/')
                assert path.is_file() or (path/'index.html').is_file(), f'Broken home link: {href}'
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'Home page horizontally overflows'
            page.close()
        for game in args.games:
            page=browser.new_page(viewport={'width':1440,'height':900})
            response=page.goto(origin+pages[game],wait_until='domcontentloaded')
            assert response.ok and page.locator('body').is_visible(), game
            page.close()
        browser.close()
finally:
    server.shutdown()
print('Website viewport and link checks; selected game entry points passed:', args.games)
