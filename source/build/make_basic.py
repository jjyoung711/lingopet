"""39단계: Basic Expressions 장면 11개 (3열×4행 투명 PNG, 4행 3열은 빈칸) → basic/be01..be11.webp + 크기
   칸 경계 round(c·W/3), round(r·H/4). 그림 덩어리마다 가운데가 든 칸에 붙여서 자름(말풍선·문·식탁이 선을 넘어도 잘리지 않음)."""
import numpy as np, json
from PIL import Image
from scipy import ndimage as ndi
SRC = '/mnt/user-data/uploads/88ab7aef-image.png'
im = np.array(Image.open(SRC).convert('RGBA')); H, W = im.shape[:2]; a = im[..., 3]
xs = [round(c * W / 3) for c in range(4)]; ys = [round(r * H / 4) for r in range(5)]
grp = ndi.binary_dilation(a > 20, iterations=3); lab, n = ndi.label(grp); sl = ndi.find_objects(lab)
own = {}
for i in range(n):
    m = (lab[sl[i]] == i + 1) & (a[sl[i]] > 20)
    if m.sum() < 20: continue
    yy, xx = np.nonzero(m); cy = sl[i][0].start + yy.mean(); cx = sl[i][1].start + xx.mean()
    r = min(3, int(np.searchsorted(ys, cy, 'right')) - 1); c = min(2, int(np.searchsorted(xs, cx, 'right')) - 1)
    own.setdefault(r * 3 + c, []).append(i + 1)
meta = {}
for k in range(11):
    ids = own.get(k, []); m = np.isin(lab, ids) & (a > 0); yy, xx = np.nonzero(m)
    y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
    part = im[y0:y1, x0:x1].copy(); part[~m[y0:y1, x0:x1]] = 0
    pad = 6; out = Image.new('RGBA', (x1 - x0 + 2 * pad, y1 - y0 + 2 * pad), (0, 0, 0, 0)); out.alpha_composite(Image.fromarray(part), (pad, pad))
    out.save(f'basic/be{k + 1:02d}.webp', quality=90, method=6); meta[k + 1] = list(out.size)
    print(k + 1, (x0, y0, x1, y1), out.size, 'parts', len(ids))
print('empty cell 12 parts:', len(own.get(11, [])))
json.dump(meta, open('basic/meta.json', 'w'))
