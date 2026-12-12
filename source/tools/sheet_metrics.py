"""Offline per-breed/stage frame-consistency metrics: idle reference vs the action cells the app shows."""
import json, sys, numpy as np
from PIL import Image
from skimage import color
ZIP = open('/tmp/zip22_path.txt').read().strip(); SITE = '/home/claude/site_out/korean-tamagotchi/'
FR = json.load(open(ZIP + '/comparison/frames.json'))['stages']
def cell(src, grid, f, px):
    im = Image.open(SITE + src).convert('RGBA'); c, r = grid; W, H = im.size; cw, ch = W / c, H / r
    return im.crop((round((f % c) * cw), round((f // c) * ch), round((f % c + 1) * cw), round((f // c + 1) * ch)))
def stats(im):
    a = np.array(im); al = a[..., 3] >= 128; ys, xs = np.where(al)
    if not len(ys): return None
    h = im.height; box = (xs.min() / im.width, ys.min() / h, xs.max() / im.width, ys.max() / h)
    rgb = a[..., :3][al] / 255.0; lab = color.rgb2lab(rgb.reshape(-1, 1, 3)).reshape(-1, 3)
    g = np.array(im.convert('L').resize((256, 256), Image.LANCZOS)).astype(float)       # normalise to 256 for a resolution-independent sharpness proxy
    bh = max(1, ys.max() - ys.min()); s = 256 / im.height
    gx = np.abs(np.diff(g, axis=1))[:-1, :]; gy = np.abs(np.diff(g, axis=0))[:, :-1]; m = np.array(Image.fromarray((al * 255).astype('uint8')).resize((256, 256))) > 128
    m = m[:-1, :-1]
    sharp = float((gx + gy)[m].mean()) if m.any() else 0.0
    # head = upper 40% of ink box
    top = ys.min(); hy = top + int(0.4 * bh); hm = al.copy(); hm[hy:] = False
    hl = color.rgb2lab((a[..., :3][hm] / 255.0).reshape(-1, 1, 3)).reshape(-1, 3).mean(0) if hm.any() else lab.mean(0)
    return {'area': float(al.sum() / (im.width * im.height)), 'bw': box[2] - box[0], 'bh': box[3] - box[1], 'lab': lab.mean(0), 'head': hl, 'sharp': sharp, 'cellpx': im.width}
def dE(a, b): return float(np.linalg.norm(a - b))
out = {}
for k, items in FR.items():
    br, st = k.split('@'); ref = Image.open(f'{ZIP}/reference/{br}/{"baby" if st == "baby" else "young"}.png').convert('RGBA')
    base = stats(ref); rows = []
    for it in items:
        if 'source' not in it or it['role'] == 'room_idle': continue
        try: im = cell(it['source'], it['grid'], it['frame'], it['cellPx']); s = stats(im)
        except Exception as e: rows.append({'role': it['role'], 'err': str(e)[:60]}); continue
        if not s: rows.append({'role': it['role'], 'err': 'empty'}); continue
        rows.append({'role': it['role'], 'src': it['source'], 'frame': it['frame'], 'cellpx': s['cellpx'], 'areaRatio': round(s['area'] / base['area'], 3), 'dE': round(dE(s['lab'], base['lab']), 1), 'dEhead': round(dE(s['head'], base['head']), 1), 'sharpRatio': round(s['sharp'] / max(1e-6, base['sharp']), 2)})
    out[k] = rows
json.dump(out, open('/tmp/sheet_metrics.json', 'w'), ensure_ascii=False, indent=1)
for k, rows in out.items():
    print(k, ' | '.join(f"{r['role']}: A{r.get('areaRatio')} dE{r.get('dE')}/{r.get('dEhead')} S{r.get('sharpRatio')}" if 'err' not in r else r['role'] + ':' + r['err'] for r in rows))
