"""Isolated browser regressions for failed illustrations and idle animation scheduling."""
import os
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
    browser.close()
