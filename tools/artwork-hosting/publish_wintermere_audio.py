"""Publish and audit the studio's permanent narration release; never overwrite a master."""
import concurrent.futures as cf, hashlib,json,os,pathlib,re,shutil,subprocess,tempfile,urllib.parse
ROOT=pathlib.Path.cwd()
ARCHIVE=ROOT/'docs/audio-archive/wintermere/chapter-01'
MANIFEST=ARCHIVE/'narration-manifest.json'
PREFIX='https://assets.lastlanternworkshop.com/'
BUCKET='last-lantern-assets'
def aws(*args,check=True):
 return subprocess.run(['aws','s3api',*map(str,args),'--endpoint-url',os.environ['R2_ENDPOINT'],'--region','auto','--cli-connect-timeout','20','--cli-read-timeout','60'],capture_output=True,text=True,check=check)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def publish(p,key,digest,content_type='audio/mpeg'):
 assert p.is_file() and sha(p)==digest,(p,key)
 head=aws('head-object','--bucket',BUCKET,'--key',key,check=False)
 if head.returncode:
  if not re.search(r'404|Not Found|NoSuchKey',head.stderr,re.I):raise RuntimeError(head.stderr)
  aws('put-object','--bucket',BUCKET,'--key',key,'--body',p,'--content-type',content_type,'--cache-control','public, max-age=31536000, immutable')
 with tempfile.TemporaryDirectory() as t:
  dest=pathlib.Path(t)/'verified';headers=pathlib.Path(t)/'headers'
  # Authenticated download verifies permanent object bytes even when CDN is cached.
  aws('get-object','--bucket',BUCKET,'--key',key,dest)
  assert sha(dest)==digest and dest.stat().st_size==p.stat().st_size,key
  if content_type.startswith('audio/'):
   # Local production decode and SHA-256 were recorded in the manifest. An identical R2 file retains that verification.
   if shutil.which('ffprobe'):subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(dest)],check=True,capture_output=True)
   if '/playback/' in key or key.startswith('route127/'):
    url=PREFIX+urllib.parse.quote(key,safe='/')+'?verify='+os.environ.get('GITHUB_RUN_ID','release')
    subprocess.run(['curl','--fail','--silent','--show-error','--retry','4','--retry-all-errors','--max-time','60','-H','Origin: https://lastlanternworkshop.com','-D',str(headers),'-o',str(dest),url],check=True)
    assert sha(dest)==digest,(key,'CDN checksum mismatch')
    assert re.search(r'(?im)^content-type: audio/mpeg',headers.read_text()),key
    subprocess.run(['curl','--fail','--silent','--show-error','--retry','3','--max-time','30','--range','0-1023','-D',str(headers),'-o',str(dest),url],check=True)
    assert re.search(r'(?m)^HTTP/[^ ]+ 206',headers.read_text()) and dest.read_bytes()==p.read_bytes()[:1024],key
 print('Verified',key,digest,flush=True)
data=json.loads(MANIFEST.read_text())
tasks=[]
for entry in data['passages']:
 for kind in ('master','playback'):
  a=entry[kind]; p=ARCHIVE/kind/(entry['passage']+'.mp3')
  assert p.stat().st_size==a['bytes'],p
  tasks.append((p,a['key'],a['sha256']))
assert len(tasks)==30
with cf.ThreadPoolExecutor(max_workers=8) as e:list(e.map(lambda x:publish(*x),tasks))
manifest_key='adventure-studio/the-witch-of-wintermere/manifests/chapter-01-narration-'+sha(MANIFEST)+'.json'
publish(MANIFEST,manifest_key,sha(MANIFEST),'application/json')
# Route 127: preserve the existing repository original, no rerender or runtime changes.
track=ROOT/'route127/assets/music/the-devils-mile.mp3'
route_sha=sha(track)
route_key=f'route127/audio/{route_sha}/the-devils-mile.mp3'
publish(track,route_key,route_sha)
# MBN: enumerate all currently mapped R2 voice/music URLs from the runtime source and check nonzero R2 object metadata.
mbn=ROOT/'my-beautiful-nightmares/devtest'
refs=set()
for f in mbn.rglob('*.mjs'):
 if 'tests' in f.parts:continue
 refs.update(urllib.parse.unquote(urllib.parse.urlsplit(u).path.lstrip('/')) for u in re.findall(r'https://assets\.lastlanternworkshop\.com/[^\s"\'\x60<>]+',f.read_text()) if re.search(r'\.(?:mp3|wav|m4a|ogg)(?:\?|$)',u,re.I))
listed=json.loads(aws('list-objects-v2','--bucket',BUCKET,'--prefix','my-beautiful-nightmares/','--output','json').stdout)
bykey={o['Key']:o['Size'] for o in listed.get('Contents',[])}
missing=sorted(k for k in refs if not bykey.get(k))
print('MBN runtime audio R2 audit:',len(refs),'mapped unique objects;',len(refs)-len(missing),'nonempty in R2;',len(missing),'missing.',flush=True)
for k in missing:print('MISSING R2:',k,flush=True)
# Warn rather than block unrelated new release; audit does not repair old games.
if missing: print('::warning::Existing MBN audio storage audit has missing objects; review log')
