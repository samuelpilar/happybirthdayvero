"""Turn a rendered illustration into a pencil-and-sepia draft, as if drawn on the knight's desk.
Runs locally with OpenCV; nothing leaves the machine.  usage: sketch_scene.py src dst [maxw]"""
import cv2, numpy as np, sys
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
maxw = int(sys.argv[3]) if len(sys.argv) > 3 else 640
im = Image.open(src).convert('RGB')
if im.width > maxw: im = im.resize((maxw, int(im.height * maxw / im.width)), Image.LANCZOS)
a = np.array(im).astype(np.float32) / 255
g = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY)
s = im.width / 640
# XDoG ink line
g1 = cv2.GaussianBlur(g, (0, 0), 1.0 * s); g2 = cv2.GaussianBlur(g, (0, 0), 1.7 * s)
d = g1 - 0.985 * g2
line = np.where(d >= -0.004, 1.0, 1 + np.tanh(55 * (d + 0.004)))
line = np.clip(line, 0, 1)
# soft graphite shading from the values (lightened, posterised a little)
shade = cv2.GaussianBlur(g, (0, 0), 2.2 * s)
shade = np.round(np.clip(shade, 0, 1) * 5) / 5
shade = 0.55 + 0.45 * shade
# directional hatch where it is dark
rng = np.random.default_rng(3); n = rng.random(g.shape).astype(np.float32)
k = np.zeros((int(11 * s) | 1,) * 2, np.float32); np.fill_diagonal(np.fliplr(k), 1); k /= k.sum()
hatch = cv2.filter2D(n, -1, k); hatch = (hatch - hatch.mean()) * 3.2
shade = np.clip(shade + (1 - shade) * 0.5 * hatch, 0, 1)
tone = np.clip(shade * line, 0, 1)
# a faint watercolour wash of the original colours, as if the colour was only being tried
wash = cv2.GaussianBlur(a, (0, 0), 6 * s)
wash_gray = wash.mean(axis=2, keepdims=True)
wash = 1 - (1 - (wash * 0.55 + wash_gray * 0.45)) * 0.32
paper = np.array([244, 239, 226], np.float32) / 255
ink = np.array([58, 50, 40], np.float32) / 255
rgb = paper * tone[:, :, None] + ink * (1 - tone[:, :, None])
rgb = rgb * wash
# leave the edges unfinished: vignette to paper
h, w = g.shape
yy, xx = np.mgrid[0:h, 0:w]
r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
fade = np.clip((r - 0.78) / 0.35, 0, 1)[:, :, None]
fade = np.clip(fade + 0.25 * (n[:, :, None] - 0.5) * (fade > 0), 0, 1)
rgb = rgb * (1 - fade) + paper * fade
Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(dst, 'WEBP', quality=80, method=6)
print(dst, rgb.shape)
