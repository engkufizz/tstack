# Piano score and story sounds for this film.
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
R=48000;D=74;N=D*R;rng=np.random.default_rng(5);b=np.zeros((N,2))
def add(x,t,g=1,p=0):
    i=int(t*R);x=x[:max(0,N-i)]
    b[i:i+len(x),0]+=x*g*(1-max(0,p));b[i:i+len(x),1]+=x*g*(1+min(0,p))
f=lambda x,c,k:sosfilt(butter(2,c,k,fs=R,output='sos'),x)
hz=lambda m:440*2**((m-69)/12)
def piano(m,d=3.2):
    t=np.arange(int(d*R))/R;w=hz(m);x=sum(np.sin(2*np.pi*w*k*(1+.0004*k*k)*t)*np.exp(-t*(1.1+.55*k+(m-50)*.02))/k**1.7 for k in range(1,7))
    return x*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.2)
def pad(ms,d):
    t=np.arange(int(d*R))/R;x=sum(np.sin(2*np.pi*hz(m)*t*(1+e)+e*900) + .3*np.sin(4*np.pi*hz(m)*t*(1+e)) for m in ms for e in(-.0015,0,.0018))
    return x*np.minimum(1,t/1.4)*np.minimum(1,(d-t)/1.4)
A={'D':(38,[62,66,69]),'A':(33,[61,64,69]),'Bm':(35,[62,66,71]),'G':(31,[59,62,67]),'Em':(40,[59,64,67]),'F#m':(42,[61,66,69])}
# (start, bar length, chords, arpeggio gain, pad gain)
for s,L,cs,g,pg in[(0,2.3,['D','G','D','A','Bm'],.13,0),(11.5,3.05,['G','D'],.12,.012),(17.6,3.9,['Bm','G','Em'],.10,.018),(29.3,2.83,['Em','Bm','G','A'],.12,.016),
  (40.6,2.77,['D','A','Bm','G','D','A'],.13,.01),(57.2,2.4,['G','A','D','Bm','G','A','D'],.16,.026)]:
    for i,c in enumerate(cs):
        t0=s+i*L;root,ch=A[c];add(piano(root+12,4),t0,g*1.1);last=s==57.2 and i==6
        for j,n in enumerate([ch[0],ch[1],ch[2],ch[1]+12 if s>40 else ch[1],ch[2],ch[1]][:3 if s==17.6 else 6]):
            if not last:add(piano(n),t0+(j+1)*L/(4 if s==17.6 else 7),g*(.62+.1*rng.random()),.3*(j%3-1))
        if last:[add(piano(n+k,4),t0+.08*q,g*.8) for q,(n,k) in enumerate([(ch[0],0),(ch[1],0),(ch[2],0),(ch[0],12)])]
        if pg:add(pad(ch,L+1.6),max(0,t0-.3),pg)
for t,m,d in[(58.4,78,1.5),(60.0,76,1.3),(61.9,74,1.4),(64.2,78,1.4),(66.6,81,1.4),(69,78,1.6),(71.6,74,2.2)]:add(piano(m,3),t,.12)
def engine(d,r0,r1):
    t=np.arange(int(d*R))/R;r=np.linspace(r0,r1,len(t));ph=np.cumsum(r)/R;p=np.exp(-14*(ph%1));x=p*(np.sin(2*np.pi*70*t)+.6*np.sin(2*np.pi*118*t))+p*.5*f(rng.standard_normal(len(t)),900,'low')
    return f(x,60,'high')*np.minimum(1,t/.15)*np.minimum(1,(d-t)/.4)
add(engine(1.5,26,13)*np.linspace(.3,1,int(1.5*R)),0,.5,-.4);add(engine(2.4,12,11),1.35,.2,-.3)
n=int(12.1*R);rain=f(rng.standard_normal(n),[900,9000],'band');t=np.arange(n)/R
add(rain*np.minimum(1,t/.4)*np.minimum(1,(12.1-t)/.5),17.4,.075);add(f(rng.standard_normal(n),350,'low')*np.minimum(1,t/.4)*np.minimum(1,(12.1-t)/.5),17.4,.10)
t=np.arange(3*R)/R;add(f(rng.standard_normal(3*R),140,'low')*np.exp(-1.4*t)*np.minimum(1,t/.08),17.9,1.3)
for k in(19.0,19.45):
    t=np.arange(int(.34*R))/R;add((np.sin(2*np.pi*880*t)+np.sin(2*np.pi*1108*t))*(np.sin(2*np.pi*22*t)>0)*np.minimum(1,(.34-t)/.03),k,.05)
for k in(28.5,28.8,29.1):
    t=np.arange(int(.17*R))/R;add(np.sin(2*np.pi*480*t)*np.minimum(1,np.minimum(t,.17-t)/.01),k,.10)
def cricket(d):
    t=np.arange(int(d*R))/R;return np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*33*t)>.2)*((t%1.1)<.45)*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5)
add(cricket(6),11.6,.012,.4);add(cricket(11),29.5,.007,-.4)
for k in(14.15,14.35,16.9):
    t=np.arange(int(.25*R))/R;add((np.sin(2*np.pi*5200*t)+np.sin(2*np.pi*7100*t))*np.exp(-26*t),k,.05) if k<16 else add(f(rng.standard_normal(len(t)),900,'low')*np.exp(-30*t),k,.5)
for k in(40.9,41.25,42.9,45.1,49.9,54.7):
    for q in range(3):
        t=np.arange(int(.09*R))/R;add(np.sin(2*np.pi*(2900*t+5000*t*t+q*40*t))*np.sin(np.pi*t/.09),k+q*.12,.03,.5)
add(engine(9.6,13,17)*np.linspace(1,.25,int(9.6*R)),57.2,.16)
t=np.arange(N)/R;b*=(np.minimum(1,t/.05)*np.clip((D-t)/1.2,0,1))[:,None]
b=np.tanh(b*1.5);b*=.8/np.abs(b).max();wavfile.write('ll/score.wav',R,(b*32767).astype(np.int16));print('score ok',np.sqrt(np.mean(b**2)))
