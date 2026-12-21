import pathlib, subprocess, hashlib, json
root=pathlib.Path('stage')
audio=root/'audio'
def ff(*args): subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y',*map(str,args)],check=True)
# Build continuous quiet cricket texture, avoiding repeated sharp starts.
# Main meadow is 299s. 4-second loop seam is an equal-power blend of tail/start.
# Solo layer is mixed much lower than the existing meadow, with slow varying gain.
ff('-i',audio/'campaign-at-night-4.wav','-stream_loop','-1','-i',audio/'field-cricket.flac','-filter_complex',
   "[0:a]atrim=0:299,asetpts=PTS-STARTPTS,highpass=f=70[a];[1:a]atrim=0:299,asetpts=PTS-STARTPTS,highpass=f=150,lowpass=f=6500,volume='0.055+0.022*sin(2*PI*t/113)':eval=frame,pan=stereo|c0=c0|c1=c0[b];[a][b]amix=inputs=2:normalize=0,volume=0.68,asplit=3[mid][first][last];[mid]atrim=4:295,asetpts=PTS-STARTPTS[m];[first]atrim=0:4,asetpts=PTS-STARTPTS[f];[last]atrim=295:299,asetpts=PTS-STARTPTS[l];[l][f]acrossfade=d=4:c1=qsin:c2=qsin[x];[m][x]concat=n=2:v=0:a=1[out]",
   '-map','[out]','-ar','44100','-ac','2','-c:a','libmp3lame','-b:a','96k',audio/'a-quiet-night.mp3')
def item(name,folder,format):
 p=audio/name; sha=hashlib.sha256(p.read_bytes()).hexdigest(); key=f'adventure-studio/the-witch-of-wintermere/audio/background/{folder}/{sha}-{name}'
 return dict(file=name,key=key,url='https://assets.lastlanternworkshop.com/'+key,sha256=sha,bytes=p.stat().st_size,format=format,duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p])))
m=root/'background-manifest.json';d=json.loads(m.read_text());d['version']=2;d.pop('pending',None)
d['tracks'].append(dict(id='night',label='A Quiet Night',source='Joseph Sardin, BigSoundBank, CC0 public domain; owner approved equivalent sources 2026-12-21',sources=[dict(title='Campaign at night 4',creator='Joseph Sardin',license='CC0-1.0',url='https://bigsoundbank.com/campaign-at-night-4-s1880.html',master=item('campaign-at-night-4.wav','masters','audio/wav')),dict(title='Field cricket',creator='Joseph Sardin',license='CC0-1.0',url='https://bigsoundbank.com/field-cricket-s1020.html',master=item('field-cricket.flac','masters','audio/flac'))],playback=item('a-quiet-night.mp3','playback','audio/mpeg'),processing='Natural meadow with heavily attenuated slowly varied field cricket layer; high-pass filters, 4s equal-power end-to-start loop blend, stereo 44.1 kHz 96 kbps MP3.'))
m.write_text(json.dumps(d,indent=2)+'\n')
print(json.dumps(d,indent=2))
