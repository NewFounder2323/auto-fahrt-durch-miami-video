import numpy as np,wave
sr=44100;D=62;N=sr*D;t=np.arange(N)/sr;L=np.zeros(N);Rr=np.zeros(N);rng=np.random.default_rng(3);beat=.5
f=lambda m:440*2**((m-69)/12)
def add(s,at,g=1,pan=0,bus=None):
    i=int(at*sr);s=s[:max(0,N-i)];(L if bus is None else bus[0])[i:i+len(s)]+=s*g*(1-max(0,pan));(Rr if bus is None else bus[1])[i:i+len(s)]+=s*g*(1+min(0,pan))
def saw(fr,n,cut,ph=0):
    x=np.arange(n)/sr;o=np.zeros(n)
    for k in range(1,min(40,int(12000/fr))+1):o+=np.sin(2*np.pi*k*fr*x+ph*k)/k/np.sqrt(1+(k*fr/cut)**4)
    return o*.6
def env(n,a,d):x=np.arange(n)/sr;return np.minimum(1,x/a)*np.exp(-x/d)*np.minimum(1,(n/sr-x)/.01)
def filt(x,lo,hi):F=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(F*(q>lo)/(1+(q/hi)**4),len(x))
side=np.ones(N);kick=[b*beat for b in range(121) if not 64<=b<72]
for k in kick:i=int(k*sr);n=int(.42*sr);side[i:i+n]=np.minimum(side[i:i+n],.25+.75*(np.arange(n)/n)[:N-i]**.7)
mus=[np.zeros(N),np.zeros(N)]
ch=[(45,[57,60,64,67]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])]
for bar in range(31):
    r,c=ch[bar%4];T=bar*2
    for m in c:
        for d,p in((-.06,-.7),(.05,.7),(0,0)):
            n=int(2.15*sr);x=np.arange(n)/sr;add(saw(f(m+d),n,(900+min(bar,14)*90) if bar not in(16,17) else 700+(bar-16)*900,m*p)*np.minimum(1,x/.08)*np.minimum(1,(2.15-x)/.2),T,.045,p,mus)
    for s in range(0 if bar in(16,30) else 8):n=int(.24*sr);add(np.tanh(1.6*saw(f(r-12+(12 if s%2 else 0)),n,650))*env(n,.004,.16),T+s*.25,.34,0,mus)
    if bar>=2:
        for s in range(16):n=int(.3*sr);m=(c+[c[0]+12,c[1]+12])[[0,2,1,3,4,2,5,3][s%8]]+12;q=saw(f(m),n,2600)*env(n,.003,.09);p=.6*(-1)**s;add(q,T+s*.125,.085,p,mus);add(q,T+s*.125+.375,.03,-p,mus)
base=[(4,76,1),(5,79,.5),(5.5,81,1.5),(7,79,.5),(7.5,76,.5),(8,74,1),(9,76,1),(10,72,1),(11,74,1),(14,84,1),(15,83,.5),(15.5,81,1.5),(17,79,1),(18,76,1),(19,76,.75),(19.75,79,.25),(20,81,1.5),(21.5,84,.5),(22,83,1),(23,79,1)]
lead=[(a+o,m,d) for o in(0,14,32) for a,m,d in base if a+o+d<=60 and not(o==14 and a>=18) and not(o==32 and a<4)]+[(56,76,1),(57,79,1),(58,84,1.5),(59.5,83,.5),(60,81,1.9)]
for a,m,d in lead:
    n=int((d+.1)*sr);x=np.arange(n)/sr;p=2*np.pi*np.cumsum(f(m)*(1+.005*np.sin(2*np.pi*5.5*x)*np.minimum(1,x/.3)))/sr
    q=sum(np.sin(k*p)/k*(.55**(k-1)) for k in range(1,8))*np.minimum(1,x/.012)*np.minimum(1,(d+.1-x)/.09)
    add(q,a,.12,0,mus);add(q,a+.375,.045,-.7,mus);add(q,a+.75,.025,.7,mus)
for b,o in zip(mus,(L,Rr)):o+=b*side
for k in kick:n=int(.35*sr);x=np.arange(n)/sr;add(np.sin(2*np.pi*(48*x+9*(1-np.exp(-x*32))/2.2))*np.exp(-x*9),k,.62)
for b in range(121):
    if 64<=b<72:
        for h in range(1 if b<68 else 2 if b<70 else 4):n=int(.15*sr);add(filt(rng.normal(size=n),400,7000)*np.exp(-np.arange(n)/sr*22),b*beat+h*beat/(1 if b<68 else 2 if b<70 else 4),.05+.02*(b-64))
        continue
    if b%2 and b>1:n=int(.4*sr);x=np.arange(n)/sr;w=filt(rng.normal(size=n),500,7000);add((w*.32+np.sin(2*np.pi*190*x)*np.exp(-x*22)*.5)*np.where(x<.17,1,np.exp(-(x-.17)*40))*np.exp(-x*5),b*beat,.42)
    if b>=4:
        for h in(0,.25):n=int(.12*sr);add(filt(rng.normal(size=n),7000,16000)*np.exp(-np.arange(n)/sr*(60 if h==0 else 28)),b*beat+h,.13 if h else .07,.3)
for c in(4,36,60):
    n=int(.9*sr);x=np.arange(n)/n;w=filt(rng.normal(size=n),400,5000)*x**3;add(w,c-.9,.28,-.3);n=int(1.6*sr);add(filt(rng.normal(size=n),3000,14000)*np.exp(-np.arange(n)/sr*3.2),c,.13,.2)
amb=filt(rng.normal(size=N),60,500)*(.05+.02*np.sin(t*.8));L+=amb;Rr+=np.roll(amb,900)
eng=sum(np.sin(2*np.pi*k*(52*t+.8*np.sin(t*.9)))/k for k in(1,2,3,4))*.022;L+=eng;Rr+=eng
S=np.stack([L,Rr],1);S=np.tanh(S/np.abs(S).max()*1.9)*.86
S*=np.minimum(1,t/.01)[:,None]*np.minimum(1,(D-t)/.9)[:,None]
w=wave.open('music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((S*32767).astype('<i2').tobytes())
