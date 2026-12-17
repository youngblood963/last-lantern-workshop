"""Rendered options, persisted audio preferences, and broad balcony targets."""
import os
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
OUT=Path(os.getenv('MBN_PLAYTEST_SCREENSHOTS','/tmp/mbn-independent'));OUT.mkdir(exist_ok=True,parents=True)
def seed(page,chapter,room,found,story,inventory=[]):
    page.goto(URL,wait_until='domcontentloaded')
    page.evaluate("""async ([chapter,room,found,story,inventory])=>{const {newGame}=await import('./world.mjs'); const progress={...newGame(),chapter,room,found,story,inventory,acquired:inventory,intro:true,reduceMotion:true};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Independent playtest',progress}));}""",[chapter,room,found,story,inventory])
    page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
def options(page):page.locator('#options').click()
def drain(page):
    while page.locator('.bubble').count():advance_bubble(page.locator('.bubble'))
def ability(page):
    page.locator('#abilities-button').click();page.locator('[data-choice="gargoyle"]').click();page.get_by_role('button',name='Return to Scene',exact=True).click()
def point(page,x,y):
    box=page.locator('#stage').bounding_box();return box['x']+box['width']*x/100,box['y']+box['height']*y/100
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
    for label,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop',reduced_motion='reduce')
        page=ctx.new_page();page.set_default_timeout(7500);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        seed(page,3,'cathedral-rooftop',['gargoyle'],{'cathedral':{'introduced':True,'sisterGone':True,'brotherGone':True,'fisherGone':True,'bucketWorm':True}},['crow-feather'])
        options(page)
        for name,default in [('Music',30),('Character Dialogue',80),('Sound Effects',60)]:
            slider=page.get_by_role('slider',name=name+' volume');toggle=page.get_by_role('checkbox',name=name,exact=True)
            expect(slider).to_have_value(str(default));expect(toggle).to_be_checked()
        page.screenshot(path=str(OUT/(label+'-options.png')))
        for name,value in [('Music',23),('Character Dialogue',44),('Sound Effects',71)]:
            slider=page.get_by_role('slider',name=name+' volume');slider.fill(str(value))
            toggle=page.get_by_role('checkbox',name=name,exact=True);toggle.uncheck();expect(slider).to_have_value(str(value));toggle.check()
        page.get_by_role('checkbox',name='Music',exact=True).uncheck()
        expect(page.get_by_role('checkbox',name='Sound Effects',exact=True)).to_be_checked()
        page.get_by_role('button',name='Close',exact=True).click()
        page.reload(wait_until='domcontentloaded');page.locator('#continue').click();options(page)
        for name,value in [('Music',23),('Character Dialogue',44),('Sound Effects',71)]:
            expect(page.get_by_role('slider',name=name+' volume')).to_have_value(str(value))
        expect(page.get_by_role('checkbox',name='Music',exact=True)).not_to_be_checked()
        page.get_by_role('button',name='Close',exact=True).click()
        page.get_by_role('button',name='Eye',exact=True).click();page.mouse.click(*point(page,94,18))
        expect(page.locator('.bubble')).to_contain_text('old bridge');drain(page)
        page.get_by_role('button',name='Ask Lottie for a hint',exact=True).click();expect(page.locator('.bubble')).to_contain_text('old bridge');drain(page)
        ability(page);page.mouse.click(*point(page,91,60));expect(page.locator('#room')).to_have_text('Above the Lake')
        seed(page,6,'six-rooftop',['gargoyle'],{'castle':{'gameplayVersion':2,'roof':True,'crossing':'stone','gargoyleRestored':True,'gargoyleFarewell':True}})
        ability(page);page.mouse.click(*point(page,10,12));expect(page.get_by_role('img',name='Lottie standing safely in her familiar bedroom',exact=True)).to_be_visible(timeout=10000)
        assert not errors,errors
        print(label,'options, reload, bridge Eye/hint, Ch3 Flight and Ch6 Flight passed',flush=True)
        ctx.close()
    browser.close()
