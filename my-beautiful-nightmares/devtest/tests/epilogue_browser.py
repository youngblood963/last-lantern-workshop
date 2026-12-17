"""Exercise the actual rooftop farewell and full illustrated epilogue, including Web Audio."""
import os
from pathlib import Path
from dialogue_browser_helpers import advance_bubble
from playwright.sync_api import sync_playwright

URL=os.getenv('MBN_TEST_URL','http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
VIEWS=(('desktop',1440,900),('portrait',390,844),('landscape',844,390))
ROSTER=['living-doll','werewolf','living-machine','abomination','ghost','gargoyle','troll']
ARCHIVE=Path(__file__).resolve().parents[3]/'docs/audio-archive'
FINAL='the-final-lullaby.mp3'
KEEP='the-keeps-lullaby.mp3'

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for label,w,h in VIEWS:
        context=browser.new_context(viewport={'width':w,'height':h},has_touch=label!='desktop',is_mobile=label!='desktop',reduced_motion='reduce')
        # Serve the exact archive bytes at the candidate's R2 URLs. Production
        # publication independently verifies the public response against them.
        def serve_archive(track):
            def handle(route):
                route.fulfill(path=ARCHIVE/track,content_type='audio/mpeg',
                              headers={'Access-Control-Allow-Origin':'*'})
            return handle
        for track in (FINAL,KEEP):
            context.route('**/'+track,serve_archive(track))
        context.add_init_script("""(() => {
          localStorage.setItem('llw-mbn-sound','on');
          const bytes=new WeakMap(),buffers=new WeakMap(),params=new WeakMap();
          const fetchOriginal=window.fetch;
          window.fetch=async function(...args) {
            const response=await fetchOriginal.apply(this,args);
            const read=response.arrayBuffer.bind(response);
            response.arrayBuffer=async()=>{const a=await read();bytes.set(a,String(args[0]));return a};
            return response;
          };
          const decode=AudioContext.prototype.decodeAudioData;
          AudioContext.prototype.decodeAudioData=async function(a,...rest){
            const url=bytes.get(a),buffer=await decode.call(this,a,...rest);buffers.set(buffer,url);return buffer;
          };
          window.musicEvents=[];
          const connect=AudioBufferSourceNode.prototype.connect;
          AudioBufferSourceNode.prototype.connect=function(n,...rest){
            if(n.gain)params.set(n.gain,this);return connect.call(this,n,...rest)
          };
          const ramp=AudioParam.prototype.linearRampToValueAtTime;
          AudioParam.prototype.linearRampToValueAtTime=function(value,at){
            const s=params.get(this);if(s)musicEvents.push({type:'ramp',url:buffers.get(s.buffer),value,at});
            return ramp.call(this,value,at)
          };
          for(const type of ['start','stop']){
            const original=AudioBufferSourceNode.prototype[type];
            AudioBufferSourceNode.prototype[type]=function(at,...rest){
              musicEvents.push({type,url:buffers.get(this.buffer),at:at??0,loop:this.loop,duration:this.buffer?.duration});
              return original.call(this,at,...rest)
            }
          }
        })();""")
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(URL,wait_until='domcontentloaded')
        page.evaluate("""found=>{
            const progress={version:1,chapter:6,room:'six-rooftop',inventory:[],acquired:[],found,
              story:{castle:{gameplayVersion:2,crossing:'troll',roof:true}},hints:{},shadow:0,knocks:0,door:false,
              intro:false,finished:false,dialogue:null,pending:null,reduceMotion:true};
            localStorage.setItem('llw-mbn-saves-v1:auto',JSON.stringify({version:1,name:'Finale fixture',progress}));
            localStorage.setItem('llw-mbn-voice','off');
        }""",ROSTER)
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button',name='Continue',exact=True).click()
        stage=page.locator('#stage')
        page.wait_for_function("(name)=>musicEvents.some(e=>e.type==='start'&&e.url?.endsWith(name))",arg=KEEP,timeout=30000)
        # Exercise the owner-approved rooftop restoration and farewell, not the
        # retired pre-restoration departure dialogue.
        page.get_by_role('button',name='Talk',exact=True).click()
        stage.locator('[data-target="original-gargoyle"]').click()
        assert 'There you are!' in stage.locator('.bubble').inner_text()
        def drain():
            lines=[]
            for _ in range(20):
                bubble=stage.locator('.bubble')
                if not bubble.is_visible(): return lines
                lines.append(bubble.inner_text());advance_bubble(bubble)
            raise AssertionError('Unexpected rooftop dialogue loop')
        drain()
        page.get_by_role('button',name='Hand',exact=True).click()
        page.locator('#abilities-button').click()
        page.locator('[data-choice="troll"]').click()
        page.get_by_role('button',name='Return to Scene',exact=True).click()
        stage.locator('[data-target="broken-gargoyle"]').click()
        lines=drain();assert any('almost midnight' in line for line in lines),lines
        assert not page.evaluate("(name)=>musicEvents.some(e=>e.type==='start'&&e.url?.endsWith(name))",FINAL)
        page.locator('#abilities-button').click()
        page.locator('[data-choice="gargoyle"]').click()
        page.get_by_role('button',name='Return to Scene',exact=True).click()
        stage.locator('[data-target="sky"]').click()
        page.wait_for_function("(name)=>musicEvents.some(e=>e.type==='start'&&e.url?.endsWith(name))",arg=FINAL,timeout=30000)
        events=page.evaluate('musicEvents')
        castle_stop=next(e for e in events if e['type']=='stop' and e.get('url','').endswith(KEEP))
        final_start=next(e for e in events if e['type']=='start' and e.get('url','').endswith(FINAL))
        assert final_start['at']>=castle_stop['at']-.001,(label,events)
        assert final_start['loop'] and final_start['duration']>200
        assert any(e['type']=='ramp' and e.get('url','').endswith(KEEP) and e['value']==0 and e['at']==castle_stop['at'] for e in events)
        bubble=stage.locator('.epilogue-dialogue')
        page.wait_for_function("document.querySelector('#stage .epilogue-dialogue')?.textContent.includes('certainly was an adventure')")
        assert page.locator('#cursors').is_hidden()
        for control in ('inventory-button','abilities-button','sanctuary','guide'):
            assert page.locator('#'+control).is_hidden()
        assert stage.locator('.hotspot,.exit-arrow,.sprite').count()==0
        def click_line(expected):
            bubble.wait_for(state='visible',timeout=30000)
            assert expected in bubble.inner_text(),(label,expected,bubble.inner_text())
            img=stage.locator('.epilogue-art:not(.epilogue-out):not(.epilogue-in)')
            img.evaluate('e=>e.decode()')
            assert img.evaluate("e=>getComputedStyle(e).objectFit==='contain'&&e.naturalWidth/e.naturalHeight>1.7")
            assert bubble.evaluate("""e=>{const r=e.getBoundingClientRect();return r.x>=0&&r.y>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5}"""),(label,expected)
            page.wait_for_timeout(700)
            advance_bubble(bubble)
        click_line('certainly was an adventure')
        page.reload(wait_until='domcontentloaded')
        page.get_by_role('button',name='Continue',exact=True).click()
        page.wait_for_function("(name)=>musicEvents.some(e=>e.type==='start'&&e.url?.endsWith(name))",arg=FINAL,timeout=30000)
        for line in ["I'm glad you came with me",'pretty brave','monsters aren\'t nearly','something I want to show you']:
            click_line(line)
        for line in ["there's nothing in here",'Look closer.','what is this place','where my friends live','Were they always there','waiting for someone to find them',"They're lucky","I'm lucky",'Goodnight.']:
            click_line(line)
        title=stage.locator('.epilogue-title:not(.epilogue-in)')
        title.wait_for(state='visible',timeout=30000)
        title.evaluate('e=>e.decode()')
        assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.story.castle.epilogue.complete")
        assert page.evaluate("JSON.parse(localStorage.getItem('llw-mbn-saves-v1:auto')).progress.found")==ROSTER
        assert page.locator('#options').is_enabled()
        events=page.evaluate('musicEvents')
        starts=[e for e in events if e['type']=='start' and e.get('url','').endswith(FINAL)]
        stops=[e for e in events if e['type']=='stop' and e.get('url','').endswith(FINAL)]
        assert len(starts)==1 and starts[0]['loop'] and len(stops)==1,(label,events)
        assert any(e['type']=='ramp' and e.get('url','').endswith(FINAL) and e['value']==0 and e['at']==stops[0]['at'] for e in events)
        page.wait_for_timeout(2800)
        assert page.evaluate("(name)=>musicEvents.filter(e=>e.type==='start'&&e.url?.endsWith(name)).length",FINAL)==1
        assert not errors,(label,errors)
        context.close()
        print(label+' entire finale, artwork, save/load, controls, nonoverlapping music transition, unbroken loop and final fade verified',flush=True)
    browser.close()
