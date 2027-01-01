"""Short Cogs desktop/mobile UI and save-isolation gate (no economy simulation)."""
from pathlib import Path
from io import BytesIO
import os
import re
import subprocess
import sys
from PIL import Image
from playwright.sync_api import sync_playwright
from audio_browser import setup_audio_routes, close_showroom

ROOT = Path(__file__).resolve().parents[3]
FILE = ROOT / 'brass-broker/devtest/index.html'
BASE = sys.argv[1] if len(sys.argv) > 1 else ''
STAGED = Path(sys.argv[2]) if len(sys.argv)>2 else None
REDUCED = os.environ.get('COGS_CHECK_CHANGED_ART')=='1'
LABELS = ('Continue to your apartment', 'Read the Gazette',
          'Review the opportunity', 'Accept acquisition')

def changed_assets():
    if not BASE:
        return
    paths = subprocess.check_output(['git', 'diff', '--name-only', '--no-renames',
                                     '-z', BASE, 'HEAD'], cwd=ROOT).decode().split('\0')
    for path in paths:
        if not re.fullmatch(r'brass-broker/(?:button-art/|devtest/(?:interface/|rooms/))[-a-zA-Z0-9_/]+\.(?:png|webp|jpg|jpeg)', path):
            continue
        # A cosmetic replacement cannot silently change coordinates/aspect or
        # ship invalid artwork. Core releases may intentionally change sizes.
        if not (ROOT/path).is_file():
            continue
        old = subprocess.run(['git','show',f'{BASE}:{path}'],cwd=ROOT,capture_output=True)
        if old.returncode:
            continue
        with Image.open(BytesIO(old.stdout)) as previous, Image.open(ROOT/path) as current:
            assert current.size == previous.size, (path, current.size, previous.size)
            current.load()
        print('PASS changed raster',path)

def fits(page, game=False):
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    if game and page.viewport_size['width']<600:
        assert page.evaluate('document.documentElement.scrollHeight<=innerHeight+1')

def check(page, file):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    setup_audio_routes(page)
    page.goto(file.as_uri())
    start=page.locator('#start-screen')
    assert start.is_visible()
    assert page.locator('#continue-game').is_disabled()
    assert page.evaluate('localStorage.getItem(SAVE)===null')
    fits(page)
    for id in ('#new-game','#continue-game','#start-screen [data-audio-options]'):
        assert page.locator(id).is_visible()
    assert page.evaluate("""async()=>{const files=['../button-art/plaque.webp','../button-art/plaque-secondary.webp','../button-art/play-now.webp','rooms/opening-city.webp','rooms/rivals/apartment.webp','shop.png'];return (await Promise.all(files.map(async f=>{const i=new Image();i.src=f;await i.decode();return i.naturalWidth>0&&i.naturalHeight>0}))).every(Boolean)}""")
    page.locator('#new-game').click()
    for label in LABELS:
        assert page.locator('#opening-screen').is_visible()
        assert page.locator('#opening-panel button').count()==1
        button=page.get_by_role('button',name=label,exact=True)
        assert button.is_visible() and button.is_enabled()
        assert page.evaluate('localStorage.getItem(SAVE)===null'),label
        fits(page)
        button.click()
    assert page.locator('#game-shell').is_visible()
    assert page.evaluate('s.cash===2000&&s.rep===0&&s.day===1&&s.campaign.opening.acquisition===1000&&valid(s)')
    fits(page, game=True)
    assert page.locator('#saved').is_visible()
    assert page.locator('#brand-replay').is_visible()
    assert page.locator('.back').evaluate('(im)=>im.complete&&im.naturalWidth>0')
    # A randomly selected first seller may legitimately open an oversized showroom.
    # Dismiss it through normal UI before checking the Journal toolbar.
    close_showroom(page)
    page.locator('#journal-button').click()
    assert page.get_by_role('dialog').is_visible()
    page.get_by_role('button',name='Close',exact=True).click()
    raw=page.evaluate('localStorage.getItem(SAVE)')
    assert raw
    page.reload()
    assert page.locator('#continue-game').is_enabled()
    page.locator('#new-game').click()
    assert page.locator('#new-game-confirm').is_visible()
    page.locator('#new-game-no').click()
    assert page.evaluate('localStorage.getItem(SAVE)')==raw
    page.locator('#continue-game').click()
    assert page.locator('#game-shell').is_visible()
    assert page.evaluate('valid(s)&&s.cash===2000&&s.day===1')
    fits(page, game=True)
    assert not errors,errors

if __name__=='__main__':
    if REDUCED:
        changed_assets()
    with sync_playwright() as p:
        opts={}
        if os.environ.get('CHROMIUM_PATH'):
            opts['executable_path']=os.environ['CHROMIUM_PATH']
        browser=p.chromium.launch(**opts)
        for width,height in ((1440,900),(390,844)):
            page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
            page.set_default_timeout(10000)
            check(page, STAGED/'brass-broker/play/index.html' if REDUCED and STAGED else FILE)
            if REDUCED and STAGED:
                page.goto((STAGED/'brass-broker/index.html').as_uri())
                assert page.locator('.cogs-hero').is_visible()
                assert page.get_by_role('link',name='Play Now',exact=True).first.is_visible()
                assert page.get_by_role('link',name='Play Now',exact=True).first.get_attribute('href')=='/brass-broker/play/'
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.close()
            print(f'PASS presentation, forward-only introduction and save isolation {width}x{height}')
        browser.close()
