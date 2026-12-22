"""stage 8 pilot (owner 13:46 ET: faithful panda drinking pose): ORIGINAL panda head (pets/panda.webp cell 0, unchanged
pixels) on the crouching body of Dot's drinking candidate (source/art-gen/candidates/panda/young-drinking-v1.png).
Head placed by a similarity transform (scale = head-width ratio, angle/position from the two eyes); the candidate's own
head is cut away first, so none of its wider head/eyes remain. Seams are left for a local inpaint pass (mask written).
Writes <out>/swap_<i>.png (RGBA), <out>/seam_<i>.png (inpaint mask), <out>/preview.png.
Usage: python panda_headswap.py <trial_root> <out_dir>"""
import sys, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
T, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
orig = Image.open(T + '/pets/panda.webp').convert('RGBA').crop((0, 0, 512, 512))
cand = Image.open(T + '/source/art-gen/candidates/panda/young-drinking-v1.png').convert('RGBA'); CW = cand.width // 3
lum = lambda a: a[..., 0] * .299 + a[..., 1] * .587 + a[..., 2] * .114

def eyes(im):
    a = np.asarray(im).astype(float); L = lum(a); op = a[..., 3] > 128
    cream = op & (L > 200); ys, xs = cream.nonzero()
    # head = the cream region's upper bulk; eyes = dark-brown blobs with a white highlight inside, within the head box
    dark = op & (L < 75); lab, n = ndimage.label(dark); best = []
    for i in range(1, n + 1):
        yy, xx = (lab == i).nonzero(); s = len(yy)
        if s < 60 or s > 6000: continue
        hl = ndimage.binary_fill_holes(lab == i) & ~(lab == i)          # eye highlight = hole in the pupil
        if hl.sum() < 5: continue
        best.append((s, xx.mean(), yy.mean()))
    best = sorted(best, reverse=True)[:2]; best = sorted(best, key=lambda b: b[1])
    return [(b[1], b[2]) for b in best]

def head_mask(im, e):
    """cream face ellipse around the eyes + the two ears (dark blobs touching it from above)"""
    a = np.asarray(im).astype(float); op = a[..., 3] > 40; H, W = op.shape
    (x0, y0), (x1, y1) = e; d = np.hypot(x1 - x0, y1 - y0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 - .05 * d
    yy, xx = np.mgrid[:H, :W]; ang = np.arctan2(y1 - y0, x1 - x0)
    u = (xx - cx) * np.cos(ang) + (yy - cy) * np.sin(ang); v = -(xx - cx) * np.sin(ang) + (yy - cy) * np.cos(ang)
    face = (u / (1.47 * d)) ** 2 + (v / (1.13 * d)) ** 2 <= 1
    ears = (v < -0.55 * d) & (np.abs(u) < 1.75 * d) & ((u / (1.85 * d)) ** 2 + ((v + .35 * d) / (1.35 * d)) ** 2 <= 1)
    return (face | ears) & op, d, ang, (cx, cy)

eo = eyes(orig); mo, do, ao, co = head_mask(orig, eo)
print('orig eyes', [tuple(round(v) for v in p) for p in eo], 'eye dist', round(do, 1))
prev = []
for i in range(3):
    c = cand.crop((i * CW, 0, i * CW + CW, cand.height)); c = c.resize((1024, round(c.height * 1024 / CW)), Image.LANCZOS)
    cc = Image.new('RGBA', (1024, 1024)); cc.alpha_composite(c, (0, (1024 - c.height) // 2)); c = cc
    ec = eyes(c); mc, dc, ac, ccen = head_mask(c, ec); print('cand', i, 'eyes', [tuple(round(v) for v in p) for p in ec], 'dist', round(dc, 1), 'angle', round(np.degrees(ac), 1))
    k = dc / do * float(os.environ.get('LP_K', '1.0')); ang = ac - ao
    # forward map orig -> cand: p' = k R p + t, with the eye midpoint of orig going to the eye midpoint of cand
    R = np.array([[np.cos(ang), -np.sin(ang)], [np.sin(ang), np.cos(ang)]]) * k
    mo_c = np.array(co); mc_c = np.array(ccen) + np.array([0, .04 * dc]); tvec = mc_c - R @ mo_c
    Ri = np.linalg.inv(R); ti = -Ri @ tvec
    head = Image.fromarray(np.dstack([np.asarray(orig)[..., :3], (np.asarray(orig)[..., 3] * mo).astype(np.uint8)]))
    hw = head.transform((1024, 1024), Image.AFFINE, (Ri[0, 0], Ri[0, 1], ti[0], Ri[1, 0], Ri[1, 1], ti[1]), resample=Image.BICUBIC)
    ca = np.asarray(c).astype(float); Lc = lum(ca); H_, W_ = Lc.shape; yy, xx = np.mgrid[:H_, :W_]; (ex0, ey0), (ex1, ey1) = ec
    uu = (xx - ccen[0]) * np.cos(ac) + (yy - ccen[1]) * np.sin(ac); vv = -(xx - ccen[0]) * np.sin(ac) + (yy - ccen[1]) * np.cos(ac)
    cface = (ca[..., 3] > 40) & ((uu / (1.55 * dc)) ** 2 + ((vv - .1 * dc) / (1.2 * dc)) ** 2 <= 1)
    cears = (ca[..., 3] > 40) & (Lc < 140) & (vv < -.45 * dc) & (np.abs(uu) < 2.1 * dc)
    cut = ndimage.binary_dilation(cface | cears, iterations=3)
    body = np.asarray(c).copy(); body[..., 3] = np.where(cut, 0, body[..., 3])   # cut the candidate's face and ears away (its wider head/eyes never show)
    mc = cut
    out = Image.fromarray(body); out.alpha_composite(hw)
    ha = np.asarray(hw)[..., 3] > 20; gap = ndimage.binary_dilation(mc, iterations=6) & ~ha & ndimage.binary_dilation(np.asarray(c)[..., 3] > 128, iterations=0)
    seam = ndimage.binary_dilation(gap | (ndimage.binary_dilation(ha, iterations=8) & ~ndimage.binary_erosion(ha, iterations=8) & (np.asarray(out)[..., 3] > 0)), iterations=3)
    out.save(f'{OUT}/swap_{i}.png'); Image.fromarray((seam * 255).astype(np.uint8)).save(f'{OUT}/seam_{i}.png'); hw.save(f'{OUT}/head_{i}.png')
    # new silhouette: what is left of the body + the original head, with only the gap BETWEEN them closed (nothing above the head)
    keep = (np.asarray(out)[..., 3] > 128); st = np.hypot(*np.mgrid[-14:15, -14:15]) <= 14
    sil = ndimage.binary_closing(keep, structure=st, iterations=2) | keep
    Image.fromarray((sil * 255).astype(np.uint8)).save(f'{OUT}/sil_{i}.png')
    bg = Image.new('RGBA', (1024, 1024), (214, 178, 138, 255)); bg.alpha_composite(out); p = bg.convert('RGB'); d = ImageDraw.Draw(p)
    for (x, y) in ec: d.ellipse((x - 6, y - 6, x + 6, y + 6), outline='red', width=3)
    prev.append(p.resize((512, 512)))
P = Image.new('RGB', (1536, 512)); [P.paste(p, (j * 512, 0)) for j, p in enumerate(prev)]; P.save(f'{OUT}/preview.png')
