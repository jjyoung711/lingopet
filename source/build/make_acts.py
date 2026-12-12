"""Pet action sheets (uploaded by the teacher: 1024×1536 RGBA, 4×6) → build/acts/<pet>.webp + src/act_meta.js
rows: 0 bowls (empty food, full food, empty water, full water) · 1 pour food, pour water, vacuum, duster · 2 eating ×4 · 3 drinking ×4 · 4 crumbs, drops, ripple, puddle · 5 dust, vacuum working, duster working, sparkling pet
Cells are re-cut by content (rows are not always on the 256 px grid) and pasted into clean 256×256 slots; the 4 frames of a row keep their relative position."""
import numpy as np, json, os, sys
from PIL import Image
from scipy import ndimage as ndi
MAP = {'djungarian': 'cf25b1d7', 'lop': '09b76c7c', 'hamster': '564f05bd', 'siamese': '44d914d8', 'minirex': '38d1ca1c', 'british': '57951a63', 'greyhound': 'b1950105', 'ragdoll': '9c5449f1', 'korshort': '48d5973b', 'golden': '2c1fe75d', 'shihtzu': 'a4770a7e'}
UP = '/mnt/user-data/uploads/%s-image.png'; OUT = os.path.dirname(os.path.abspath(__file__)) + '/acts/'; C = 256; meta = {}
def segs(v):
    """runs of True in a 1-D bool array → [(start, end)]"""
    d = np.diff(np.concatenate([[0], v.astype(np.int8), [0]])); return list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))
for pid, f in MAP.items():
    im = np.array(Image.open(UP % f).convert('RGBA')); a = im[..., 3].copy()
    near = ndi.binary_dilation(a > 150, iterations=2)                  # keep the soft edge right next to the picture,
    a[(a < 30) | ((a < 110) & ~near)] = 0; im[..., 3] = a; im[a == 0] = 0     # drop the faint haze the background left behind
    solid = a > 60; lab, n = ndi.label(solid, structure=np.ones((3, 3)))
    sl = ndi.find_objects(lab); area = ndi.sum(solid, lab, range(1, n + 1))
    big = [(sl[i][0].start, sl[i][0].stop) for i in range(n) if area[i] > 2500]
    cen = np.array([(t + b) / 2 for t, b in big]); k = np.array([128 + 256 * r for r in range(6)], float)
    for _ in range(12):                                                 # six row bands (k-means on the big objects)
        asg = np.argmin(np.abs(cen[:, None] - k[None, :]), axis=1)
        for r in range(6):
            if (asg == r).any(): k[r] = cen[asg == r].mean()
    tops = [min(big[i][0] for i in range(len(big)) if asg[i] == r) for r in range(6)]; bots = [max(big[i][1] for i in range(len(big)) if asg[i] == r) for r in range(6)]
    cut = [0] + [(bots[r] + tops[r + 1]) // 2 for r in range(5)] + [im.shape[0]]
    atlas = np.zeros((6 * C, 4 * C, 4), np.uint8); cells = {}
    owner = np.full(n + 1, -1)                                          # every object → the cell its centre is in
    for i in range(n):
        cy = (sl[i][0].start + sl[i][0].stop) / 2; cx = (sl[i][1].start + sl[i][1].stop) / 2
        r = max(0, min(5, int(np.searchsorted(cut, cy, side='right') - 1))); c = max(0, min(3, int(cx // C))); owner[i + 1] = r * 4 + c
    own = owner[lab]                                                    # per pixel (soft edge pixels: nearest object)
    idx = ndi.distance_transform_edt(lab == 0, return_distances=False, return_indices=True); own = own[idx[0], idx[1]]
    for r in range(6):
        ys0 = min(max(bots[r] + 3 - C, cut[r] - 40), tops[r] - 1) if bots[r] - tops[r] <= C - 4 else tops[r] - 1
        ys0 = max(0, min(im.shape[0] - C, ys0))
        for c in range(4):
            m = (own == r * 4 + c) & (a > 0); ys, xs = np.where(m)
            if len(xs) == 0: cells[f'{r}{c}'] = None; continue
            x0 = c * C; dx = 0
            if r not in (2, 3):                                         # single pictures: nudge sideways if they stick out of the slot
                if xs.min() < x0: dx = xs.min() - x0 - 1
                if xs.max() >= x0 + C: dx = xs.max() - (x0 + C) + 2
            src = np.zeros((C, C, 4), np.uint8); yy0, yy1 = ys0, ys0 + C; xx0, xx1 = x0 + dx, x0 + dx + C
            sy0, sx0 = max(0, yy0), max(0, xx0); sy1, sx1 = min(im.shape[0], yy1), min(im.shape[1], xx1)
            part = im[sy0:sy1, sx0:sx1].copy(); part[~m[sy0:sy1, sx0:sx1]] = 0
            src[sy0 - yy0:sy1 - yy0, sx0 - xx0:sx1 - xx0] = part
            atlas[r * C:(r + 1) * C, c * C:(c + 1) * C] = src
            ys2, xs2 = np.where(src[..., 3] > 60); cells[f'{r}{c}'] = [int(xs2.min()), int(ys2.min()), int(xs2.max() + 1 - xs2.min()), int(ys2.max() + 1 - ys2.min())]
    def base(r, c):
        """the object standing at the bottom right of a slot (the bowl): x range near its base, bottom y"""
        s = atlas[r * C:(r + 1) * C, c * C:(c + 1) * C, 3] > 60; ys, xs = np.where(s); bot = int(ys.max()) + 1
        band = s[max(0, bot - 26):bot - 6].any(axis=0); ss = segs(band); x1, x2 = ss[-1]; return int(x1), int(x2), bot
    m = {'c': cells}
    def anchor(slot):
        """the bowl is the right-most big object: (its right edge, its bottom)"""
        sd = slot[..., 3] > 60; lb, nn = ndi.label(sd, structure=np.ones((3, 3))); ar = ndi.sum(sd, lb, range(1, nn + 1)); keep = np.isin(lb, [q + 1 for q in range(nn) if ar[q] > 1500])
        xs = np.where(keep.any(axis=0))[0]; R = int(xs.max()) + 1; ys = np.where(keep[:, max(0, R - 70):R - 10].any(axis=1))[0]; return R, int(ys.max()) + 1, keep
    def shifted(slot, dx, dy):
        o = np.zeros_like(slot); H, W = slot.shape[:2]
        o[max(0, dy):min(H, H + dy), max(0, dx):min(W, W + dx)] = slot[max(0, -dy):min(H, H - dy), max(0, -dx):min(W, W - dx)]; return o
    for key, r in (('eat', 2), ('drink', 3)):
        R0, B0, keep0 = anchor(atlas[r * C:(r + 1) * C, 0:C]); moves = []
        for c in range(1, 4):                                           # keep the bowl in the same place in all four frames
            sl_ = atlas[r * C:(r + 1) * C, c * C:(c + 1) * C]; Rc, Bc, _ = anchor(sl_); dx, dy = int(np.clip(R0 - Rc, -28, 28)), int(np.clip(B0 - Bc, -28, 28))
            atlas[r * C:(r + 1) * C, c * C:(c + 1) * C] = shifted(sl_, dx, dy); moves.append((dx, dy))
            ys2, xs2 = np.where(atlas[r * C:(r + 1) * C, c * C:(c + 1) * C, 3] > 60); cells[f'{r}{c}'] = [int(xs2.min()), int(ys2.min()), int(xs2.max() + 1 - xs2.min()), int(ys2.max() + 1 - ys2.min())]
        band = keep0[B0 - 14:B0 - 4].any(axis=0); run = [q for q in segs(band) if q[1] >= R0 - 6]; x1 = int(run[-1][0]) if run else R0 - 98
        if not 78 <= R0 - x1 <= 116: x1 = R0 - 98
        ec = cells['01' if key == 'eat' else '03']; btop = int(B0 - (R0 - x1) * ec[3] / ec[2])
        s0 = atlas[r * C:(r + 1) * C, 0:C, 3] > 60; pet = s0.copy(); pet[max(0, btop - 2):, x1 - 2:] = False; ys, xs = np.where(pet)
        feet = s0.copy(); feet[:, x1 - 2:] = False; fy = np.where(feet)[0]
        m[key] = {'top': int(ys.min()), 'floor': int(fy.max()) + 1, 'cx': int(round((xs.min() + xs.max()) / 2)), 'x': [int(xs.min()), int(xs.max()) + 1], 'bowl': [int(x1), int(btop), int(R0), int(B0)], 'mv': moves}
    Image.fromarray(atlas, 'RGBA').save(OUT + pid + '.webp', quality=90, method=4)
    for key, c in (('pourF', 0), ('pourW', 1)):
        bx1, bx2, bot = base(1, c); m[key] = [bx1 - 4, bx2 + 4, bot]
    meta[pid] = m; print(pid, 'eat', m['eat'], 'drink', m['drink']['bowl'], os.path.getsize(OUT + pid + '.webp') // 1024, 'KB')
open(os.path.dirname(os.path.abspath(__file__)) + '/../src/act_meta.js', 'w').write('  /* 먹기·마시기·청소 도구 그림 시트의 칸 정보 (build/make_acts.py가 만듦). c[행열] = 칸 안에서 그림이 차지한 [x, y, w, h] */\n  const ACT_META = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
