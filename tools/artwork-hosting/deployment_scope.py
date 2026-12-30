"""Classify the net diff from the last successful build, not just the last commit."""
import argparse
import json
from pathlib import Path
import subprocess
from cogs_change_scope import classify_cogs
from project_audio_scope import PROJECTS, project_for_path, unknown_soundtrack_path, approved_bootstrap

# Stable scope keys keep the existing workflow wiring compatible.
GAMES = ('mbn', 'route127', 'neon', 'chess', 'veiled', 'metalkeep',
         'lantern', 'luna', 'adventure_lab', 'brass', 'tnwl', 'audiobook', 'keeper')
PREFIXES = {'my-beautiful-nightmares': 'mbn', 'route127': 'route127',
            'neon-in-the-snow': 'neon', 'combat-chess': 'chess',
            'veiled-moon': 'veiled', 'metalkeep': 'metalkeep', 'lantern': 'lantern',
            'lunas-game': 'luna', 'brass-broker': 'brass', 'reading': 'audiobook',
            'the-names-we-lost': 'tnwl', 'lantern-keeper': 'keeper',
            'monitoring': 'keeper'}
BATCHES = {
    'chapter_five_music': 'docs/audio-archive/the-toy-factory-waltz.mp3',
    'chapter_six_music': 'docs/audio-archive/the-keeps-lullaby.mp3',
    'epilogue_music': 'docs/audio-archive/the-final-lullaby.mp3',
    'curtain_music': 'docs/audio-archive/curtain-call/',
    'chapter_five_voice': 'docs/audio-archive/chapter-five-voices/',
    'chapter_six_lottie': 'docs/audio-archive/chapter-six-lottie/',
    'housekeeper': 'docs/audio-archive/chapter-six-housekeeper/',
    'abomination': 'docs/audio-archive/chapter-six-abomination/',
    'caretaker': 'docs/audio-archive/chapter-six-caretaker/',
    'vampire': 'docs/audio-archive/chapter-six-vampire/',
    'ghost': 'docs/audio-archive/chapter-six-ghost/',
    'ghost_alt': 'docs/audio-archive/chapter-six-ghost-alternate/',
    'lottie_audit': 'docs/audio-archive/lottie-audit-corrections/',
    'lottie_clue': 'docs/audio-archive/lottie-clue-corrections/',
    'lottie_final': 'docs/audio-archive/lottie-final-batch-one/',
    'old_woman': 'docs/audio-archive/old-woman-final-batch-two/',
    'original_gargoyle': 'docs/audio-archive/original-gargoyle-final-batch-three/',
    'second_gargoyle': 'docs/audio-archive/second-gargoyle-final-batch-four/',
    'human_undertaker': 'docs/audio-archive/undertaker-human-intro/',
    'hide_voice': 'docs/audio-archive/lottie-hide-seek/',
    'hide_music': 'docs/audio-archive/hide-seek/',
}
# Public presentation files, not game runtime. The shared website browser suite
# always checks links, responsive layout, disclosures and public launch routes.
# Keep this explicit so new/unknown project files remain conservatively scoped.
WEBSITE_FILES = frozenset({
    'index.html', 'about.html', 'support.html', 'privacy.html', 'creator.html',
    'the-names-we-lost.html', 'sitemap.xml', 'robots.txt', 'styles.css',
    'workshop-nav.css', 'workshop-nav.js', 'project-release.css',
    'my-beautiful-nightmares/index.html',
    'my-beautiful-nightmares/launch.css',
    'my-beautiful-nightmares/storybook.css',
    'my-beautiful-nightmares/storybook.js',
    'route127/index.html',
    'neon-in-the-snow/index.html', 'neon-in-the-snow/page.css',
    'combat-chess/index.html',
    'veiled-moon/showcase.html',
    'lunas-game/index.html', 'lunas-game/words.css', 'lunas-game/cover.mjs',
})

# Media archive changes are intentionally separate from runtime changes. The
# private gift has pinned, local runtime copies: adventure-lab changes do not
# implicitly affect it. Its actual source directory is reading/.
MEDIA = ('chapter_two_voice', 'animal_sfx', 'character_voice', 'environment_sfx',
         'voice_recovery', 'wintermere_audio', 'wintermere_artwork', 'project_audio')
IMAGES = ('.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.avif')
SITE_GAMES = tuple(game for game in GAMES if game != 'keeper')
WEBSITE_FILES |= frozenset({
    'CNAME', 'app-ads.txt', 'Favicon.png', 'last-lantern-logo.png',
    'metalkeep-showcase.png', 'route-127-showcase.png', 'veiled-moon-showcase.png',
    'workshop-emblem.webp', 'workshop-gear.svg', 'workshop-house.svg',
    'workshop-lantern.svg', 'workshop-mark.svg', 'workshop-windmill.svg',
    'lunas-game/social-cover.png',
})

def matches(path, prefix):
    return path.startswith(prefix) if prefix.endswith('/') else path == prefix

def documentation(path):
    # Media manifests, source packages and executable tests are NOT docs just
    # because they happen to live under a docs directory.
    name = path.rsplit('/', 1)[-1].lower()
    return (name.endswith(('.md', '.rst', '.adoc')) or
            name in ('readme', 'readme.txt', 'changelog', 'license', 'license.txt'))

def classify(paths, full=False, approved_audio_paths=frozenset()):
    result = dict.fromkeys((*GAMES, *BATCHES, *MEDIA), full)
    result.update(full=full, artwork=full, website=full)
    def shared():
        # Unknown code / infrastructure can affect every project, but does not
        # justify republishing unchanged media. Historical audit is opt-in.
        for game in GAMES:
            result[game] = True
        result['website'] = True

    for path in paths:
        if not full and path in approved_audio_paths:
            result['project_audio'] = result['brass'] = True
            continue
        top = path.split('/')[0]
        if documentation(path) or path.startswith('development_archive/'):
            continue
        if path in WEBSITE_FILES or path.startswith('assets/workshop/'):
            result['website'] = True
        elif path.startswith(('lunas-game/adventure-lab/', 'lunas-game/devtest/tests/adventure-engine.',
                              'lunas-game/devtest/tests/bedtime_browser.py')):
            result['adventure_lab'] = True
        elif path == 'lunas-game/devtest/tests/browser.py':
            result['luna'] = result['adventure_lab'] = True
        elif path == 'tnwl-review-693afcc6ba.html' or path.startswith('tnwl-review-'):
            result['tnwl'] = True
        elif (slug := project_for_path(path)) is not None:
            result['project_audio'] = result[PROJECTS[slug][0]] = True
        elif unknown_soundtrack_path(path):
            shared()
        elif path.startswith(('docs/audio-archive/wintermere/', 'tools/artwork-hosting/publish_wintermere_audio.py')):
            result['wintermere_audio'] = result['adventure_lab'] = result['audiobook'] = True
        elif path.startswith(('docs/artwork-archive/wintermere/', 'tools/artwork-hosting/publish_wintermere_artwork.py')):
            result['wintermere_artwork'] = result['adventure_lab'] = result['audiobook'] = True
        elif path in ('tools/artwork-hosting/audiobook_logic.cjs',
                      'tools/artwork-hosting/audiobook_browser.py'):
            result['audiobook'] = True
        elif path.startswith('docs/adventure-studio/'):
            result['audiobook'] = True
        elif path.startswith('docs/artwork-hosting/') and path.endswith(('.csv', '.zip')):
            result['artwork'] = True
            name = path.rsplit('/', 1)[-1]
            game = next((g for prefix, g in [('mbn-', 'mbn'), ('neon-', 'neon'),
                        ('route127-', 'route127')] if name.startswith(prefix)), None)
            if game:
                result[game] = True
            else:
                shared()
        elif path.startswith(('docs/audio-archive/', 'docs/audio-hosting/',
                              'docs/my-beautiful-nightmares/', 'docs/mbn-artistic-playthrough/')):
            result['mbn'] = True
        elif path.startswith(('tools/neon-cloud/', 'tools/neon-map/')):
            result['neon'] = True
        elif path == 'tools/audit-voice-coverage.mjs':
            result['mbn'] = True
        elif path.startswith(('tools/lantern-keeper/', '.github/workflows/lantern-keeper')):
            result['keeper'] = True
        elif top in PREFIXES:
            result[PREFIXES[top]] = True
        elif path.startswith('.github/workflows/mbn-') or path.startswith((
                '.github/workflows/animal-sfx-', '.github/workflows/character-voice-',
                '.github/workflows/environment-sfx-', '.github/workflows/voice-recovery-')):
            result['mbn'] = True
        elif path.startswith('.github/workflows/route127-'):
            result['route127'] = True
        elif top == 'docs':
            # Unreferenced documentation and audit evidence are not deployable.
            continue
        else:
            shared()

        for batch, prefix in BATCHES.items():
            result[batch] |= matches(path, prefix)
        result['chapter_two_voice'] |= (path.endswith('CHAPTER-TWO-VOICE-LEDGER.json') or
            path.startswith('my-beautiful-nightmares/devtest/voice-chapter-two/'))
        result['animal_sfx'] |= path == 'docs/audio-hosting/animal-sfx.csv' or path.rsplit('/',1)[-1] in ('gracie-bark.mp3','teddy-purr.mp3','crow-caw.mp3','player-hum.mp3')
        result['character_voice'] |= path == 'docs/audio-hosting/chapter-four-voices.csv' or (path.startswith('my-beautiful-nightmares/devtest/art/voices/') and path.endswith('.mp3'))
        result['environment_sfx'] |= path == 'docs/audio-hosting/environment-sfx.tsv' or path.startswith('docs/audio-hosting/environment-sfx/')
        result['voice_recovery'] |= path == 'docs/audio-hosting/voice-recovery-r2.tsv' or path.startswith(('docs/audio-hosting/mumbles-generated/','my-beautiful-nightmares/devtest/art/voices/recovered/'))
        # Wintermere archive artwork uses its own publisher, not the resolver.
        if not path.startswith('docs/artwork-archive/'):
            result['artwork'] |= path.lower().endswith(IMAGES)
    result['site'] = result['website'] or result['artwork'] or any(result[g] for g in SITE_GAMES)
    result['entry_browser'] = any(result[g] for g in ('mbn','route127','neon','chess','veiled','metalkeep','lantern','tnwl'))
    result['browser'] = result['website'] or any(result[g] for g in SITE_GAMES)
    return result

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default='')
    parser.add_argument('--full', action='store_true')
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    full = args.full or not args.base
    paths = [] if full else subprocess.check_output(
        ['git','diff','--name-only','--no-renames','-z',args.base,'HEAD']).decode().split('\0')[:-1]
    result = classify(paths, full, approved_bootstrap(args.base, paths) if not full else frozenset())
    # Keep the established project flags intact; only the Cogs pilot opts into
    # narrower suites. Scope receipts include the level and therefore cannot
    # reuse an older receipt or lower-level validation for a higher-level change.
    if result['brass']:
        relevant = [path for path in paths if not documentation(path)]
        level, reason = (3, 'full release') if full else classify_cogs(relevant, args.base)
    else:
        level, reason = 0, 'Cogs unchanged'
    result['brass_level'] = level
    result['brass_reason'] = reason
    result['base'] = args.base
    args.output.write_text(json.dumps(result, indent=2))
    print(json.dumps(result, indent=2))
    import os
    if os.getenv('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'],'a') as file:
            for key, value in result.items():
                file.write(f'{key}={str(value).lower() if isinstance(value,bool) else value}\n')
if __name__ == '__main__':
    main()

