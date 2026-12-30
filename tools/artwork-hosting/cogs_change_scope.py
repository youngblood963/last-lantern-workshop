"""Fail-closed Cogs & Coin pilot: classify the actual net change, not a filename.

Only reviewed, narrowly bounded transformations qualify for a reduced suite.
New/removed/renamed code, arbitrary JS, test edits, unknown assets and changes
to the public pin not represented by the tested runtime require level 3.
"""
import json
import re
import subprocess

ROOT = 'brass-broker/'
DEV = ROOT + 'devtest/'
PIN = ROOT + 'public-release.json'
INDEX = DEV + 'index.html'
START = DEV + 'start.js'
AUDIO = DEV + 'audio.js'
BROWSER = DEV + 'tests/browser.py'
INTRO_BUTTON = "    btn(panel,'Return to main menu',menu,'secondary');\n"
INTRO_ASSERT = ("        assert page.locator('#opening-panel button').count()==1\n"
                "        assert page.locator('#opening-panel button').inner_text()==label\n")
INTRO_CLICK = "        page.get_by_role('button',name=label,exact=True).click()"
STYLE = re.compile(r'<style>([^<]*)</style>', re.S)
CACHE = re.compile(r'(<script src="\./(?:start|audio)\.js\?v=)[0-9]+(" defer></script>)')
CSS_FILES = {ROOT+'landing.css', ROOT+'ornate-buttons.css', DEV+'interface/victorian.css'}
ART = re.compile(r'brass-broker/(?:button-art/|devtest/(?:interface/|rooms/))[-a-zA-Z0-9_/]+\.(?:png|webp|jpg|jpeg)')
SFX = re.compile(r'brass-broker/devtest/sfx/[a-z0-9-]+\.mp3')
SOUNDTRACK = re.compile(r'docs/audio-archive/cogs-and-coin/(?:soundtrack-manifest\.json|[a-z0-9-]+\.mp3)')
TRACK = re.compile(r"(?<=url:')https://assets\.lastlanternworkshop\.com/cogs-and-coin/audio/[a-f0-9]{64}/[a-z0-9-]+\.mp3(?=')")
CUES = re.compile(r"(?<=const cueNames=new Set\(\[)(?:'[a-z-]+'(?:, ?'[a-z-]+')*)(?=\]\);)")
CSS_REF = re.compile(r'url\s*\([^)]*\)|@import[^;]*;', re.I)

def git(*args):
    return subprocess.check_output(['git', *args], stderr=subprocess.DEVNULL)

def read(rev, path):
    mode = git('ls-tree', rev, '--', path).split(b' ', 1)[0]
    if mode != b'100644':
        raise ValueError('not a regular tracked file')
    return git('show', f'{rev}:{path}').decode('utf-8')

def valid_css(old, new):
    # No markup injection, new imports or changed URL targets in fast path.
    return '<' not in new and CSS_REF.findall(old) == CSS_REF.findall(new)

def html_presentation(old, new, paths):
    # Exactly one literal style block; no HTML/JS is stripped except approved
    # cache counters for a script that is itself in the classified diff.
    a, b = STYLE.findall(old), STYLE.findall(new)
    if len(a) != 1 or len(b) != 1 or not valid_css(a[0], b[0]):
        return False
    def normalize(src):
        src = STYLE.sub('<style></style>', src)
        return CACHE.sub(lambda m: m[1]+'VERSION'+m[2] if
                         DEV+m[1].split('./')[1].split('?')[0] in paths else m[0], src)
    return normalize(old) == normalize(new)

def audio_only(old, new):
    # Only data-only changes to approved soundtrack URLs or cue names. New
    # audio behavior / effects integrated with gameplay still gets level 3.
    normalize = lambda s: CUES.sub('CUE_NAMES', TRACK.sub('TRACK_URL', s))
    return normalize(old) == normalize(new)

def pin_matches(rev, read_file, runtime_matches):
    data = json.loads(read_file(rev, PIN))
    pin = data['revision']
    return bool(re.fullmatch(r'[a-f0-9]{40}', pin) and runtime_matches(pin, rev))

def classify_cogs(paths, base, *, read_file=read, runtime_matches=None, regular=None):
    """Return (level, reason). On missing or ambiguous evidence, use full tests."""
    paths = set(paths)
    def core(reason):
        return 3, reason
    if not base or not paths:
        return core('missing baseline or Cogs changes')
    if runtime_matches is None:
        runtime_matches = pinned_runtime_matches
    if regular is None:
        regular = regular_file
    level = 1
    try:
        if not (pin_matches(base, read_file, runtime_matches) and
                pin_matches('HEAD', read_file, runtime_matches)):
            return core('public pin differs from tested runtime or is unavailable')
        intro = START in paths and read_file(base, START).count(INTRO_BUTTON) == 1 and (
            read_file(base, START).replace(INTRO_BUTTON, '', 1) == read_file('HEAD', START))
        for path in sorted(paths):
            if path == PIN:
                old, new = (json.loads(read_file(rev, path)) for rev in (base, 'HEAD'))
                if {k:v for k,v in old.items() if k != 'revision'} != {k:v for k,v in new.items() if k != 'revision'}:
                    return core('release metadata other than pin changed')
            elif path == START and intro:
                pass
            elif path == BROWSER and intro:
                old, new = (read_file(rev, path) for rev in (base, 'HEAD'))
                # Recognize only the exact strengthening of the introduction
                # regression in the historical button-removal PR.
                if old.count(INTRO_CLICK) != 1 or old.replace(INTRO_CLICK, INTRO_ASSERT+INTRO_CLICK, 1) != new:
                    return core('browser regression changed')
            elif path == INDEX:
                if not html_presentation(read_file(base,path), read_file('HEAD',path), paths):
                    return core('mixed HTML/JavaScript or unreviewed markup changed')
            elif path in CSS_FILES:
                if not valid_css(read_file(base,path), read_file('HEAD',path)):
                    return core('CSS references or markup changed')
            elif ART.fullmatch(path):
                if not regular(base,path) or not regular('HEAD',path):
                    return core('art added, removed or not a regular file')
            elif path == AUDIO:
                if not audio_only(read_file(base,path), read_file('HEAD',path)):
                    return core('unreviewed audio behavior changed')
                level = 2
            elif SFX.fullmatch(path) or SOUNDTRACK.fullmatch(path):
                if not regular('HEAD',path):
                    return core('audio deleted or not a regular file')
                level = 2
            else:
                return core('unreviewed path or shared infrastructure changed')
    except (OSError, ValueError, TypeError, KeyError, subprocess.SubprocessError):
        return core('missing or invalid change evidence')
    return level, 'reviewed presentation and/or audio changes'

def regular_file(rev, path):
    return git('ls-tree', rev, '--', path).split(b' ',1)[0] == b'100644'

def pinned_runtime_matches(pin, rev):
    # A pin may differ in test/docs files (not published), but never runtime.
    if not git('ls-tree', pin, '--', DEV.rstrip('/')):
        return False
    paths = git('diff','--name-only','--no-renames','-z',pin,rev,'--',DEV).decode().split('\0')
    return all(not p or p.startswith(DEV+'tests/') for p in paths)
