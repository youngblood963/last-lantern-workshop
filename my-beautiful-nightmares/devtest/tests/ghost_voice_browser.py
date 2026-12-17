"""Verify both eight-line Ghost conversations via the real dialogue UI on desktop/mobile."""
import os,json,zipfile
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
archive=Path(os.getenv('MBN_GHOST_ARCHIVE_DIR') or Path(__file__).resolve().parents[3]/'docs/audio-archive/chapter-six-ghost')
manifest=json.loads((archive/'manifest.json').read_text())
by_text={r['text']:r for r in manifest['recordings']}
clips={r['r2Url']:(archive/r['filename']).read_bytes() for r in manifest['recordings']}
lottie=Path(os.getenv('MBN_LOTTIE_ARCHIVE_DIR') or archive.parent/'chapter-six-lottie')
if (lottie/'manifest.json').exists():
    for r in json.loads((lottie/'manifest.json').read_text())['recordings']:
        if r['text'] in ("You're a ghost! I met someone a little like you at an old church.", 'Yes!', "I'll go look for him!"):
            target=lottie/r['filename']
            if target.exists(): data=target.read_bytes()
            else:
                for part in sorted(lottie.glob('part-*.zip')):
                    with zipfile.ZipFile(part) as z:
                        if r['filename'] in z.namelist():
                            data=z.read(r['filename']);break
                else: raise FileNotFoundError(r['filename'])
            clips[r['r2Url']]=data
            by_text[r['text']]=r
alternate=archive.parent/'chapter-six-ghost-alternate'
for r in json.loads((alternate/'manifest.json').read_text())['recordings']:
    clips[r['r2Url']]=(alternate/r['filename']).read_bytes()
    by_text[r['text']]=r
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for label,w,h,mobile in [('desktop',1440,900,False),('mobile',390,844,True)]:
      for met in (False,True):
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
        def serve(route):route.fulfill(body=clips[route.request.url],content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'})
        for url in clips:ctx.route(url,serve)
        ctx.add_init_script("""localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-sound','off');window.ghostEvents=[];
        const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){const url=this.currentSrc||this.src;this.addEventListener('playing',()=>window.ghostEvents.push({url,duration:this.duration}),{once:true});return play.apply(this,args)};""")
        page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(URL,wait_until='domcontentloaded')
        dialogue=page.evaluate("""async(met)=>{const {inspect,newGame}=await import('./world.mjs?v=ghost-dialogue-2');const progress={...newGame(),chapter:6,room:'six-tower',inventory:[],acquired:[],found:met?['banshee']:[],story:{castle:{gameplayVersion:2}},intro:true,finished:false,dialogue:null,pending:null,reduceMotion:true};inspect(progress,'ghost','talk');if(progress.dialogue?.after!=='ghost')throw Error('Recruitment not triggered');localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Ghost fixture',progress}));return progress.dialogue.lines;}""",met)
        assert len(dialogue)==8
        assert dialogue[1][1]==("You're a ghost! I met someone a little like you at an old church." if met else 'Hey, have you seen my cousin anywhere?')
        page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='Continue',exact=True).click()
        for speaker,text in dialogue:
            expect(page.locator('#stage .bubble span')).to_have_text(text)
            expect(page.locator('#stage .bubble strong')).to_have_text(speaker)
            if speaker in ('Ghost','Lottie'):
                assert text in by_text,text
                page.wait_for_function('(url)=>window.ghostEvents.some(e=>e.url===url&&e.duration>0)',arg=by_text[text]['r2Url'],timeout=20000)
            advance_bubble(page.locator('#stage .bubble'))
        assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.found.includes('ghost')")
        assert not errors,errors
        print(f'{label}: Banshee recruited={met}: all eight dialogue clips played and matched displayed text',flush=True)
        ctx.close()
    browser.close()
