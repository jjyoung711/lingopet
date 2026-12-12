"""Cheer poses: cut the ten 2×2 pose sheets (transparent PNG) into single pictures.
   top-left = muscle · top-right = win · bottom-left = pom · bottom-right = jump.  Small loose marks (sparkle ticks) stay with the pose of their quarter.
   → cheer/<breed>-<pose>.webp  +  ../src/cheer_meta.js (sizes).  One scale per sheet, so the four poses of a pet keep their proportions."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
UP = '/mnt/user-data/uploads/%s-image.png'
SHEETS = { 'djungarian': '298d8569', 'hamster': 'a3a9103e', 'minirex': '5d6284f7', 'golden': '1c430f46', 'greyhound': '9c35de9b',
           'british': 'd7f9b1a6', 'siamese': '8728f1c0', 'korshort': 'eaa3eb5b', 'shihtzu': '85a0d0e9', 'lop': 'dd4e6cb3' }
POSES = [['muscle', 'win'], ['pom', 'jump']]
SCALE, PAD = 0.62, 4
os.makedirs('cheer', exist_ok=True)
meta = {}; total = 0
for breed, sid in SHEETS.items():
    im = Image.open(UP % sid).convert('RGBA'); a = np.array(im); H, W = a.shape[:2]
    al = a[..., 3].copy(); al[al < 12] = 0
    lab, n = ndi.label(al > 40)
    objs = ndi.find_objects(lab); area = ndi.sum(al > 40, lab, range(1, n + 1))
    cells = {}
    for i, sl in enumerate(objs):
        if area[i] < 30: continue                                   # dust
        cy, cx = (sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2
        cells.setdefault((int(cy // (H / 2)), int(cx // (W / 2))), []).append(i + 1)
    assert len(cells) == 4, (breed, cells.keys())
    meta[breed] = {}
    for (r, c), ids in sorted(cells.items()):
        big = max(ids, key=lambda k: area[k - 1])
        assert area[big - 1] > 40000, (breed, r, c, area[big - 1])
        keep = np.isin(lab, ids)
        keep = ndi.binary_dilation(keep, iterations=3)                # soft edge of the outline
        ys, xs = np.where(keep); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        cut = a[y0:y1, x0:x1].copy(); cut[..., 3] = np.where(keep[y0:y1, x0:x1], cut[..., 3], 0)
        touch = (y0 <= 1 or x0 <= 1 or y1 >= H - 1 or x1 >= W - 1)
        # a pose must stay inside its own quarter (nothing cut by the neighbour)
        over = (y0 < r * H / 2 - 30 or y1 > (r + 1) * H / 2 + 30 or x0 < c * W / 2 - 30 or x1 > (c + 1) * W / 2 + 30)
        p = Image.fromarray(cut, 'RGBA')
        p = p.resize((round(p.width * SCALE), round(p.height * SCALE)), Image.LANCZOS)
        out = Image.new('RGBA', (p.width + 2 * PAD, p.height + 2 * PAD), (0, 0, 0, 0)); out.paste(p, (PAD, PAD))
        name = POSES[r][c]; path = f'cheer/{breed}-{name}.webp'
        out.save(path, 'WEBP', quality=88, method=6); total += os.path.getsize(path)
        meta[breed][name] = [out.width, out.height]
        print(breed, name, out.size, 'pieces', len(ids), 'EDGE!' if touch else '', 'CROSSES!' if over else '')
json.dump(meta, open('cheer/meta.json', 'w'))
open('../src/cheer_meta.js', 'w', encoding='utf-8').write('  /* 응원 포즈 그림 크기 (make_cheer.py 가 만듦): 품종 → 포즈 → [w, h] */\n  const CHEER_IMG = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
print(len(meta) * 4, 'poses', total // 1024, 'KB')
