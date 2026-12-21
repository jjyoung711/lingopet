"""Cut a generated pose off its flat beige backdrop (white fur vs beige: blue channel), un-mix the edge colour,
optionally make it left/right symmetric (front pose: so the mirror swap at the top of the turn is invisible),
and fit it to the original cel: same feet line and same head width as the idle cel.
Usage: python matte_pose.py <in.png> <out.png> <sym:0|1> <trial_root>"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, out, sym, T = sys.argv[1], sys.argv[2], sys.argv[3] == '1', sys.argv[4]
BG = np.array([236, 222, 196], np.float32)
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
bgc = np.median(np.concatenate([im[:20].reshape(-1, 3), im[-20:].reshape(-1, 3)]), 0)       # actual backdrop colour
# fur and features differ from the beige mainly in blue (fur) or in darkness (eyes, nose)
d = np.maximum((im[..., 2] - bgc[2]) / 16.0, (bgc.mean() - im.mean(2)) / 40.0)
a = np.clip(d - 0.15, 0, 1)
a = ndi.binary_fill_holes(a > 0.5) * 1.0 * (a < 0.5) + np.where(a >= 0.5, 1.0, 0) + (a * (a < 0.5) * ~ndi.binary_fill_holes(a > 0.5))
a = np.clip(a, 0, 1)
lab, n = ndi.label(a > 0.3); keep = lab == (1 + int(np.argmax(ndi.sum(a > 0.3, lab, range(1, n + 1)))))
a = a * ndi.binary_dilation(keep, iterations=3)
fg = np.where(a[..., None] > 0.02, (im - (1 - a[..., None]) * bgc) / np.maximum(a[..., None], 0.02), 0)
fg = np.clip(fg, 0, 255)
rgba = np.dstack([fg, a * 255]).astype(np.float32)
if sym:
    # mirror line = the nose (3rd biggest dark blob after the two eyes)
    dark = (a > 0.8) & (im.mean(2) < 110); dl, dn = ndi.label(dark); sz = ndi.sum(dark, dl, range(1, dn + 1))
    order = np.argsort(sz)[::-1]; nose = dl == (order[2] + 1); c = int(round(np.where(nose)[1].mean()))
    right = rgba[:, c:]; w = min(right.shape[1], c)
    rgba = rgba.copy(); rgba[:, c - w:c] = right[:, :w][:, ::-1]
# fit: feet line and head width of the original idle cel (rig parts)
ref = np.asarray(Image.open(os.path.join(T, 'source/art-gen/maltese-pilot/rig/parts_head.png')))[..., 3] > 128
refall = np.asarray(Image.open(os.path.join(T, 'assets/room-feed/maltese-y-food.webp')).convert('RGBA').crop((0, 0, 1024, 1024)))[..., 3] > 128
r_feet = np.where(refall)[0].max(); r_hw = np.ptp(np.where(ref)[1])
al = rgba[..., 3] > 128; g_feet = np.where(al)[0].max()
rows = np.where(al.any(1))[0]; top = rows.min()
# head width: widest row in the upper 45% of the figure
hrows = range(top, top + int(0.45 * (g_feet - top))); g_hw = max(np.ptp(np.where(al[y])[0]) if al[y].any() else 0 for y in hrows)
r_top = np.where(refall)[0].min(); k = (r_feet - r_top) / (g_feet - top)          # same figure height as the idle cel
img = Image.fromarray(rgba.astype(np.uint8), 'RGBA'); W = round(1024 * k)
img = img.resize((W, W), Image.LANCZOS)
al2 = np.asarray(img)[..., 3] > 128; ys, xs = np.where(al2)
cx = (xs.min() + xs.max()) / 2; feet = ys.max()
canvas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
canvas.alpha_composite(img, (int(round(512 + 78 - cx)), int(round(r_feet - feet))))   # 590 = head centre of the idle cel
canvas.save(out)
print(os.path.basename(out), 'scale', round(k, 3), 'feet', r_feet)
