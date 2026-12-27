"""Actual UI, storage, chapter boundary and replay tests in desktop/mobile Chromium."""
import os
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8951/')
KEY='llw-mbn-saves-v1:auto'
ROOMS=['study','street','cemetery-entrance','cathedral-exterior','cornfield-road','factory-woods','six-bridge']
TITLES=['A Little Nightmare','Things That Go Bump','Playing With Dead Things','Little Sinners','Something Wicked This Way Grows','Some Assembly Required','Home Before Midnight']
IDS=['tutorial','one','two','three','four','five','six']
def saved(page):
 return page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress")
def bootstrap(page):
 page.goto(URL,wait_until='domcontentloaded')
 page.evaluate("""()=>{localStorage.clear();localStorage.setItem('llw-mbn-sound','off');localStorage.setItem('llw-mbn-voice','off')}""")
 page.reload(wait_until='domcontentloaded')
def check_card(page,n):
 card=page.locator('#campaign-screen')
 card.locator(f'img[src*="chapter-title-{IDS[n]}.webp"]').wait_for(state='visible')
 card.locator('img').evaluate('img=>img.decode()')
 assert f'chapter-title-{IDS[n]}.webp' in card.locator('img').get_attribute('src')
 assert TITLES[n] in card.locator('.chapter-illustration-caption').inner_text()
 assert card.locator('button').count()==2
 for b in card.locator('button').all():
  assert b.is_enabled()
  bb=b.bounding_box(); assert bb['x']>=0 and bb['x']+bb['width']<=page.viewport_size['width']+1
 assert not page.locator('#game').is_visible()
 assert not page.locator('#title-screen').is_visible()
def drain(page):
 for _ in range(30):
  b=page.locator('#stage .bubble')
  if not b.is_visible():return
  advance_bubble(b)
 raise AssertionError('dialogue did not end')
def fixture(page,n):
 page.reload(wait_until='domcontentloaded')
 page.evaluate("""async n=>{
 const {newGame}=await import('./world.mjs?v=clue-corrections-1');
 const {newCampaignTutorial}=await import('./campaign.mjs?v=clue-corrections-1');
 const {exitStudy,lessons}=await import('./tutorial.mjs?v=clue-corrections-1');
 let s=newGame();s.reduceMotion=true;s.intro=true;s.found=['mumbles','living-doll','monster-under-the-bed'];s.inventory=['light'];s.acquired=['light','key','cookie','music'];
 if(n===0){s=newCampaignTutorial(true);s.tutorial=lessons.leave;s.found=['mumbles'];exitStudy(s);}
 if(n===1){s.room='backyard';s.inventory.push('key');s.dialogue={lines:[['Lottie','Only if you’re planning on staying buried.']],index:0,after:'ending'};}
 if(n===2){s.chapter=2;s.room='meadow';s.story.cemetery={hedge:true};s.found.push('werewolf','undertaker');s.dialogue={lines:[['Lottie','Look at that! A path. I wonder who’s waiting on the other side.']],index:0,sceneEffect:'razor-claws'};}
 if(n===3){s.chapter=3;s.room='under-bridge';s.story.cathedral={introduced:true,sirenReliability:1};s.dialogue={lines:[['Troll','I’ll come with you.']],index:0,after:'troll'};}
 if(n===4){s.chapter=4;s.room='farm-study';s.story.farm={towerAccess:true};s.inventory.push('crowbar','worm');s.dialogue={lines:[['Lottie','Wanna go check it out?']],index:0,after:'farm-complete'};}
 if(n===5){s.chapter=5;s.room='funhouse';s.story.workshop={factoryLayout:2};s.dialogue={lines:[['Lottie','Come on!']],index:0,after:'five-complete'};}
 localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Autosave',timestamp:null,progress:s}));
 }""",n)
 page.reload(wait_until='domcontentloaded')
 page.locator('#continue').click()
 # Final line is deliberately completed through the live dialogue control.
 page.locator('#stage .bubble').wait_for(state='visible')
 advance_bubble(page.locator('#stage .bubble'))
 if n==1:
  page.get_by_role('button',name='Leave for the Cemetery',exact=True).click()
def arrival(page,n):
 assert saved(page)['chapter']==n
 assert saved(page)['room']==ROOMS[n]
 assert not saved(page).get('tutorial')
 assert 'mumbles' in saved(page)['found']
 assert not set(saved(page)['found'])&{'ghost','hellhound','vampire','living-slime','siren','spider-creature'}
 if n==1:assert saved(page)['inventory']==[]
 if n==5:assert saved(page)['inventory']==['light']
def verify_doll_gate(page):
 page.reload(wait_until='domcontentloaded')
 page.evaluate("""async()=>{
 const {newGame}=await import('./world.mjs?v=clue-corrections-1');
 let s=newGame();Object.assign(s,{reduceMotion:true,intro:true,room:'street',found:['mumbles','monster-under-the-bed'],inventory:['light','key','music'],acquired:['light','key','music','music-left','music-right'],dialogue:{lines:[['Lottie','Only if you’re planning on staying buried.']],index:0,after:'ending'}});
 localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Autosave',timestamp:null,progress:s}));
 }""")
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
 advance_bubble(page.locator('#stage .bubble'))
 page.get_by_role('button',name='Leave for the Cemetery',exact=True).click()
 expected="Wait! We can't leave yet. I promised my little friend in the bedroom we'd take her with us."
 expect(page.locator('#stage .bubble span')).to_have_text(expected)
 assert saved(page)['chapter']==1 and not saved(page)['finished']
 assert not saved(page)['story'].get('chapterOneComplete')
 assert 'key' in saved(page)['inventory']
 drain(page)
 page.get_by_role('button',name='Leave for the Cemetery',exact=True).click()
 expect(page.locator('#stage .bubble span')).to_have_text(expected);drain(page)
 page.locator('#stage .exit-arrow[data-target="cemetery-entrance"]').click()
 expect(page.locator('#stage .bubble span')).to_have_text(expected)
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
 expect(page.locator('#stage .bubble span')).to_have_text(expected);drain(page)
 for room in ['yard','living','bedroom']:
  page.locator(f'#stage .exit-arrow[data-target="{room}"]').click()
 page.locator('#inventory-button').click()
 page.locator('[data-choice="music"]').click()
 page.get_by_role('button',name='Return to Scene',exact=True).click()
 page.locator('#stage [data-target="shelf"]').click();drain(page)
 assert 'living-doll' in saved(page)['found']
 assert 'music' not in saved(page)['inventory']
 page.get_by_role('button',name='Leave for the Cemetery',exact=True).click()
 check_card(page,2);arrival(page,2)
 assert set(saved(page)['found'])=={'mumbles','monster-under-the-bed','living-doll'}
 page.get_by_role('button',name='Continue to Next Chapter',exact=True).click()
 print('Mandatory Doll: all three departure controls, refresh, recruitment and intact key verified',flush=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox'])
 for w,h in [(1440,900),(390,844),(844,390)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},reduced_motion='reduce')
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  bootstrap(page)
  assert page.locator('#tutorial').count()==0
  page.locator('#start').click();check_card(page,0)
  page.get_by_role('button',name='Begin Adventure',exact=True).click()
  assert page.locator('#room').inner_text()=='The Study'
  assert saved(page)['tutorial']==1 and saved(page)['campaignTutorial']
  expect(page.locator('#stage .bubble')).to_be_visible()
  assert saved(page)['tutorial']==2
  page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
  assert saved(page)['tutorial']==2
  drain(page)
  page.locator('#options').click();page.get_by_role('button',name='Save Game',exact=True).click()
  page.get_by_role('button',name='Save to Slot 1',exact=True).click()
  page.locator('#save-name').fill('Tutorial checkpoint')
  page.get_by_role('button',name='Save Game',exact=True).click()
  assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:1')).progress.tutorial")==2
  page.reload(wait_until='domcontentloaded')
  page.locator('#new-game').click();page.get_by_role('button',name='Cancel',exact=True).click()
  assert saved(page)['tutorial']==2
  page.locator('#new-game').click();page.get_by_role('button',name='Start over',exact=True).click()
  check_card(page,0)
  assert saved(page)['tutorial']==2 # still protected until Begin or Skip
  page.get_by_role('button',name='Skip Tutorial',exact=True).click()
  check_card(page,1);arrival(page,1)
  page.get_by_role('button',name='Continue to Next Chapter',exact=True).click()
  drain(page);page.locator('#abilities-button').click()
  assert page.get_by_role('button',name='Mumbles',exact=False).count() or 'Shrink' in page.locator('#panel').inner_text()
  page.get_by_role('button',name='Close',exact=True).click()
  # Manual save remains separate and can be restored.
  page.reload(wait_until='domcontentloaded');page.locator('#title-load').click()
  page.get_by_role('button',name='Load Slot 1',exact=True).click()
  assert saved(page)['tutorial']==2
  print(f'{w}x{h}: new game, tutorial persistence, manual save/load, confirmation, skip and Shrink verified',flush=True)
  verify_doll_gate(page)
  for n in range(6):
   for choice in ['Continue to Next Chapter','Return to Title Screen']:
    fixture(page,n)
    check_card(page,n+1);arrival(page,n+1)
    page.get_by_role('button',name=choice,exact=True).click()
    if choice=='Return to Title Screen':
     page.locator('#title-screen').wait_for(state='visible')
     page.reload(wait_until='domcontentloaded')
     arrival(page,n+1)
     page.locator('#continue').click()
    page.locator('#game').wait_for(state='visible')
    arrival(page,n+1)
    assert page.locator('#campaign-screen').is_hidden()
   print(f'{w}x{h}: {TITLES[n]} -> {TITLES[n+1]}, both choices and refresh verified',flush=True)
  # Same recovery when a browser refresh occurs on the illustrated card itself.
  fixture(page,5);check_card(page,6)
  page.reload(wait_until='domcontentloaded');page.locator('#continue').click();arrival(page,6)
  # Replay tutorial cannot write the campaign slot, including after it is exited.
  page.evaluate("""()=>localStorage.setItem('llw-mbn-collection-v1',JSON.stringify({unlocked:true,found:['mumbles','ghost']}))""")
  page.reload(wait_until='domcontentloaded');prior=page.evaluate("localStorage.getItem('llw-mbn-saves-v1:auto')")
  page.locator('#chapter-select').click();page.get_by_role('button',name='A Little Nightmare',exact=False).click()
  assert page.locator('#room').inner_text()=='The Study'
  expect(page.locator('#stage .bubble')).to_be_visible();drain(page)
  page.locator('#options').click();page.get_by_role('button',name='Return to Title',exact=True).click()
  assert page.evaluate("localStorage.getItem('llw-mbn-saves-v1:auto')")==prior
  assert not errors,errors
  ctx.close()
 # Targeted PI-01/02/04/05: real UI load of repaired and older checkpoints.
 ctx=browser.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
 page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 bootstrap(page)
 page.evaluate("""async()=>{
 const {newGame}=await import('./world.mjs');
 const s={...newGame(),chapter:'1',room:'bedroom',intro:true,found:['mumbles','mumbles','invalid'],pending:'living-doll',dialogue:{index:99,lines:[['Living Doll','You missed a note.']],after:'living-doll'}};
 const save=(slot,progress)=>localStorage.setItem('llw-mbn-saves-v1:'+slot,JSON.stringify({version:1,name:'Test',timestamp:null,progress}));
 save('auto',s);save(1,{...newGame(),intro:true,reduceMotion:false});
 save(2,{...newGame(),chapter:1,room:'factory-gate'});
 }""")
 page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
 expect(page.locator('#stage .bubble span')).to_have_text('You missed a note.')
 assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:recovery:auto')).progress.dialogue.index")==99
 drain(page);assert saved(page)['found']==['mumbles','living-doll'] and saved(page)['chapter']==1
 page.locator('#options').click();page.get_by_role('checkbox',name='Motion Effects',exact=True).click()
 expect(page.get_by_role('checkbox',name='Motion Effects',exact=True)).not_to_be_checked()
 page.reload(wait_until='domcontentloaded');page.locator('#title-load').click()
 assert not page.get_by_role('button',name='Load Slot 2',exact=True).count()
 page.get_by_role('button',name='Load Slot 1',exact=True).click()
 assert saved(page)['reduceMotion'] is True
 page.locator('#options').click();expect(page.get_by_role('checkbox',name='Motion Effects',exact=True)).not_to_be_checked()
 # PI-03: a legacy unlocked profile with no collected monsters gets abilities,
 # but not Sanctuary cards, permanent discoveries, or minigame/music unlocks.
 bootstrap(page)
 page.evaluate("""()=>localStorage.setItem('llw-mbn-collection-v1',JSON.stringify({unlocked:true,found:[]}))""")
 page.reload(wait_until='domcontentloaded')
 page.locator('#chapter-select').click();page.get_by_role('button',name='Home Before Midnight',exact=False).click()
 # Chapter Six replay begins with protected story dialogue; finish it before opening loadout.
 expect(page.locator('#stage .bubble')).to_be_visible()
 expect(page.locator('#inventory-button')).to_be_disabled()
 expect(page.locator('#abilities-button')).to_be_disabled()
 drain(page)
 expect(page.locator('#inventory-button')).to_be_enabled()
 expect(page.locator('#abilities-button')).to_be_enabled()
 page.locator('#abilities-button').click()
 assert 'Small Spaces' in page.locator('#panel').inner_text()
 page.get_by_role('button',name='Close',exact=True).click()
 page.locator('#sanctuary').click()
 assert page.locator('[data-mask="living-doll"]').count()==1
 assert not page.locator('button.collectible').count()
 page.get_by_role('button',name='Close',exact=True).click()
 page.locator('#options').click();page.get_by_role('button',name='Return to Title',exact=True).click()
 page.locator('#chapter-select').click();page.get_by_role('button',name='Back to Main Menu',exact=True).click()
 assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-collection-v1')).found")==[]
 assert page.evaluate("localStorage.getItem('llw-mbn-saves-v1:auto')") is None
 assert page.locator('#title-sanctuary').is_hidden()
 assert not errors,errors
 print('PI-01–05: repaired dialogue, legacy slot, invalid room, motion and replay Sanctuary verified',flush=True)
 ctx.close()
 browser.close()
