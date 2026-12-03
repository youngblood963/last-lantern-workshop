#!/usr/bin/env python3
"""Assemble the Phase 7 rollback from the pinned candidate ZIP and verified source files."""
import argparse
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import tarfile
import zipfile

RELEASE_ZIP_SHA = '7749255b622c1338870889daae6dfd5fea8054690b3cd25941738c3b9882fc6a'
BASELINE = '9ec2bcc555c8197d9cda091bcf54a48e857aed8c'
NEON = 'neon-in-the-snow/devtest/'
FIXED_SOURCE = {
    'app.js', 'campaign.mjs', 'community-ui.mjs', 'data/items.mjs',
    'directory-ui.mjs', 'economy.mjs', 'index.html', 'placement.mjs',
    'restoration.mjs', 'state.mjs', 'work.mjs',
}

def git_blob(data):
    return hashlib.sha1(f'blob {len(data)}\0'.encode() + data).hexdigest()

def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Expected one occurrence of {old}')
    return text.replace(old, new, 1)

def build(candidate, source, tree, output):
    with candidate.open('rb') as handle:
        if hashlib.file_digest(handle, 'sha256').hexdigest() != RELEASE_ZIP_SHA:
            raise ValueError('Candidate ZIP fails its published checksum')
    metadata = json.loads(tree.read_bytes())
    if metadata['sha'] != BASELINE or metadata['truncated']:
        raise ValueError('Expected the complete last-live baseline tree')
    hashes = {r['path']: r['sha'] for r in metadata['tree'] if r['type'] == 'blob'}
    originals = {}
    for name in FIXED_SOURCE:
        data = (source / (NEON + name)).read_bytes()
        if git_blob(data) != hashes[NEON + name]:
            raise ValueError(f'Baseline hash mismatch for {name}')
        originals[name] = data.decode()
    with zipfile.ZipFile(candidate) as zipped:
        with tarfile.open(fileobj=zipped.open('artifact.tar'), mode='r|*') as archive:
            entries = {m.name.removeprefix('./'): archive.extractfile(m).read()
                       for m in archive if m.isfile()}
    manifest = json.loads(entries['artwork-hosting.js'].decode().split('const paths = ', 1)[1].split(';\n', 1)[0])
    index = entries[NEON+'index.html'].decode()
    # Ensure the candidate shell and the prior shell differ only in asset transport.
    normalized = re.sub(r'<script src="/artwork-hosting\.js\?v=[0-9a-f]+"></script>', '', index)
    for name in ('neon-logo-base.png', 'neon-logo-glow.png'):
        path = NEON+'assets/logo/'+name
        normalized = normalized.replace(manifest['/'+path], './assets/logo/'+name+'?v=2')
    normalized = re.sub(r'&llw_art=[0-9a-f]+', '', normalized)
    normalized = replace_once(normalized, './app.js?v=16', './app.js?v=15')
    if normalized != originals['index.html']:
        raise ValueError('Candidate shell differs from the prior shell beyond transport')
    originals['index.html'] = replace_once(index, './app.js?v=16', './app.js?v=15-r2-rollback-1')
    originals['app.js'] = replace_once(originals['app.js'], 'directory-ui.mjs?v=1', 'directory-ui.mjs?v=1-r2-rollback-1')
    originals['app.js'] = replace_once(originals['app.js'], "from './art.js'", "from './art.js?v=r2-direct-1'")
    originals['directory-ui.mjs'] = "import {artworkSource} from './art.js?v=r2-direct-1';\n" + replace_once(
        originals['directory-ui.mjs'], "art.src='./assets/maps/'+(floor===1?'ground':'upper')+'.webp';",
        "art.src=artworkSource('./assets/maps/'+(floor===1?'ground':'upper')+'.webp');"
    )
    for name, data in originals.items():
        entries[NEON+name] = data.encode()
    del entries[NEON+'PHASE_7_1_REPORT.md']
    size = sum(map(len, entries.values()))
    if size >= 1_000_000_000:
        raise ValueError('Rollback exceeds the Pages size limit')
    with output.open('xb') as handle, gzip.GzipFile(filename='', mode='wb', fileobj=handle, mtime=0) as compressed:
        with tarfile.open(fileobj=compressed, mode='w') as tar:
            for name, data in sorted(entries.items()):
                item = tarfile.TarInfo('./'+name)
                item.size = len(data)
                item.mode = 0o644
                tar.addfile(item, io.BytesIO(data))
    print(f'{len(entries)} files, {size} unpacked bytes, {output.stat().st_size} archive bytes')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    for name in ('candidate', 'source', 'tree', 'output'):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    build(args.candidate, args.source, args.tree, args.output)
