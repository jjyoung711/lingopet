"""30단계: DJ 시트(4열×2행, 1774×887 RGBA) 15장 → dj/<펫>.webp (8칸, 칸 256) + src/dj_meta.js
   · 칸 경계 x = round(c·W/4), y = round(r·H/2). 그림 덩어리는 가운데가 든 칸으로(넘어간 귀·음표가 잘리거나 섞이지 않게)
   · 바탕에 남은 아주 옅은 색 얼룩(알파 1~30)은 그림 가장자리 바로 옆이 아니면 지움
   · 음표(따로 떨어진 작은 빨강·초록 조각)는 빼고 앱이 박자에 맞춰 따로 띄움 → 원래 음표와 겹쳐 두 개로 보이지 않음
   · DJ 기기(짙은 회색) 자리로 8칸을 맞춤: 기기의 가로 가운데·밑변이 모든 칸에서 같은 곳 → 기기가 덜컥거리거나 커졌다 작아지지 않음
   · 펫마다 배율 하나(기기 너비 기준) — 칸마다 따로 확대하지 않음"""
import numpy as np, json, os, sys
from PIL import Image
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__))
IDS = {'greyhound': 'b0eae84d', 'shihtzu': '6e8ae9d2', 'siamese': '5c32a5d3', 'djungarian': 'fa331013', 'hamster': '5916185a', 'minirex': '6d3e6795', 'british': 'c11ea38a', 'ragdoll': '60786c17',
       'lop': '8ce08c29', 'korshort': '52e276dc', 'pom': 'a3d862d0', 'jrt': '782c1bde', 'yorkie': 'c14f7ac1', 'maltese': '95ed06dd', 'golden': '2854575c'}
C, DECK_W, DECK_Y = 256, 226, 250
def load(pid):
    a = np.array(Image.open(f'/mnt/user-data/uploads/{IDS[pid]}-image.png').convert('RGBA')); al = a[..., 3].copy()
    near = ndi.binary_dilation(al > 150, iterations=2)
    al[(al < 30) | ((al < 110) & ~near)] = 0; a[..., 3] = al; a[al == 0] = 0
    return a
def cells(a):
    H, W = a.shape[:2]; xs = [round(c * W / 4) for c in range(5)]; ys = [round(r * H / 2) for r in range(3)]
    al = a[..., 3]; grp = ndi.binary_dilation(al > 40, iterations=2); lab, n = ndi.label(grp); sl = ndi.find_objects(lab)
    own = {}
    for i in range(n):
        m = (lab[sl[i]] == i + 1) & (al[sl[i]] > 40)
        if m.sum() < 8: continue
        yy, xx = np.nonzero(m); cy, cx = sl[i][0].start + yy.mean(), sl[i][1].start + xx.mean()
        r = min(1, int(np.searchsorted(ys, cy, 'right')) - 1); c = min(3, int(np.searchsorted(xs, cx, 'right')) - 1)
        own.setdefault(r * 4 + c, []).append(i + 1)
    out = []
    for k in range(8):
        ids = own.get(k, []); areas = [int(((lab == i) & (al > 40)).sum()) for i in ids]; main = ids[int(np.argmax(areas))]
        keep, notes = [main], []
        for i, ar in zip(ids, areas):
            if i == main: continue
            m = (lab == i) & (al > 40); px = a[m][:, :3].astype(int); r_, g_, b_ = px[:, 0].mean(), px[:, 1].mean(), px[:, 2].mean()
            noteish = ar < 6000 and ((r_ > 180 and g_ < 130) or (g_ > 140 and r_ < 120))      # 빨간 음표 · 초록 음표
            (notes if noteish else keep).append(i)
        m = np.isin(lab, keep) & (al > 0)
        yy, xx = np.nonzero(m); y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
        part = a[y0:y1, x0:x1].copy(); part[~m[y0:y1, x0:x1]] = 0
        # DJ 기기: 짙고 흐린 회색 (펫 그림자·선글라스와 구분: 아래쪽 넓은 덩어리)
        rgb = part[..., :3].astype(int); dark = (part[..., 3] > 200) & (rgb.max(-1) < 100) & (rgb.max(-1) - rgb.min(-1) < 26)
        dl, dn = ndi.label(dark); 
        if dn: big = np.argmax(ndi.sum(dark, dl, range(1, dn + 1))) + 1; dk = dl == big
        else: dk = dark
        dy, dx = np.nonzero(dk)
        out.append({'img': part, 'deck': [int(dx.min()), int(dy.min()), int(dx.max()) + 1, int(dy.max()) + 1], 'notes': len(notes)})
    return out
def build(pid):
    F = cells(load(pid)); ref = F[0]['deck']; s = DECK_W / (ref[2] - ref[0])
    atlas = Image.new('RGBA', (C * 4, C * 2), (0, 0, 0, 0)); info = []
    for k, f in enumerate(F):
        im = Image.fromarray(f['img']); W2, H2 = round(im.size[0] * s), round(im.size[1] * s); big = im.resize((W2, H2), Image.LANCZOS)
        d = f['deck']; cx = (d[0] + d[2]) / 2 * s; by = d[3] * s
        X, Y = round(C / 2 - cx), round(DECK_Y - by)
        cell = Image.new('RGBA', (C, C), (0, 0, 0, 0)); cell.alpha_composite(big, (max(0, X), max(0, Y)), (max(0, -X), max(0, -Y)))
        atlas.alpha_composite(cell, ((k % 4) * C, (k // 4) * C))
        info.append({'cut': [X < 0, Y < 0, X + W2 > C, Y + H2 > C], 'deckw': round((d[2] - d[0]) * s), 'notes': f['notes']})
    atlas.save(HERE + f'/dj/{pid}.webp', quality=88, method=6)
    # 기기의 오른쪽 판(초록 가운데) 자리: 첫 칸에서 찾음 → 판 위 반짝이(돌아가는 느낌)
    a0 = np.array(atlas)[0:C, 0:C]; rgb = a0[..., :3].astype(int)
    teal = (a0[..., 3] > 200) & (rgb[..., 1] > 140) & (rgb[..., 0] < 110) & (rgb[..., 2] > 110); teal[:int(C * 0.55)] = False
    red = (a0[..., 3] > 200) & (rgb[..., 0] > 190) & (rgb[..., 1] < 130); red[:int(C * 0.55)] = False
    cen = lambda m: [round(float(np.nonzero(m)[1].mean()), 1), round(float(np.nonzero(m)[0].mean()), 1)] if m.any() else None
    return {'deckw': info[0]['deckw'], 'cut': [i['cut'] for i in info], 'notes': [i['notes'] for i in info], 'discR': cen(teal), 'discL': cen(red), 'kb': os.path.getsize(HERE + f'/dj/{pid}.webp') // 1024}
if __name__ == '__main__':
    meta = {}
    for pid in IDS:
        m = build(pid); meta[pid] = {'img': f'dj/{pid}.webp', 'discR': m['discR'], 'discL': m['discL']}
        print(pid, 'deck', m['deckw'], 'notes removed', m['notes'], 'cut', [i for i, c in enumerate(m['cut']) if any(c)], m['discR'], m['discL'], m['kb'], 'KB')
    open(HERE + '/../src/dj_meta.js', 'w').write('  /* make_dj.py: DJ 8칸(4×2, 칸 256) — 기기 자리를 맞춘 그림. discR/discL = 첫 칸에서 오른쪽(초록)·왼쪽(빨강) 판 가운데 */\n  const DJ_META = ' + json.dumps(meta) + ';\n')
