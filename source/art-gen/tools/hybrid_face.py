"""Hybrid HD sheet: Real-ESRGAN pixels ONLY on eyes / nose / mouth / tongue / tears,
original (Lanczos-resampled) everywhere else, original alpha kept.

Usage: python hybrid_face.py <orig_rgba.png> <esrgan_x4_rgb.png> <out_dir> <name>
Writes <name>_x2.png / _x4.png (hybrid), <name>_lanczos_x2.png / _x4.png (baseline),
<name>_mask_x4.png and metrics_<name>.json. Never touches input files.
"""
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage

orig_p, esr_p, out, name = sys.argv[1:5]
COLS, ROWS = (int(sys.argv[5]), int(sys.argv[6])) if len(sys.argv) > 6 else (3, 2)
SAVE_X4 = len(sys.argv) <= 7 or sys.argv[7] != 'nox4'
J = lambda n: os.path.join(out, n)
orig = Image.open(orig_p).convert('RGBA')
W, H = orig.size

def rs(im, size):                       # premultiplied resize: no colour bleed from transparent pixels
    return im.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')

def f32(im):
    return np.asarray(im).astype(np.float32)

lum = lambda a: a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114

# ---- feature mask at original scale ----
o = f32(orig); A = o[..., 3]; L = lum(o)
dark = (A > 128) & (L < 120)                                    # eyes, nose, mouth lines, brows
dark = ndimage.binary_fill_holes(dark)                          # + eye highlights inside the eyes
pink = (A > 128) & (o[..., 0] > 190) & (o[..., 0] - o[..., 1] > 45)   # tongue
tear = (A > 128) & (o[..., 2] - o[..., 0] > 25) & (L < 235)          # blue tear drops
feat = ndimage.binary_opening(dark | pink | tear, iterations=1) | dark
feat = ndimage.binary_dilation(feat, iterations=2)              # 2 px margin covers the anti-aliased rim

# ---- 4x ----
base4 = rs(orig, (W * 4, H * 4))
esr4 = Image.open(esr_p).convert('RGB')
assert esr4.size == base4.size, (esr4.size, base4.size)
m4 = Image.fromarray((feat * 255).astype(np.uint8)).resize(base4.size, Image.BILINEAR)
m4 = ndimage.gaussian_filter(f32(m4) / 255.0, 2.0)[..., None]
b4 = f32(base4)
rgb = f32(esr4) * m4 + b4[..., :3] * (1 - m4)
hyb4 = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), b4[..., 3]]).round().astype(np.uint8), 'RGBA')
base2 = rs(orig, (W * 2, H * 2))          # x2 built directly from the original (one resample, not two)
b2 = f32(base2)
e2 = f32(esr4.resize(base2.size, Image.LANCZOS))
m2 = Image.fromarray((feat * 255).astype(np.uint8)).resize(base2.size, Image.BILINEAR)
m2 = ndimage.gaussian_filter(f32(m2) / 255.0, 1.0)[..., None]
hyb2 = Image.fromarray(np.dstack([np.clip(e2 * m2 + b2[..., :3] * (1 - m2), 0, 255), b2[..., 3]]).round().astype(np.uint8), 'RGBA')
for k, im in ({'_x4': hyb4, '_x2': hyb2, '_lanczos_x4': base4, '_lanczos_x2': base2} if SAVE_X4 else {'_x2': hyb2, '_lanczos_x2': base2}).items():
    im.save(J(name + k + '.png'))
Image.fromarray((m4[..., 0] * 255).astype(np.uint8)).save(J(name + '_mask_x4.png'))

# ---- metrics (per 512 cell, at original scale and at x2) ----
fur = ndimage.binary_erosion((A > 245) & (L > 200) & ~ndimage.binary_dilation(feat, iterations=4), iterations=3)
def edge_w(a):                         # mean width of the dark-feature anti-alias rim (px); smaller = crisper
    l = lum(a); al = a[..., 3]; core = (al > 128) & (l < 90)
    zone = ndimage.binary_dilation(core, iterations=max(3, a.shape[0] // 256))
    mid = zone & (l >= 90) & (l <= 200)
    per = (core ^ ndimage.binary_erosion(core)).sum()
    return float(mid.sum() / max(per, 1))
rep = {}
cs = W // COLS
for r in range(ROWS):
    for c in range(COLS):
        box = (c * cs, r * cs, (c + 1) * cs, (r + 1) * cs)
        oc = o[box[1]:box[3], box[0]:box[2]]
        row = {}
        for tag, im in (('hybrid', hyb2), ('lanczos', base2)):
            big = im.crop(tuple(v * 2 for v in box))
            back = f32(rs(big, (cs, cs)))
            fm = fur[box[1]:box[3], box[0]:box[2]]
            vis = (oc[..., 3] > 128) & (back[..., 3] > 128)
            d = np.abs(back[..., :3] - oc[..., :3]).max(2)
            row[tag] = {
                'fur_shading_std(orig %.2f)' % lum(oc)[fm].std(): round(float(lum(back)[fm].std()), 2),
                'fur_diff_mean': round(float(d[fm].mean()), 2),
                'all_diff_mean': round(float(d[vis].mean()), 2),
                'alpha_diff_mean': round(float(np.abs(back[..., 3] - oc[..., 3]).mean()), 2),
                'feature_edge_px@x2': round(edge_w(f32(big)), 2),
            }
        rep['cell_%d_%d' % (r, c)] = row
json.dump(rep, open(J('metrics_' + name + '.json'), 'w'), indent=1)
for k, v in rep.items():
    print(k, v)
