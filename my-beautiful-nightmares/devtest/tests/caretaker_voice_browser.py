"""Verify the seven Caretaker recordings via the real dialogue UI on desktop/mobile."""
import os,json
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
archive=Path(os.getenv('MBN_CARETAKER_ARCHIVE_DIR') or Path(__file__).resolve().parents[3]/'docs/audio-archive/chapter-six-caretaker')
manifest=json.loads((archive/'manifest.json').read_text())
by_text={r['text']:r for r in manifest['recordings']}
clips={r['r2Url']:(archive/r['filename']).read_bytes() for r in manifest['recordings']}
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for label,w,h,mobile in [('desktop',1440,900,False),('mobile',390,844,True)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
        def serve(route):route.fulfill(body=clips[route.request.url],content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'})
        for url in clips:ctx.route(url,serve)
        ctx.add_init_script("""localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-sound','off');window.caretakerEvents=[];
        const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){const url=this.currentSrc||this.src;this.addEventListener('playing',()=>window.caretakerEvents.push({url,duration:this.duration}),{once:true});return play.apply(this,args)};""")
        page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(URL,wait_until='domcontentloaded')
        page.evaluate("""lines=>{const progress={version:1,chapter:6,room:'six-den',inventory:[],acquired:[],found:[],story:{castle:{gameplayVersion:2}},hints:{},shadow:0,knocks:0,door:false,intro:true,finished:false,dialogue:{lines,index:0,after:null,sceneEffect:null},pending:null,reduceMotion:true};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Caretaker fixture',progress}));}""",[['Caretaker',r['text']] for r in manifest['recordings']])
        page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='Continue',exact=True).click()
        for r in manifest['recordings']:
            expect(page.locator('#stage .bubble span')).to_have_text(r['text'])
            expect(page.locator('#stage .bubble strong')).to_have_text('Caretaker')
            page.wait_for_function('(url)=>window.caretakerEvents.some(e=>e.url===url&&e.duration>0)',arg=r['r2Url'],timeout=20000)
            advance_bubble(page.locator('#stage .bubble'))
        assert not errors,errors
        print(f'{label}: all seven actual Caretaker recordings played and matched displayed text',flush=True)
        ctx.close()
    browser.close()
