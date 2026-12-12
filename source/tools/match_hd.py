"""Find which atlas cell each 512px action cell (ZIP 행동원화) corresponds to, by silhouette IoU + colour error."""
import json, sys, glob, os, numpy as np
from PIL import Image
ZIP = open('/tmp/zip22_path.txt').read().strip(); SITE = '/home/claude/site_out/korean-tamagotchi/'
HD = ZIP + '/화질_자료/행동원화/'
ATLAS = {'capybara@b': ('art/capybara-b.webp', 8, 15), 'capybara@y': ('art/capybara-y.webp', 8, 15), 'panda@b': ('art/panda-b.webp', 8, 15), 'panda@y': ('art/panda-y.webp', 8, 15),
         'red_panda@b': ('art/red_panda-b.webp', 8, 15), 'red_panda@y': ('art/red_panda-y.webp', 8, 15), 'white_poodle@b': ('art/white_poodle-b.webp', 8, 12), 'white_poodle@y': ('art/white_poodle-y.webp', 8, 12)}
def cells(im, c, r):
    W, H = im.size; cw, ch = W // c, H // r
    for i in range(c * r): yield i, im.crop(((i % c) * cw, (i // c) * ch, (i % c + 1) * cw, (i // c + 1) * ch))
def prep(im, n=128):
    a = im.resize((n, n), Image.LANCZOS).convert('RGBA'); x = np.array(a).astype(np.float32); return x[..., 3] >= 128, x[..., :3]
res = {}
for key, (src, c, r) in ATLAS.items():
    at = Image.open(SITE + src).convert('RGBA'); acells = [(i, prep(im)) for i, im in cells(at, c, r)]
    br, st = key.split('@'); d = {'b': 'baby', 'y': 'young'}[st]
    for f in sorted(glob.glob(f'{HD}{br}/{d}/*.png')):
        sheet = Image.open(f).convert('RGBA'); W, H = sheet.size; cols = 4
        name = os.path.basename(f)[:-4]; out = []
        for i, im in cells(sheet, 4, H // 512):
            m, rgb = prep(im)
            if m.sum() < 200: continue
            best = None
            for j, (am, argb) in acells:
                u = (m | am).sum(); iou = (m & am).sum() / u if u else 0
                if best is None or iou > best[1]:
                    ov = m & am; err = float(np.abs(rgb[ov] - argb[ov]).mean()) if ov.any() else 999; best = (j, float(iou), err)
            out.append({'cell': i, 'atlas': best[0], 'iou': round(best[1], 3), 'err': round(best[2], 1)})
        res[f'{key}/{name}'] = out
        print(key, name, [(o['cell'], o['atlas'], o['iou'], o['err']) for o in out if o['iou'] > 0.9][:20], '| unmatched', [o['cell'] for o in out if o['iou'] <= 0.9][:12], flush=True)
json.dump(res, open('/tmp/hd_match.json', 'w'))
