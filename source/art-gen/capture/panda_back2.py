"""stage 7b (Dot 6a14091): source-local repair of the panda young lowered frames. Only the missing pixels of the back notch are
added: above each column's original outline up to the back's upper hull (max 30 px), copied by mirroring the real fur just below
that outline in the same column (same texture/colour, no blur, no smear). Nothing else in the cell changes; existing pixels are
never recoloured or cut. Reads the untouched main sheets, writes NEW files assets/trial/panda-y-<kind>-fill.webp.
Usage: python panda_back2.py <trial_root> <preview.png>"""
import json, sys, numpy as np
from PIL import Image
T, PREV = sys.argv[1], sys.argv[2]
d = json.load(open(T + '/assets/room-feed/frames.json', encoding='utf-8')); gx, gy = d['grid']

def hull_top(xs, ys):
    pts = []
    for x, y in zip(xs, ys):
        while len(pts) >= 2 and (pts[-1][0] - pts[-2][0]) * (y - pts[-2][1]) - (pts[-1][1] - pts[-2][1]) * (x - pts[-2][0]) <= 0: pts.pop()
        pts.append((x, y))
    return np.interp(xs, [p[0] for p in pts], [p[1] for p in pts])

def fix(c):
    a = c[..., 3]; H, W = a.shape; op = a > 128; xl = op.any(0).nonzero()[0].min()
    X = np.arange(xl, xl + int(W * .4)); T0 = np.array([np.argmax(op[:, x]) for x in X], float)
    tip = int(np.argmin(T0[:int(W * .15)])); later = ((np.arange(len(X)) > tip + 20) & (T0 < T0[tip] - 20)).nonzero()[0]
    if not len(later): return c, 0
    xs = X[:later[0]]; top = T0[:len(xs)]; new = np.maximum(hull_top(xs, top), top - 30)
    out = c.copy(); added = 0
    for x, y0, y1 in zip(xs, new, top):
        y1 = int(y1)
        for y in range(int(np.floor(y0)), y1):
            src = min(H - 1, y1 + (y1 - y) + 3)      # mirror below the old outline, inside the coat
            cov = np.clip(y + 1 - y0, 0, 1)
            if out[y, x, 3] < 255 * cov:
                out[y, x, :3] = c[src, x, :3]; out[y, x, 3] = int(255 * cov); added += 1
    return out, added

prev = []
for kind in ('water', 'food'):
    w = d['actions']['panda@young'].get('waterBack' if kind == 'water' else kind)      # frame data only; pixels come from main's sheet below
    src = 'assets/room-feed/panda-y-%s.webp' % kind
    im = np.asarray(Image.open(T + '/' + src).convert('RGBA')).copy(); S = im.shape[1] // gx; tot = 0
    for i in range(1, 7):
        sl = (slice(i // gx * S, i // gx * S + S), slice(i % gx * S, i % gx * S + S)); before = im[sl].copy(); im[sl], n = fix(im[sl]); tot += n
        if kind == 'water' and i in (4, 6):
            for bgc in ((255, 255, 255, 255), (40, 40, 48, 255)):
                for cc in (before, im[sl]):
                    p = Image.new('RGBA', (S, S), bgc); p.alpha_composite(Image.fromarray(cc)); prev.append(p.convert('RGB').crop((int(S * .2), int(S * .45), int(S * .62), int(S * .7))).resize((430, 256)))
    dst = 'assets/trial/panda-y-%s-fill.webp' % kind; Image.fromarray(im).save(T + '/' + dst, 'WEBP', quality=95, method=6); print(dst, 'pixels added', tot)
P = Image.new('RGB', (860, 256 * 4)); [P.paste(p, (k % 2 * 430, k // 2 * 256)) for k, p in enumerate(prev)]; P.save(PREV)