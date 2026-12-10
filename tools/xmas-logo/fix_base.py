import numpy as np
from PIL import Image
A='/home/user/marvel-sri-lanka-adventure-clone/assets/'
b=np.array(Image.open(A+'wordmark-xmas-base.webp').convert('RGBA')).astype(float)
orig=b.copy()
# vertical top-edge profile from clean E top columns
Vy=np.arange(250,276)
V=b[250:276,1060:1086].mean(1)            # (26,4)
V[:,3]=np.where(np.arange(26)<12, np.minimum(V[:,3], np.where(V[:,3]<10,0,V[:,3])), V[:,3])
# clean horizontal profiles
HL=np.median(b[420:490,1226:1340],0)     # L stem
HE=np.median(b[306:330,1110:1236],0)     # E top arm right part
def build(H,x0,y0,y1,top=265):
    out=np.zeros((y1-y0,H.shape[0],4))
    for i,y in enumerate(range(y0,y1)):
        if y<250: v=np.array([255,255,255,0.])
        elif y<276: v=V[y-250]
        else: v=np.array([252,252,252,255.])
        for j in range(H.shape[0]):
            h=H[j]
            if v[3]<h[3]: out[i,j]=v
            else: out[i,j]=h
            out[i,j,3]=min(v[3],h[3])
    return out
# L
yL0,yL1=240,404
L=build(HL,1226,yL0,yL1)
w=np.ones((yL1-yL0,1,1)); w[-12:,0,0]=np.linspace(1,0,12)   # fade into original at bottom
b[yL0:yL1,1226:1340]=L*w+b[yL0:yL1,1226:1340]*(1-w)
# E
yE0,yE1=240,304
E=build(HE,1110,yE0,yE1)
wy=np.ones((yE1-yE0,1)); wy[-8:,0]=np.linspace(1,0,8)
wx=np.ones((1,HE.shape[0])); wx[0,:10]=np.linspace(0,1,10)  # blend in from original on left (x1110..1119)
W=(wy*wx)[...,None]
reg=b[yE0:yE1,1110:1236]
b[yE0:yE1,1110:1236]=E*W+reg*(1-W)
# keep the L box authoritative in the E/L gap
b[yL0:yL1,1226:1340]=L*w+orig[yL0:yL1,1226:1340]*(1-w)
out=np.clip(np.rint(b),0,255).astype('uint8')
Image.fromarray(out,'RGBA').save('/tmp/an/base_new.png')
