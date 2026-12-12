"""Cut the style sheets into separate pictures.
   7 sheets of 4 × 4 (house, bed, bowls, wallpaper) and 4 sheets of 4 × 5 (… + floor); rows = dog, cat, rabbit, hamster.
   furniture → furn3/<animal>/<line>-<style>.webp   (transparent, tight box, only the pixels of that piece)
   wallpaper → deco2/wall-<style>-<animal>.webp     (the sample at its own proportions, fitted to the wall width; a soft continuation on top;
                                                     laid out as [half mirror | sample | half mirror] so that it repeats sideways without a seam)
   floor     → deco2/floor-<style>-<animal>.webp    (the sample mirrored 2 × 2 → repeats in both directions without a seam)
   + src/furn_styles.js with the picture sizes.   python3 make_styles.py [style …]"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
U = '/mnt/user-data/uploads/'; B = '/home/claude/hub/build/'
SHEETS = { 'gothic': ('34db5447', 4), 'baroque': ('0059a689', 4), 'royal': ('183f7045', 4), 'dancheong': ('bd8d8d43', 4), 'princess': ('b165e8e4', 4), 'space': ('6a7770ba', 4), 'modern': ('1d58ac34', 4),
           'cozy_cabin': ('80d6c1fd', 5), 'pure_white': ('d261831b', 5), 'brick_pop': ('97ad2eec', 5), 'jungle_haven': ('6939fe9a', 5) }
ROWS = ['dog', 'cat', 'rabbit', 'hamster']; COLS = ['house', 'bed', 'bowls', 'wall', 'floor']
WALL_W, WALL_RATIO, FLOOR = 560, 1.13, 240          # wall sample width in the file · wall height ÷ width that is filled · floor sample size in the file
def surface(im, box, k=7):
    """the whole sample at its full size (nothing cut off, nothing stretched → the pattern keeps its spacing at every joint).
       Only its soft rim — everything within k px of the sample's real outline, rounded corners included — is painted over
       with the nearest pixel from inside that rim"""
    x0, y0, x1, y1 = box
    a = np.array(im.crop((x0, y0, x1, y1)).convert('RGBA'))
    op = np.pad(ndi.binary_fill_holes(a[..., 3] >= 128), 1)          # the sample's outline (a few samples are not fully opaque inside)
    good = (ndi.distance_transform_edt(op) > k + 1)[1:-1, 1:-1]
    surface.inset = k; surface.holes = int((~good).sum() - (good.size - (good.shape[0] - 2 * k) * (good.shape[1] - 2 * k)))
    assert good.mean() > 0.8, ('sample is mostly rim?', box, good.mean())
    idx = ndi.distance_transform_edt(~good, return_distances=False, return_indices=True)
    rgb = a[idx[0], idx[1], :3].astype(np.float32)
    soft = np.stack([ndi.gaussian_filter(rgb[..., c], 1.6) for c in range(3)], -1)      # no streaks in the painted rim
    rgb = np.where(good[..., None], rgb, soft)
    return Image.fromarray(np.clip(rgb + 0.5, 0, 255).astype(np.uint8), 'RGB')
def wall_picture(s):
    w, h = s.size; H = round(WALL_W * h / w)
    s = s.resize((WALL_W, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
    total = round(WALL_W * WALL_RATIO); ext = max(0, total - H)
    a = np.asarray(s).astype(np.float32)
    if ext:                                           # above the sample: its own top part, mirrored, going softly out of focus towards the ceiling
        top = a[:ext][::-1]
        blur = np.asarray(Image.fromarray(top.astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32)
        mean = a[:max(8, H // 12)].reshape(-1, 3).mean(0)
        d = (np.arange(ext)[::-1] / max(1, ext - 1))[:, None, None]          # 0 at the seam … 1 at the very top
        k = np.clip(d * 3.2, 0, 1)
        e = top * (1 - k) + blur * k
        e = e * (1 - 0.55 * d) + mean * (0.55 * d)
        a = np.concatenate([e, a], 0)
    m = a[:, ::-1]; half = WALL_W // 2
    out = np.concatenate([m[:, half:], a, m[:, :half]], 1)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)), (WALL_W, H, ext)
def floor_picture(s):
    s = s.resize((FLOOR, FLOOR), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2)); a = np.asarray(s)
    return Image.fromarray(np.concatenate([np.concatenate([a, a[:, ::-1]], 1), np.concatenate([a[::-1], a[::-1, ::-1]], 1)], 0))
meta = json.load(open(B + 'furn3/meta.json')) if os.path.exists(B + 'furn3/meta.json') else {}
todo = sys.argv[1:] or list(SHEETS); report = []
for style in todo:
    fid, ncol = SHEETS[style]
    im = Image.open(U + fid + '-image.png').convert('RGBA'); a = np.array(im); H, W = a.shape[:2]
    al = a[..., 3].copy(); al[al < 12] = 0; a[..., 3] = al
    lab, n = ndi.label(al > 40)
    sl = ndi.find_objects(lab); area = ndi.sum(al > 40, lab, range(1, n + 1)); cen = ndi.center_of_mass(al > 40, lab, range(1, n + 1))
    big = [i for i in range(n) if area[i] > 4000]
    cell = {}                                        # component → (row, col)
    for i in big: cell[i] = (min(3, int(cen[i][0] // (H / 4))), min(ncol - 1, int(cen[i][1] // (W / ncol))))
    for i in range(n):                               # small pieces (a ball on a string, a leaf, a stud) go with the nearest big piece; specks are dropped
        if i in cell or area[i] < 12: continue
        j = min(big, key=lambda b: max(0, max(sl[b][0].start - cen[i][0], cen[i][0] - sl[b][0].stop)) ** 2 + max(0, max(sl[b][1].start - cen[i][1], cen[i][1] - sl[b][1].stop)) ** 2)
        cell[i] = cell[j]
    boxes = {}
    for i, rc in cell.items():
        y0, y1, x0, x1 = sl[i][0].start, sl[i][0].stop, sl[i][1].start, sl[i][1].stop
        b = boxes.get(rc); boxes[rc] = (y0, y1, x0, x1) if not b else (min(b[0], y0), max(b[1], y1), min(b[2], x0), max(b[3], x1))
    assert len(boxes) == 4 * ncol, (style, len(boxes), sorted(boxes))
    for (r, c), (y0, y1, x0, x1) in sorted(boxes.items()):
        sp, line = ROWS[r], COLS[c]
        if line in ('wall', 'floor'):
            big_here = max((i for i, rc in cell.items() if rc == (r, c)), key=lambda i: area[i]); by, bx = sl[big_here]      # the sample itself (ignore stray bits around it)
            s = surface(im, (bx.start, by.start, bx.stop, by.stop))
            os.makedirs(B + 'deco2', exist_ok=True); p = f'deco2/{line}-{style}-{sp}.webp'
            if line == 'wall': pic, info = wall_picture(s); pic.save(B + p, 'WEBP', quality=84, method=6)
            else: pic, info = floor_picture(s), s.size; pic.save(B + p, 'WEBP', quality=88, method=6)
            report.append((style, sp, line, s.size, (info, 'inset', surface.inset, 'holes', surface.holes), os.path.getsize(B + p) // 1024))
        else:
            keep = np.zeros((H, W), bool)
            for i, rc in cell.items():
                if rc == (r, c): keep |= lab == i + 1
            keep = ndi.binary_dilation(keep, iterations=3)       # this piece and its soft edge only
            pad = 3; Y0, Y1, X0, X1 = max(0, y0 - pad), min(H, y1 + pad), max(0, x0 - pad), min(W, x1 + pad)
            piece = a[Y0:Y1, X0:X1].copy(); piece[..., 3] = np.where(keep[Y0:Y1, X0:X1], piece[..., 3], 0)
            pa = piece[..., 3]; faint = int(((pa > 0) & (pa < 40) & ~ndi.binary_dilation(pa >= 40, iterations=4)).sum())      # leftover haze away from the piece
            os.makedirs(B + f'furn3/{sp}', exist_ok=True); p = f'furn3/{sp}/{line}-{style}.webp'
            Image.fromarray(piece, 'RGBA').save(B + p, 'WEBP', quality=90, method=6)
            meta[f'{sp}/{line}-{style}'] = [X1 - X0, Y1 - Y0]
            report.append((style, sp, line, (X1 - X0, Y1 - Y0), ('haze px', faint, 'touches edge', bool(pa[0].max() > 40 and Y0 == 0) or bool(pa[:, 0].max() > 40 and X0 == 0)), os.path.getsize(B + p) // 1024))
json.dump(meta, open(B + 'furn3/meta.json', 'w'))
open('/home/claude/hub/src/furn_styles.js', 'w', encoding='utf-8').write('  /* 스타일 시트에서 잘라 낸 가구 그림의 크기 (furn3/<동물>/<종류>-<스타일>.webp) — make_styles.py가 만듦 */\n  const FURN3_IMG = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
for r in report:
    if (r[2] in ('wall', 'floor') and r[4][4] > 40) or (r[2] not in ('wall', 'floor') and (r[4][1] or r[4][3])): print(*r)
print(len(meta), 'furniture pictures in all;', sum(1 for r in report if r[2] == 'wall'), 'wallpapers,', sum(1 for r in report if r[2] == 'floor'), 'floors written,', sum(r[5] for r in report), 'KB this run')
