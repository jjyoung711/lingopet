"""Stage 20: the teacher's 8 theme sheets of lamp · rug · toy box (one row each, transparent) → furn3/dog/<line>-<style>.webp
   The lamp / rug / toy box lines exist in the dog's room (lamp spot, rug spot, floor spots), so the pieces become dog furniture of that style.
   Pieces are cut by their own outline (small bits — a pull chain, a stud, a leaf — go with the nearest big piece), kept transparent,
   at their own proportions, scaled so the longer side is at most 300 px. Sizes go into furn3/meta.json and src/furn_styles.js
   (FURN3_IMG, shared with make_styles.py).   python3 make_furn4.py"""
import json, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
U = '/mnt/user-data/uploads/'; B = '/home/claude/hub/build/'
SHEETS = {'brick_pop': '7ae75d95', 'gothic': '5736fb76', 'royal': '87a35cba', 'baroque': 'fb11b8a6', 'cozy_cabin': '8f8a2dfe', 'modern': '012f4365', 'pure_white': 'd50a2e1d', 'jungle_haven': '8281fb8f'}
LINES = ['lamp', 'rug', 'toybox']; MAXS = 300
meta = json.load(open(B + 'furn3/meta.json')) if os.path.exists(B + 'furn3/meta.json') else {}
for style, key in SHEETS.items():
    im = Image.open(U + key + '-image.png').convert('RGBA'); a = np.array(im); H, W = a.shape[:2]
    solid = a[..., 3] >= 40; lab, n = ndi.label(ndi.binary_dilation(solid, iterations=2)); sl = ndi.find_objects(lab)
    area = ndi.sum(solid, lab, range(1, n + 1)); cen = ndi.center_of_mass(solid, lab, range(1, n + 1))
    big = sorted([i for i in range(n) if area[i] > 6000], key=lambda i: cen[i][1])
    assert len(big) == 3, (style, len(big), sorted(area)[-6:])
    owner = {}
    for i in range(n):
        if area[i] < 12: continue
        owner[i] = i if i in big else min(big, key=lambda b: max(0, max(sl[b][0].start - cen[i][0], cen[i][0] - sl[b][0].stop)) ** 2 + max(0, max(sl[b][1].start - cen[i][1], cen[i][1] - sl[b][1].stop)) ** 2)
    for line, b in zip(LINES, big):
        keep = np.zeros((H, W), bool)
        for i, o in owner.items():
            if o == b: keep |= lab == i + 1
        ys, xs = np.where(keep & (a[..., 3] > 8)); pad = 3
        Y0, Y1, X0, X1 = max(0, ys.min() - pad), min(H, ys.max() + 1 + pad), max(0, xs.min() - pad), min(W, xs.max() + 1 + pad)
        piece = a[Y0:Y1, X0:X1].astype(np.float32); piece[..., 3] = np.where(keep[Y0:Y1, X0:X1], piece[..., 3], 0)
        k = min(1, MAXS / max(piece.shape[:2])); w, h = round(piece.shape[1] * k), round(piece.shape[0] * k)
        al = piece[..., 3:4] / 255; pm = np.concatenate([piece[..., :3] * al, piece[..., 3:4]], 2)
        r = np.array(Image.fromarray(pm[..., :3].astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(np.float32)
        ra = np.array(Image.fromarray(pm[..., 3].astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(np.float32)[..., None]
        rgb = np.where(ra > 1, r * 255 / np.maximum(ra, 1), 0)
        out = np.concatenate([np.clip(rgb, 0, 255), ra], 2).astype(np.uint8)
        os.makedirs(B + 'furn3/dog', exist_ok=True); p = f'furn3/dog/{line}-{style}.webp'
        Image.fromarray(out, 'RGBA').save(B + p, 'WEBP', quality=90, method=6)
        meta[f'dog/{line}-{style}'] = [w, h]
        edge = bool(X0 == 0 or Y0 == 0 or X1 == W or Y1 == H)
        print(f'{style:13s} {line:7s} {w}×{h}  ratio {w / h:.2f}  {os.path.getsize(B + p) // 1024} KB  touches sheet edge: {edge}')
json.dump(meta, open(B + 'furn3/meta.json', 'w'))
open('/home/claude/hub/src/furn_styles.js', 'w', encoding='utf-8').write('  /* 스타일 시트에서 잘라 낸 가구 그림의 크기 (furn3/<동물>/<종류>-<스타일>.webp) — make_styles.py · make_furn4.py가 만듦 */\n  const FURN3_IMG = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
print(len(meta), 'pictures in FURN3_IMG; DONE_FURN4')
