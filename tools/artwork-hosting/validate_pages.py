"""Fail closed when the static artifact is missing a required entry point or artwork."""
import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urlsplit

from direct_candidate import LOCAL_STENCIL, selected
from release import PUBLISHED_BUDGET, asset_url, private_route127_path

ENTRIES = ('index.html', 'route127/devtest/index.html', 'route127/playtest/index.html',
           'neon-in-the-snow/devtest/index.html', 'veiled-moon/index.html',
           'combat-chess/index.html', 'combat-chess/devtest/index.html',
           'combat-chess/play/index.html', 'my-beautiful-nightmares/index.html',
           'metalkeep/index.html', 'lantern/index.html', 'lunas-game/index.html',
           'lunas-game/play/index.html', 'lunas-game/adventure-lab/index.html',
           'brass-broker/devtest/index.html', 'brass-broker/index.html', 'brass-broker/play/index.html', 'tnwl-review-693afcc6ba.html',
           'reading/8f3ca47d9b6e/index.html', 'creator.html')
RESOLVER_ENTRIES = ENTRIES[1:4]


class ScriptsAndStyles(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = []
        self.base = ''
        self.links = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'base' and not self.base:
            self.base = attrs.get('href', '')
        elif tag == 'a' and attrs.get('href'):
            self.links.append(attrs['href'])
        elif tag == 'script' and attrs.get('src'):
            self.references.append(attrs['src'])
        elif tag == 'link' and attrs.get('rel') == 'stylesheet' and attrs.get('href'):
            self.references.append(attrs['href'])


def require(condition, message):
    if not condition:
        raise ValueError(message)


def validate(site, source):
    files = list(site.rglob('*'))
    require(not any(private_route127_path(path.relative_to(site)) for path in files),
            'Private Route 127 files leaked into Pages.')
    require((site / 'CNAME').read_text().strip() == 'lastlanternworkshop.com',
            'The staged custom domain was changed.')
    resolver = (site / 'artwork-hosting.js').read_text()
    inventory = json.loads(resolver.split('const paths = ', 1)[1].split(';\n', 1)[0])
    expected = {'/' + row['path']: asset_url(row) for row in selected(source)}
    require(inventory == expected, 'The resolver must include exactly the verified inventory.')
    for path in inventory:
        require(not (site / path.lstrip('/')).exists(), f'Migrated artwork leaked into Pages: {path}')
    revision = re.search(r'const revision = "([a-f0-9]{16})"', resolver)
    require(revision, 'The artwork resolver is missing its cache revision.')
    root = site.resolve()
    for entry in ENTRIES:
        path = root / entry
        parser = ScriptsAndStyles()
        parser.feed(path.read_text())
        if entry in RESOLVER_ENTRIES:
            require(parser.references and parser.references[0] == f'/artwork-hosting.js?v={revision[1]}',
                    f'The artwork resolver must load first in {entry}.')
        if entry.startswith('reading/'):
            # A private reader must never acquire scripts/styles from the
            # protected Creator's Workshop. Keep the working runtime pinned.
            require(not any(urlsplit(ref).path.startswith('/lunas-game/') for ref in parser.references),
                    'Private reader depends on a protected workshop path.')
        if entry == 'index.html':
            for reference in parser.links:
                parsed = urlsplit(reference)
                if not (parsed.scheme or parsed.netloc) and parsed.path:
                    target = (root / unquote(parsed.path).lstrip('/')).resolve()
                    require(target.is_relative_to(root) and (target.is_file() or (target/'index.html').is_file()),
                            f'Broken homepage link: {reference}')
        directory = path.parent
        if parser.base:
            parsed = urlsplit(parser.base)
            require(not (parsed.scheme or parsed.netloc), f'Unexpected external base in {entry}.')
            base = directory / parsed.path.lstrip('/') if not parsed.path.startswith('/') else root / parsed.path.lstrip('/')
            directory = base if parsed.path.endswith('/') else base.parent
        for reference in parser.references:
            parsed = urlsplit(reference)
            if parsed.scheme or parsed.netloc:
                continue
            relative = unquote(parsed.path)
            target = ((root if relative.startswith('/') else directory) / relative.lstrip('/')).resolve()
            require(target.is_relative_to(root) and target.is_file(),
                    f'Missing local script or stylesheet in {entry}: {reference}')
    cogs = site / 'brass-broker/play'
    require((cogs / 'shop.png').is_file() and (cogs / 'rooms/opening-city.webp').is_file(),
            'Cogs & Coin public shop and opening artwork are missing.')
    require(not any(p.name in ('tests', 'index.baseline.html', 'phase1-baseline.html') for p in cogs.rglob('*')),
            'A Cogs & Coin development-only file leaked into the public snapshot.')
    require('https://lastlanternworkshop.com/brass-broker/play/' in (cogs/'index.html').read_text(),
            'Cogs & Coin public canonical URL is missing.')
    require((site / "combat-chess/play/art/board.webp").is_file(), "Public Combat Chess board artwork is missing.")
    require((site / "my-beautiful-nightmares/poster.webp").is_file(), "Nightmares teaser artwork is missing.")
    for path in (LOCAL_STENCIL, 'route127/playtest/assets/fonts/SairaStencilOne-Regular.woff',
                 'veiled-moon/sw.js', 'veiled-moon/cards/card_01.jpg'):
        require((site / path).is_file(), f'Required local asset missing: {path}')
    css = (site / 'route127/playtest/traveler_panels.css').read_text()
    require("mask-image:url('assets/ui/stencil-wear.svg')" in css,
            'The location plate and sidebar need the same-origin stencil mask.')
    require(not any(path.is_symlink() for path in files), 'The Pages tree contains a symlink.')
    size = sum(path.stat().st_size for path in files if path.is_file())
    require(size < PUBLISHED_BUDGET, f'The site exceeds the {PUBLISHED_BUDGET:,}-byte limit.')
    print(f'Validated {len(expected):,} direct artwork paths and {size:,} published bytes.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('site', type=Path)
    parser.add_argument('--source', type=Path, default=Path('.'))
    args = parser.parse_args()
    validate(args.site, args.source)

