# The paint of rock that stands in beds: chipped faces in three tones, an edge of light over a dark one, a few cracks, no long fibres. One tile is
# 7 by 7 metres and repeats both ways. Drawn here from numbers alone, nothing from outside.   python tools/bedrock.py out.webp   Virgil, AD, 2026-12-29.
import sys, numpy as np
from PIL import Image, ImageFilter
N=2048; M=7.0; R=np.random.default_rng(1880)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); X=xx/N*M; Y=yy/N*M
def noise(fx,fy,seed):                                   # smooth noise that repeats: fx, fy whole cells a tile
    g=np.random.default_rng(seed).random((fy,fx)); u=xx/N*fx; v=yy/N*fy; i=np.floor(u).astype(int); j=np.floor(v).astype(int); a=u-i; b=v-j; a=a*a*(3-2*a); b=b*b*(3-2*b)
    A=g[j%fy,i%fx]; B=g[j%fy,(i+1)%fx]; C=g[(j+1)%fy,i%fx]; D=g[(j+1)%fy,(i+1)%fx]; return (A+(B-A)*a)+((C+(D-C)*a)-(A+(B-A)*a))*b
wx=(noise(9,9,1)-.5)*.34+(noise(26,30,2)-.5)*.11; wy=(noise(8,11,3)-.5)*.22+(noise(28,34,4)-.5)*.07
def cells(n,sx,sy,seed,bend=1.0):                        # crooked faces: which one, how near its edge, and which way that edge looks
    r=np.random.default_rng(seed); P=r.random((n,2))*M; T=r.random(n); d1=np.full((N,N),1e9,np.float32); d2=d1.copy(); who=np.zeros((N,N),int); oy=np.zeros((N,N),np.float32); oy2=oy.copy()
    for k,(px,py) in enumerate(P):
        dx=(X+wx*bend-px+M/2)%M-M/2; dy=(Y+wy*bend-py+M/2)%M-M/2; d=np.hypot(dx/sx,dy/sy); a=d<d1; oy2=np.where(a,oy,np.where(d<d2,dy,oy2)); d2=np.where(a,d1,np.minimum(d2,d)); oy=np.where(a,dy,oy); who=np.where(a,k,who); d1=np.where(a,d,d1)
    return T[who],d2-d1,oy-oy2
v=np.ones((N,N),np.float32)
t,e,up=cells(46,1.75,1.0,11); v*=0.90+0.20*np.round(t*2)/2                                   # the great faces
k=np.clip(1-e/0.055,0,1)*np.clip((noise(7,7,12)-.42)*3.4,0,1); lit=up<0; v*=1-np.where(lit,-0.08,0.24)*k   # their edges: lit above, dark below
t2,e2,up2=cells(230,1.5,0.9,21); m=np.clip((noise(6,7,22)-.50)*6,0,1); v*=1+m*(0.16*(np.round(t2*2)/2-.5)); k2=np.clip(1-e2/0.06,0,1)*m; v*=1-np.where(up2<0,-0.07,0.20)*k2   # chips, here and there
b=noise(12,26,31)*.6+noise(30,60,32)*.4; v*=0.95+0.10*np.round(b*3)/3                        # the brush
# cracks: crooked lines that run down, thin out, and fork
L=Image.new('L',(N,N),0); from PIL import ImageDraw; dr=ImageDraw.Draw(L)
def crack(x,y,n,w,lean):
    for i in range(n):
        x1=x+lean+R.normal(0,13); y1=y+R.uniform(16,40); ww=max(1,w*(1-i/n)); 
        for ox in (-N,0,N):
            for oy_ in (-N,0,N): dr.line([(x+ox,y+oy_),(x1+ox,y1+oy_)],fill=255,width=int(round(ww)))
        if R.random()<.035 and n-i>5: crack(x1,y1,(n-i)//2,ww*.7,lean+R.choice([-1,1])*R.uniform(8,18))
        x,y=x1,y1
for _ in range(6): crack(R.uniform(0,N),R.uniform(0,N),int(R.integers(8,20)),R.uniform(4,7),R.uniform(-12,12))
L=np.asarray(L,np.float32)/255; side=np.roll(L,6,1); v*=1-.40*L; v*=1+.10*np.clip(side-L,0,1)
pits=np.random.default_rng(5).random((N//8,N//8))>.9985; p=np.asarray(Image.fromarray((pits*255).astype(np.uint8)).resize((N,N),Image.BICUBIC),np.float32)/255; v*=1-.22*p
v/=v.mean(); base=np.array([float(int(BASE[i:i+2],16)) for BASE in [sys.argv[2] if len(sys.argv)>2 else 'c0b0a4'] for i in (0,2,4)])/255
d=np.clip(v-1,-1,1)[...,None]; tone=np.where(d<0,np.array([.92,1.0,.98]),np.array([1.0,1.0,.86])); rgb=base*(1+d*tone); im=Image.fromarray((np.clip(rgb,0,1)*255).astype(np.uint8)); im=im.resize((N//2,N//2),Image.LANCZOS); im.save(sys.argv[1],quality=82,method=6); print(im.size,(rgb.reshape(-1,3).mean(0)*255).round())
