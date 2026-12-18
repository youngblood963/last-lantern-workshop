"""Original deterministic CC0 review ambience (no third party samples).
Requires NumPy and FFmpeg. 16-bit PCM is encoded to mono Vorbis.
"""
import numpy as np, subprocess, pathlib
SR=22050
ROOT=pathlib.Path(__file__).parent
rng=np.random.default_rng(270127)
def band(n,low,high):
    freqs=np.fft.rfftfreq(n,1/SR)
    f=np.fft.rfft(rng.normal(size=n)); shape=np.minimum(1,freqs/max(low,1))**2/(1+(freqs/high)**4); shape[0]=0
    a=np.fft.irfft(f*shape,n);return a/(np.std(a)+1e-9)
def write(name,a):
    a=np.clip(a,-.94,.94)
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','pipe:0','-c:a','libvorbis','-q:a','3',str(ROOT/(name+'.ogg'))],input=(a*32767).astype('<i2').tobytes(),check=True)
n=SR*12;t=np.arange(n)/SR
rain=.045*band(n,180,6200)+.04*band(n,70,850)
for sec in rng.uniform(0,12,70):
    count=int(SR*.06);i=int(sec*SR);idx=(np.arange(count)+i)%n;v=np.arange(count)/SR
    rain[idx]+=.09*np.exp(-v*65)*np.sin(2*np.pi*(1000+rng.random()*2000)*v)
write('polish-rain',rain)
write('polish-rain-muted',.045*band(n,70,750)+.017*band(n,200,1500))
write('polish-shower',.065*band(n,180,2200)+.027*band(n,80,450))
write('polish-furnace',.055*band(n,20,180)+.018*np.sin(2*np.pi*53*t)+.012*np.sin(2*np.pi*106*t))
# Subdued intermittent sleeping breath; no speech or sampled voice.
snore=np.zeros(n)
for center in [2.1,6.2,10.1]:
    v=t-center;env=np.exp(-(v/.66)**4)
    snore+=env*(.07*band(n,45,220)+.035*np.sin(2*np.pi*79*t+.5*np.sin(2*np.pi*3.1*t)))
write('polish-snore',snore)
drip=np.zeros(n)
for sec in [1.4,4.9,9.2]:
    i=int(sec*SR);v=np.arange(int(SR*.28))/SR
    drip[i:i+len(v)]+=.20*np.exp(-v*21)*np.sin(2*np.pi*(1100*v+500*v*v))
write('polish-drips',drip)
v=np.arange(int(SR*.35))/SR
write('polish-drop',.25*np.exp(-v*21)*np.sin(2*np.pi*(1100*v+500*v*v)))
v=np.arange(int(SR*.9))/SR
env=np.minimum(v*20,1)*np.minimum((.9-v)*15,1)
write('polish-buzz',env*(.06*np.sin(2*np.pi*120*v)+.025*np.sin(2*np.pi*240*v)+.02*band(len(v),100,1200)))
v=np.arange(int(SR*.85))/SR
env=np.sin(np.pi*v/.85)**2
write('polish-slurp',env*(.085*band(len(v),100,1500)+.03*np.sin(2*np.pi*(230*v+85*v*v))))
simmer=.018*band(n,100,2200)
for sec in rng.uniform(0,12,31):
    count=int(SR*.12);v=np.arange(count)/SR;idx=(np.arange(count)+int(sec*SR))%n
    simmer[idx]+=.045*np.exp(-v*30)*np.sin(2*np.pi*(340*v+700*v*v))
write('polish-simmer',simmer)
