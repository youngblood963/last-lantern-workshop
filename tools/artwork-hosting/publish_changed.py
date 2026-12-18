"""Publish only changed/new immutable resolver rows; never delete R2 keys."""
import argparse
import csv
import io
from pathlib import Path
import subprocess
from direct_candidate import selected
from release import checked_artwork, verify

MANIFESTS = ('migration-artwork.csv', 'route127-legacy-public-artwork.csv',
    'shared-public-artwork.csv', 'direct-artwork-extensions.csv',
    'mbn-chapter-five-artwork.csv', 'mbn-chapter-six-artwork.csv',
    'mbn-chapter-title-artwork.csv', 'mbn-hide-seek-artwork.csv',
    'mbn-ability-artwork.csv', 'mbn-final-polish-artwork.csv')

def previous_rows(base):
    previous = {}
    for name in MANIFESTS:
        result = subprocess.run(['git','show',f'{base}:docs/artwork-hosting/{name}'],
                                capture_output=True, text=True)
        if result.returncode == 0:
            for row in csv.DictReader(io.StringIO(result.stdout)):
                previous[row['path']] = row
        elif name in MANIFESTS[:3]:
            raise RuntimeError(f'Missing baseline manifest: {name}')
    return previous

def changed_rows(rows, previous):
    return [row for row in rows if any(row.get(k) != previous.get(row['path'], {}).get(k)
             for k in ('sha256','bytes','content_type','project','environment'))]

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--base', default='')
    parser.add_argument('--receipt', required=True, type=Path)
    parser.add_argument('--publish', action='store_true')
    parser.add_argument('--full', action='store_true')
    args = parser.parse_args()
    root = Path('.')
    rows = selected(root)
    # Local hashes are mandatory even when no remote requests are needed.
    list(checked_artwork(root, rows))
    changes = rows if not args.base else changed_rows(rows, previous_rows(args.base))
    print(f'{len(changes)} new/changed rows of {len(rows)} selected artwork paths')
    if changes and args.publish:
        verify(root, changes, args.receipt, True, jobs=10, skip_existing=True)
    elif changes:
        print('PR: verified source bytes; publication is gated on main.')
    if args.full:
        remaining = [row for row in rows if not args.publish or row not in changes]
        if remaining:
            verify(root, remaining, args.receipt.with_name('full-artwork-verify.csv'), False, jobs=10)
if __name__ == '__main__':
    main()
