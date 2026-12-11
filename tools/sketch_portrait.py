import cv2, numpy as np, sys
from PIL import Image
src,dst,maxw=sys.argv[1],sys.argv[2],int(sys.argv[3])
im=Image.open(src).convert('RGBA')
if im.width>maxw: im=im.resize((maxw,int(im.height*maxw/im.width)),Image.LANCZOS)
a=np.array(im); al=a[:,:,3].astype(np.float32)/255
g=cv2.cvtColor(a[:,:,:3],cv2.COLOR_RGB2GRAY).astype(np.float32)/255
g=g*al+(1-al)  # white bg
s=im.width/700
inv=1-g; bl=cv2.GaussianBlur(inv,(0,0),6*s)
dodge=np.clip(g/(1-bl+1e-3),0,1)
g1=cv2.GaussianBlur(g,(0,0),0.9*s); g2=cv2.GaussianBlur(g,(0,0),1.5*s); d=g1-0.98*g2
line=np.where(d>=-0.01,1.0,1+np.tanh(40*(d+0.01)))
tone=np.clip(dodge,0,1)**1.6*np.clip(line,0,1)
# hatch texture
rng=np.random.default_rng(1); n=rng.random(g.shape).astype(np.float32)
k=np.zeros((int(9*s)|1,)*2,np.float32); np.fill_diagonal(k,1); k/=k.sum()
hatch=cv2.filter2D(n,-1,k); hatch=(hatch-hatch.mean())*3
tone=np.clip(tone+ (1-tone)*0.15*hatch,0,1)
tone=1-(1-tone)*np.clip(al*1.3,0,1)  # fade outside figure
ink=np.array([46,52,44],np.float32)/255; paper=np.array([240,236,224],np.float32)/255
rgb=paper*tone[:,:,None]+ink*(1-tone[:,:,None])
alpha=np.clip((1-tone)*2.2,0,1)  # transparent paper
out=np.dstack([(rgb*255).astype(np.uint8),(alpha*255).astype(np.uint8)])
Image.fromarray(out,'RGBA').save(dst,'WEBP',quality=82,method=6); print(dst,out.shape)
