"""Isolated browser regressions for failed illustrations and idle animation scheduling."""
import os,time,json
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
    for label,w,h in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
        ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop',reduced_motion='reduce')
        ctx.add_init_script("""localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off');window.auditFrames=0;const original=window.requestAnimationFrame;window.requestAnimationFrame=fn=>original.call(window,t=>{window.auditFrames++;fn(t)});""")
        ctx.route('**/six-epilogue-home.webp*',lambda route:route.abort('failed'))
        page=ctx.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto(URL,wait_until='domcontentloaded')
        expect(page.locator('#title-screen')).to_be_visible()
        before=page.evaluate('auditFrames');page.wait_for_timeout(500);assert page.evaluate('auditFrames')==before,(label,'idle frame activity')
        page.evaluate("""()=>{const progress={version:1,chapter:6,room:'six-rooftop',inventory:[],acquired:[],found:['gargoyle'],story:{castle:{gameplayVersion:2,roof:true,homecoming:true,epilogue:{page:0,phase:'transition'}}},hints:{},shadow:0,knocks:0,door:false,intro:true,finished:false,dialogue:null,pending:null,reduceMotion:true};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Recovery fixture',progress}));}""")
        page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='Continue',exact=True).click()
        expect(page.get_by_role('button',name='Retry illustration')).to_be_visible(timeout=16000)
        fallback=page.get_by_role('button',name='Continue without illustration');expect(fallback).to_be_visible();fallback.click()
        expect(page.locator('#stage .epilogue-dialogue')).to_contain_text('certainly was an adventure',timeout=10000)
        progress=page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress")
        assert progress['story']['castle']['epilogue']['phase']=='show' and progress['found']==['gargoyle'],progress
        assert not errors,errors
        print(f'{label}: no continuous title animation callback; permanently failed illustration recovered without changing roster or dialogue',flush=True)
        ctx.close()
    # Sustained same-tab gameplay with the native browser DOM and heap counters.
    ctx=browser.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
    ctx.add_init_script("localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off');")
    page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(URL,wait_until='domcontentloaded')
    page.evaluate("""async()=>{const {newGame}=await import('./world.mjs');const s=newGame();Object.assign(s,{intro:true,found:['mumbles','living-doll'],reduceMotion:true});localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Soak fixture',progress:s}));}""")
    page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='Continue',exact=True).click()
    cdp=ctx.new_cdp_session(page);cdp.send('Performance.enable')
    def metrics():
        cdp.send('HeapProfiler.collectGarbage')
        perf={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
        return {**cdp.send('Memory.getDOMCounters'),'heapUsed':round(perf['JSHeapUsedSize'])}
    def cycle():
        page.locator('#stage .exit-arrow[data-target=yard]').click()
        page.locator('#stage .exit-arrow[data-target=street]').click()
        for menu in ('inventory-button','abilities-button','sanctuary','options'):
            page.locator('#'+menu).click();expect(page.locator('#panel')).to_be_visible();page.get_by_role('button',name='Close',exact=True).click();expect(page.locator('#panel')).to_be_hidden()
    for _ in range(3):cycle()
    before=metrics();t0=time.monotonic();cycles=0
    while time.monotonic()-t0<60:
        cycle();cycles+=1
    elapsed=time.monotonic()-t0;after=metrics()
    assert not errors,errors
    assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.room")=='street'
    print('desktop same-tab soak '+json.dumps({'seconds':round(elapsed,3),'cycles':cycles,'roomMoves':cycles*2,'menuCycles':cycles*4,'before':before,'after':after,'pageErrors':len(errors)}),flush=True)
    ctx.close();browser.close()
