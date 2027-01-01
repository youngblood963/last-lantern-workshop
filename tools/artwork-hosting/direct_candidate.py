"""Build the isolated candidate using the checksum-pinned artwork handoff."""
import argparse
import csv
from hashlib import sha256
import io
import json
import re
import stat
import subprocess
from pathlib import Path, PurePosixPath
import shutil
from tempfile import TemporaryDirectory
from urllib.parse import unquote
from zipfile import ZipFile

from release import asset_url, manifest, private_route127_path, stage

ROUTE_MAP_SHA = '98389df68fd6c1d3efd6ff714b0fcba9f2fcd1f0254013e09eb9bb5828d3ddf0'
ROUTE_PREFIXES = ('route127/devtest/', 'route127/playtest/')
LOCAL_STENCIL = 'route127/playtest/assets/ui/stencil-wear.svg'
# Owner-approved illustrated curtain call assets; no other manifest paths are permitted.
MBN_CURTAIN_ART = frozenset({
    'my-beautiful-nightmares/devtest/art/curtain-spider-twitch.webp',
    'my-beautiful-nightmares/devtest/art/curtain-medusa-tongue.webp',
    'my-beautiful-nightmares/devtest/art/curtain-machine-furnace.webp',
    'my-beautiful-nightmares/devtest/art/curtain-doll-blink.webp',
    'my-beautiful-nightmares/devtest/art/curtain-bed-claws.webp',
    'my-beautiful-nightmares/devtest/art/curtain-abomination-blink.webp',
    'my-beautiful-nightmares/devtest/art/curtain-banshee-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-double-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-farm-scarecrow-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-farm-witch-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-five-marionettist-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-five-slime-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-five-wendigo-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-gargoyle-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-hellhound-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-lottie-idle.webp',
    'my-beautiful-nightmares/devtest/art/curtain-lottie-wave.webp',
    'my-beautiful-nightmares/devtest/art/curtain-mumbles-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-shadow-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-siren-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-six-ghost-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-six-vampire-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-skeleton-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-troll-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-undertaker-true-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-werewolf-well-motion.webp',
    'my-beautiful-nightmares/devtest/art/curtain-zombie-motion.webp',
})

def routes(archive):
    with ZipFile(archive) as handoff:
        data = handoff.read('production-redirects.csv')
    if sha256(data).hexdigest() != ROUTE_MAP_SHA:
        raise ValueError('The Route 127 handoff failed its pinned checksum.')
    result = {}
    for source, url, status, *flags in csv.reader(io.StringIO(data.decode())):
        path = unquote(source.removeprefix('lastlanternworkshop.com/'))
        if not path.startswith(ROUTE_PREFIXES) or path in result or status != '302' or flags != ['FALSE'] * 4:
            raise ValueError(f'Unexpected Route 127 handoff entry: {source}')
        result[path] = url
    if sum(path.startswith(ROUTE_PREFIXES[0]) for path in result) != 802 or len(result) != 1067:
        raise ValueError('The Route 127 DEVTEST/PLAYTEST coverage changed.')
    return result

def selected(root):
    docs = root / 'docs/artwork-hosting'
    handoff = routes(docs / 'route127-infrastructure-handoff.zip')
    runtime = manifest(docs / 'migration-artwork.csv')
    runtime_routes = {row['path']: asset_url(row) for row in runtime
                      if row['path'].startswith(ROUTE_PREFIXES)}
    if handoff != runtime_routes:
        raise ValueError('Route 127 verified inventory differs from the exact handoff URLs.')
    legacy = manifest(docs / 'route127-legacy-public-artwork.csv')
    shared = manifest(docs / 'shared-public-artwork.csv')
    # Keep historical receipts intact, but exclude anything outside the public
    # Pages boundary. Later additions still undergo strict manifest validation.
    # Veiled Moon's service worker keeps its offline deck on the site origin.
    verified = {row['path']: row for row in runtime + legacy + shared
                if row['project'] != 'veiled-moon'
                and not private_route127_path(Path(row['path']))}
    extensions = docs / 'direct-artwork-extensions.csv'
    if extensions.exists():
        updates = manifest(extensions)
        if len({row['path'] for row in updates}) != len(updates):
            raise ValueError('Duplicate paths in direct-artwork-extensions.csv.')
        for row in updates:
            if row['project'] == 'veiled-moon' or row['path'].startswith('veiled-moon/'):
                raise ValueError('Veiled Moon offline artwork must remain local.')
            verified[row['path']] = row
    chapter_five = docs / 'mbn-chapter-five-artwork.csv'
    if chapter_five.exists():
        for row in manifest(chapter_five):
            if not row['path'].startswith('my-beautiful-nightmares/devtest/art/') or row['path'] in verified:
                raise ValueError(f"Unexpected Chapter Five artwork path: {row['path']}")
            verified[row['path']] = row
    chapter_six = docs / 'mbn-chapter-six-artwork.csv'
    if chapter_six.exists():
        for row in manifest(chapter_six):
            if (not row['path'].startswith('my-beautiful-nightmares/devtest/art/six-')
                    and row['path'] not in MBN_CURTAIN_ART) or row['path'] in verified:
                raise ValueError(f"Unexpected Chapter Six artwork path: {row['path']}")
            verified[row['path']] = row
    title_art = docs / 'mbn-chapter-title-artwork.csv'
    if title_art.exists():
        expected = {f'my-beautiful-nightmares/devtest/art/chapter-title-{name}.webp'
                    for name in ('tutorial','one','two','three','four','five','six')}
        rows = manifest(title_art)
        if len(rows) != 7 or {row['path'] for row in rows} != expected:
            raise ValueError('Chapter title manifest must contain exactly the seven official illustrations.')
        for row in rows:
            if row['path'] in verified or row['project'] != 'My Beautiful Nightmares':
                raise ValueError(f"Unexpected Chapter Title artwork path: {row['path']}")
            verified[row['path']] = row
    hide_art = docs / 'mbn-hide-seek-artwork.csv'
    if hide_art.exists():
        expected = {f'my-beautiful-nightmares/devtest/art/hide-{name}.webp'
                    for name in ('title','garden','exterior','pond','living','bedroom','basement')}
        rows = manifest(hide_art)
        if len(rows) != 7 or {row['path'] for row in rows} != expected:
            raise ValueError('Hide-and-seek must contain exactly seven original illustrations.')
        for row in rows:
            if row['path'] in verified or row['project'] != 'My Beautiful Nightmares':
                raise ValueError(f"Unexpected Hide-and-Seek artwork path: {row['path']}")
            verified[row['path']] = row
    ability_art = docs / 'mbn-ability-artwork.csv'
    if ability_art.exists():
        expected = {f'my-beautiful-nightmares/devtest/art/{name}.webp' for name in (
            'ability-dig-cathedral','ability-dig-garden','ability-dig-grave','ability-furry-friends',
            'ability-keyhole','ability-mechanism','six-bootprint','ability-hand-bonnet','ability-hand-glue',
            'ability-hand-key','ability-castle-puppeteer','ability-crow-idle','ability-crow-caw',
            'living-sofa-background','living-sofa-foreground','navigation-spectral-animated','navigation-spectral-static')}
        rows = manifest(ability_art)
        if len(rows) != len(expected) or {r['path'] for r in rows} != expected:
            raise ValueError('Incomplete approved ability-artwork inventory.')
        for row in rows:
            if row['path'] in verified or row['project'] != 'My Beautiful Nightmares':
                raise ValueError(f"Unexpected ability artwork path: {row['path']}")
            verified[row['path']] = row
    polish_art = docs / 'mbn-final-polish-artwork.csv'
    if polish_art.exists():
        for row in manifest(polish_art):
            if (not row['path'].startswith('my-beautiful-nightmares/devtest/art/')
                    or row['path'] in verified or row['project'] != 'My Beautiful Nightmares'):
                raise ValueError(f"Unexpected environmental polish artwork path: {row['path']}")
            verified[row['path']] = row
    return [row for path, row in verified.items() if path != LOCAL_STENCIL]

def publish_combat_chess(site):
    source = site / 'combat-chess/devtest'
    public = site / 'combat-chess/play'
    shutil.copytree(source, public, ignore=shutil.ignore_patterns('*.md', 'tests'))
    entry = public / 'index.html'
    html = entry.read_text(encoding='utf-8')
    source_robots = '<meta name="robots" content="noindex,nofollow">'
    if html.count(source_robots) != 1:
        raise ValueError('Expected the isolated Combat Chess DEVTEST robots directive.')
    entry.write_text(html.replace(source_robots,
        '<link rel="canonical" href="https://lastlanternworkshop.com/combat-chess/play/">',
        1), encoding='utf-8')

# Cogs & Coin releases are pinned separately from the active DEVTEST source.
COGS_RUNTIME_SUFFIXES = frozenset({
    '.js', '.mjs', '.css', '.json', '.png', '.webp', '.jpg', '.jpeg', '.svg',
    '.gif', '.avif', '.webm', '.mp4', '.mp3', '.ogg', '.wav', '.woff', '.woff2',
    '.ttf', '.ico',
})
COGS_SOURCE = PurePosixPath('brass-broker/devtest')

def cogs_release_revision(root):
    data = json.loads((root / 'brass-broker/public-release.json').read_text())
    revision = data['revision']
    if not re.fullmatch(r'[a-f0-9]{40}', revision):
        raise ValueError('Cogs & Coin release must be pinned to a full Git commit.')
    return revision

def publish_cogs_coin(root, site):
    revision = cogs_release_revision(root)
    public = site / 'brass-broker/play'
    public.mkdir(parents=True, exist_ok=False)
    archive = subprocess.check_output(
        ['git', '-C', str(root), 'archive', '--format=zip', revision, COGS_SOURCE.as_posix()])
    files = set()
    with ZipFile(io.BytesIO(archive)) as snapshot:
        for info in snapshot.infolist():
            if info.is_dir():
                continue
            path = PurePosixPath(info.filename)
            if not path.is_relative_to(COGS_SOURCE) or '..' in path.parts or path.is_absolute():
                raise ValueError(f'Unexpected Cogs & Coin release archive path: {path}')
            relative = path.relative_to(COGS_SOURCE)
            if any(p.startswith('.') or p.casefold() in {'tests', 'docs', 'development_archive', '__pycache__'} for p in relative.parts):
                continue
            if relative.as_posix() != 'index.html' and relative.suffix.lower() not in COGS_RUNTIME_SUFFIXES:
                continue
            if stat.S_ISLNK(info.external_attr >> 16):
                raise ValueError(f'Symbolic links cannot be published: {relative}')
            dest = public.joinpath(*relative.parts)
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(snapshot.read(info))
            files.add(relative.as_posix())
    required = {'index.html', 'audio.js', 'start.js', 'shop.png', 'interface/victorian.css',
                'branding/clockwork.js', 'branding/cogs-and-coin-transparent.png',
                'branding/cogs-and-coin-transparent.webm', 'rooms/opening-city.webp'}
    if not required <= files:
        raise ValueError(f'Missing Cogs & Coin runtime files: {required - files}')
    entry = public / 'index.html'
    html = entry.read_text(encoding='utf-8')
    source_robots = '<meta name="robots" content="noindex,nofollow">'
    if html.count(source_robots) != 1:
        raise ValueError('Expected the isolated Cogs & Coin DEVTEST robots directive.')
    entry.write_text(html.replace(source_robots,
        '<link rel="canonical" href="https://lastlanternworkshop.com/brass-broker/play/">', 1),
        encoding='utf-8')
    print(f'Cogs & Coin public release: {revision}, {len(files)} runtime files.')

def build(root, output, jobs, *, verify_bytes=False, remote=True):
    rows = selected(root)
    with TemporaryDirectory() as directory:
        receipt = Path(directory) / 'handoff.csv'
        omissions = Path(directory) / 'omissions.txt'
        with receipt.open('w', newline='') as handle:
            writer = csv.DictWriter(handle, fieldnames=[*rows[0], 'url'])
            writer.writeheader()
            writer.writerows({**row, 'url': asset_url(row)} for row in rows)
        omissions.write_text(''.join(row['path'] + '\n' for row in rows))
        stage(root, receipt, output, omissions, jobs, metadata_only=not verify_bytes, remote=remote)
    publish_combat_chess(output)
    publish_cogs_coin(root, output)
    print(f'Direct R2 manifest: {len(rows):,} paths, {sum(int(row["bytes"]) for row in rows):,} bytes.')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--root', type=Path, default=Path('.'))
    parser.add_argument('--jobs', type=int, choices=range(1, 17), default=10)
    parser.add_argument('--verify-bytes', action='store_true', help='Download and hash each published artwork object.')
    parser.add_argument('--reuse-verified', action='store_true', help='Use pinned locally checked manifest; changed rows must be published/verified separately.')
    args = parser.parse_args()
    build(args.root, args.output, args.jobs, verify_bytes=args.verify_bytes, remote=not args.reuse_verified)

