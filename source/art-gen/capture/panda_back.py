"""stage 7 (owner 09:42 ET): panda young feeding sheets — the lowered frames show a white wedge/notch where the white rump
meets the dark shoulder (the head/body cut). For every frame: take the back's top outline from the rump to the head, replace it
with its smoothed upper hull (fills the notch, rounds the pointed tip), fill new pixels with the fur colour just below them in
the same column (feathered), and soften the straight white/dark cut line on the back. Writes NEW files (assets/trial/...),
never the originals. Usage: python panda_back.py <trial_root> <out_preview.png>"""
import json, sys, numpy as np
from PIL import Image, ImageFilter
T, PREV = sys.argv[1], sys.argv[2]
d = json.load(open(T + '/assets/room-feed/frames.json', encoding='utf-8')); gx, gy = d['grid']; PAD = d['padding']

def hull_top(xs, ys):      # upper hull (smaller y = higher) of points
    pts = []
    for x, y in zip(xs, ys):
        while len(pts) >= 2 and (pts[-1][0] - pts[-2][0]) * (y - pts[-2][1]) - (pts[-1][1] - pts[-2][1]) * (x - pts[-2][0]) <= 0: pts.pop()
        pts.append((x, y))
    return np.interp(xs, [p[0] for p in pts], [p[1] for p in pts])

def fix_cell(c, head_x0):
    a = c[..., 3].astype(float); H, W = a.shape; op = a > 128
    cols = np.nonzero(op.any(0))[0]; xl = cols.min(); X = np.arange(xl, xl + int(W * .4)); T0 = np.array([np.argmax(op[:, x]) for x in X], float)
    tip = int(np.argmin(T0[:int(W * .15)])); later = np.nonzero((np.arange(len(X)) > tip + 20) & (T0 < T0[tip] - 20))[0]
    if not len(later): return c
    xr = xl + int(later[0]); xh = xl + tip + 30      # rump tip .. where the shoulder has risen above it (before the head); cut only near the tip
    xs = np.arange(xl, xr); top = T0[:len(xs)]
    hull = hull_top(xs, top); n = len(xs)
    print('  notch depth', round(float((top - hull).max()), 1))
    if (top - hull).max() < 8: return c      # sitting frames: no notch      # one smooth arc: the hull, smoothed hard so the notch fills AND the pointed tip is cut down
    k = np.exp(-np.linspace(-2.5, 2.5, 121) ** 2); k /= k.sum(); new = np.convolve(np.pad(hull, 60, mode='edge'), k, 'valid')
    ramp = np.clip(np.arange(n) / 25, 0, 1); new = hull * (1 - ramp) + new * ramp      # the rump end meets the original outline
    new = np.where(xs >= xh, np.minimum(new, top), new)      # over the head: fill only, never cut
    new = np.maximum(new, top - 30)      # fill at most 30 px above the old outline (the turning frame must not grow a wedge)
    out = c.astype(float).copy()
    refs = np.array([out[min(H - 1, int(top[j]) + 10), x, :3] for j, x in enumerate(xs)])      # fur just under the old outline, blended along x (no vertical colour step)
    g = np.exp(-np.linspace(-2.5, 2.5, 61) ** 2); g /= g.sum(); refs = np.stack([np.convolve(np.pad(refs[:, q], 30, mode='edge'), g, 'valid') for q in range(3)], 1)
    for j, x in enumerate(xs):
        y0, y1 = new[j], top[j]
        ref = refs[j]
        for y in range(max(0, int(np.floor(min(y0, y1))) - 1), min(H, int(np.ceil(max(y0, y1))) + 2)):
            cov = np.clip(y + 1 - y0, 0, 1)      # coverage of the new outline in this pixel
            if cov > 0 and out[y, x, 3] < 255 * cov:
                al = out[y, x, 3] / 255.0
                out[y, x, :3] = out[y, x, :3] * al + ref * (1 - al) if al > 0 else ref
                out[y, x, 3] = 255 * cov
            elif cov <= 0 and y < y1 + 1:
                out[y, x, 3] = 0
    # soften the straight white/dark cut on the back (only inside the back band, below the new outline)
    img = Image.fromarray(out.astype(np.uint8)); bl = np.asarray(img.filter(ImageFilter.GaussianBlur(3))).astype(float)
    lum = out[..., :3].mean(-1); edge = np.zeros_like(lum, bool)
    band = np.zeros((H, W), bool)
    for j, x in enumerate(xs): band[int(new[j]):int(new[j]) + int(H * .12), x] = True
    gxl = np.abs(np.diff(lum, axis=1, prepend=lum[:, :1])); edge = band & (gxl > 60) & (out[..., 3] > 250)
    edge = np.asarray(Image.fromarray((edge * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    out[edge, :3] = bl[edge, :3]
    return out.astype(np.uint8)

prev = []
for kind in ('water', 'food'):
    w = d['actions']['panda@young'][kind]; im = np.asarray(Image.open(T + '/' + w['src']).convert('RGBA')).copy(); H, W = im.shape[:2]; cw, ch = W // gx, H // gy
    for i, f in enumerate(w['frames']):
        sl = (slice(i // gx * ch, i // gx * ch + ch), slice(i % gx * cw, i % gx * cw + cw))
        before = im[sl].copy(); im[sl] = fix_cell(im[sl], None) if 0 < i < 7 else im[sl]
        if kind == 'water' and i in (0, 4, 5):
            for c in (before, im[sl]):
                p = Image.new('RGBA', (cw, ch), (0, 160, 255, 255)); p.alpha_composite(Image.fromarray(c)); prev.append(p.convert('RGB').crop((int(cw * .1), int(ch * .4), int(cw * .9), int(ch * .9))).resize((410, 256)))
    dst = f'assets/trial/panda-y-{kind}-back.webp'; Image.fromarray(im).save(T + '/' + dst, 'WEBP', quality=92, method=6); print(dst)
P = Image.new('RGB', (820, 256 * 3)); [P.paste(p, (k % 2 * 410, k // 2 * 256)) for k, p in enumerate(prev)]; P.save(PREV)