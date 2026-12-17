"""Check Chapter Six initial and future sprite presentation in real browser viewports."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright

URL = os.getenv('MBN_TEST_URL', 'http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
VIEWPORTS = (('desktop',1440,1000),('portrait',390,844),('landscape',844,390))
CASES = (
 ('six-kitchen',['housekeeper','german-shepherd'],False),
 ('six-den',['caretaker'],False),
 ('six-tower',['ghost'],False),
 ('six-garden',[],False),
 ('six-tapestry',[],False),
 ('six-observatory',[],False),
 ('six-caretaker',[],False),
 ('six-housekeeper',[],False),
 ('six-caretaker',['caretaker'],True),
 ('six-housekeeper',['housekeeper','german-shepherd'],True),
 ('six-kitchen',[],True),
 ('six-study',[],True),
)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
    for label,width,height in VIEWPORTS:
        mobile=label!='desktop'
        for room,characters,alternate in CASES:
            context=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1,
                                        has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda error: errors.append(str(error)))
            page.goto(URL,wait_until='domcontentloaded')
            page.evaluate("""({room,alternate}) => {
                const story=alternate ? {castle:{gameplayVersion:1,retired:true,bathDone:true,dogIn:true,dogSecured:true}} : {castle:{gameplayVersion:1}};
                const progress={version:1,chapter:6,room,inventory:[],acquired:[],found:[],
                  story,hints:{},shadow:0,knocks:0,door:false,intro:false,finished:false,dialogue:null,pending:null,reduceMotion:true};
                localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Castle fixture',progress}));
            }""", {'room':room,'alternate':alternate})
            page.reload(wait_until='domcontentloaded')
            page.get_by_role('button',name='Continue',exact=True).click()
            page.locator('#stage .scene').evaluate('e => e.decode()')
            sprites=page.locator('#stage .castle-character')
            assert sprites.evaluate_all('es => es.map(e => e.dataset.castleCharacter)') == characters, (label,room,alternate)
            for sprite in sprites.all():
                sprite.evaluate('e => e.decode()')
                assert sprite.evaluate('e => getComputedStyle(e).pointerEvents') == 'none'
                assert sprite.evaluate('e => getComputedStyle(e).filter') == ('none' if sprite.get_attribute('data-castle-character')=='ghost' else 'grayscale(1)')
                assert sprite.evaluate("""e => {
                    const a=e.getBoundingClientRect(), b=e.parentElement.getBoundingClientRect();
                    return a.left>=b.left-.5&&a.top>=b.top-.5&&a.right<=b.right+.5&&a.bottom<=b.bottom+.5;
                }"""), (label,room)
            for hidden in ('abomination','vampire','hellhound'):
                assert page.locator(f'#stage .hotspot[data-target={hidden}]').count()==0
            for arrow in page.locator('#stage .exit-arrow').all():
                assert arrow.evaluate("""e => {
                    const r=e.getBoundingClientRect();
                    return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
                }"""), (label,room,alternate)
            assert not errors, (label,room,errors)
            context.close()
        context=browser.new_context(viewport={'width':width,'height':height},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
        page=context.new_page()
        page.goto(URL,wait_until='domcontentloaded')
        page.evaluate("""async () => {
            const {abominationDialogue}=await import('./chapter-six.mjs');
            const progress={version:1,chapter:6,room:'six-garden',inventory:[],acquired:[],found:['ghost','troll'],
                 story:{castle:{gameplayVersion:2,dug:true,bloom:true,offered:true,garden:true}},hints:{},shadow:0,knocks:0,door:false,intro:false,
                 finished:false,dialogue:{lines:abominationDialogue,index:2,after:'abomination',sceneEffect:'six-flower-cinematic'},pending:null,reduceMotion:true};
            localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Flower fixture',progress}));
        }""")
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button',name='Continue',exact=True).click()
        flower=page.locator('#stage .castle-character[data-castle-character=abomination]')
        flower.evaluate('e=>e.decode()')
        assert 'six-abomination.webp' in flower.get_attribute('src')
        assert "Everything I touch breaks" in page.locator('#stage .bubble').inner_text()
        advance_bubble(page.locator('#stage .bubble'))
        advance_bubble(page.locator('#stage .bubble'))
        closeup=page.locator('#stage .castle-flower-portrait')
        closeup.evaluate('e=>e.decode()')
        assert 'flower-holding' in closeup.get_attribute('src')
        assert flower.count()==0
        assert 'carefully places' in page.locator('#stage .bubble').inner_text()
        for _ in range(4): advance_bubble(page.locator('#stage .bubble'))
        flower.evaluate('e=>e.decode()')
        assert 'castle-recruit-color' in flower.get_attribute('class')
        assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.found.includes('abomination')")
        page.evaluate("""async () => {
            const {bios}=await import('./world.mjs');
            const record=JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto'));
            record.progress.found=Object.keys(bios);
            // This fixture exercises the loadout, not the separately tested unlock modal.
            localStorage.setItem('llw-mbn-hide-notified','1');
            record.progress.dialogue=null;
            localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify(record));
        }""")
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button',name='Continue',exact=True).click()
        page.locator('#abilities-button').click()
        panel=page.locator('#panel .loadout-content')
        strength=panel.locator('[data-choice=abomination]')
        assert strength.count()==1
        strength.scroll_into_view_if_needed()
        assert panel.evaluate("""e => {
          const a=e.getBoundingClientRect(), b=e.querySelector('[data-choice=abomination]').getBoundingClientRect();
          return b.top>=a.top-.5 && b.bottom<=a.bottom+.5;
        }""")
        if not mobile:
            assert panel.locator('.loadout-grid').evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length") == 5
        panel.locator('.loadout-actions').scroll_into_view_if_needed()
        assert panel.locator('.loadout-actions').is_visible()
        page.get_by_role('button',name='Close',exact=True).click()
        page.evaluate("""() => {
            const record=JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto'));
            Object.assign(record.progress,{room:'six-upper',dialogue:null,inventory:['six-dog-ball'],acquired:['six-dog-ball'],
                story:{castle:{gameplayVersion:2,retired:true,window:3}}});
            localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify(record));
        }""")
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button',name='Continue',exact=True).click()
        assert 'six-upper-hallway-open' in page.locator('#stage .scene').get_attribute('src')
        page.locator('#inventory-button').click()
        page.locator('[data-choice=six-dog-ball]').click()
        page.get_by_role('button',name='Return to Scene',exact=True).click()
        door=page.locator('#stage .hotspot[data-target=housekeeper-door]')
        door.click()
        advance_bubble(page.locator('#stage .bubble'))
        door.click()
        advance_bubble(page.locator('#stage .bubble'))
        assert 'six-upper-hallway.webp' in page.locator('#stage .scene').get_attribute('src')
        assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.story.castle.dogSecured")
        # The visit counter is exercised through actual navigation, inventory and reloads.
        page.evaluate("""() => {
            const record=JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto'));
            Object.assign(record.progress,{chapter:5,room:'factory-rear',dialogue:null,inventory:['light','empty-bottle'],
                acquired:['light','empty-bottle'],found:[],story:{workshop:{factoryLayout:2,opening:true}},finished:false});
            localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify(record));
        }""")
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button',name='Continue',exact=True).click()
        for visit in range(1,7):
            page.locator('#stage .exit-arrow[data-target=factory-parking]').click()
            assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.story.workshop.slime.visits")==visit
            assert page.locator('#stage .five-ooze').count()==(1 if visit in (1,3,5) else 0)
            page.locator('#inventory-button').click()
            page.get_by_role('button',name='Close',exact=True).click()
            page.reload(wait_until='domcontentloaded')
            page.get_by_role('button',name='Continue',exact=True).click()
            assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.story.workshop.slime.visits")==visit
            assert page.locator('#stage .five-ooze').count()==(1 if visit in (1,3,5) else 0)
            page.locator('#stage .exit-arrow[data-target=carnival-midway]').click()
        context.close()
        print(f'{label}: initial/alternate sprites, navigation, cinematic, full abilities panel and manual bedroom door and genuine parking arrivals verified.')
    browser.close()


# The finale runs the same desktop and mobile viewport suite.
import runpy
runpy.run_path(os.path.join(os.path.dirname(__file__),"epilogue_browser.py"),run_name="__main__")
