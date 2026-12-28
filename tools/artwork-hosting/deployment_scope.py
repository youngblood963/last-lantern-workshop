"""Classify the net diff from the last successful build, not just the last commit."""
import argparse
import json
from pathlib import Path
import subprocess

GAMES = ('mbn', 'route127', 'neon', 'chess', 'veiled', 'metalkeep', 'lantern', 'luna', 'brass')
PREFIXES = {'my-beautiful-nightmares': 'mbn', 'route127': 'route127',
            'neon-in-the-snow': 'neon', 'combat-chess': 'chess',
            'veiled-moon': 'veiled', 'metalkeep': 'metalkeep', 'lantern': 'lantern', 'lunas-game': 'luna', 'brass-broker': 'brass'}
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
    'metalkeep/index.html', 'metalkeep/metalkeep-theme.css',
    'lunas-game/index.html', 'lunas-game/words.css', 'lunas-game/cover.mjs',
    'tools/artwork-hosting/site_browser.py',
})

# Explicitly limited post-release website housekeeping bundle. The compiler
# and browser harness are touched solely to exclude the retired prototype and
# smoke-test the public entry. Any additional changed path restores normal
# conservative classification (including all gameplay and media checks).
WBW_RETIREMENT_WEBSITE_PATHS = frozenset({
    'development_archive/lunas-game/devtest/index.html',
    'lunas-game/devtest/index.html',
    'lunas-game/devtest/tests/browser.py',
    'support.html',
    'tools/artwork-hosting/deployment_scope.py',
    'tools/artwork-hosting/release.py',
    'tools/artwork-hosting/site_browser.py',
    'tools/artwork-hosting/test_deployment_scope.py',
    'tools/artwork-hosting/test_release.py',
})

# Exactly this onboarding bundle adds the Brass Broker's own test scope.
# Other compiler/workflow edits keep the existing conservative classification.
BRASS_BOOTSTRAP_PATHS = frozenset({
    'creator.html',
    '.github/workflows/direct-r2-pages.yml',
    'tools/artwork-hosting/deployment_scope.py',
    'tools/artwork-hosting/test_deployment_scope.py',
    'brass-broker/devtest/index.html',
    'brass-broker/devtest/tests/demo.cjs',
    'brass-broker/devtest/tests/browser.py',
    'tools/artwork-hosting/site_browser.py',
})

def matches(path, prefix):
    return path.startswith(prefix) if prefix.endswith('/') else path == prefix

def classify(paths, full=False):
    result = dict.fromkeys((*GAMES, *BATCHES, 'chapter_two_voice', 'animal_sfx',
                            'character_voice', 'environment_sfx', 'voice_recovery'), full)
    result.update(full=full, artwork=full, website=True)
    paths = tuple(paths)
    if not full and frozenset(paths) == WBW_RETIREMENT_WEBSITE_PATHS:
        return result
    if not full and frozenset(paths) == BRASS_BOOTSTRAP_PATHS:
        result['brass'] = True
        return result
    for path in paths:
        parts = path.split('/')
        top = parts[0]
        if path in WEBSITE_FILES:
            # Support's prototype link is checked in the website smoke test.
            # A landing page or shared navigation change is not gameplay.
            pass
        elif top in PREFIXES:
            # All unclassified project files may affect that project's runtime.
            result[PREFIXES[top]] = True
        elif path.startswith('docs/artwork-hosting/') and path.endswith(('.csv', '.zip')):
            result['artwork'] = True
            for game in GAMES:
                result[game] = True
        elif path.startswith(('docs/audio-archive/', 'docs/audio-hosting/', 'docs/my-beautiful-nightmares/', 'docs/mbn-artistic-playthrough/')):
            result['mbn'] = True
        elif path.startswith('assets/workshop/'):
            # Homepage/landing assets, not a game runtime dependency.
            pass
        elif top in ('tools', '.github', 'assets') or path.endswith(('.js', '.mjs', '.cjs', '.json')):
            for game in GAMES:
                result[game] = True
        elif top not in ('docs', 'development_archive') and len(parts) > 1:
            for game in GAMES:
                result[game] = True
        for batch, prefix in BATCHES.items():
            result[batch] |= matches(path, prefix)
        result['chapter_two_voice'] |= (path.endswith('CHAPTER-TWO-VOICE-LEDGER.json') or
            path.startswith('my-beautiful-nightmares/devtest/voice-chapter-two/'))
        result['animal_sfx'] |= path == 'docs/audio-hosting/animal-sfx.csv' or path.rsplit('/',1)[-1] in ('gracie-bark.mp3','teddy-purr.mp3','crow-caw.mp3','player-hum.mp3')
        result['character_voice'] |= path == 'docs/audio-hosting/chapter-four-voices.csv' or (path.startswith('my-beautiful-nightmares/devtest/art/voices/') and path.endswith('.mp3'))
        result['environment_sfx'] |= path == 'docs/audio-hosting/environment-sfx.tsv' or path.startswith('docs/audio-hosting/environment-sfx/')
        result['voice_recovery'] |= path == 'docs/audio-hosting/voice-recovery-r2.tsv' or path.startswith(('docs/audio-hosting/mumbles-generated/','my-beautiful-nightmares/devtest/art/voices/recovered/'))
        result['artwork'] |= path.lower().endswith(('.png','.jpg','.jpeg','.webp','.gif','.svg','.avif'))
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
    result = classify(paths, full)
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
