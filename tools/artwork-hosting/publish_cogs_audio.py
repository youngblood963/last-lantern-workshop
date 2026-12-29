"""Verify the exact approved Cogs & Coin originals; upload only missing immutable objects."""
import argparse
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import time
from urllib.parse import quote

ARCHIVE = Path('docs/audio-archive/cogs-and-coin')
BUCKET = 'last-lantern-assets'
ORIGIN = 'https://assets.lastlanternworkshop.com/'
def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def aws(*args, check=True):
    return subprocess.run(['aws','s3api',*map(str,args),'--endpoint-url',os.environ['R2_ENDPOINT'],'--region','auto','--cli-connect-timeout','20','--cli-read-timeout','60'],capture_output=True,text=True,check=check)
def local():
    rows=json.loads((ARCHIVE/'soundtrack-manifest.json').read_text())
    assert len(rows)==3 and {a['location'] for a in rows}=={'menu','rusty-cog','shop-2'}
    script=Path('brass-broker/devtest/audio.js').read_text()
    for row in rows:
        name=row['file'];assert re.fullmatch(r'[a-z0-9-]+\.mp3',name)
        p=ARCHIVE/name;assert not p.is_symlink() and p.stat().st_size==row['bytes'] and digest(p)==row['sha256']
        assert row['key']==f"cogs-and-coin/audio/{row['sha256']}/{name}"
        assert ORIGIN+row['key'] in script
        print('Verified original',name,row['sha256'],flush=True)
    return rows
def publish(row):
    p=ARCHIVE/row['file'];sha=row['sha256'];key=row['key']
    # Immutable archive and playback share the supplied original bytes, not duplicate objects.
    head=aws('head-object','--bucket',BUCKET,'--key',key,check=False)
    if head.returncode:
        if not re.search(r'404|Not Found|NoSuchKey',head.stderr,re.I):raise RuntimeError(head.stderr)
        aws('put-object','--bucket',BUCKET,'--key',key,'--body',p,'--content-type','audio/mpeg','--cache-control','public, max-age=31536000, immutable')
    with tempfile.TemporaryDirectory() as d:
        dest=Path(d)/'delivered.mp3';headers=Path(d)/'headers'
        aws('get-object','--bucket',BUCKET,'--key',key,dest)
        assert digest(dest)==sha and dest.stat().st_size==row['bytes'],key
        url=ORIGIN+quote(key,safe='/')+'?verify='+os.environ.get('GITHUB_RUN_ID','release')
        subprocess.run(['curl','--fail','--silent','--show-error','--retry','4','--retry-all-errors','--max-time','60','-D',str(headers),'-o',str(dest),url],check=True)
        assert digest(dest)==sha and dest.stat().st_size==row['bytes'],key
        assert re.search(r'(?im)^content-type: audio/mpeg',headers.read_text()),key
        subprocess.run(['curl','--fail','--silent','--show-error','--retry','3','--max-time','30','--range','0-1023','-D',str(headers),'-o',str(dest),url],check=True)
        assert re.search(r'(?m)^HTTP/[^ ]+ 206',headers.read_text()) and dest.read_bytes()==p.read_bytes()[:1024],key
    print('R2 original and HTTPS byte/range verified:',key,flush=True)
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--publish',action='store_true')
    a=parser.parse_args();rows=local()
    if a.publish:
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(publish,rows))
