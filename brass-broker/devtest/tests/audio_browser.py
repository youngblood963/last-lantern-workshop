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
def close_showroom(page):
    # Opening a full-size antique inspection is a real modal; audio tests
    # must resolve it before interacting with the underlying trade controls.
    if page.locator('#dialog.oversized-inspection').is_visible():
        page.locator('#dialog-close').click()
        page.locator('#dialog').wait_for(state='hidden')

def resolve_opening(page, skip_auction=True):
    if page.evaluate('liquidatorPending()'):
        assert page.evaluate('liquidatorDecline(currentBusinessId())')
    if skip_auction and page.evaluate('auctionInvitationPending()'):
        assert page.evaluate("chooseAuctionInvitation('skip')")
    if page.evaluate('merchantPending()'):
        assert page.evaluate('chooseMerchant(false)')
    close_showroom(page)

def finish_business_day(page):
    resolve_opening(page)
    # A blocked customer action must fail immediately, not hang the runner.
    page.evaluate("""()=>{for(let guard=0;s.phase!=='closed';guard++){
        if(guard>=30)throw Error('Business day failed to advance');
        const before=s.served;
        if(s.phase==='buy')pass();else skipBuyer();
        if(s.phase!=='closed'&&s.served===before)throw Error('Customer visit did not advance');
    }render()}""")
    close_showroom(page)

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
            assert page.locator('#effects-enabled').is_checked()
            assert page.locator('#sound-master').is_checked() and page.locator('#music-volume').input_value()=='30' and page.locator('#effects-volume').input_value()=='60'
            page.locator('#audio-close').click()
            page.evaluate("""()=>{window._cues=[];const real=CogsAudio.effect;CogsAudio.effect=(...names)=>{_cues.push(...names);return real(...names)}}""")
            enter_game(page);audio_wait(page,'Clockwork Alley')
            resolve_opening(page)
            page.wait_for_function("_cues.filter(x=>x==='door').length===1", timeout=10000)
            page.wait_for_function("CogsAudio.cueMedia?.dataset.cogsCue==='door'&&CogsAudio.cueMedia.readyState>=2",timeout=10000)
            assert page.evaluate("Math.abs(CogsAudio.cueMedia.volume-.6)<.01")
            # Every new recorded cue must decode and use the existing effect controls.
            for cue in ('train','bulk-crate','page-turn','bank-coins','seal','footsteps','envelope','auction-crowd','tool-clink','backroom-door','item-place','signature'):
                page.evaluate('CogsAudio.stopCues()')
                assert page.evaluate("""name=>new Promise(resolve=>{
                    if(!CogsAudio.effect(name)){resolve(false);return}
                    const media=CogsAudio.cueMedia;
                    if(!media||media.dataset.cogsCue!==name){resolve(false);return}
                    const timer=setTimeout(()=>resolve(false),10000);
                    const ready=()=>{clearTimeout(timer);resolve(Math.abs(media.volume-.6)<.01&&media.readyState>=2)};
                    media.addEventListener('error',()=>{clearTimeout(timer);resolve(false)},{once:true});
                    if(media.readyState>=2)ready();else media.addEventListener('loadeddata',ready,{once:true});
                })""",cue),cue
            page.evaluate('CogsAudio.stopCues()')
            # Event tests use a temporary state snapshot, then restore the actual campaign.
            page.evaluate("""()=>{window._beforeSfx=structuredClone(s);CogsAudio.stopCues();_cues.length=0;render();render();pass()}""")
            close_showroom(page)
            assert page.evaluate("!_cues.includes('door')&&!_cues.includes('register')")
            assert page.evaluate("""()=>{s.cash=50000;s.visit=sellerQuote(person(),makeInstance(lookup('watch')));s.phase='buy';return buy(s.visit.ask)}""")
            assert page.evaluate("_cues.filter(x=>x==='register').length===1")
            assert page.evaluate("""()=>{const x=s.stock.at(-1);s.phase='market';s.visit={kind:'market',uid:x.uid,max:x.paid+20,opening:x.paid+20,attempts:0};return sell(x.paid+20)}""")
            assert page.evaluate("_cues.filter(x=>x==='register').length===2")
            assert page.evaluate("""()=>{const x=makeInstance(lookup('watch'));x.paid=100;s.stock.push(x);s.phase='market';s.visit={kind:'market',uid:x.uid,max:50,opening:50,attempts:0};return sell(50)}""")
            assert page.evaluate("_cues.filter(x=>x==='register').length===2")
            page.evaluate("""()=>{s=_beforeSfx;CogsAudio.stopCues();_cues.length=0;render(true)}""")
            page.evaluate('window._shopMusic=CogsAudio.media')
            page.evaluate('()=>{s.visit=sellerQuote(person(),makeInstance(lookup("watch")));s.phase="buy";render();pass();render()}')
            close_showroom(page)
            page.wait_for_timeout(250)
            assert page.evaluate('CogsAudio.media===window._shopMusic&&CogsAudio.media.currentTime>0')
            for ident in ('#journal-button','#backroom-button'):
                page.locator(ident).click()
                assert page.evaluate('CogsAudio.media===window._shopMusic')
                page.locator('#dialog-close').click()
            page.locator('#options-button').click();page.get_by_role('button',name='Audio settings',exact=True).click()
            page.locator('#music-volume').evaluate("(e)=>{e.value=42;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            page.locator('#effects-volume').evaluate("(e)=>{e.value=23;e.dispatchEvent(new Event('input',{bubbles:true}))}")
            assert page.evaluate("Math.abs(CogsAudio.media.volume-.42)<.01&&Math.abs(document.getElementById('brand-motion').volume-.23)<.01")
            page.locator('#effects-enabled').uncheck()
            assert page.evaluate("!CogsAudio.preferences.effectsEnabled&&CogsAudio.effect('register')===false&&CogsAudio.cueMedia===null&&!CogsAudio.media.paused&&document.getElementById('brand-motion').muted")
            page.locator('#effects-enabled').check()
            assert page.evaluate("CogsAudio.preferences.effectsEnabled&&CogsAudio.effect('outbid')")
            page.wait_for_function("CogsAudio.cueMedia?.dataset.cogsCue==='outbid'&&CogsAudio.cueMedia.readyState>=2")
            page.wait_for_function("!CogsAudio.cueMedia")
            assert page.evaluate("CogsAudio.preferences.effectsEnabled&&CogsAudio.effect('gavel')")
            page.wait_for_function("CogsAudio.cueMedia?.dataset.cogsCue==='gavel'&&CogsAudio.cueMedia.readyState>=2")
            assert page.evaluate("Math.abs(CogsAudio.cueMedia.volume-.23)<.01")
            page.evaluate("CogsAudio.stopCues()")
            page.locator('#sound-master').uncheck()
            assert page.evaluate("CogsAudio.media.paused&&CogsAudio.media.muted&&document.getElementById('brand-motion').muted")
            page.locator('#sound-master').check()
            audio_wait(page,'Clockwork Alley')
            assert page.evaluate("CogsAudio.preferences.music===42&&CogsAudio.preferences.effects===23")
            page.locator('#audio-close').click();page.locator('#dialog-close').click()
            # Seek near the actual MP3 end, confirm same looping instance restarts.
            page.evaluate("()=>{const m=CogsAudio.media;m.currentTime=m.duration-.25}")
            page.wait_for_function("CogsAudio.media.currentTime<3&&CogsAudio.media===window._shopMusic",timeout=10000)
            # At home after closing, verify exact uploaded song and continuous newspaper reading.
            page.evaluate('window._beforeEvening=JSON.parse(JSON.stringify(s))')
            finish_business_day(page)
            page.get_by_role('button',name='Pay Rent & Return Home').click()
            audio_wait(page,'The Clockwork Evening')
            assert page.evaluate("CogsAudio.media.loop && Math.abs(CogsAudio.media.volume-.42)<.01")
            page.get_by_role('button',name='Read The Clockwork Gazette').click()
            assert page.evaluate("CogsAudio.track==='The Clockwork Evening'")
            page.locator('#dialog-close').click()
            audio_wait(page,'The Clockwork Evening')
            page.get_by_role('button',name='Start Next Business Day',exact=True).click()
            resolve_opening(page)
            page.locator('#dialog').wait_for(state='hidden');audio_wait(page,'Clockwork Alley')
            page.evaluate('s=_beforeEvening;render(true)')
            # Real relocation path, not direct soundtrack selection.
            page.evaluate("s.cash=8500;s.xp=250")
            finish_business_day(page)
            page.get_by_role('button',name='Accept & Relocate').click()
            close_showroom(page)
            page.get_by_role('button',name='Pay Rent & Return Home').click()
            audio_wait(page,'The Clockwork Evening')
            page.get_by_role('button',name='Start Next Business Day').click()
            audio_wait(page,'Antique Curiosities')
            resolve_opening(page)
            assert page.evaluate("s.shop==='shop-2'&&CogsAudio.media!==window._shopMusic")
            page.evaluate('window._gearMusic=CogsAudio.media')
            page.locator('#workbench-button').click()
            assert page.evaluate('CogsAudio.media===window._gearMusic')
            # Options are consolidated under the game toolbar.
            page.locator('#dialog-close').click();page.locator('#options-button').click();page.get_by_role('button',name='Audio settings',exact=True).click()
            assert page.locator('#audio-dialog').is_visible()
            page.locator('#audio-close').click();assert page.locator('#dialog').is_visible();page.locator('#dialog-close').click()
            page.evaluate("window._gearMusic=CogsAudio.media;s.day=3;s.served=0;s.minute=480;openVisit();render()")
            resolve_opening(page, skip_auction=False)
            assert page.get_by_role('button',name='Attend Auction',exact=True).is_visible()
            page.get_by_role('button',name='Attend Auction',exact=True).click()
            assert page.evaluate('CogsAudio.media===window._gearMusic')
            page.evaluate("_cues.length=0")
            assert page.evaluate("""()=>{s.cash=50000;const l=currentLot();l.ceiling=l.bid;return raiseLot(l.id,l.bid)}""")
            page.wait_for_function("auctionToday().lots[0].status==='won'",timeout=18000)
            assert page.evaluate("_cues.filter(x=>x==='gavel').length===1&&_cues.filter(x=>x==='chest').length===1")
            page.get_by_role('button',name='Continue to Lot 2').click()
            page.get_by_role('button',name='Pass Lot').click()
            assert page.evaluate("_cues.filter(x=>x==='chest').length===1")
            page.get_by_role('button',name='Return to Shop',exact=True).click()
            page.get_by_role('button',name='Return to Shop',exact=True).click()
            raw=page.evaluate('localStorage.getItem(SAVE)')
            page.reload();page.locator('#start-screen').wait_for()
            assert page.evaluate('CogsAudio.track')=='The Curious Collector'
            assert page.evaluate('localStorage.getItem(SAVE)')==raw
            assert page.evaluate("CogsAudio.preferences.effectsEnabled&&CogsAudio.preferences.effects===23")
            assert page.locator('#continue-game').is_enabled()
            page.locator('#new-game').click();assert page.locator('#new-game-confirm').is_visible()
            page.locator('#new-game-no').click();assert page.evaluate('localStorage.getItem(SAVE)')==raw
            page.screenshot(path=f'/tmp/cogs-menu-{width}.png')
            enter_game(page);audio_wait(page,'Antique Curiosities')
            resolve_opening(page)
            assert page.evaluate("s.shop==='shop-2'&&CogsAudio.preferences.music===42&&CogsAudio.preferences.effects===23")
            # Take the real Tier III relocation path and ensure subsequent renders do not restore Tier II music.
            page.evaluate("s.cash=40000;s.xp=500")
            finish_business_day(page)
            page.get_by_role('button',name='Accept & Relocate').click()
            close_showroom(page)
            page.get_by_role('button',name='Pay Rent & Return Home').click()
            audio_wait(page,'The Clockwork Evening')
            page.get_by_role('button',name='Start Next Business Day').click()
            audio_wait(page,'The Gilded Vault')
            assert page.evaluate("s.shop==='shop-3'&&CogsAudio.media.loop&&Math.abs(CogsAudio.media.volume-.42)<.01")
            # Resolve a sealed opening visit, if scheduled, then mandatory auction invitation.
            if page.evaluate('liquidatorPending()'):
                assert page.evaluate('liquidatorDecline(currentBusinessId())')
            close_showroom(page)
            # On an auction morning the mandatory invitation must be resolved before opening the shop's portfolio.
            if page.get_by_role('button',name='Skip Auction',exact=True).is_visible():
                page.get_by_role('button',name='Skip Auction',exact=True).click()
            close_showroom(page)
            page.locator('#dialog').wait_for(state='hidden')
            page.evaluate("""()=>{window._cues=[];const real=CogsAudio.effect;CogsAudio.effect=(...names)=>{_cues.push(...names);return real(...names)};portfolioDialog();portfolioDialog()}""")
            assert page.evaluate("_cues.filter(x=>x==='book-open').length===1")
            page.locator('#dialog-close').click()
            page.wait_for_function("_cues.filter(x=>x==='book-close').length===1")
            assert page.evaluate("_cues.filter(x=>x==='book-open').length===1")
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

