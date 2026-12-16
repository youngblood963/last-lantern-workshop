"""Exercise the full storybook via real browser UI, with saved-state and viewport checks."""
import os
from playwright.sync_api import sync_playwright
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
VIEWS=(('desktop',1440,900),('portrait',390,844),('landscape',844,390))
ROSTER=['living-doll','werewolf','living-machine','abomination','ghost','gargoyle']
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
    for label,w,h in VIEWS:
        context=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop',reduced_motion='reduce')
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(URL,wait_until='domcontentloaded')
        page.evaluate("""found=>{
            const progress={version:1,chapter:6,room:'six-rooftop',inventory:[],acquired:[],found,
              story:{castle:{gameplayVersion:2,crossing:'troll',homecoming:true}},hints:{},shadow:0,knocks:0,door:false,
              intro:false,finished:false,dialogue:null,pending:null,reduceMotion:true};
            localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Finale fixture',progress}));
            localStorage.setItem('llw-mbn-voice','off');
        }""",ROSTER)
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button',name='Continue',exact=True).click()
        stage=page.locator('#stage')
        bubble=stage.locator('.epilogue-dialogue')
        page.wait_for_function("document.querySelector('#stage .epilogue-dialogue')?.textContent.includes('certainly was an adventure')")
        assert page.locator('#cursors').is_hidden()
        for control in ('inventory-button','abilities-button','sanctuary','guide'):
            assert page.locator('#'+control).is_hidden()
        assert stage.locator('.hotspot,.exit-arrow,.sprite').count()==0
        def click_line(expected):
            bubble.wait_for(state='visible',timeout=30000)
            assert expected in bubble.inner_text(),(label,expected,bubble.inner_text())
            img=stage.locator('.epilogue-art:not(.epilogue-out):not(.epilogue-in)')
            img.evaluate('e=>e.decode()')
            assert img.evaluate("e=>getComputedStyle(e).objectFit==='contain'&&e.naturalWidth/e.naturalHeight>1.7")
            assert bubble.evaluate("""e=>{const r=e.getBoundingClientRect();return r.x>=0&&r.y>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5}"""),(label,expected)
            page.wait_for_timeout(700)
            bubble.click()
        click_line('certainly was an adventure')
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button',name='Continue',exact=True).click()
        for line in ["I'm glad you came with me",'pretty brave','monsters aren\'t nearly','something I want to show you']:
            click_line(line)
        for line in ["there's nothing in here",'Look closer.','what is this place','where my friends live','Were they always there','waiting for someone to find them',"They're lucky","I'm lucky",'Goodnight.']:
            click_line(line)
        title=stage.locator('.epilogue-title:not(.epilogue-in)')
        title.wait_for(state='visible',timeout=30000)
        title.evaluate('e=>e.decode()')
        assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.story.castle.epilogue.complete")
        assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.found")==ROSTER
        assert page.locator('#options').is_enabled()
        assert not errors,(label,errors)
        context.close()
        print(label+' entire finale, artwork, save/load, controls and final title verified',flush=True)
    browser.close()
