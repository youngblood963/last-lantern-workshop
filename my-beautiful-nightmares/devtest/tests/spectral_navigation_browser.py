"""Rendered spectral-navigation checks on compiled source, including device defaults."""
import os
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
OUT=Path(os.getenv('MBN_NAV_SCREENSHOTS','/tmp/mbn-spectral-navigation'));OUT.mkdir(parents=True,exist_ok=True)
def seed(page,chapter,room,story=None,found=None,inventory=None,tutorial=False):
    # Navigate away from the old active game before writing a fixture: pagehide autosaves.
    page.goto(URL,wait_until='domcontentloaded')
    page.evaluate("""async ([chapter,room,story,found,inventory,tutorial])=>{
      const {newGame}=await import('./world.mjs');const progress={...newGame(),chapter,room,story,found,inventory,acquired:inventory,intro:true,reduceMotion:false};
      if(tutorial){progress.tutorial=13;progress.campaignTutorial=true;}
      localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Navigation regression',progress}));
    }""",[chapter,room,story or {},found or [],inventory or [],tutorial])
    page.reload(wait_until='domcontentloaded')
    assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.room")==room, ('fixture overwritten',room)
    page.locator('#continue').click()
def point(page,x,y):
    b=page.locator('#stage').bounding_box();return b['x']+b['width']*x/100,b['y']+b['height']*y/100
def visual(p,d):return p.locator(f'.spectral-navigation-art[data-destination="{d}"]')
def arrow(p,d):return p.locator(f'.exit-arrow[data-target="{d}"]')
def set_visibility(p,value):
    p.locator('#options').click();p.get_by_role('combobox',name='Navigation Visibility').select_option(value)
    p.get_by_role('button',name='Close',exact=True).click()
def drain(p):
    while p.locator('.bubble').count():advance_bubble(p.locator('.bubble'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
    for label,w,h,touch in [('desktop',1440,900,False),('portrait',390,844,True),('landscape',844,390,True)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,reduced_motion='no-preference')
        page=ctx.new_page();page.set_default_timeout(10000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        seed(page,1,'bedroom')
        expect(page.locator('#room')).to_have_text('Bedroom')
        v=visual(page,'living');expect(v).to_have_count(1)
        expect(v.locator('img')).to_have_attribute('src',__import__('re').compile('navigation-spectral-animated.webp'))
        v.locator('img').evaluate('img=>img.decode()')
        assert v.locator('img').evaluate('img=>img.naturalWidth===468&&img.naturalHeight===242')
        expect(v).to_have_attribute('data-opacity','65' if touch else '0')
        if not touch:
            page.mouse.move(*point(page,91,55));expect(v).to_have_attribute('data-opacity','30')
            expect(v.locator('.spectral-destination')).to_have_css('opacity','1')
            expect(v.locator('.spectral-destination')).to_have_css('visibility','visible')
            source=v.locator('img').get_attribute('src')
            arrow(page,'living').hover();expect(v).to_have_attribute('data-opacity','65')
            assert v.locator('img').get_attribute('src')==source
            page.mouse.move(0,0);expect(v).to_have_attribute('data-opacity','0')
        set_visibility(page,'always');expect(v).to_have_attribute('data-opacity','65')
        page.mouse.move(*point(page,91,55));expect(v).to_have_attribute('data-opacity','65')
        page.screenshot(path=str(OUT/(label+'-bedroom.png')))
        page.get_by_role('button',name='Eye',exact=True).click()
        page.mouse.click(*point(page,91,55));expect(page.locator('.bubble')).to_contain_text('wooden horse');drain(page)
        # Motion toggle is independent from navigation visibility and swaps only artwork.
        page.locator('#options').click();page.get_by_role('checkbox',name='Motion Effects').uncheck()
        expect(v.locator('img')).to_have_attribute('src',__import__('re').compile('navigation-spectral-static.webp'))
        expect(v).to_have_attribute('data-opacity','65')
        page.get_by_role('combobox',name='Navigation Visibility').select_option('off')
        page.get_by_role('button',name='Close',exact=True).click();expect(v).to_have_attribute('data-opacity','0')
        page.reload(wait_until='domcontentloaded');page.locator('#continue').click();expect(v).to_have_attribute('data-opacity','0')
        page.locator('#options').click();expect(page.get_by_role('combobox',name='Navigation Visibility')).to_have_value('off')
        expect(page.get_by_role('checkbox',name='Motion Effects')).not_to_be_checked()
        page.get_by_role('button',name='Close',exact=True).click()
        if touch:arrow(page,'living').tap()
        else:arrow(page,'living').click()
        expect(page.locator('#room')).to_have_text('Living Room')
        # The road item's interaction is independent of the road exit.
        seed(page,4,'cornfield-road',{'farm':{}})
        set_visibility(page,'always');page.get_by_role('button',name='Hand',exact=True).click()
        page.mouse.click(*point(page,64,76));assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.acquired.includes('dog-bone')")
        drain(page);arrow(page,'farm-road').click();expect(page.locator('#room')).to_have_text('Farm Road')
        # Multiple exits in an actual hallway, same shared art; no locked bedrooms disclosed.
        seed(page,6,'six-upper',{'castle':{'gameplayVersion':2,'retired':True,'caretakerOpen':True}},['hellhound'],['six-dog-biscuit'])
        set_visibility(page,'always')
        expect(page.locator('.spectral-navigation-art[data-opacity="65"]')).to_have_count(page.locator('.exit-arrow').count())
        assert page.locator('.exit-arrow').count()>=3
        assert len(set(page.locator('.spectral-arrow-image').evaluate_all('imgs=>imgs.map(i=>i.src)')))==1
        expect(visual(page,'six-bathroom')).to_have_count(0)
        page.screenshot(path=str(OUT/(label+'-hallway.png')))
        # Valid item retains the existing Chapter Six door priority.
        page.locator('#inventory-button').click();page.locator('[data-choice="six-dog-biscuit"]').click()
        page.get_by_role('button',name='Return to Scene',exact=True).click()
        expect(arrow(page,'six-housekeeper')).to_have_count(0)
        page.locator('.hotspot[data-target="housekeeper-door"]').click()
        expect(page.locator('.bubble')).to_contain_text('close the door')
        assert not errors,errors
        print(label,'navigation opacity, artwork, options persistence, motion, road, hallway and item priority passed',flush=True)
        ctx.close()
    # Inventory of the actual normal rendered rooms, without unlocking extra routes.
    ctx=browser.new_context(viewport={'width':1280,'height':800},reduced_motion='reduce')
    p=ctx.new_page();p.goto(URL,wait_until='domcontentloaded')
    all_rooms=p.evaluate("""async()=>{const {rooms}=await import('./world.mjs');const {roomChapter}=await import('./postgame.mjs');return Object.entries(rooms).map(([id,r])=>[id,roomChapter(id),r[0]])}""")
    for room,chapter,name in all_rooms:
        p.close();p=ctx.new_page()
        story={'workshop':{'factoryLayout':2},'castle':{'gameplayVersion':2}}
        seed(p,chapter,room,story)
        expect(p.locator('#room')).to_have_text(name)
        arrows=p.locator('.exit-arrow');art=p.locator('.spectral-navigation-art')
        expect(art).to_have_count(arrows.count())
        assert p.locator('.spectral-arrow-image').evaluate_all("imgs=>imgs.every(i=>i.src.includes('navigation-spectral-static.webp'))")
        print('Rendered',room,arrows.count(),'available exits',flush=True)
        # Match the entire multiset: the cottage intentionally has two opposite
        # directions leading to the same destination.
        assert arrows.evaluate_all("""nodes=>{
            const expected=nodes.map(n=>JSON.stringify([n.dataset.target,n.dataset.direction,n.getAttribute('aria-label').replace(/^Go to /,'')])).sort();
            const actual=[...document.querySelectorAll('.spectral-navigation-art')].map(v=>JSON.stringify([v.dataset.destination,v.dataset.direction,v.querySelector('.spectral-destination').textContent])).sort();
            return JSON.stringify(expected)===JSON.stringify(actual);
        }"""),room
    p.close();p=ctx.new_page()
    seed(p,1,'study',tutorial=True);expect(p.locator('#room')).to_have_text('The Study');expect(visual(p,'study-exit')).to_have_count(1)
    print('All 64 environment render fixtures checked: scene, actual available exits, matching labels/directions and static sprite.',flush=True)
    browser.close()
