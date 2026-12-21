import hashlib,json,os,pathlib,subprocess,tempfile,re
from concurrent.futures import ThreadPoolExecutor
bucket='last-lantern-assets'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def aws(*a,check=True):return subprocess.run(['aws','s3api',*map(str,a),'--endpoint-url',os.environ['R2_ENDPOINT'],'--region','auto'],check=check,capture_output=True,text=True)
def publish(p,a):
 assert p.is_file() and sha(p)==a['sha256'] and p.stat().st_size==a['bytes'],str(p)
 key=a['key'];assert key.startswith('adventure-studio/the-witch-of-wintermere/') and '/background/' in key
 h=aws('head-object','--bucket',bucket,'--key',key,check=False)
 if h.returncode:
  if not re.search(r'404|Not Found|NoSuchKey',h.stderr,re.I):raise RuntimeError(h.stderr)
  aws('put-object','--bucket',bucket,'--key',key,'--body',p,'--content-type',a['format'],'--cache-control','public, max-age=31536000, immutable')
 with tempfile.TemporaryDirectory() as t:
  dest=pathlib.Path(t)/'verified';aws('get-object','--bucket',bucket,'--key',key,dest);assert sha(dest)==a['sha256']
  subprocess.run(['curl','--fail','--silent','--show-error','--retry','4','--max-time','180','-o',str(dest),a['url']],check=True)
  assert sha(dest)==a['sha256'],key
  if '/playback/' in key:
   headers=pathlib.Path(t)/'headers'
   subprocess.run(['curl','--fail','--silent','--show-error','--retry','3','--max-time','30','--range','0-1023','-H','Origin: https://lastlanternworkshop.com','-D',str(headers),'-o',str(dest),a['url']],check=True)
   assert re.search(r'(?m)^HTTP/[^ ]+ 206',headers.read_text()) and dest.read_bytes()==p.read_bytes()[:1024],key
   print('CORS', [x for x in headers.read_text().splitlines() if 'access-control-allow-origin' in x.lower()],flush=True)
 print('Verified',key,a['sha256'],flush=True)
root=pathlib.Path('stage')
def assemble(p):
 parts=sorted(p.parent.glob(p.name+'.part-*'))
 if parts:
  with p.open('wb') as f:
   for part in parts:f.write(part.read_bytes())
 return p
m=root/'background-manifest.json';data=json.loads(m.read_text())
night=next(t for t in data['tracks'] if t['id']=='night')
jobs=[(assemble(root/'audio'/a['file']),a) for a in [*(s['master'] for s in night['sources']),night['playback']]]
with ThreadPoolExecutor(max_workers=3) as pool:list(pool.map(lambda x:publish(*x),jobs))
h=sha(m);key=f'adventure-studio/the-witch-of-wintermere/audio/background/manifests/background-{h}.json'
publish(m,{'key':key,'sha256':h,'bytes':m.stat().st_size,'url':'https://assets.lastlanternworkshop.com/'+key,'format':'application/json'})
