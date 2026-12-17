"""Both couch abilities use the same layered artwork without changing rewards."""
import os
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright, expect

URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
OUT=Path(os.getenv('MBN_SOFA_SCREENSHOTS','/tmp/mbn-layered-sofa'))
OUT.mkdir(exist_ok=True,parents=True)

def check(browser,label,width,height,actor,*,reduce=False,fail_art=False):
    ctx=browser.new_context(viewport={'width':width,'height':height},is_mobile=label!='desktop',
                            has_touch=label!='desktop',reduced_motion='reduce' if reduce else 'no-preference')
    page=ctx.new_page()
    page.set_default_timeout(12000)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    if fail_art:
        page.route('**/*living-sofa-foreground.webp*',lambda route:route.abort())
    page.goto(URL,wait_until='domcontentloaded')
    page.evaluate("""async ([actor,reduce])=>{const {newGame}=await import('./world.mjs');
    const progress={...newGame(),chapter:1,room:'living',found:[actor],intro:true,reduceMotion:reduce};
    localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Sofa regression',progress}));}""",[actor,reduce])
    page.reload(wait_until='domcontentloaded')
    page.locator('#continue').click()
    expect(page.locator('#room')).to_have_text('Living Room')
    scene=page.locator('.scene')
    scene.evaluate('img=>img.decode()')
    # Normal case verifies layering with decoded approved artwork, not CDN
    # latency. The separate fail_art case still verifies deliberate fallback.
    if not reduce and not fail_art:
        page.evaluate("""async()=>{const {assetPath}=await import('./asset-path.mjs');window.sofaTestPreload=['background','foreground'].map(layer=>{const img=new Image();img.src=assetPath('./art/living-sofa-'+layer+'.webp');return img});await Promise.all(window.sofaTestPreload.map(img=>img.decode()))}""")
    original=scene.get_attribute('src')
    bounds=scene.bounding_box()
    def activate():
        page.get_by_role('button',name='Abilities',exact=True).click()
        page.locator(f'[data-choice="{actor}"]').click()
        page.get_by_role('button',name='Return to Scene',exact=True).click()
        page.locator('[data-target="couch"]').click()
    activate()
    if not reduce:
        selector='.doll-crawl.playing' if actor=='living-doll' else '.sofa-mumbles.sofa-started'
        layer=page.locator(selector)
        expect(layer).to_be_visible()
        if not fail_art:
            expect(page.locator(selector+'.sofa-layered-ready')).to_be_visible()
            # Actor must have a lower z-index than the sofa and higher than reconstructed room.
            assert layer.evaluate("""e=>{let bg=e.querySelector('.sofa-background'), fg=e.querySelector('.sofa-foreground'), actor=e.querySelector('.doll-crawl-track,.mumbles-couch');return bg.complete&&fg.complete&&bg.naturalWidth===1500&&fg.naturalHeight===844&&getComputedStyle(bg).visibility==='visible'&&getComputedStyle(fg).visibility==='visible'&&+getComputedStyle(bg).zIndex<+getComputedStyle(actor).zIndex&&+getComputedStyle(actor).zIndex<+getComputedStyle(fg).zIndex}""")
            page.wait_for_timeout(700 if actor=='mumbles' else 2300)
            page.locator('#stage').screenshot(path=str(OUT/f'{label}-{actor}.png'))
        else:
            assert 'sofa-layered-ready' not in layer.get_attribute('class')
    expect(page.locator('.bubble')).to_be_visible()
    while page.locator('.bubble').count():advance_bubble(page.locator('.bubble'))
    expect(page.locator('.sofa-layer')).to_have_count(0)
    assert scene.get_attribute('src')==original and scene.bounding_box()==bounds
    page.get_by_role('button',name='Inventory',exact=True).click()
    expect(page.locator('[data-choice="battery"]')).to_have_count(1)
    assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.acquired.filter(x=>x==='battery').length")==1
    page.get_by_role('button',name='Return to Scene',exact=True).click()
    activate()
    expect(page.locator('.sofa-layer')).to_have_count(0)
    assert not errors,errors
    print(label,actor,'reduced motion' if reduce else 'art failure fallback' if fail_art else 'layered crawl', 'passed',flush=True)
    ctx.close()

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
    for label,width,height in [('desktop',1440,900),('portrait',390,844),('landscape',844,390)]:
        for actor in ['living-doll','mumbles']:check(browser,label,width,height,actor)
    for actor in ['living-doll','mumbles']:
        check(browser,'desktop',1440,900,actor,reduce=True)
        check(browser,'desktop',1440,900,actor,fail_art=True)
    browser.close()
