from pathlib import Path
from playwright.sync_api import sync_playwright
import os, re, json
HERE=Path(__file__).resolve()
FILE=HERE.parents[1]/'index.html'
ARCHIVE=HERE.parents[3]/'docs/audio-archive/cogs-and-coin'
ROWS=json.loads((ARCHIVE/'soundtrack-manifest.json').read_text())
def setup_audio_routes(page):
    # Test the exact supplied bytes without requiring PRs to publish R2 objects.
    by_key={a['key']:a for a in ROWS}
    def handle(route):
        key=route.request.url.split('assets.lastlanternworkshop.com/',1)[1].split('?')[0]
        row=by_key.get(key)
        if not row:
            route.continue_();return
        data=(ARCHIVE/row['file']).read_bytes()
        match=re.fullmatch(r'bytes=(\d+)-(\d*)',route.request.headers.get('range',''))
        headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Cache-Control':'public, max-age=31536000, immutable'}
        if match:
            a=int(match[1]);b=min(len(data)-1,int(match[2]) if match[2] else len(data)-1)
            if a>=len(data):
                route.fulfill(status=416,headers={'Content-Range':f'bytes */{len(data)}'},body='');return
            headers['Content-Range']=f'bytes {a}-{b}/{len(data)}'
            route.fulfill(status=206,headers=headers,body=data[a:b+1])
        else:route.fulfill(status=200,headers=headers,body=data)
    page.route('https://assets.lastlanternworkshop.com/cogs-and-coin/audio/**',handle)
def enter_game(page):
    page.locator('#start-screen').wait_for(state='visible')
    if page.locator('#continue-game').is_enabled():
        page.locator('#continue-game').click()
    else:
        page.locator('#new-game').click()
        if page.locator('#new-game-confirm').is_visible():page.locator('#new-game-yes').click()
        for label in ('Continue to your apartment','Read the Gazette','Review the opportunity','Accept acquisition'):
            page.get_by_role('button',name=label,exact=True).click()
    page.locator('#game-shell').wait_for(state='visible')
def audio_wait(page,title):
    page.wait_for_function("""title=>window.CogsAudio.track===title&&CogsAudio.media?.dataset.cogsTrack===title&&!CogsAudio.media.paused&&CogsAudio.media.volume>0""",arg=title,timeout=12000)
def test_audio():
    with sync_playwright() as p:
        opts={}
        if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
        browser=p.chromium.launch(**opts)
        for width,height in ((1440,900),(390,844)):
            page=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
            setup_audio_routes(page);errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(FILE.as_uri())
            assert page.locator('#start-screen').is_visible() and page.locator('#continue-game').is_disabled()
            assert page.evaluate("localStorage.getItem(SAVE)===null")
            page.get_by_role('button',name='Options',exact=True).click()
            audio_wait(page,'The Curious Collector')
            assert page.evaluate("CogsAudio.media.loop&&Math.abs(CogsAudio.media.volume-.3)<.01")
            assert page.locator('#sound-master').is_checked() and page.locator('#music-volume').input_value()=='30' and page.locator('#effects-volume').input_value()=='60'
            page.locator('#audio-close').click()
            enter_game(page);audio_wait(page,'Clockwork Alley')
            page.evaluate('window._shopMusic=CogsAudio.media')
            page.evaluate('()=>{s.visit=sellerQuote(person(),makeInstance(lookup("watch")));s.phase="buy";render();pass();render()}')
            page.wait_for_timeout(250)
            assert page.evaluate('CogsAudio.media===window._shopMusic&&CogsAudio.media.currentTime>0')
            for ident in ('#journal-button','#backroom-button'):
                page.locator(ident).click()
                assert page.evaluate('CogsAudio.media===window._shopMusic')
                page.locator('#dialog-close').click()
            page.locator('#game-shell [data-audio-options]').first.click()
            page.locator('#music-volume').evaluate("(e)=>{e.value=42;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            page.locator('#effects-volume').evaluate("(e)=>{e.value=23;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            assert page.evaluate("Math.abs(CogsAudio.media.volume-.42)<.01&&Math.abs(document.getElementById('brand-motion').volume-.23)<.01")
            page.locator('#sound-master').uncheck()
            assert page.evaluate("CogsAudio.media.paused&&CogsAudio.media.muted&&document.getElementById('brand-motion').muted")
            page.locator('#sound-master').check()
            audio_wait(page,'Clockwork Alley')
            assert page.evaluate("CogsAudio.preferences.music===42&&CogsAudio.preferences.effects===23")
            page.locator('#audio-close').click()
            # Seek near the actual MP3 end, confirm same looping instance restarts.
            page.evaluate("()=>{const m=CogsAudio.media;m.currentTime=m.duration-.25}")
            page.wait_for_function("CogsAudio.media.currentTime<3&&CogsAudio.media===window._shopMusic",timeout=10000)
            # Real relocation path, not direct soundtrack selection.
            page.evaluate("""()=>{s.cash=8500;s.xp=250;while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}render()}""")
            page.get_by_role('button',name='Accept & Relocate').click()
            audio_wait(page,'Antique Curiosities')
            assert page.evaluate("s.shop==='shop-2'&&CogsAudio.media!==window._shopMusic")
            page.evaluate('window._gearMusic=CogsAudio.media')
            page.locator('#workbench-button').click()
            assert page.evaluate('CogsAudio.media===window._gearMusic')
            # Options accessible above the existing modal; progress not modified.
            page.locator('#dialog [data-audio-options]').click()
            assert page.locator('#audio-dialog').is_visible()
            page.locator('#audio-close').click();assert page.locator('#dialog').is_visible();page.locator('#dialog-close').click()
            page.evaluate("window._gearMusic=CogsAudio.media;s.day=3;s.served=0;s.minute=480;openVisit();render()")
            assert page.get_by_role('button',name='Attend Auction').is_visible()
            page.get_by_role('button',name='Attend Auction').click()
            assert page.evaluate('CogsAudio.media===window._gearMusic')
            page.locator('#dialog-close').click()
            raw=page.evaluate('localStorage.getItem(SAVE)')
            page.reload();page.locator('#start-screen').wait_for()
            assert page.evaluate('CogsAudio.track')=='The Curious Collector'
            assert page.evaluate('localStorage.getItem(SAVE)')==raw
            assert page.locator('#continue-game').is_enabled()
            page.locator('#new-game').click();assert page.locator('#new-game-confirm').is_visible()
            page.locator('#new-game-no').click();assert page.evaluate('localStorage.getItem(SAVE)')==raw
            page.screenshot(path=f'/tmp/cogs-menu-{width}.png')
            enter_game(page);audio_wait(page,'Antique Curiosities')
            assert page.evaluate("s.shop==='shop-2'&&CogsAudio.preferences.music===42&&CogsAudio.preferences.effects===23")
            # Take the real Tier III relocation path and ensure subsequent renders do not restore Tier II music.
            page.evaluate("""()=>{s.cash=40000;s.xp=500;while(s.phase!=='closed'){if(s.phase==='buy')pass();else skipBuyer()}render()}""")
            page.get_by_role('button',name='Accept & Relocate').click()
            audio_wait(page,'The Gilded Vault')
            assert page.evaluate("s.shop==='shop-3'&&CogsAudio.media.loop&&Math.abs(CogsAudio.media.volume-.42)<.01")
            page.evaluate("window._crownMusic=CogsAudio.media;render()")
            page.wait_for_timeout(250)
            assert page.evaluate("CogsAudio.track==='The Gilded Vault'&&CogsAudio.media===window._crownMusic")
            page.evaluate("()=>{const m=CogsAudio.media;m.currentTime=m.duration-.25}")
            page.wait_for_function("CogsAudio.media.currentTime<3&&CogsAudio.media===window._crownMusic",timeout=10000)
            raw=page.evaluate('localStorage.getItem(SAVE)')
            page.reload();page.locator('#start-screen').wait_for()
            assert page.evaluate('CogsAudio.track')=='The Curious Collector'
            assert page.evaluate('localStorage.getItem(SAVE)')==raw
            enter_game(page);audio_wait(page,'The Gilded Vault')
            assert page.evaluate("s.shop==='shop-3'&&CogsAudio.preferences.music===42&&CogsAudio.preferences.effects===23")
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert not errors,errors
            print(f'PASS audio/menu {width}x{height}: exact supplied tracks, autoplay interaction, continuous transactions, journal/workbench/auction, loop, crossfade, master, independent persisted volumes, save confirmation and Continue')
            page.close()
        browser.close()
if __name__=='__main__':test_audio()

