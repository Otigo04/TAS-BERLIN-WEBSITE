# TAS-C10 magnetic cable: coil shape + timing. exec()'d inside Blender.
import numpy as np, math
F=np.load('/tmp/c10_F.npy'); SG=np.arange(0,150+1e-6,0.25)
L=150.0; DS=2.0; NB=75
Tf=np.gradient(F,axis=0); Tf/=np.linalg.norm(Tf,axis=1)[:,None]
S_HEL_END=143.8; S0=4.745; START=14; P=10.2
def smooth(x): x=np.clip(x,0,1); return x*x*(3-2*x)
snaps=[S0+7.5*k for k in range(0,20)]; snaps=[s for s in snaps if s<=S_HEL_END+0.01]
if snaps[-1]<S_HEL_END-0.5: snaps.append(S_HEL_END)
nS=len(snaps)
def snap_frame(k): return START+8+k*P   # frame at which snap k->k+1 is done (k>=0): (k+1)*P ; see below
def sc_of(f):
    t=f-START
    if t<=0: return 0.0
    if t<8: return S0*smooth(t/8)
    t-=8; k=int(t//P)
    if k>=nS-1: return snaps[-1]
    tau=(t-k*P)/P; a=snaps[k]; b=snaps[k+1]
    if tau<0.7: u=0.16*smooth(tau/0.7)**1.2
    else:
        q=(tau-0.7)/0.3; u=0.16+0.84*(1-(1-q)**3)+0.03*math.sin(q*math.pi)*(1-q)
    return a+(b-a)*u
def snap_done(k): # frame when snap into snaps[k+1] completes
    return START+8+(k+1)*P
def sway(f):
    amp=0.0
    n=int((f-START-8)//P)
    if n>=1:
        dd=f-(START+8+n*P)
        amp=0.35*math.exp(-dd/9)*math.sin(2*math.pi*dd/16)*(0.5+0.5*min(1,n/4))
    return amp
def shape(f):
    sc=sc_of(f); amp=sway(f)
    idx=min(int(round(sc/0.25)),len(SG)-1)
    out=np.zeros((len(SG),3)); out[:idx+1]=F[:idx+1]
    p0=F[idx]; t0=Tf[idx]; pos=p0.copy(); ds=0.25
    down=np.array([0,0,-1.0])
    away=np.array([p0[0],p0[1],0]); away=away/(np.linalg.norm(away)+1e-9); side=np.cross(away,down)
    for j in range(idx+1,len(SG)):
        u=SG[j]-SG[idx]; turn=smooth(u/3.0)
        tgt=down+away*amp*smooth(u/70.0)+side*amp*0.25*smooth(u/70.0); tgt/=np.linalg.norm(tgt)
        dv=t0*(1-turn)+tgt*turn; dv/=np.linalg.norm(dv); pos=pos+dv*ds; out[j]=pos
    b=smooth((f-(START+8+(nS-1)*P+6))/14.0)
    return out*(1-b)+F*b if b>0 else out
