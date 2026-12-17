"""Exercise the actual first kitchen arrival and Bella audio on desktop and mobile."""
import os,json
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
archive=Path(__file__).resolve().parents[3]/'docs/audio-archive/chapter-six-housekeeper'
manifest=json.loads((archive/'manifest.json').read_text())
first=manifest['recordings'][0]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for label,w,h,mobile in [('desktop',1440,900,False),('mobile',390,844,True)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
        clips={r['r2Url']:(archive/r['filename']).read_bytes() for r in manifest['recordings']}
        def serve(route):
            route.fulfill(body=clips[route.request.url],content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'})
        for url in clips:ctx.route(url,serve)
        ctx.add_init_script("""localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-sound','off');window.housekeeperEvents=[];
        const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){const url=this.currentSrc||this.src;this.addEventListener('playing',()=>window.housekeeperEvents.push({url,duration:this.duration}),{once:true});return play.apply(this,args)};""")
        page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(URL,wait_until='domcontentloaded')
        page.evaluate("""()=>{const progress={version:1,chapter:6,room:'six-side',inventory:[],acquired:[],found:[],story:{castle:{gameplayVersion:2}},hints:{},shadow:0,knocks:0,door:false,intro:true,finished:false,dialogue:null,pending:null,reduceMotion:true};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Bella fixture',progress}));}""")
        page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='Continue',exact=True).click()
        page.locator('#stage .exit-arrow[data-target=six-kitchen]').click()
        expect(page.locator('#stage .bubble strong')).to_have_text('Housekeeper')
        expect(page.locator('#stage .bubble span')).to_have_text(first['text'])
        page.wait_for_function('(url)=>window.housekeeperEvents.some(e=>e.url===url&&e.duration>0)',arg=first['r2Url'],timeout=20000)
        assert not errors,errors
        advance_bubble(page.locator('#stage .bubble'))
        expect(page.locator('#room')).to_have_text('Castle Side Entrance')
        print(f'{label}: Bella first kitchen dialogue played and existing ejection preserved',flush=True)
        ctx.close()
    browser.close()
