"""Verify real Chapter Six + epilogue Lottie playback in desktop/mobile browsers."""
import os,json,zipfile
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
archive=Path(__file__).resolve().parents[3]/'docs/audio-archive/chapter-six-lottie'
manifest=json.loads((archive/'manifest.json').read_text())
by_text={r['text']:r for r in manifest['recordings']}
clips={}
for f in archive.glob('part-*.zip'):
    with zipfile.ZipFile(f) as z:
        clips.update({name:z.read(name) for name in z.namelist()})

def seed(page,room,castle):
    page.evaluate('''({room,castle})=>{
      const progress={version:1,chapter:6,room,inventory:[],acquired:[],found:room==='six-tower'?['gargoyle','banshee']:['gargoyle'],
        story:{castle:{gameplayVersion:2,...castle}},hints:{},shadow:0,knocks:0,door:false,
        intro:true,finished:false,dialogue:null,pending:null,reduceMotion:true};
      localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Lottie voice test',progress}));
    }''',{'room':room,'castle':castle})
    page.reload(wait_until='domcontentloaded')
    page.get_by_role('button',name='Continue',exact=True).click()

def verify(page,text):
    expect(page.locator('#stage .bubble strong')).to_have_text('Lottie')
    expect(page.locator('#stage .bubble span')).to_have_text(text)
    url=by_text[text]['r2Url']
    page.wait_for_function('(url)=>window.lottieEvents.some(e=>e.url===url&&e.duration>0)',arg=url,timeout=20000)
    expect(page.locator('#stage .bubble span')).to_have_text(text)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for label,w,h,mobile in [('desktop',1440,900,False),('mobile',390,844,True)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
        # The production workflow independently checks the byte-identical R2 responses.
        def serve(route):
            name=route.request.url.split('/')[-1]
            route.fulfill(body=clips[name],content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'})
        for r in manifest['recordings']:ctx.route(r['r2Url'],serve)
        ctx.add_init_script('''localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-sound','off');window.lottieEvents=[];
        const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){const url=this.currentSrc||this.src;this.addEventListener('playing',()=>window.lottieEvents.push({url,duration:this.duration}),{once:true});return play.apply(this,args)};''')
        page=ctx.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(URL,wait_until='domcontentloaded')
        seed(page,'six-tower',{'tower':True})
        page.get_by_role('button',name='Talk',exact=True).click();page.locator('#stage [data-target="ghost"]').click()
        expect(page.locator('#stage .bubble strong')).to_have_text('Ghost')
        assert not page.evaluate('lottieEvents.length')
        advance_bubble(page.locator('#stage .bubble'))
        verify(page,"You're a ghost! I met someone a little like you at an old church.")
        seed(page,'six-rooftop',{'homecoming':True,'epilogue':{'page':3,'phase':'show'}})
        expect(page.locator('#stage .bubble strong')).to_have_text('You');assert not page.evaluate('lottieEvents.length');page.wait_for_timeout(750);advance_bubble(page.locator('#stage .bubble'));verify(page,'Look closer.')
        seed(page,'six-rooftop',{'homecoming':True,'epilogue':{'page':6,'phase':'show'}})
        verify(page,"Goodnight. And don't be afraid of the dark.")
        assert not errors,errors
        print(f'{label}: exact revised Ghost-conversation Lottie recording, Look closer, final goodnight and player silence verified',flush=True)
        ctx.close()
    browser.close()
