"""Isolated real browser fixtures for Batch One. No live site, no audio generation."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright, expect
URL=os.environ.get('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
def seed(page,chapter,room,story=None,found=None,inventory=None,tutorial=None):
    page.goto(URL,wait_until='domcontentloaded')
    page.evaluate("""async ([chapter,room,story,found,inventory,tutorial])=>{
      const {newGame}=await import('./world.mjs');
      const progress={...newGame(),chapter,room,story,found,inventory,acquired:inventory,intro:true,reduceMotion:true};
      if(tutorial){progress.tutorial=tutorial;progress.campaignTutorial=true;}
      localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Batch One fixture',progress}));
    }""",[chapter,room,story or {},found or [],inventory or [],tutorial])
    page.reload(wait_until='domcontentloaded')
    page.locator('#continue').click()
def drain(page):
    for _ in range(30):
        b=page.locator('#stage .bubble')
        if not b.is_visible():return
        advance_bubble(b)
    raise AssertionError('Dialogue did not end')
def hit(page,id):
    page.locator(f'#stage .hotspot[data-target="{id}"]').click()
def select(page,type,id):
    page.locator('#abilities-button' if type=='ability' else '#inventory-button').click()
    page.locator(f'[data-choice="{id}"]').click()
    page.get_by_role('button',name='Return to Scene',exact=True).click()
def scene(page,id):
    expect(page.locator('#stage .scene')).to_have_attribute('src',__import__('re').compile(id+r'\.webp'))
    page.locator('#stage .scene').evaluate('img=>img.decode()')
def saved(page):
    return page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress")
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('MBN_CHROMIUM') or None,args=['--no-sandbox'])
    for w,h,mobile in [(1440,900,False),(390,844,True),(844,390,True)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
        # Fixture pages must not reuse auto-saves written by pagehide from another scene.
        page=ctx.new_page();page.set_default_timeout(12000)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(URL,wait_until='domcontentloaded')
        page.locator('#start').click();page.get_by_role('button',name='Begin Adventure',exact=True).click()
        expect(page.locator('#stage .bubble')).to_contain_text("You've never been inside a nightmare before")
        drain(page)
        for chapter,room,story,expected in [
          (1,'street',{},'street'),(1,'yard',{},'yard'),(1,'living',{},'living-fire-static'),
          (2,'cemetery-entrance',{'cemetery':{}},'cemetery-entrance'),
          (2,'cemetery-entrance',{'cemetery':{'gate':True}},'cemetery-entrance-open'),
          (2,'graveyard',{'cemetery':{'introduced':True}},'graveyard'),
          (2,'cottage-front',{'cemetery':{}},'cottage-front'),
          (2,'mausoleum',{'cemetery':{'keyLit':True}},'mausoleum'),
          (3,'cathedral-exterior',{'cathedral':{'introduced':True}},'cathedral-exterior'),
          (3,'under-bridge',{'cathedral':{}},'under-bridge'),
        ]:
            page.close();page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
            seed(page,chapter,room,story);scene(page,expected)
            if room=='street':expect(page.locator('.exit-arrow[data-target=yard]')).to_be_visible()
            if room=='yard':expect(page.locator('.exit-arrow[data-target=backyard]')).to_have_attribute('data-direction','up')
            if room=='living':expect(page.locator('.exit-arrow[data-target=basement]')).to_have_attribute('data-direction','left')
            if room in ('cemetery-entrance','graveyard','cottage-front'):
                expect(page.locator('.decorative-crow')).to_have_count(1 if room=='cottage-front' else 2)
                page.locator('.decorative-crow').evaluate_all("imgs=>Promise.all(imgs.map(i=>i.decode()))")
            if room=='under-bridge':expect(page.locator('.troll-hidden-eye')).to_have_count(2)
        page.close();page=ctx.new_page();seed(page,1,'study',tutorial=6)
        page.wait_for_timeout(450);expect(page.locator('.bubble')).to_have_count(0)
        hit(page,'study-chest');scene(page,'study-chest-interior')
        hit(page,'broken-bell');expect(page.locator('[data-scene-art=broken-bell]')).to_have_count(0)
        page.get_by_role('button',name='Return',exact=True).click()
        hit(page,'study-chest');expect(page.locator('[data-target=broken-bell]')).to_have_count(0)
        hit(page,'clapper');drain(page);page.get_by_role('button',name='Return',exact=True).click()
        assert {'broken-bell','clapper'} <= set(saved(page)['inventory'])
        page.close();page=ctx.new_page();seed(page,2,'gravedigger-shed-interior',{'cemetery':{'rework':2,'treeCleared':True,'shedUnlocked':True}})
        hit(page,'cottage-toolbox');scene(page,'cottage-toolbox-filled');hit(page,'crowbar');drain(page)
        expect(page.locator('[data-scene-art=cemetery-crowbar-horizontal]')).to_have_count(0)
        page.get_by_role('button',name='Return',exact=True).click();assert 'crowbar' in saved(page)['inventory']
        page.close();page=ctx.new_page();seed(page,3,'cathedral-rooftop',{'cathedral':{}},['siren'])
        hit(page,'bucket');expect(page.locator('.bubble')).to_contain_text('Could we borrow some of your worms');drain(page)
        hit(page,'pole');expect(page.locator('.bubble')).to_contain_text("while he's still here");drain(page)
        select(page,'ability','siren');hit(page,'brother');expect(page.locator('.bubble')).to_be_visible();drain(page)
        assert saved(page)['story']['cathedral']['brotherGone']
        hit(page,'pole');drain(page);assert 'fishing-line' in saved(page)['inventory']
        page.locator('#options').click();page.get_by_role('button',name='Achievements',exact=True).click()
        expect(page.locator('.achievement-panel')).to_be_visible()
        assert page.locator('.achievement-gallery').evaluate("e=>e.scrollHeight>=e.clientHeight")
        expect(page.get_by_role('button',name='Close',exact=True)).to_be_visible()
        assert not errors,errors
        print(f'{w}x{h}: Batch One actual scene, arrows, crows, inspection, dialogue, alternate and achievement gallery verified',flush=True)
        ctx.close()
    browser.close()
