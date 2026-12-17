"""Real media elements, music ducking and cached effect restart in three viewports."""
import json,os
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright,expect
URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
GAME=Path(__file__).resolve().parents[1]
ARCHIVE=Path(__file__).resolve().parents[3]/'docs/audio-archive'
rows=json.loads((GAME/'voice-assets.mjs').read_text().split('=',1)[1].strip().rstrip(';'))
select=lambda speaker:next(r for r in rows if r['speaker']==speaker)
abom=select('Abomination')
undertaker=next(r for r in rows if r.get('generationId')=='vyfbaPGRY4sgRgKTNf2r')
manifest=json.loads((ARCHIVE/'chapter-six-abomination/manifest.json').read_text())
abom_file=next(r['filename'] for r in manifest['recordings'] if r['text']==abom['text'])
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
 for w,h,mobile in [(1440,900,False),(390,844,True),(844,390,True)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
  ctx.route('**/the-keeps-lullaby.mp3',lambda r:r.fulfill(path=ARCHIVE/'the-keeps-lullaby.mp3',content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'}))
  ctx.route(abom['file'],lambda r:r.fulfill(path=ARCHIVE/'chapter-six-abomination'/abom_file,content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'}))
  ctx.route(undertaker['file'],lambda r:r.fulfill(path=ARCHIVE/'undertaker-human-intro/undertaker-human-intro.mp3',content_type='audio/mpeg',headers={'Access-Control-Allow-Origin':'*'}))
  ctx.add_init_script("""localStorage.setItem('llw-mbn-music-enabled','on');localStorage.setItem('llw-mbn-sfx-enabled','on');localStorage.setItem('llw-mbn-voice','on');localStorage.setItem('llw-mbn-music-volume','0.3');localStorage.setItem('llw-mbn-sfx-volume','0.6');localStorage.setItem('llw-mbn-voice-volume','0.8');
   window.auditClips=[];window.auditDucks=[];window.auditVoiceGains=[];
   const Native=window.Audio;window.Audio=function(...args){const a=new Native(...args);const play=a.play;a.play=function(...p){a.auditUrl=a.src;return play.apply(a,p)};auditClips.push(a);return a};window.Audio.prototype=Native.prototype;
   const target=AudioParam.prototype.setTargetAtTime;AudioParam.prototype.setTargetAtTime=function(v,...args){auditDucks.push(v);return target.call(this,v,...args)};
   const connect=MediaElementAudioSourceNode.prototype.connect;MediaElementAudioSourceNode.prototype.connect=function(node,...args){auditVoiceGains.push(node.gain?.value);return connect.call(this,node,...args)};
  """)
  page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(URL,wait_until='domcontentloaded')
  page.evaluate("""async()=>{const {newGame}=await import('./world.mjs');const s={...newGame(),chapter:6,room:'six-upper',intro:true,reduceMotion:true,story:{castle:{gameplayVersion:2,retired:true}}};localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Audio audit fixture',progress:s}));}""")
  page.reload(wait_until='domcontentloaded');page.locator('#continue').click()
  page.get_by_role('button',name='Hand',exact=True).click()
  page.locator('#stage [data-target=dog]').click()
  expect(page.locator('#stage .bubble strong')).to_have_text('You')
  expect(page.locator('#stage .bubble span')).to_have_text("I wouldn't do that if I were you. He might start barking.")
  advance_bubble(page.locator('#stage .bubble'))
  expect(page.locator('#stage .bubble')).to_be_hidden()
  for speaker,db in [('Neighbor',-6),('Gargoyle',-3.5),('Broken Gargoyle',0),('Abomination',0),('Undertaker',-4.5)]:
   row=undertaker if speaker=='Undertaker' else select(speaker);url=row['file']
   page.evaluate("""async r=>{const v=await import('./voice.mjs?v=hide-dialogue-unified-1');v.syncDialogueVoice({lines:[[r.speaker,r.text]],index:0})}""",row)
   page.wait_for_function("""([url,volume])=>auditClips.some(a=>a.auditUrl===url&&a.currentTime>0&&!a.paused&&Math.abs(a.volume-volume)<.00001)""",arg=[url,.8*10**(db/20)],timeout=20000)
   page.evaluate("""async()=>{const v=await import('./voice.mjs?v=hide-dialogue-unified-1');v.setVoiceVolume(.25)}""")
   assert page.evaluate("""([url,volume])=>auditClips.some(a=>a.auditUrl===url&&Math.abs(a.volume-volume)<.00001)""",[url,.25*10**(db/20)])
   page.evaluate("""async()=>{const v=await import('./voice.mjs?v=hide-dialogue-unified-1');v.setVoiceVolume(.8);v.clearDialogueVoice()}""")
  assert page.evaluate("auditVoiceGains.length===1&&Math.abs(auditVoiceGains[0]-10**(.325))<.001")
  assert page.evaluate("auditDucks.some(x=>Math.abs(x-.075)<.0001)&&auditDucks.some(x=>Math.abs(x-.3)<.0001)")
  # Replay a real, existing effect immediately after pause; its old queued pause
  # must not remove the active replay from volume and navigation cleanup.
  page.evaluate("""async()=>{const a=await import('./audio.mjs?v=final-audio-audit-1');window.auditEffect=new Audio('./art/sacristy-moan.wav');auditEffect.volume=.5;a.playEffect(auditEffect);auditEffect.pause();a.playEffect(auditEffect);}""")
  page.wait_for_function("auditEffect.currentTime>0&&!auditEffect.paused",timeout=10000)
  page.evaluate("""async()=>{const a=await import('./audio.mjs?v=final-audio-audit-1');a.setEffectVolume(.2)}""")
  assert page.evaluate("Math.abs(auditEffect.volume-.1)<.00001")
  page.locator('#stage .exit-arrow[data-target=six-tapestry]').click()
  page.wait_for_function("auditEffect.paused")
  assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.room")=='six-tapestry'
  assert not errors,errors
  print(f'{w}x{h}: dog text-only assignment, measured voice trims including new Undertaker recording, live Abomination graph, music ducking, volume adjustment, cached effect restart and room-exit cleanup passed',flush=True)
  ctx.close()
 browser.close()
