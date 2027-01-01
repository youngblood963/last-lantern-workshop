#!/usr/bin/env python3
"""Upload, verify, or stage explicitly reviewed artwork for the Pages release."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import csv
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlsplit
from urllib.request import Request, urlopen

from inventory import IMAGE_TYPES, tracked
from publish import publish_artwork_references

ASSET_ORIGIN = 'https://assets.lastlanternworkshop.com'
PUBLISHED_BUDGET = 900_000_000
IMMUTABLE_CACHE = 'public, max-age=31536000, immutable'
PRIVATE_ROUTE127_TREES = frozenset({'private-playtest', 'backend', 'online-game'})


def private_route127_path(path):
    """Do not publish protected Worker code, backend code or its client through Pages/R2 artwork."""
    parts = tuple(part.casefold() for part in path.parts[:2])
    return len(parts) == 2 and parts[0] == 'route127' and parts[1] in PRIVATE_ROUTE127_TREES

def manifest(path):
    with path.open(newline='') as handle:
        return list(csv.DictReader(handle))

def checksum(path):
    with path.open('rb') as source:
        return hashlib.file_digest(source, 'sha256').hexdigest()

def key_for(row):
    path = Path(row['path'])
    # Keep the original filename and environment path in each immutable key.
    return (path.parent / row['sha256'] / path.name).as_posix()

def asset_url(row):
    url = ASSET_ORIGIN + '/' + quote(key_for(row), safe='/')
    # The first verification pass populated negative cache entries on these keys.
    if row['project'] == 'My Beautiful Nightmares' and row['path'].startswith('my-beautiful-nightmares/devtest/art/'):
        return url + '?delivery=chapter-five'
    return url

def checked_artwork(root, rows):
    known = {path.as_posix() for path in tracked(root)}
    seen = set()
    for row in rows:
        path = Path(row['path'])
        if (row['path'] not in known or row['path'] in seen
                or (len(path.parts)>1 and path.parts[0] not in
                    ('route127', 'neon-in-the-snow', 'veiled-moon', 'metalkeep', 'assets')
                    and path.parts[:3] != ('my-beautiful-nightmares', 'devtest', 'art'))
                or private_route127_path(path)
                or 'private-playtest' in path.parts
                or any(part.casefold() in ('docs', 'tests', 'development_archive') for part in path.parts)):
            raise ValueError(f'Path is not eligible for this public artwork manifest: {path}')
        seen.add(row['path'])
        source = root / path
        media = IMAGE_TYPES.get(path.suffix.lower())
        if (source.is_symlink() or not media or row['content_type'] != media
                or int(row['bytes']) != source.stat().st_size or row['sha256'] != checksum(source)):
            raise ValueError(f'Manifest differs from tracked artwork: {path}')
        yield row

def verify_remote(row, *, metadata_only=False):
    url = asset_url(row)
    request = Request(url, method='HEAD' if metadata_only else 'GET',
                      headers={'User-Agent': 'LastLanternArtworkVerifier/1.0'})
    for delay in (1, 2, 4, 0):
        try:
            with urlopen(request, timeout=40) as response:
                if response.geturl() != url:
                    raise ValueError(f'The artwork did not respond at its exact direct URL: {url}')
                if response.headers.get_content_type() != row['content_type']:
                    raise ValueError(f'Unexpected content type at {url}')
                cache = response.headers.get('Cache-Control', '').lower()
                if 'immutable' not in cache or 'max-age=31536000' not in cache:
                    raise ValueError(f'Expected a one-year immutable cache policy at {url}')
                if metadata_only:
                    if response.headers.get('Content-Length') != row['bytes']:
                        raise ValueError(f'Unexpected content length at {url}')
                elif hashlib.file_digest(response, 'sha256').hexdigest() != row['sha256']:
                    raise ValueError(f'Checksum mismatch at {url}')
                return
        except HTTPError as error:
            if not delay or error.code not in {429, 500, 502, 503, 504}:
                raise
        # A TLS response/read timeout may surface directly rather than as URLError.
        # Retain the existing bounded retry policy and every metadata/hash check.
        except (URLError, TimeoutError, ConnectionError):
            if not delay:
                raise
        time.sleep(delay)

def upload(root, row, bucket, endpoint, *, skip_existing=False):
    if skip_existing:
        # Check R2 directly so a missing object never warms the public CDN's 404 cache.
        existing = subprocess.run([
            'aws', 's3api', 'head-object', '--endpoint-url', endpoint,
            '--region', 'auto', '--bucket', bucket, '--key', key_for(row),
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if existing.returncode == 0:
            verify_remote(row)
            return
    subprocess.run([
        'aws', 's3api', 'put-object', '--endpoint-url',
        endpoint, '--region', 'auto',
        '--bucket', bucket, '--key', key_for(row), '--body', str(root / row['path']),
        '--content-type', row['content_type'], '--cache-control', IMMUTABLE_CACHE,
    ], check=True, stdout=subprocess.DEVNULL)
    for delay in (1, 2, 4, 8, 16, 0):
        try:
            verify_remote(row)
            return
        except HTTPError as error:
            if not delay or error.code not in {404, 429, 500, 502, 503, 504}:
                raise
        except URLError:
            if not delay:
                raise
        time.sleep(delay)

def verify(root, rows, receipt, put, jobs=1, *, skip_existing=False):
    files = list(checked_artwork(root, rows))
    if not files:
        raise ValueError('The reviewed upload manifest is empty.')
    if receipt.exists():
        raise FileExistsError(receipt)
    def check(row):
        try:
            if put:
                upload(root, row, os.environ['LLW_R2_BUCKET'], r2_endpoint(), skip_existing=skip_existing)
            else:
                verify_remote(row)
        except subprocess.CalledProcessError as error:
            return f'S3 upload failed with exit {error.returncode}'
        except (ValueError, OSError) as error:
            return str(error)
        return None

    verified = []
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        for row, error in zip(files, pool.map(check, files)):
            if error:
                print(f'Could not verify {row["path"]}: {error}', file=sys.stderr, flush=True)
            else:
                verified.append(row)
                print(f'Verified {row["path"]}', flush=True)
    fields = ['path', 'project', 'environment', 'bytes', 'sha256', 'content_type', 'url', 'verified_at']
    with receipt.open('x', newline='') as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        for row in verified:
            writer.writerow({**row, 'url': asset_url(row),
                             'verified_at': datetime.now(timezone.utc).isoformat()})
    print(f'Verified {len(verified):,} objects, {sum(int(row["bytes"]) for row in verified):,} bytes.')
    if len(verified) != len(files):
        raise SystemExit(f'{len(files) - len(verified):,} objects failed verification.')

def reviewed_rows(root, receipt, omissions, jobs=1, *, metadata_only=False, remote=True):
    rows = list(checked_artwork(root, manifest(receipt)))
    by_path = {row['path']: row for row in rows}
    reviewed = set(omissions.read_text().splitlines())
    if not reviewed or not reviewed <= by_path.keys():
        raise ValueError('Every artwork selection needs a matching verified receipt.')
    selected = [by_path[path] for path in sorted(reviewed)]
    for row in selected:
        if row['url'] != asset_url(row):
            raise ValueError(f'Receipt has an unexpected URL for {row["path"]}')
    if not remote:
        yield from selected
        return
    def check(row):
        if metadata_only:
            verify_remote(row, metadata_only=True)
        else:
            verify_remote(row)
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        for row, _ in zip(selected, pool.map(check, selected)):
            yield row

def stage(root, receipt, output, omissions, jobs=1, *, metadata_only=False, remote=True):
    if output.exists():
        raise FileExistsError(output)
    artwork = list(reviewed_rows(root, receipt, omissions, jobs, metadata_only=metadata_only, remote=remote))
    reviewed = {row['path'] for row in artwork}
    paths = [path for path in tracked(root)
             if path.as_posix() not in reviewed and not development_file(path)]
    size = sum((root / path).stat().st_size for path in paths)
    if size >= PUBLISHED_BUDGET:
        raise ValueError(f'Staged size {size:,} exceeds the {PUBLISHED_BUDGET:,}-byte release budget.')
    output.mkdir(parents=True, exist_ok=False)
    for path in paths:
        if (root / path).is_symlink():
            raise ValueError(f'Symbolic links cannot be published: {path}')
        target = output / path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(root / path, target)
    publish_artwork_references(output, artwork)
    files = [path for path in output.rglob('*') if path.is_file()]
    size = sum(path.stat().st_size for path in files)
    if size >= PUBLISHED_BUDGET:
        raise ValueError(f'Final staged size {size:,} exceeds the {PUBLISHED_BUDGET:,}-byte release budget.')
    print(f'Staged {size:,} bytes across {len(files):,} files.')

def development_file(path):
    if private_route127_path(path):
        return True
    # Keep the completed prototype in Git; the deployed DEVTEST namespace
    # contains only the static redirect. The independent adventure lab is unaffected.
    if path.parts[:2] == ('lunas-game', 'devtest'):
        return path.parts != ('lunas-game', 'devtest', 'index.html')
    parts = {part.casefold() for part in path.parts}
    return (bool(parts & {'docs', 'tests', 'development_archive', '.github'})
            or path.parts[0] == 'tools'
            or path.name == '.gitkeep')

def r2_endpoint():
    explicit = os.environ.get('R2_ENDPOINT')
    if explicit:
        return explicit
    account = os.environ.get('LLW_R2_ACCOUNT_ID', '')
    return f'https://{account}.r2.cloudflarestorage.com'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path('.'))
    sub = parser.add_subparsers(dest='command', required=True)
    for action in ('plan', 'upload', 'verify'):
        cmd = sub.add_parser(action)
        cmd.add_argument('manifest', type=Path)
        if action != 'plan':
            cmd.add_argument('receipt', type=Path)
            cmd.add_argument('--jobs', type=int, choices=range(1, 17), default=1)
        if action == 'upload':
            cmd.add_argument('--skip-existing', action='store_true')
    candidate = sub.add_parser('stage')
    candidate.add_argument('receipt', type=Path)
    candidate.add_argument('omissions', type=Path)
    candidate.add_argument('output', type=Path)
    candidate.add_argument('--jobs', type=int, choices=range(1, 17), default=1)
    mapping = sub.add_parser('map')
    mapping.add_argument('receipt', type=Path)
    mapping.add_argument('paths', type=Path)
    args = parser.parse_args()
    if args.command == 'plan':
        for row in checked_artwork(args.root, manifest(args.manifest)):
            print(f'{row["bytes"]}\t{row["path"]}\t{asset_url(row)}')
    elif args.command == 'map':
        rows = reviewed_rows(args.root, args.receipt, args.paths)
        print(json.dumps({'/' + quote(row['path'], safe='/'): row['url'] for row in rows}, indent=2))
    elif args.command == 'stage':
        stage(args.root, args.receipt, args.output, args.omissions, args.jobs)
    else:
        if args.command == 'upload':
            if (not re.fullmatch(r'https://[a-fA-F0-9]{32}(?:\.(?:eu|us|fedramp))?\.r2\.cloudflarestorage\.com/?', r2_endpoint())
                    or not os.environ.get('LLW_R2_BUCKET')):
                parser.error('Set R2_ENDPOINT or LLW_R2_ACCOUNT_ID, and LLW_R2_BUCKET.')
            if not shutil.which('aws'):
                parser.error('Install AWS CLI v2 in the authenticated environment.')
        verify(args.root, manifest(args.manifest), args.receipt, args.command == 'upload', args.jobs,
               skip_existing=getattr(args, 'skip_existing', False))

if __name__ == '__main__':
    main()
