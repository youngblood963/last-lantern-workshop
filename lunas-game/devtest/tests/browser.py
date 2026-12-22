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
            # Isolated public release startup check: direct navigation, first trusted click,
            # no preceding gestures and no pre-existing storage.
            qa=browser.new_page(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch)
            assert qa.goto(origin+'/lunas-game/play/').ok
            assert qa.evaluate("localStorage.getItem('llw.wbw.music.v1')") is None
            assert not qa.locator('#continue').is_visible()
            assert qa.locator('#music-toggle').inner_text()=='Music On'
            assert qa.locator('#music-percent').inner_text()=='30%'
            assert qa.locator('#theme').evaluate('(a)=>a.volume===0.3 && !a.muted && a.paused')
            def qa_click(selector):
                target=qa.locator(selector)
                target.tap() if touch else target.click()
            qa_click('#new-game')
            qa.wait_for_function("(()=>{const a=document.getElementById('theme');return !a.paused && !a.muted && a.currentTime>0.15})()",timeout=25000)
            print(f'{label}: FRESH public New Game starts actual music at 30%; currentTime={qa.locator("#theme").evaluate("(a)=>a.currentTime"):.2f}s',flush=True)
            qa_click('#music-toggle')
            qa.locator('#music-volume').fill('67')
            assert qa.locator('#theme').evaluate('(a)=>a.muted && a.paused && Math.abs(a.volume-0.67)<0.001')
            qa.reload()
            assert qa.locator('#music-toggle').inner_text()=='Music Off'
            assert qa.locator('#music-percent').inner_text()=='67%'
            qa_click('#continue')
            assert qa.locator('#theme').evaluate('(a)=>a.muted && a.paused && a.currentTime===0')
            qa_click('#music-toggle')
            qa.wait_for_function("document.getElementById('theme').currentTime>0.15",timeout=25000)
            qa.reload()
            assert qa.locator('#music-toggle').inner_text()=='Music On'
            assert qa.locator('#music-percent').inner_text()=='67%'
            assert qa.locator('#theme').evaluate('(a)=>!a.muted && a.paused && Math.abs(a.volume-0.67)<0.001')
            qa_click('#continue')
            qa.wait_for_function("(()=>{const a=document.getElementById('theme');return !a.paused && a.currentTime>0.15})()",timeout=25000)
            print(f'{label}: PUBLIC OFF/67% and ON/67% survive reload; OFF stays silent, ON resumes after Continue',flush=True)
            qa.close()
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
            # Public landing and fixed-release play entry, without exposing DEVTEST in navigation.
            assert page.goto(origin+'/').ok
            click('.workshop-creations summary')
            click('nav a[href="/lunas-game/"]')
            page.wait_for_url('**/lunas-game/')
            assert page.locator('h1').inner_text().replace('\n',' ')=='The World Between Words'
            page.wait_for_function("document.querySelector('[data-wbw-cover]').getContext('2d').getImageData(480,300,1,1).data[3] > 0")
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'), 'Public landing horizontally overflows'
            click('a.words-play')
            page.wait_for_url('**/lunas-game/play/')
            assert page.locator('#new-game').is_visible()
            click('#new-game')
            assert page.locator('.object').count()==7
            click('#text-toggle')
            assert page.locator('#text-view').is_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
            page.evaluate('localStorage.clear()')
            print(f'{label}: public landing, illustrated cover, play button and Text View passed')
            assert page.goto(origin+'/support.html').ok
            assert page.locator('footer').inner_text()=='© 2026 Last Lantern Workshop™'
            hotspot=page.locator('footer a[href="/lunas-game/devtest/"]')
            assert hotspot.inner_text()=='2' and hotspot.count()==1
            assert page.locator('nav a[href="/lunas-game/"]').count()==1
            assert page.locator('nav a[href*="/lunas-game/devtest/"]').count()==0
            assert page.locator('nav a[href*="/lunas-game/adventure-lab/"]').count()==0
            click('footer a[href="/lunas-game/devtest/"]')
            page.wait_for_url('**/lunas-game/devtest/')
            assert 'noindex' in page.locator('meta[name="robots"]').get_attribute('content')
            def choose(name):
                target=page.get_by_role('button',name=name,exact=True)
                target.tap() if touch else target.click()
            page.on('dialog',lambda dialog:dialog.accept())
            choose('New Game')
            assert page.locator('.object').count()==7
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
            assert page.locator('#hint-box').is_hidden()
            def extract(word):choose('Extract '+word)
            def apply(word):choose('Apply '+word)
            def room(name):assert text('#location')==name
            def snap(name):
                if os.environ.get('LUNA_SCREENSHOTS'):
                    Path(os.environ['LUNA_SCREENSHOTS']).mkdir(parents=True,exist_ok=True)
                    page.screenshot(path=f"{os.environ['LUNA_SCREENSHOTS']}/{label}-{name}.png",full_page=True)
            room('The Forgotten Courtyard')
            snap('courtyard')
            inspect('gate');extract('LOCKED')
            assert 'lowered' in text('#object-description')
            inspect('guard');apply('LOCKED')
            assert 'stays safely' in text('#feedback')
            inspect('statue');extract('HEAVY')
            inspect('guard');extract('SLEEPING')
            assert 'two words' in text('#feedback')
            inspect('statue');choose('Try moving the statue')
            choose('Leave courtyard →')
            assert 'lifted' in text('#feedback')
            inspect('counterweight');apply('HEAVY')
            choose('Leave courtyard →')
            room('The Hall of Echoes');snap('hall')
            inspect('chime');extract('RINGING');inspect('bell');apply('RINGING')
            choose('Pass listening door →')
            assert 'clear ceremonial bell' in text('#feedback')
            inspect('bell');extract('MUFFLED');choose('Pass listening door →')
            room('The River of Unwritten Things');snap('river')
            inspect('boat');choose('Launch / Cross');assert 'FLOATING' in text('#feedback')
            inspect('buoy');extract('FLOATING');inspect('boat');apply('FLOATING')
            choose('Launch / Cross');assert 'WATERTIGHT' in text('#feedback')
            inspect('vessel');extract('WATERTIGHT');inspect('boat');apply('WATERTIGHT')
            choose('Launch / Cross')
            assert 'Far bank' in text('#side')
            page.reload();choose('Continue');assert 'Far bank' in text('#side')
            choose('Follow archive path →')
            room('The Archive of Quiet Things');snap('archive')
            inspect('plaque');extract('LEGIBLE');inspect('manuscript');apply('LEGIBLE')
            choose('Read manuscript');assert 'dark' in text('#feedback')
            inspect('crystal');extract('LUMINOUS');inspect('lamp');apply('LUMINOUS')
            inspect('manuscript');choose('Read manuscript')
            assert page.locator('#victory').is_visible();snap('ending')
            # Music is a single optional player started by the initial genuine click.
            assert page.locator('#theme').count()==1
            page.wait_for_function("document.getElementById('theme').readyState >= 2",timeout=25000)
            assert abs(page.locator('#theme').evaluate('(a)=>a.duration')-178.272)<1
            assert page.locator('#theme').evaluate('(a)=>!a.paused')
            assert page.locator('#theme').evaluate('(a)=>a.volume')==0.3
            choose('Music On');assert page.locator('#theme').evaluate('(a)=>a.paused && a.muted')
            page.locator('#music-volume').fill('67');assert text('#music-percent')=='67%'
            page.reload();choose('Continue');assert text('#music-toggle')=='Music Off' and text('#music-percent')=='67%'
            choose('Music Off');page.wait_for_function("!document.getElementById('theme').paused")
            choose('Continue to Chapter Two');room('The Glasshouse of Small Beginnings');snap('glasshouse')
            assert page.locator('#theme').evaluate('(a)=>!a.paused')
            inspect('bed');choose('Tend seedling');assert 'both' in text('#feedback')
            inspect('sunstone');extract('WARM');inspect('bed');apply('WARM');choose('Tend seedling');assert 'both' in text('#feedback')
            inspect('moss');extract('MOIST');inspect('bed');apply('MOIST');choose('Tend seedling')
            assert 'sturdy living vine' in text('#object-description')
            choose('↶ Undo');inspect('bed');assert 'seedling' in text('#object-description')
            inspect('bed');choose('Tend seedling');choose('Climb the trellis →');room('The Garden of Rain');snap('rain')
            inspect('path');choose('Cross stepping stones');assert 'unsafe' in text('#feedback')
            inspect('vessel');extract('WATERTIGHT');inspect('trough');apply('WATERTIGHT')
            inspect('stone');extract('POROUS');inspect('trough');apply('POROUS');assert 'conflict' in text('#feedback')
            inspect('basin');apply('POROUS');inspect('sluice');choose('Turn sluice lever')
            assert 'Dry path' in text('#side')
            inspect('path');choose('Cross stepping stones');assert 'Far side' in text('#side')
            page.reload();choose('Continue');assert 'Far side' in text('#side')
            inspect('ledge');choose('Return via maintenance ledge');inspect('sluice');choose('Turn sluice lever');assert 'Flooded path' in text('#side')
            choose('Turn sluice lever');inspect('path');choose('Cross stepping stones');choose('Enter mirror court →')
            room('The Garden of Mirrors');snap('mirrors')
            inspect('crystal');extract('LUMINOUS');inspect('lamp');apply('LUMINOUS')
            inspect('sample');extract('TRANSPARENT');inspect('shutter');apply('TRANSPARENT')
            inspect('plate');extract('REFLECTIVE');inspect('mirror');apply('REFLECTIVE')
            choose('Enter orchard →');assert 'beam' in text('#feedback')
            inspect('mirror');choose('Rotate mirror');assert 'Beam reaches receiver' in text('#side')
            choose('Enter orchard →');room('The Orchard of Lantern Moths');snap('orchard')
            inspect('blossom');choose('Observe / Tend orchard');assert 'need' in text('#feedback')
            inspect('herbs');extract('FRAGRANT');inspect('blossom');apply('FRAGRANT')
            inspect('pot');extract('BLOOMING');inspect('blossom');apply('BLOOMING')
            inspect('crystal');extract('LUMINOUS');inspect('lantern');apply('LUMINOUS')
            inspect('blossom');choose('Observe / Tend orchard');inspect('seed');choose('Reflect on seed')
            assert 'Chapter Two Complete' in text('#ending-title');snap('chapter-two-ending')
            page.reload();choose('Continue');assert 'Chapter Two Complete' in text('#ending-title')
            choose('Continue to Chapter Three');room('The Square of Missing Signs');snap('square')
            inspect('selector');choose('Operate keyed lock');assert 'closed' in text('#feedback')
            inspect('key');extract('KEY');inspect('directory');apply('KEY');assert 'Envelope — Post Office' in text('#object-description')
            inspect('selector');choose('Select Envelope');choose('Operate keyed lock');assert 'without KEY' in text('#feedback')
            inspect('directory');extract('KEY');inspect('key');apply('KEY');choose('Operate keyed lock')
            choose('Enter the Post Office →');room('The Post Office of Lost Letters');snap('post-office')
            inspect('dispatch');choose('Send letter');assert 'returned' in text('#feedback')
            inspect('clockkeeper');extract('FROM');inspect('mapmaker');apply('FROM');assert 'cannot designate' in text('#feedback')
            extract('TO');choose('FROM');apply('FROM');inspect('clockkeeper');choose('TO');apply('TO')
            inspect('dispatch');choose('Send letter');inspect('yard');choose('Operate postal-yard latch');choose('Enter the clock bridge →')
            room('The Bridge of Borrowed Time');snap('clock-bridge')
            inspect('sync');choose('Synchronize dials');assert 'fixed master' in text('#feedback')
            inspect('master');extract('FOLLOWING');inspect('service');extract('REFERENCE')
            inspect('master');apply('REFERENCE');inspect('service');choose('FOLLOWING');apply('FOLLOWING')
            inspect('sync');choose('Synchronize dials');assert '6:00' in text('#side')
            inspect('bridge');choose('Lower bridge');choose('Cross bridge');assert 'Far side' in text('#side')
            page.reload();choose('Continue');assert 'Far side' in text('#side');choose('Enter the Hall of Names →')
            room('The Hall of Names');snap('hall-of-names')
            inspect('frame');choose('Verify registration');assert 'legible' in text('#feedback')
            inspect('plaque');extract('LEGIBLE');inspect('register');apply('LEGIBLE')
            inspect('residentlabel');extract('RESIDENT');inspect('edda');apply('RESIDENT')
            inspect('homelabel');extract('HOME');inspect('bellhouse');apply('HOME')
            inspect('frame');choose('Verify registration');inspect('restored');choose('Read restored entry')
            assert 'Chapter Three Complete' in text('#ending-title');snap('chapter-three-ending')
            page.reload();choose('Continue');assert 'Chapter Three Complete' in text('#ending-title')
            choose('Continue to Chapter Four');room('The Gallery of the Single Exception');snap('exception-gallery')
            inspect('register');choose('Verify catalog');assert 'contradicts' in text('#feedback')
            inspect('exhibits');assert 'window 3 dark' in text('#object-description')
            inspect('lightclaim');extract('ALL');inspect('latchclaim');apply('ALL');assert 'Only one annotation' in text('#feedback')
            extract('SOME');inspect('lightclaim');apply('SOME');inspect('latchclaim');choose('ALL');apply('ALL')
            inspect('register');choose('Verify catalog');choose('Enter the witness room →');room('The Room of Two Honest Witnesses');snap('witness-room')
            inspect('seal');choose('Compare witnesses');assert 'time-indexed' in text('#feedback')
            inspect('viewer');choose('View earlier observation');assert 'stood open' in text('#object-description')
            page.reload();choose('Continue');inspect('viewer');assert 'stood open' in text('#object-description')
            choose('View present observation');assert 'door is closed' in text('#object-description')
            inspect('closedclaim');extract('THEN');inspect('openclaim');extract('NOW')
            inspect('closedclaim');apply('NOW');inspect('openclaim');choose('THEN');apply('THEN')
            inspect('seal');choose('Compare witnesses');choose('Enter the cabinet →');room('The Cabinet of the Unanswered Question');snap('cabinet')
            inspect('claimc');extract('TRUE');inspect('claima');extract('FALSE');choose('TRUE');apply('TRUE')
            inspect('claimb');extract('UNKNOWN');inspect('claimc');apply('UNKNOWN')
            inspect('claimb');choose('FALSE');apply('FALSE')
            inspect('ledger');choose('Verify evidence');assert 'available evidence' in text('#feedback')
            inspect('caseb');choose('Raise inspection shutter');assert 'empty' in text('#object-description')
            choose('Lower inspection shutter');assert 'record establishes' in text('#object-description')
            page.reload();choose('Continue');inspect('caseb');assert 'record establishes' in text('#object-description')
            inspect('ledger');choose('Verify evidence');choose('Enter the scriptorium →');room('The Scriptorium of the Impossible Sentence');snap('scriptorium')
            inspect('press');choose('Print edition');assert 'no consistent truth value' in text('#feedback')
            inspect('paradox');extract('ASSERTED');inspect('count');extract('QUOTED');choose('ASSERTED');apply('ASSERTED')
            inspect('paradox');choose('QUOTED');apply('QUOTED')
            inspect('press');choose('Print edition');inspect('edition');choose('Read bound edition')
            assert 'Chapter Four Complete' in text('#ending-title');snap('chapter-four-ending')
            page.reload();choose('Continue');assert 'Chapter Four Complete' in text('#ending-title')
            choose('Continue to Chapter Five');room('The Crossroads of Open Pages');snap('crossroads')
            assert page.locator('#reset').is_hidden() and 'Traveling Page' in text('#page-note')
            inspect('hubrelay');choose('Operate gate release');assert 'both inputs' in text('#feedback')
            inspect('hubcrystal');extract('LUMINOUS');inspect('hubplaque');extract('LEGIBLE')
            choose('← Return');room('The Scriptorium of the Impossible Sentence');assert '0 / 2' in text('#word-count')
            choose('Continue to Chapter Five');assert '2 / 2' in text('#word-count')
            page.reload();choose('Continue');assert '2 / 2' in text('#word-count')
            inspect('hubcrystal');choose('LUMINOUS');apply('LUMINOUS')
            inspect('hubplaque');choose('LEGIBLE');apply('LEGIBLE')
            choose('Tower path →');room('The Tower of Two Signals');snap('tower')
            inspect('towervessel');extract('WATERTIGHT');choose('← Return');choose('Canal path →');room('The Waterwheel of Returning Things');snap('waterwheel')
            inspect('millstone');extract('POROUS');inspect('millchime');extract('RINGING');assert 'two words' in text('#feedback')
            inspect('millfeed');choose('WATERTIGHT');apply('WATERTIGHT')
            inspect('millbasin');choose('POROUS');apply('POROUS')
            inspect('milllever');choose('Direct flow to wheel');inspect('millwheel');assert 'powers the crossroads' in text('#object-description')
            inspect('millchime');extract('RINGING');choose('← Return');inspect('hubrelay');assert 'Waterwheel power: active' in text('#object-description')
            choose('Operate gate release');assert 'tower signal inactive' in text('#feedback')
            inspect('hubcrystal');extract('LUMINOUS');choose('Tower path →')
            inspect('towerbeacon');choose('LUMINOUS');apply('LUMINOUS')
            inspect('towerbell');choose('RINGING');apply('RINGING');extract('MUFFLED')
            inspect('towerpractice');apply('MUFFLED');inspect('towershutter');choose('Open tower shutter')
            inspect('towernotice');assert 'Tower signal: active' in text('#object-description')
            choose('← Return');inspect('hubgate');choose('Operate gate release');assert 'catch' in text('#feedback')
            choose('Tower path →');inspect('towerbeacon');extract('LUMINOUS');choose('← Return')
            inspect('hubrelay');assert 'Tower signal: inactive' in text('#object-description')
            inspect('hubgate');assert 'stands open' in text('#object-description')
            inspect('hubplaque');extract('LEGIBLE');choose('Last Lantern →');room('The Last Lantern');snap('last-lantern')
            page.reload();choose('Continue');assert '2 / 2' in text('#word-count')
            inspect('lastmanuscript');choose('LEGIBLE');apply('LEGIBLE');choose('Read final manuscript');assert 'inward lantern light' in text('#feedback')
            inspect('lastlantern');choose('LUMINOUS');apply('LUMINOUS')
            inspect('lastlever');choose('Aim beam toward road');inspect('lastmanuscript');choose('Read final manuscript');assert 'inward lantern light' in text('#feedback')
            inspect('lastlever');choose('Aim beam toward desk');inspect('lastmanuscript');choose('Read final manuscript')
            assert 'A word is a door.' in text('#object-description')
            inspect('lastlever');choose('Aim beam toward road');inspect('lastarch');choose('Step into the world');assert 'open shutter' in text('#feedback')
            inspect('lastshutter');choose('Open outward shutter');inspect('lastarch');choose('Step into the world')
            assert 'The World Between Words — Complete' in text('#ending-title');snap('final-ending')
            page.reload();choose('Continue');assert 'The World Between Words — Complete' in text('#ending-title')
            choose('↶ Undo');assert page.locator('#victory').is_hidden();inspect('lastarch');choose('Step into the world')
            choose('Return to the world');choose('← Return');room('The Crossroads of Open Pages')
            choose('← Return');room('The Scriptorium of the Impossible Sentence')
            choose('Return to the world');choose('← Return');room('The Cabinet of the Unanswered Question')
            choose('← Return');room('The Room of Two Honest Witnesses');choose('← Return');room('The Gallery of the Single Exception')
            choose('← Return');room('The Hall of Names')
            choose('Return to the world');choose('← Return');room('The Bridge of Borrowed Time')
            inspect('winch');choose('Return via winch');choose('← Return');room('The Post Office of Lost Letters')
            choose('← Return');room('The Square of Missing Signs');choose('← Return');room('The Orchard of Lantern Moths')
            choose('Return to the world');choose('← Return');room('The Garden of Mirrors')
            choose('← Return');room('The Garden of Rain');assert 'Far side' in text('#side')
            inspect('ledge');choose('Return via maintenance ledge');choose('← Return');room('The Glasshouse of Small Beginnings')
            choose('← Return');room('The Archive of Quiet Things')

            page.reload();choose('Continue');assert page.locator('#victory').is_visible()
            choose('Return to the world');choose('← Return');inspect('boat');choose('Launch / Cross')
            assert 'Near bank' in text('#side');page.reload();choose('Continue')
            assert 'Near bank' in text('#side')
            choose('Menu');choose('New Game')
            # Second complete route via the ordinary keyboard text interface.
            page.locator('#text-toggle').focus();page.keyboard.press('Enter')
            assert page.locator('#text-view').is_visible()
            for command in [
                'extract statue HEAVY','move','apply counterweight HEAVY','extract gate LOCKED','forward',
                'extract bell MUFFLED','extract chime RINGING','apply bell RINGING','forward',
                'extract buoy FLOATING','extract vessel WATERTIGHT','apply boat FLOATING','apply boat WATERTIGHT','cross','forward',
                'extract crystal LUMINOUS','apply lamp LUMINOUS','read','extract plaque LEGIBLE','apply manuscript LEGIBLE','read'
            ]:
                page.locator('#command-input').focus()
                page.keyboard.press('Control+A')
                page.keyboard.type(command)
                page.keyboard.press('Enter')
            assert page.locator('#victory').is_visible()
            assert 'Chapter One complete' in text('#world-state')
            for command in [
                'forward','extract moss MOIST','apply bed MOIST','extract sunstone WARM','apply bed WARM','tend','forward',
                'extract stone POROUS','apply basin POROUS','extract vessel WATERTIGHT','apply trough WATERTIGHT','sluice','cross-path','forward',
                'extract plate REFLECTIVE','apply mirror REFLECTIVE','rotate','extract sample TRANSPARENT','apply shutter TRANSPARENT','extract crystal LUMINOUS','apply lamp LUMINOUS','forward',
                'extract pot BLOOMING','apply blossom BLOOMING','extract herbs FRAGRANT','apply blossom FRAGRANT','extract crystal LUMINOUS','apply lantern LUMINOUS','observe','inspect-seed'
            ]:
                page.locator('#command-input').focus()
                page.keyboard.press('Control+A')
                page.keyboard.type(command)
                page.keyboard.press('Enter')
                assert 'error' not in page.locator('#feedback').get_attribute('class'),(command,text('#feedback'))
            assert 'Chapter Two complete' in text('#world-state')
            assert 'Chapter Two Complete' in text('#ending-title')
            for command in [
                'forward','extract key KEY','apply directory KEY','select-envelope','extract directory KEY','apply key KEY','key-lock','forward',
                'extract mapmaker TO','extract clockkeeper FROM','apply clockkeeper TO','apply mapmaker FROM','send-letter','yard-latch','forward',
                'extract master FOLLOWING','extract service REFERENCE','apply master REFERENCE','apply service FOLLOWING','synchronize','bridge-toggle','cross-bridge','forward',
                'extract plaque LEGIBLE','apply register LEGIBLE','extract residentlabel RESIDENT','apply edda RESIDENT','extract homelabel HOME','apply bellhouse HOME','register-pair','read-entry'
            ]:
                page.locator('#command-input').focus()
                page.keyboard.press('Control+A')
                page.keyboard.type(command)
                page.keyboard.press('Enter')
                assert 'error' not in page.locator('#feedback').get_attribute('class'),(command,text('#feedback'))
            assert 'Chapter Three complete' in text('#world-state')
            assert 'Chapter Three Complete' in text('#ending-title')
            for command in [
                'forward','extract latchclaim SOME','extract lightclaim ALL','apply latchclaim ALL','apply lightclaim SOME','verify-catalog','forward',
                'view-then','extract openclaim NOW','extract closedclaim THEN','apply openclaim THEN','apply closedclaim NOW','compare-witnesses','forward',
                'inspect-shutter','extract claima FALSE','extract claimb UNKNOWN','apply claimb FALSE','extract claimc TRUE','apply claimc UNKNOWN','apply claima TRUE','verify-evidence','forward',
                'extract count QUOTED','extract paradox ASSERTED','apply paradox QUOTED','apply count ASSERTED','print-edition','read-edition'
            ]:
                page.locator('#command-input').focus()
                page.keyboard.press('Control+A')
                page.keyboard.type(command)
                page.keyboard.press('Enter')
                assert 'error' not in page.locator('#feedback').get_attribute('class'),(command,text('#feedback'))
            assert 'Chapter Four complete' in text('#world-state')
            assert 'Chapter Four Complete' in text('#ending-title')
            for command in [
                'forward','extract hubcrystal LUMINOUS','visit-tower','apply towerbeacon LUMINOUS','tower-shutter','extract towerbell MUFFLED','apply towerpractice MUFFLED','back',
                'visit-mill','extract millchime RINGING','back','visit-tower','apply towerbell RINGING','extract towervessel WATERTIGHT','back','visit-mill','apply millfeed WATERTIGHT',
                'extract millstone POROUS','apply millbasin POROUS','direct-flow','back','release-gate','visit-tower','extract towerbeacon LUMINOUS','back','extract hubplaque LEGIBLE','visit-lantern',
                'apply lastmanuscript LEGIBLE','apply lastlantern LUMINOUS','read-final','beam-direction','road-shutter','step-world'
            ]:
                page.locator('#command-input').focus()
                page.keyboard.press('Control+A')
                page.keyboard.type(command)
                page.keyboard.press('Enter')
                assert 'error' not in page.locator('#feedback').get_attribute('class'),(command,text('#feedback'))
            assert 'The World Between Words — Complete' in text('#world-state')
            assert 'The World Between Words — Complete' in text('#ending-title')
            assert page.locator('#victory').is_visible()
            assert page.locator('#theme').count()==1
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
            snap('text-ending')
            assert not errors,errors
            print(f'{label}: WBW twenty rooms, music, graphical and text/keyboard completion, invalid states, local save and reciprocal crossing passed')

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

