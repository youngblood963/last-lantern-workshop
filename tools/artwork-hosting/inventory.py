#!/usr/bin/env python3
"""Inventory tracked public-site files without modifying the source checkout."""
import argparse
from collections import defaultdict
import csv
import hashlib
from pathlib import Path
import subprocess

IMAGE_TYPES = {
    '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon',
    '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.png': 'image/png',
    '.svg': 'image/svg+xml', '.webp': 'image/webp',
}

def tracked(root):
    result = subprocess.check_output(['git', '-C', root, 'ls-files', '-z'])
    return [Path(name) for name in result.decode().split('\0') if name]

def split(path):
    parts = path.parts
    if parts[0] == 'route127':
        return 'Route 127', parts[1] if len(parts)>2 and parts[1] in (
            'devtest', 'playtest', 'private-playtest', 'showcase'
        ) else 'shared'
    if parts[0] == 'neon-in-the-snow':
        return 'Neon in the Snow', 'devtest' if 'devtest' in parts else 'showcase'
    if parts[0] in ('veiled-moon', 'metalkeep'):
        return parts[0], 'shared'
    return 'Studio website', 'shared'

def inventory(root, paths):
    for path in paths:
        source = root/path
        if source.is_symlink() or not source.is_file():
            raise ValueError(f'Expected a tracked regular file: {path}')
        project, environment = split(path)
        content_type = IMAGE_TYPES.get(path.suffix.lower(), '')
        with source.open('rb') as original:
            digest = hashlib.file_digest(original, 'sha256').hexdigest()
        yield dict(path=path.as_posix(), project=project, environment=environment,
                   bytes=source.stat().st_size, sha256=digest, content_type=content_type)

def summarize(rows):
    totals, counts, art = defaultdict(int), defaultdict(int), defaultdict(int)
    copies, formats = defaultdict(list), defaultdict(list)
    for row in rows:
        group = (row['project'], row['environment'])
        totals[group] += row['bytes']
        counts[group] += 1
        if row['content_type']:
            art[group] += row['bytes']
            copies[row['sha256']].append(row)
            formats[str(Path(row['path']).with_suffix('')).casefold()].append(row)
    for group in sorted(totals):
        print(*group, counts[group], totals[group], art[group], sep='\t')
    duplicate_groups = [group for group in copies.values() if len(group)>1]
    print('tracked_uncompressed_bytes', sum(totals.values()))
    print('image_files', sum(map(len, copies.values())))
    print('image_bytes', sum(art.values()))
    print('exact_duplicate_groups', len(duplicate_groups))
    print('exact_duplicate_extra_bytes',
          sum(sum(row['bytes'] for row in group[1:]) for group in duplicate_groups))
    stems = [group for group in formats.values()
             if len({row['content_type'] for row in group})>1]
    print('mixed_format_same_stem_groups',len(stems))
    print('mixed_format_same_stem_total_bytes',
          sum(row['bytes'] for group in stems for row in group))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path('.'))
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    rows = list(inventory(args.root, tracked(args.root)))
    with args.output.open('w', newline='') as target:
        writer = csv.DictWriter(target, fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)
    summarize(rows)

if __name__ == '__main__':
    main()
