import cv2, numpy as np, sys
from PIL import Image
src, dst, maxw = sys.argv[1], sys.argv[2], int(sys.argv[3])
im = Image.open(src).convert('RGBA')
if im.width > maxw: im = im.resize((maxw, int(im.height*maxw/im.width)), Image.LANCZOS)
a = np.array(im); rgb = cv2.cvtColor(a[:,:,:3], cv2.COLOR_RGB2BGR); alpha = a[:,:,3]
s = max(1, im.width/1000)
ms = cv2.pyrMeanShiftFiltering(rgb, int(5*s), 14)
bil = rgb.copy()
for _ in range(3): bil = cv2.bilateralFilter(bil, int(7*s)|1, 22, 7*s)
paint = cv2.addWeighted(ms, 0.45, bil, 0.55, 0).astype(np.float32)/255
# XDoG ink lines
g = cv2.cvtColor(rgb, cv2.COLOR_BGR2GRAY).astype(np.float32)/255
g1 = cv2.GaussianBlur(g,(0,0),1.0*s); g2 = cv2.GaussianBlur(g,(0,0),1.6*s)
d = g1 - 0.985*g2
eps, phi = -0.012, 60
line = np.where(d>=eps, 1.0, 1+np.tanh(phi*(d-eps)))
line = cv2.GaussianBlur(line.astype(np.float32),(0,0),0.6*s)
line = 1 - (1-line)*float(sys.argv[4] if len(sys.argv)>4 else 0.45)
out = paint*line[:,:,None]
# watercolor granulation (pigment pooling)
rng = np.random.default_rng(7)
n1 = cv2.GaussianBlur(rng.normal(0,1,g.shape).astype(np.float32),(0,0),6*s)
n2 = cv2.GaussianBlur(rng.normal(0,1,g.shape).astype(np.float32),(0,0),1.1*s)
n1/= n1.std()+1e-6; n2/=n2.std()+1e-6
out *= (1+0.035*n1+0.025*n2)[:,:,None]
# grade
hsv = cv2.cvtColor(np.clip(out*255,0,255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32)
hsv[:,:,1] *= 0.9
out = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)/255
ink = np.array([0x1a,0x2c,0x22],np.float32)/255
out = ink*0.9 + (1-ink*0.9)*out
out = np.clip(out,0,1)
# ink silhouette contour
al = alpha.astype(np.float32)/255
edge = cv2.morphologyEx((al>0.5).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3,3),np.uint8)).astype(np.float32)
edge = cv2.GaussianBlur(edge,(0,0),0.8*s)
out = out*(1-0.35*edge[:,:,None]) 
res = np.dstack([cv2.cvtColor((out*255).astype(np.uint8), cv2.COLOR_BGR2RGB), alpha])
Image.fromarray(res,'RGBA').save(dst, 'WEBP', quality=88, method=6)
print(dst, res.shape)
