"""Verify and publish changed project soundtrack originals; no cross-project uploads."""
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

from project_audio_scope import PROJECTS, ARCHIVE, selected_projects
BUCKET = 'last-lantern-assets'
ORIGIN = 'https://assets.lastlanternworkshop.com/'
def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def aws(*args, check=True):
    return subprocess.run(['aws','s3api',*map(str,args),'--endpoint-url',os.environ['R2_ENDPOINT'],'--region','auto','--cli-connect-timeout','20','--cli-read-timeout','60'],capture_output=True,text=True,check=check)
def local(slug, base=None):
    archive=Path(ARCHIVE)/slug
    manifest=archive/'soundtrack-manifest.json'
    assert manifest.is_file() and not manifest.is_symlink(), manifest
    rows=json.loads(manifest.read_text())
    original={}
    if base:
        old=subprocess.run(['git','show',f'{base}:{manifest.as_posix()}'],capture_output=True,text=True)
        if old.returncode==0:original={r['key']:r for r in json.loads(old.stdout)}
    assert isinstance(rows,list) and rows, manifest
    assert len({r['location'] for r in rows})==len(rows), manifest
    for row in rows:
        name=row['file'];assert re.fullmatch(r'[a-z0-9-]+\.mp3',name)
        p=archive/name;assert not p.is_symlink() and p.stat().st_size==row['bytes'] and digest(p)==row['sha256']
        assert row['key']==f"{slug}/audio/{row['sha256']}/{name}"
        # Runtime assignment must exist in this project's own deployed source.
        assert subprocess.run(['git','grep','-F','-l',ORIGIN+row['key'],'HEAD','--',PROJECTS[slug][1]],capture_output=True).returncode==0, row['key']
        prior=original.get(row['key'],{})
        row['unchanged']=all(prior.get(k)==row[k] for k in ('key','sha256','bytes','file'))
        row['path']=p
        print('Verified original',slug,name,row['sha256'],flush=True)
    return rows
def publish(row):
    p=row['path'];sha=row['sha256'];key=row['key']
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
    parser.add_argument('--base',default='')
    parser.add_argument('--full',action='store_true')
    a=parser.parse_args()
    if a.full or not a.base:
        projects=[slug for slug in PROJECTS if (Path(ARCHIVE)/slug/'soundtrack-manifest.json').is_file()]
    else:
        paths=subprocess.check_output(['git','diff','--name-only','--no-renames','-z',a.base,'HEAD']).decode().split('\0')[:-1]
        projects=selected_projects(paths)
    rows=[row for slug in projects for row in local(slug,None if a.full else a.base)]
    if a.publish:
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(publish,[row for row in rows if not row['unchanged']]))
