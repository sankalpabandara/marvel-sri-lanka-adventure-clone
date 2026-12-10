import numpy as np
from PIL import Image
from scipy.ndimage import median_filter, uniform_filter1d, binary_dilation
A='/home/user/marvel-sri-lanka-adventure-clone/assets/'
c=np.array(Image.open(A+'wordmark-xmas-cap.webp').convert('RGBA')).astype(float)
o=np.array(Image.open(A+'wordmark-xmas.webp').convert('RGBA')).astype(float)
nb=np.array(Image.open('/tmp/an/base_new.png').convert('RGBA')).astype(float)
X0,X1,Y0,Y1=1040,1350,252,404
letter=nb[...,3]>200
partial=(nb[...,3]>20)&(nb[...,3]<235)
src=c.copy()
m=letter&~binary_dilation(partial,iterations=3)
src[m,:3]=o[m,:3]; src[m,3]=255
# top-edge keyline (rows 261..270 over letters): interpolate vertically
cols=np.nonzero(letter[280,X0:X1])[0]+X0
for x in cols:
    a,b=259,271
    for y in range(a+1,b):
        t=(y-a)/(b-a); src[y,x]=src[a,x]*(1-t)+src[b,x]*t
# vertical letter edges: interpolate horizontally
vz=binary_dilation(partial,iterations=3); vz[:272]=False
for y in range(272,Y1):
    xs=np.nonzero(vz[y,X0:X1])[0]
    if not len(xs): continue
    for s in np.split(xs,np.nonzero(np.diff(xs)>1)[0]+1):
        a,b=s[0]+X0-1,s[-1]+X0+1
        for x in range(a+1,b):
            t=(x-a)/(b-a); src[y,x]=src[a,x]*(1-t)+src[b,x]*t
# visible (front) fur bottom per column
gs=median_filter(np.where(src[...,3]>128, src[...,:3].mean(-1), 255), size=(5,1))
yf=np.zeros(X1-X0)
for j,x in enumerate(range(X0,X1)):
    y=255
    while y<Y1 and src[y,x,3]>128 and not (letter[y,x] and gs[y,x]>236): y+=1
    yf[j]=y
yf=uniform_filter1d(median_filter(yf,size=9),size=7)
X=np.arange(X0,X1)
# L stem: front line fitted over the stem; fur continues behind the L down to the right-hand fur edge
Lx=(X>=1246)&(X<=1314)
k,b0=np.polyfit(X[Lx],yf[Lx],1)
front=lambda x:k*x+b0
yb_left=yf[X==1237][0]; yb_right=yf[X==1326][0]
back=lambda x:yb_left+(yb_right-yb_left)*(x-1237)/(1326-1237)
ycap=yf.copy()
for j,x in enumerate(X):
    if 1237<=x<=1326: ycap[j]=max(front(x),back(x))
ycap=uniform_filter1d(ycap,size=5)
# synthesize fur behind the L (only seen while the cap is lifted)
for j,x in enumerate(X):
    if not (1240<=x<=1324): continue
    yF=front(x)
    for y in range(int(yF)-2,int(ycap[j])+4):
        ys=int(round(yF-8-(y-(yF-2))))
        ys=max(ys,262)
        p=src[ys,x].copy(); p[:3]*=0.86; p[3]=255
        w=np.clip((y-(yF-2))/4,0,1)
        src[y,x]=src[y,x]*(1-w)+p*w
out=c.copy()
for j,x in enumerate(X):
    for y in range(Y0,Y1):
        f=np.clip(0.5-(y-ycap[j])/4.0,0,1); f=f*f*(3-2*f)
        out[y,x,:3]=src[y,x,:3]; out[y,x,3]=src[y,x,3]*f
out[252:272,1040:1098,3]=0
Image.fromarray(np.clip(np.rint(out),0,255).astype('uint8'),'RGBA').save('/tmp/an/cap_new.png')
# front overlay: the L stem below the fur's front edge, drawn above the cap at rest
fr=np.zeros_like(nb)
for x in range(1228,1340):
    yF=front(min(max(x,1240),1324))
    for y in range(int(yF)-4,Y1+40):
        f=np.clip((y-(yF-1))/4.0,0,1); f=f*f*(3-2*f)
        fr[y,x,:3]=nb[y,x,:3]; fr[y,x,3]=nb[y,x,3]*f
# only where the cap actually reaches: stop below the cap
fr[int(max(ycap))+8:,:,3]=0
Image.fromarray(np.clip(np.rint(fr),0,255).astype('uint8'),'RGBA').save('/tmp/an/front_new.png')
print('front k,b',k,b0,'ycap max',ycap.max())
