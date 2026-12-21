"""Preserve original and refined chapter art in immutable R2 paths, verifying bytes and renderability."""
import concurrent.futures as cf, hashlib,json,os,pathlib,re,subprocess,tempfile,urllib.parse
from PIL import Image
ROOT=pathlib.Path.cwd()
ARCHIVE=ROOT/'docs/artwork-archive/wintermere/chapter-01'
MANIFEST=ARCHIVE/'artwork-manifest.json'
PREFIX='https://assets.lastlanternworkshop.com/'
BUCKET='last-lantern-assets'
def aws(*args,check=True):
 return subprocess.run(['aws','s3api',*map(str,args),'--endpoint-url',os.environ['R2_ENDPOINT'],'--region','auto','--cli-connect-timeout','20','--cli-read-timeout','60'],capture_output=True,text=True,check=check)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def store(p,key,digest,mime):
 assert sha(p)==digest
 h=aws('head-object','--bucket',BUCKET,'--key',key,check=False)
 if h.returncode:
  if not re.search(r'404|Not Found|NoSuchKey',h.stderr,re.I):raise RuntimeError(h.stderr)
  aws('put-object','--bucket',BUCKET,'--key',key,'--body',p,'--content-type',mime,'--cache-control','public, max-age=31536000, immutable')
 with tempfile.TemporaryDirectory() as t:
  dest=pathlib.Path(t)/'verified';headers=pathlib.Path(t)/'headers'
  aws('get-object','--bucket',BUCKET,'--key',key,dest)
  assert sha(dest)==digest and dest.stat().st_size==p.stat().st_size,key
  url=PREFIX+urllib.parse.quote(key,safe='/')+'?verify='+os.environ.get('GITHUB_RUN_ID','release')
  subprocess.run(['curl','--fail','--silent','--show-error','--retry','4','--retry-all-errors','--max-time','60','-D',str(headers),'-o',str(dest),url],check=True)
  assert sha(dest)==digest,key
  assert re.search(r'(?im)^content-type: '+re.escape(mime),headers.read_text()),key
  if mime.startswith('image/'):
   with Image.open(dest) as im: im.verify()
 print('Verified artwork:',key,digest,flush=True)
data=json.loads(MANIFEST.read_text())
def publish(a):
 with tempfile.TemporaryDirectory() as t:
  p=pathlib.Path(t)/'artwork'
  with p.open('wb') as f:
   for part in a['parts']:f.write((ARCHIVE/part).read_bytes())
  assert p.stat().st_size==a['bytes'] and sha(p)==a['sha256']
  with Image.open(p) as im:
   assert im.size==(a['width'],a['height']);im.load()
  store(p,a['key'],a['sha256'],a['mime'])
assert len(data['assets'])==4
with cf.ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(publish,data['assets']))
s=sha(MANIFEST);store(MANIFEST,'adventure-studio/the-witch-of-wintermere/manifests/chapter-01-artwork-'+s+'.json',s,'application/json')
# The embedded playable asset must match the R2 optimized revision, not a temporary service URL.
pkg=(ROOT/'lunas-game/adventure-lab/wintermere.js').read_text().strip()
d=json.loads(pkg.removeprefix('globalThis.AdventurePackages.push(').removesuffix(');'))
import base64
active=next(a for a in data['assets'] if a['revision']==data['activeRevision'] and a['role']=='playback')
assert hashlib.sha256(base64.b64decode(d['assets'][data['assetId']]['src'].split(',',1)[1])).hexdigest()==active['sha256']
c01=[p for p in d['passages'] if p['chapter']=='C01']
assert d['cover']==data['assetId'] and len(c01)==15 and all(p['art']==data['assetId'] for p in c01)
print('Verified cover and all 15 passage artwork references match R2 archive.',flush=True)
