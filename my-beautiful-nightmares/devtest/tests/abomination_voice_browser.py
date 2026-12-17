"""Verify four Abomination lines play on desktop/mobile during the approved recruitment art."""
import os,json
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
archive=Path(__file__).resolve().parents[3]/'docs/audio-archive/chapter-six-abomination'
manifest=json.loads((archive/'manifest.json').read_text())
by_text={r['text']:r for r in manifest['recordings']}
clips={r['r2Url']:(archive/r['filename']).read_bytes() for r in manifest['recordings']}
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for label,w,h,mobile in [('desktop',1440,900,False),('mobile',390,844,True)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
        def serve(route):route.fulfill(body=clips[route.request.url],content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'})
        for url in clips:ctx.route(url,serve)
        ctx.add_init_script("""localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-sound','off');window.abominationEvents=[];window.abominationGains=[];
        const connect=MediaElementAudioSourceNode.prototype.connect;MediaElementAudioSourceNode.prototype.connect=function(node,...args){window.abominationGains.push(node.gain?.value);return connect.call(this,node,...args);};
        const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){const url=this.currentSrc||this.src;this.addEventListener('playing',()=>window.abominationEvents.push({url,duration:this.duration}),{once:true});return play.apply(this,args)};""")
        page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(URL,wait_until='domcontentloaded')
        page.evaluate("""async()=>{const {abominationDialogue}=await import('./chapter-six.mjs');const progress={version:1,chapter:6,room:'six-garden',inventory:[],acquired:[],found:['ghost','troll'],story:{castle:{gameplayVersion:2,dug:true,bloom:true,offered:true,garden:true}},hints:{},shadow:0,knocks:0,door:false,intro:true,finished:false,dialogue:{lines:abominationDialogue,index:0,after:'abomination',sceneEffect:'six-flower-cinematic'},pending:null,reduceMotion:true};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Recruitment fixture',progress}));}""")
        page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='Continue',exact=True).click()
        flower=page.locator('#stage .castle-character[data-castle-character=abomination]')
        dialogue=page.evaluate("async()=> (await import('./chapter-six.mjs')).abominationDialogue")
        for index,(speaker,text) in enumerate(dialogue):
            expect(page.locator('#stage .bubble span')).to_have_text(text)
            if speaker=='Abomination':
                expect(page.locator('#stage .bubble strong')).to_have_text(speaker)
                page.wait_for_function('(url)=>window.abominationEvents.some(e=>e.url===url&&e.duration>0)',arg=by_text[text]['r2Url'],timeout=20000)
            if index>=4:
                assert 'flower-holding' in page.locator('#stage .castle-flower-portrait').get_attribute('src')
                assert flower.count()==0
            else:
                assert 'six-abomination.webp' in flower.get_attribute('src')
            advance_bubble(page.locator('#stage .bubble'))
        assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.found.includes('abomination')")
        assert 'castle-recruit-color' in flower.get_attribute('class')
        assert page.evaluate('abominationGains.length===4 && abominationGains.every(v=>Math.abs(v-10**(.325))<.001)')
        assert not errors,errors
        print(f'{label}: all four actual recordings played; flower-holding artwork and color recruitment synchronized',flush=True)
        ctx.close()
    browser.close()
