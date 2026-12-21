import pathlib, subprocess, hashlib, json
root=pathlib.Path('stage')
audio=root/'audio'
def ff(*args): subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y',*map(str,args)],check=True)
# Build continuous quiet cricket texture, avoiding repeated sharp starts.
# Main meadow is 299s. 4-second loop seam is an equal-power blend of tail/start.
# Solo layer is mixed much lower than the existing meadow, with slow varying gain.
import numpy as np
# Process both source layers into a temporary 44.1 kHz floating-point stereo stream.
def pcm(p,filters,loop=False):
 args=['ffmpeg','-hide_banner','-loglevel','error']
 if loop: args+=['-stream_loop','-1']
 args+=['-i',str(p),'-af',filters,'-t','299','-ar','44100','-ac','2','-f','f32le','-']
 return np.frombuffer(subprocess.check_output(args),dtype='<f4').reshape(-1,2)
a=pcm(audio/'campaign-at-night-4.wav','highpass=f=70')
b=pcm(audio/'field-cricket.flac','highpass=f=150,lowpass=f=6500',True)
n=min(len(a),len(b)); a=a[:n].copy(); t=np.arange(n,dtype=np.float32)/44100
a+=b[:n]*(0.055+0.022*np.sin(2*np.pi*t/113))[:,None];a*=0.68
# Loop starts after the first 4 s, then ends by blending last 4 s into first 4 s.
k=4*44100;theta=np.linspace(0,np.pi/2,k,dtype=np.float32)[:,None]
blend=a[-k:]*np.cos(theta)+a[:k]*np.sin(theta)
out=np.concatenate([a[k:-k],blend]);assert len(out)==n-k
assert np.max(np.abs(out))<1
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar','44100','-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k',str(audio/'a-quiet-night.mp3')],input=out.astype('<f4').tobytes(),check=True)
def item(name,folder,format):
 p=audio/name; sha=hashlib.sha256(p.read_bytes()).hexdigest(); key=f'adventure-studio/the-witch-of-wintermere/audio/background/{folder}/{sha}-{name}'
 return dict(file=name,key=key,url='https://assets.lastlanternworkshop.com/'+key,sha256=sha,bytes=p.stat().st_size,format=format,duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p])))
m=root/'background-manifest.json';d=json.loads(m.read_text());d['version']=2;d.pop('pending',None)
d['tracks'].append(dict(id='night',label='A Quiet Night',source='Joseph Sardin, BigSoundBank, CC0 public domain; owner approved equivalent sources 2026-12-21',sources=[dict(title='Campaign at night 4',creator='Joseph Sardin',license='CC0-1.0',url='https://bigsoundbank.com/campaign-at-night-4-s1880.html',master=item('campaign-at-night-4.wav','masters','audio/wav')),dict(title='Field cricket',creator='Joseph Sardin',license='CC0-1.0',url='https://bigsoundbank.com/field-cricket-s1020.html',master=item('field-cricket.flac','masters','audio/flac'))],playback=item('a-quiet-night.mp3','playback','audio/mpeg'),processing='Natural meadow with heavily attenuated slowly varied field cricket layer; high-pass filters, 4s equal-power end-to-start loop blend, stereo 44.1 kHz 96 kbps MP3.'))
m.write_text(json.dumps(d,indent=2)+'\n')
print(json.dumps(d,indent=2))
