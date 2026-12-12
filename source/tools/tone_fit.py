import numpy as np, sys
from PIL import Image
ZIP = open('/tmp/zip22_path.txt').read().strip(); SITE = '/home/claude/site_out/korean-tamagotchi/'
def run(stage, atl, first, n=8):
    at = Image.open(SITE + atl).convert('RGBA'); W, H = at.size; cw, ch = W / 8, H / 12
    hd = Image.open(f'{ZIP}/화질_자료/행동원화/white_poodle/{stage}/meals.png').convert('RGBA')
    pairs = []; per = []
    for k in range(n):
        f = first + k; a = at.crop((round((f % 8) * cw), round((f // 8) * ch), round((f % 8 + 1) * cw), round((f // 8 + 1) * ch))).resize((256, 256), Image.LANCZOS)
        h = hd.crop(((k % 4) * 512, (k // 4) * 512, (k % 4 + 1) * 512, (k // 4 + 1) * 512)).resize((256, 256), Image.LANCZOS)
        A = np.array(a).astype(np.float32); Hh = np.array(h).astype(np.float32); m = (A[..., 3] > 250) & (Hh[..., 3] > 250)
        # erode a little so edges don't bias
        from scipy.ndimage import binary_erosion; m = binary_erosion(m, iterations=3)
        pairs.append((Hh[..., :3][m], A[..., :3][m])); per.append(m.sum())
    return pairs
for stage in ('baby', 'young'):
    pairs = run(stage, f'art/white_poodle-{stage[0]}.webp', 12)
    X = np.concatenate([p[0] for p in pairs[:6]]); Y = np.concatenate([p[1] for p in pairs[:6]])
    Xv = np.concatenate([p[0] for p in pairs[6:]]); Yv = np.concatenate([p[1] for p in pairs[6:]])
    print(stage, 'raw err', np.abs(X - Y).mean(0).round(2), 'mean HD', X.mean(0).round(1), 'mean atlas', Y.mean(0).round(1))
    lut = []
    for c in range(3):
        bins = np.linspace(0, 255, 33); idx = np.clip(np.digitize(X[:, c], bins) - 1, 0, 31)
        cur = np.array([np.median(Y[idx == b, c]) if (idx == b).sum() > 30 else np.nan for b in range(32)]); ctr = (bins[:-1] + bins[1:]) / 2
        ok = ~np.isnan(cur); lut.append((ctr[ok], cur[ok]))
        pred = np.interp(Xv[:, c], ctr[ok], cur[ok]); print('  ch', c, 'held-out err after LUT', np.abs(pred - Yv[:, c]).mean().round(2), 'lin gain', np.polyfit(X[:, c], Y[:, c], 1).round(3))
