"""Play newly implemented voices through the game's real scene interactions."""
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

URL = os.getenv('MBN_TEST_URL', 'http://127.0.0.1:8878/my-beautiful-nightmares/devtest/')
ROOT = Path(__file__).resolve().parents[3]
manifest_text = (ROOT / 'my-beautiful-nightmares/devtest/voice-assets.mjs').read_text()
manifest = json.loads(manifest_text[manifest_text.index('['):manifest_text.rindex(']') + 1])
new_lines = {
    ('Living Doll', 'You missed a note.'),
    ('Living Doll', "And apparently you can't sing."),
    ('Living Doll', 'Oh, that dreadful child. I adore her.'),
    ('Living Doll', 'If you need something from a small space, you only have to ask.'),
    ('Living Doll', "A battery? That's what you needed? Do you have any idea what's living under that couch? Disgusting."),
    ('Living Doll', 'Here’s the shovel. It’s bigger than it looked.'),
    ('Skeleton', "Hey! That's mine!"),
}
clips = {(entry['speaker'], entry['text']): entry['file'] for entry in manifest
         if (entry['speaker'], entry['text']) in new_lines}
assert set(clips) == new_lines, f'new lines missing from manifest: {new_lines - set(clips)}'
lottie_url = next(entry['file'] for entry in manifest
                  if entry['speaker'] == 'Lottie' and entry['text'] == 'Oh! You can see me.')


def progress(chapter, room, inventory=(), acquired=(), found=()):
    return {
        'version': 1, 'chapter': chapter, 'room': room,
        'inventory': list(inventory), 'acquired': list(acquired), 'found': list(found),
        'story': {}, 'hints': {}, 'shadow': 0, 'knocks': 0, 'door': False,
        'intro': True, 'finished': False, 'dialogue': None, 'pending': None,
        'reduceMotion': False,
    }


def seed_and_continue(browser, width, height, mobile, saved_progress, errors):
    record = {'version': 1, 'name': 'Voice playback check', 'timestamp': None,
              'progress': saved_progress}
    context = browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1,
                                  has_touch=mobile, is_mobile=mobile)
    page = context.new_page()
    page.add_init_script(f"localStorage.setItem('llw-mbn-saves-v1:auto', {json.dumps(json.dumps(record))}); localStorage.setItem('llw-mbn-voice','on');")
    page.add_init_script("""(() => {
      const play = HTMLMediaElement.prototype.play;
      window.__mbnVoiceEvents = [];
      window.__mbnSfxEvents = [];
      HTMLMediaElement.prototype.play = function(...args) {
        const url = this.currentSrc || this.src;
        if (url.includes('/my-beautiful-nightmares/voice/')) {
          this.addEventListener('playing', () => window.__mbnVoiceEvents.push({type:'playing',url,duration:this.duration}), {once:true});
          this.addEventListener('ended', () => window.__mbnVoiceEvents.push({type:'ended',url}), {once:true});
        } else if (url.includes('player-hum.mp3')) {
          this.addEventListener('playing', () => window.__mbnSfxEvents.push({url,duration:this.duration}), {once:true});
        }
        return play.apply(this, args);
      };
      window.__mbnMusicSources = {starts:0,stops:0};
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        const createSource = AudioContextClass.prototype.createBufferSource;
        AudioContextClass.prototype.createBufferSource = function(...args) {
          const source = createSource.apply(this,args);
          const start = source.start.bind(source), stop = source.stop.bind(source);
          source.start = (...values) => { window.__mbnMusicSources.starts++; return start(...values); };
          source.stop = (...values) => { window.__mbnMusicSources.stops++; return stop(...values); };
          return source;
        };
      }
    })();""")
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL, wait_until='networkidle')
    page.get_by_role('button', name='Continue', exact=True).click()
    expect(page.locator('#game')).to_be_visible()
    return page


def choose(page, category, choice):
    button = 'Inventory' if category == 'item' else 'Abilities'
    page.get_by_role('button', name=button, exact=True).click()
    card = page.locator(f'[data-choice="{choice}"]')
    expect(card).to_be_visible()
    card.click()
    page.get_by_role('button', name='Return to Scene', exact=True).click()


def click_target(page, name, mobile):
    target = page.locator(f'[data-target="{name}"]')
    expect(target).to_be_visible()
    target.tap() if mobile else target.click()


def current_bubble(page):
    bubble = page.locator('.bubble')
    expect(bubble).to_be_visible()
    return bubble.locator('strong').inner_text(), bubble.locator('span').inner_text()


def assert_voice(page, speaker, text):
    assert current_bubble(page) == (speaker, text), (speaker, text, current_bubble(page))
    url = clips[(speaker, text)]
    page.wait_for_function('(url) => window.__mbnVoiceEvents.some(e => e.type === "playing" && e.url === url)',
                           arg=url, timeout=20000)
    assert page.locator('.bubble span').inner_text() == text, 'voice began with a different dialogue bubble'
    decoded = page.evaluate('(url) => window.__mbnVoiceEvents.find(e => e.type === "playing" && e.url === url)', url)
    assert decoded and decoded['duration'] > 0, f'R2 audio did not decode: {text!r}'


def ensure_text_only(page, speaker, text):
    assert current_bubble(page) == (speaker, text)
    before = page.evaluate('window.__mbnVoiceEvents.length')
    page.wait_for_timeout(300)
    events = page.evaluate('(fromIndex) => window.__mbnVoiceEvents.slice(fromIndex)', before)
    assert not any(event['type'] == 'playing' for event in events), f'{speaker} line unexpectedly voiced: {text}'


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('MBN_CHROMIUM') or None,
                                 args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    for label, width, height, mobile in [('desktop', 1440, 1000, False), ('mobile', 390, 844, True)]:
        errors = []

        # Preserve the existing Lottie path as a voice playback regression check.
        lottie_progress = progress(1, 'street')
        lottie_progress['dialogue'] = {'lines': [['Lottie', 'Oh! You can see me.']], 'index': 0}
        page = seed_and_continue(browser, width, height, mobile, lottie_progress, errors)
        assert current_bubble(page) == ('Lottie', 'Oh! You can see me.')
        page.wait_for_function('(url) => window.__mbnVoiceEvents.some(e => e.type === "playing" && e.url === url)',
                               arg=lottie_url, timeout=20000)
        lottie_audio = page.evaluate('(url) => window.__mbnVoiceEvents.find(e => e.type === "playing" && e.url === url)', lottie_url)
        assert lottie_audio and lottie_audio['duration'] > 0, 'existing Lottie clip did not decode'

        # Real sheet-music scene: five recorded Living Doll lines and text-only player lines.
        page.close()
        page = seed_and_continue(browser, width, height, mobile, progress(1, 'bedroom', ['music'], ['music']), errors)
        page.wait_for_function('window.__mbnMusicSources.starts >= 1', timeout=20000)
        page.wait_for_timeout(1800)
        music_start_count = page.evaluate('window.__mbnMusicSources.starts')
        music_stop_count = page.evaluate('window.__mbnMusicSources.stops')
        choose(page, 'item', 'music')
        click_target(page, 'shelf', mobile)
        page.wait_for_function('window.__mbnSfxEvents.length > 0', timeout=10000)
        effect = page.evaluate('window.__mbnSfxEvents[0]')
        assert effect['duration'] > 0, 'sheet music sound effect did not decode'
        doll_exchange = [
            ('You', '♪ …'),
            ('Living Doll', 'You missed a note.'),
            ('You', 'You can talk?!'),
            ('Living Doll', "And apparently you can't sing."),
            ('You', 'Lottie sent me.'),
            ('Living Doll', 'Oh, that dreadful child. I adore her.'),
            ('Living Doll', 'If you need something from a small space, you only have to ask.'),
        ]
        for index, (speaker, text) in enumerate(doll_exchange):
            if speaker == 'You':
                ensure_text_only(page, speaker, text)
            else:
                assert_voice(page, speaker, text)
            if index < len(doll_exchange) - 1:
                page.locator('.bubble').press('Enter')
        page.locator('.bubble').press('Enter')
        expect(page.locator('.bubble')).to_have_count(0)
        assert page.evaluate('window.__mbnMusicSources.starts') == music_start_count, 'chapter soundtrack restarted during dialogue'
        assert page.evaluate('window.__mbnMusicSources.stops') == music_stop_count, 'chapter soundtrack stopped during dialogue'

        # Battery discovery and the Chapter Two shovel interaction.
        page.close()
        page = seed_and_continue(browser, width, height, mobile, progress(1, 'living', found=['living-doll']), errors)
        choose(page, 'ability', 'living-doll')
        line = "A battery? That's what you needed? Do you have any idea what's living under that couch? Disgusting."
        click_target(page, 'couch', mobile)
        assert_voice(page, 'Living Doll', line)

        page.close()
        page = seed_and_continue(browser, width, height, mobile, progress(2, 'cottage-front', ['light'], ['light'], ['living-doll']), errors)
        choose(page, 'item', 'light')
        click_target(page, 'porch', mobile)
        ensure_text_only(page, 'You', 'The beam picks out a shovel tucked under the porch.')
        page.locator('.bubble').press('Enter')
        expect(page.locator('.bubble')).to_have_count(0)
        choose(page, 'ability', 'living-doll')
        click_target(page, 'porch', mobile)
        assert_voice(page, 'Living Doll', 'Here’s the shovel. It’s bigger than it looked.')

        # Chapter Four Skeleton interaction.
        page.close()
        page = seed_and_continue(browser, width, height, mobile, progress(4, 'farm-basement', found=['skeleton']), errors)
        choose(page, 'ability', 'skeleton')
        click_target(page, 'bonnet', mobile)
        assert_voice(page, 'Skeleton', "Hey! That's mine!")
        assert not errors, f'{label} browser errors: {errors}'
        print(f'{label} {width}x{height}: existing Lottie voice plus all seven new clips played from public R2 in matching gameplay bubbles; You lines stayed silent.')
        page.close()
    browser.close()
