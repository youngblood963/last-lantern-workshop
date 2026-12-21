import hashlib,json,os,pathlib,subprocess,tempfile,re
from concurrent.futures import ThreadPoolExecutor
bucket='last-lantern-assets'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def aws(*a,check=True):return subprocess.run(['aws','s3api',*map(str,a),'--endpoint-url',os.environ['R2_ENDPOINT'],'--region','auto'],check=check,capture_output=True,text=True)
def publish(p,a):
 assert p.is_file() and sha(p)==a['sha256'] and p.stat().st_size==a['bytes'],str(p)
 key=a['key'];assert key.startswith('adventure-studio/the-witch-of-wintermere/') and 'chapter-10' in key,key
 typ=a['format'];h=aws('head-object','--bucket',bucket,'--key',key,check=False)
 if h.returncode:
  if not re.search(r'404|Not Found|NoSuchKey',h.stderr,re.I):raise RuntimeError(h.stderr)
  aws('put-object','--bucket',bucket,'--key',key,'--body',p,'--content-type',typ,'--cache-control','public, max-age=31536000, immutable')
 with tempfile.TemporaryDirectory() as t:
  dest=pathlib.Path(t)/'verified';aws('get-object','--bucket',bucket,'--key',key,dest);assert sha(dest)==a['sha256']
  subprocess.run(['curl','--fail','--silent','--show-error','--retry','4','--max-time','60','-o',str(dest),a['url']],check=True)
  assert sha(dest)==a['sha256'],key
  if '/playback/' in key and typ=='audio/mpeg':
   headers=pathlib.Path(t)/'headers'
   subprocess.run(['curl','--fail','--silent','--show-error','--retry','3','--max-time','30','--range','0-1023','-D',str(headers),'-o',str(dest),a['url']],check=True)
   assert re.search(r'(?m)^HTTP/[^ ]+ 206',headers.read_text()) and dest.read_bytes()==p.read_bytes()[:1024],key
 print('Verified',key,a['sha256'],flush=True)
def manifest(p,kind):
 digest=sha(p);key=f'adventure-studio/the-witch-of-wintermere/manifests/chapter-10-{kind}-{digest}.json'
 publish(p,{'key':key,'sha256':digest,'bytes':p.stat().st_size,'url':'https://assets.lastlanternworkshop.com/'+key,'format':'application/json'})
root=pathlib.Path('stage')
def assemble(p):
 parts=sorted(p.parent.glob(p.name+'.part-*'))
 if parts:
  with p.open('wb') as f:
   for part in parts:f.write(part.read_bytes())
 return p
art=root/'artwork-manifest.json';data=json.loads(art.read_text())
for name,am in zip(['tower','star','dawns','card'],data['illustrations']):
 for key,ext in [('master','-master.png'),('playback','.webp')]:publish(assemble(root/'art'/('C10-'+name+ext)),am[key])
manifest(art,'artwork')
audio=root/'narration-manifest.json'
if audio.exists():
 data=json.loads(audio.read_text());jobs=[(assemble(root/'audio'/k/(p['passage']+'.mp3')),p[k]) for p in data['passages'] for k in ['master','playback']]
 assert len(jobs)==50
 with ThreadPoolExecutor(max_workers=6) as pool:list(pool.map(lambda x:publish(*x),jobs))
 manifest(audio,'narration')
