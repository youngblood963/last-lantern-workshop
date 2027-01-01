"""Fast, real-browser release smoke checks against the staged Pages tree."""
import argparse
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright, expect

parser = argparse.ArgumentParser()
parser.add_argument('site', type=Path)
parser.add_argument('games', nargs='*')
parser.add_argument('--project-only', action='store_true')
args = parser.parse_args()
site = args.site.resolve()
server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(site)))
Thread(target=server.serve_forever,daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}'
pages = {'mbn':'/my-beautiful-nightmares/devtest/', 'route127':'/route127/playtest/',
         'neon':'/neon-in-the-snow/devtest/', 'chess':'/combat-chess/play/',
         'veiled':'/veiled-moon/', 'metalkeep':'/metalkeep/', 'lantern':'/lantern/',
         'tnwl':'/tnwl-review-693afcc6ba.html'}
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--no-sandbox'])
        if not args.project_only:
            for width,height in [(1440,900),(390,844)]:
                page=browser.new_page(viewport={'width':width,'height':height},has_touch=width==390,is_mobile=width==390)
                response=page.goto(origin+'/',wait_until='domcontentloaded')
                assert response.ok
                assert page.locator('body').is_visible()
                assert page.locator('a[href*="/combat-chess/devtest/"]').count()==0
                for href in page.locator('a[href]').evaluate_all('a=>a.map(e=>e.href)'):
                    parsed=urlsplit(href)
                    if parsed.netloc != urlsplit(origin).netloc: continue
                    path=site/unquote(parsed.path).lstrip('/')
                    assert path.is_file() or (path/'index.html').is_file(), f'Broken home link: {href}'
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'Home page horizontally overflows'
                # Shared public navigation is a website responsibility, not a game regression.
                nav=page.locator('nav.workshop-nav-v3')
                assert nav.locator(':scope > a').all_inner_texts()==[
                    'My Beautiful Nightmares','Cogs & Coin','Route 127','About','Support']
                development=nav.locator('details:has(a[href="/neon-in-the-snow/"])')
                more=nav.locator('details:has(a[href="/combat-chess/"])')
                assert development.locator('summary').text_content().strip()=='In Development'
                assert more.locator('summary').text_content().strip()=='More'
                assert development.locator('a').evaluate_all("(links) => links.map(a => a.getAttribute('href'))")==['/neon-in-the-snow/','/the-names-we-lost.html']
                assert more.locator('a').evaluate_all("(links) => links.map(a => a.getAttribute('href'))")==['/lunas-game/','/combat-chess/','/metalkeep/','/veiled-moon/showcase.html']
                def open_menu(menu):
                    summary=menu.locator('summary')
                    summary.tap() if width==390 else summary.click()
                open_menu(development)
                assert development.locator('a[href="/neon-in-the-snow/"]').is_visible()
                open_menu(more)
                expect(development.locator('a[href="/neon-in-the-snow/"]')).to_be_hidden()
                assert more.locator('a[href="/combat-chess/"]').is_visible()
                assert more.locator('a[href="/lunas-game/"]').is_visible()
                open_menu(more)
                expect(more.locator('a[href="/combat-chess/"]')).to_be_hidden()
                assert nav.locator(':scope > a[href="/lunas-game/"]').count()==0
                # The Creator P is the sole developer shortcut on public landing pages.
                # MBN deliberately keeps its published /devtest/ game URL.
                development_paths={'/route127/devtest', '/neon-in-the-snow/devtest',
                                   '/combat-chess/devtest', '/lunas-game/adventure-lab', '/brass-broker/devtest',
                                   '/tnwl-review-693afcc6ba.html', '/tnwl-review-693afcc6ba'}
                for landing in ('/','/route127/','/neon-in-the-snow/','/the-names-we-lost.html',
                                '/my-beautiful-nightmares/','/brass-broker/','/lunas-game/','/combat-chess/',
                                '/metalkeep/','/veiled-moon/showcase.html','/about.html'):
                    assert page.goto(origin+landing,wait_until='domcontentloaded').ok, landing
                    destinations=page.locator('a[href]').evaluate_all('(links)=>links.map(a=>a.href)')
                    for href in destinations:
                        parsed=urlsplit(href)
                        if parsed.netloc != urlsplit(origin).netloc: continue
                        path=unquote(parsed.path).rstrip('/')
                        assert not any(path==dev or path.startswith(dev+'/') for dev in development_paths), f'Redundant developer link on {landing}'
                    if landing=='/':
                        assert page.locator('a.lantern-secret[href="lantern/"]').count()==1
                # Cogs & Coin public launch and separate protected DEVTEST.
                assert page.goto(origin+'/brass-broker/',wait_until='domcontentloaded').ok
                expect(page.get_by_role('heading',name='Cogs & Coin',exact=True)).to_be_visible()
                assert '™' not in page.title()
                assert '™' not in page.locator('nav a[href="/brass-broker/"]').inner_text()
                assert page.locator('nav a[aria-current="page"]').get_attribute('href')=='/brass-broker/'
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'Cogs showcase horizontally overflows'
                assert page.locator('main img').count()==7
                assert page.locator('main img').evaluate_all(
                    "async imgs => { await Promise.all(imgs.map(img => { img.loading='eager'; return img.decode(); })); return imgs.every(img => img.naturalWidth > 0); }")
                logo=page.locator('.cogs-hero h1 img').bounding_box()
                assert logo and abs((logo['x']+logo['width']/2)-width/2)<3, 'Cogs hero logo is not centered'
                assert 'in development' not in page.locator('main').inner_text().lower()
                page.locator('a[href="#the-game"]').click()
                expect(page.locator('#the-game')).to_be_in_viewport()
                # Public game must launch without a development-path dependency.
                protected_requests=[]
                game_errors=[]
                page.on('request',lambda req: protected_requests.append(req.url) if '/brass-broker/devtest/' in urlsplit(req.url).path else None)
                page.on('pageerror',lambda err:game_errors.append(str(err)))
                assert page.get_by_role('link',name='Play Now',exact=True).count()==2
                page.get_by_role('link',name='Play Now',exact=True).first.click()
                page.wait_for_url('**/brass-broker/play/')
                expect(page.locator('#start-screen')).to_be_visible()
                assert page.locator('#new-game').is_enabled()
                assert page.locator('#continue-game').is_disabled()
                page.locator('#new-game').click()
                for label in ('Continue to your apartment','Read the Gazette','Review the opportunity','Accept acquisition'):
                    page.get_by_role('button',name=label,exact=True).click()
                expect(page.locator('#game-shell')).to_be_visible()
                assert page.evaluate("s.shop==='rusty-cog'&&s.cash===2000&&s.day===1")
                assert page.evaluate("CogsAudio.track==='Clockwork Alley'")
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
                raw=page.evaluate('localStorage.getItem(SAVE)')
                assert raw
                page.reload()
                expect(page.locator('#start-screen')).to_be_visible()
                assert page.locator('#continue-game').is_enabled()
                assert page.evaluate('localStorage.getItem(SAVE)')==raw
                page.locator('#continue-game').click()
                expect(page.locator('#game-shell')).to_be_visible()
                assert page.evaluate("s.cash===2000")
                assert not protected_requests,protected_requests
                assert not game_errors,game_errors
                print(f'{width}px: Cogs & Coin showcase, public play, opening acquisition and saved Continue passed')
                # The archived prototype is not part of the deployed site. Only its
                # old entry address survives, as a redirect to the public landing page.
                retired=site/'lunas-game/devtest'
                assert sorted(p.relative_to(retired).as_posix() for p in retired.rglob('*') if p.is_file())==['index.html']
                assert page.goto(origin+'/support.html',wait_until='domcontentloaded').ok
                assert page.locator('a[href*="/lunas-game/devtest/"]').count()==0
                assert page.locator('footer').inner_text()=='© 2026 Last Lantern Workshop™'
                assert page.locator('a[href="/lunas-game/adventure-lab/"]').count()==0
                assert page.locator('a[href*="/brass-broker/devtest"]').count()==0
                entrance=page.locator('.eyebrow a[href="/creator.html"]')
                assert entrance.count()==1 and entrance.inner_text().lower()=='p'
                entrance.click()
                page.wait_for_url('**/creator.html')
                assert page.locator('h1').inner_text()=='Creator’s Workshop'
                assert 'noindex' in page.locator('meta[name="robots"]').get_attribute('content')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
                select=page.locator('#project')
                launch=page.locator('#launch')
                assert launch.is_disabled()
                options=select.locator('option:not([disabled])').evaluate_all('(items)=>items.map(item=>item.value)')
                assert options==['/neon-in-the-snow/devtest/', '/tnwl-review-693afcc6ba.html',
                                 '/route127/devtest/?cloud=1', '/lunas-game/adventure-lab/', '/brass-broker/devtest/']
                for target in options:
                    path=site/urlsplit(target).path.lstrip('/')
                    assert path.is_file() or (path/'index.html').is_file(), f'Broken creator destination: {target}'
                # Inject an unapproved option, including a forced form submission.
                blocked_target = '/__launcher_regression_target__'
                select.evaluate('(element, target) => element.add(new Option("Unapproved", target))', blocked_target)
                select.select_option(blocked_target)
                assert launch.is_disabled()
                requests = []
                def reject_navigation(route):
                    requests.append(route.request.url)
                    route.fulfill(status=200, body='Unexpected navigation')
                page.route('**' + blocked_target, reject_navigation)
                page.locator('#launcher').dispatch_event('submit')
                page.wait_for_timeout(100)
                assert not requests and page.url.endswith('/creator.html')
                page.unroute('**' + blocked_target)
                select.select_option('/brass-broker/devtest/')
                assert launch.is_enabled()
                # Validate launcher targets and enabled action without entering any game.
                assert all(options)
                # Exercise the actual launcher navigation with a tiny test
                # response, not an unrelated game's initialization.
                page.route('**/brass-broker/devtest/', lambda route: route.fulfill(status=200,body='Launcher destination'))
                launch.click()
                page.wait_for_url('**/brass-broker/devtest/')
                page.unroute('**/brass-broker/devtest/')
                print(f'{width}px: Creator entrance, responsive launcher and all development destination files passed')
                # This archived URL is a website redirect, not a gameplay test.
                page.goto(origin+'/lunas-game/devtest/',wait_until='commit')
                page.wait_for_url('**/lunas-game/')
                assert page.locator('h1').inner_text().replace('\n',' ')=='The World Between Words'
                assert page.locator('a.words-play').get_attribute('href')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
                page.close()
        for game in args.games:
            page=browser.new_page(viewport={'width':1440,'height':900})
            errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            response=page.goto(origin+pages[game],wait_until='domcontentloaded')
            assert response.ok and page.locator('body').is_visible(), game
            if game=='tnwl':
                expect(page.get_by_role('heading',name='The Names We Lost')).to_be_visible()
                expect(page.locator('#reviewToggle')).to_be_visible()
            elif game=='veiled':
                expect(page.locator('[data-action="begin"]')).to_be_visible()
            elif game=='lantern':
                expect(page.locator('#game')).to_be_visible()
            elif game=='metalkeep':
                expect(page.locator('h1')).to_contain_text('Metal')
            assert not errors,(game,errors)
            page.close()
        browser.close()
finally:
    server.shutdown()
print('Website viewport and link checks; selected game entry points passed:', args.games)

