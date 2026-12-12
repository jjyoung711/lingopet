"""166단계: 머리 선 다시 찾기 — 방 그림(보통 표정 칸)에서 눈 → 머리 축 → 정수리 → 머리띠 양 끝(머리 윤곽 위)·모자 자리·핀 자리.
   make_acc.py 끝에서 불러 acc_meta.js의 ACC_ANCHOR(bf.fr · c · s · tilt)를 고침. 옆모습 값(sd)은 그대로."""
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
H = '/home/claude/hub/'
p = open(H + 'src/pet_sheets.js').read(); a = p.index('PET_MANIFEST = '); b = p.index('\n', a); PM = json.loads(p[a + 15:b].strip().rstrip(';'))
def sprite(pid): return Image.open(H + 'build/' + PM['pets'][pid]['file']).convert('RGBA').crop((0, 0, 512, 512))
def eyes(im):
    a = np.array(im).astype(np.int32); al = a[..., 3] > 200; L = (a[..., 0] * 299 + a[..., 1] * 587 + a[..., 2] * 114) // 1000
    ys, xs = np.nonzero(a[..., 3] > 40); y0, y1 = ys.min(), ys.max()
    dark = al & (L < 62); dark[int(y0 + (y1 - y0) * 0.75):] = False
    lab, n = ndimage.label(dark); best = None
    objs = ndimage.find_objects(lab)
    blobs = []
    for i, sl in enumerate(objs):
        area = int((lab[sl] == i + 1).sum())
        if area < 25 or area > 6000: continue
        cy, cx = ndimage.center_of_mass(lab == i + 1); hh = sl[0].stop - sl[0].start; ww = sl[1].stop - sl[1].start
        if hh > 3.2 * ww or ww > 3.2 * hh: continue                     # pupils are roundish
        blobs.append((area, cx, cy, ww, hh))
    for i in range(len(blobs)):
        for j in range(i + 1, len(blobs)):
            A, B = blobs[i], blobs[j]; dx = abs(A[1] - B[1]); dy = abs(A[2] - B[2])
            if dx < 24 or dx > 200 or dy > 0.45 * dx: continue
            r = min(A[0], B[0]) / max(A[0], B[0])
            if r < 0.3: continue
            sc = (A[0] + B[0]) * r - dy * 3 - (A[2] + B[2])      # big, similar, level, high
            if best is None or sc > best[0]: best = (sc, A, B)
    if not best: return None
    A, B = sorted([best[1], best[2]], key=lambda q: q[1])
    return (A[1], A[2]), (B[1], B[2]), (A[3] + B[3]) / 4
def head(im):
    e = eyes(im)
    if not e: return None
    (lx, ly), (rx, ry), er = e
    al = np.array(im)[..., 3] > 90
    ex, ey = (lx + rx) / 2, (ly + ry) / 2; de = math.hypot(rx - lx, ry - ly); th = math.atan2(ry - ly, rx - lx) * 0.75      # eye line tilt, softened
    ux, uy = math.sin(th), -math.cos(th)          # up along the head axis
    vx, vy = math.cos(th), math.sin(th)           # across (left → right)
    ins = lambda x, y: 0 <= int(round(x)) < 512 and 0 <= int(round(y)) < 512 and al[int(round(y)), int(round(x))]
    # skull top: walk up from between the eyes; the first long gap ends the head
    d = 0; last = 0
    while d < 400:
        if ins(ex + ux * d, ey + uy * d): last = d
        elif d - last > 6: break
        d += 1
    top = last
    def chord(dd):
        cx, cy = ex + ux * dd, ey + uy * dd
        if not ins(cx, cy): return None
        out = []
        for sgn in (-1, 1):
            t = 0; gap = 0; lastin = 0
            while t < 300:
                if ins(cx + sgn * vx * t, cy + sgn * vy * t): lastin = t; gap = 0
                else:
                    gap += 1
                    if gap > 3: break
                t += 1
            out.append(lastin)
        return out
    return {'eyes': [lx, ly, rx, ry], 'e': [ex, ey], 'de': de, 'th': th, 'u': [ux, uy], 'v': [vx, vy], 'top': top, 'chord': chord}
s = open(H + 'src/acc_meta.js').read()
def grab(name):
    i = s.index('const ' + name + ' = ') + len('const ' + name + ' = '); j = s.index('\n', i); return json.loads(s[i:j].rstrip().rstrip(';'))
META = grab('ACC_META'); A = grab('ACC_ANCHOR'); B = grab('ACC_BANDART')
RISE = {}
for row, items in B.items():
    if row == 'tc': continue
    rs = []
    for bid, art in items.items():
        v = art['front']; im = np.array(Image.open(H + 'build/' + v['img']).convert('RGBA'))[..., 3] > 60; bx, by, bw, bh = v['b']; sx = im.shape[1] / bw; sy = im.shape[0] / bh
        col = int((256 - bx) * sx); yc = int((314 - by) * sy); ys = np.nonzero(im[:min(yc, im.shape[0]), max(0, col - 2):col + 3].any(1))[0]
        if len(ys): rs.append((314 - (by + ys.max() / sy)) / 384)
    RISE[row] = float(np.median(rs))
def fit(pid):
    im = sprite(pid); hd = head(im); ex, ey = hd['e']; ux, uy = hd['u']; vx, vy = hd['v']; de = hd['de']
    c0 = hd['chord'](0); W0 = sum(c0)
    T = 0
    for d in range(0, 400):
        c = hd['chord'](d)
        if not c or sum(c) < 0.42 * W0: break
        T = d
    cap = 1.42 * de
    def Wd(d):
        c = hd['chord'](d); return None if not c else (min(c[0], cap), min(c[1], cap))
    r = RISE[A[pid]['bf']['row']]; best = None
    for d in range(int(T * 0.15), T):
        c = Wd(d)
        if not c: continue
        W = c[0] + c[1]; err = abs(d + r * W - (T - 0.035 * W))
        if best is None or err < best[0]: best = (err, d, c)
    _, db, (cl, cr) = best; cx, cy = ex + ux * db, ey + uy * db
    if min(cl, cr) < 0.75 * max(cl, cr): cl = cr = min(cap, max(cl, cr))      # one side stopped early (ear gap) → keep the band centred on the head
    L = (cx - vx * cl * 0.96, cy - vy * cl * 0.96); R = (cx + vx * cr * 0.96, cy + vy * cr * 0.96)
    top = (ex + ux * T, ey + uy * T); Wb = cl + cr
    return {'fr': [round(L[0], 1), round(L[1], 1), round(R[0], 1), round(R[1], 1)], 'c': [round(top[0], 1), round(top[1], 1)], 'Wb': round(Wb, 1), 'T': T, 'db': db, 'tilt': round(math.degrees(hd['th']), 1), 'de': de,
            's': [round(cx - vx * cl * 0.62 + ux * 0.1 * T, 1), round(cy - vy * cl * 0.62 + uy * 0.1 * T, 1)], 'hd': hd}

FIX = {'greyhound': [255, 100, 395, 72]}      # 170단계: 이탈리안 그레이하운드 — 접힌 왼쪽 귀까지 넓어지지 않게, 정수리 선에 딱
if __name__ == '__main__':
    pth = H + 'src/acc_meta.js'; txt = open(pth, encoding='utf-8').read(); key = 'const ACC_ANCHOR = '; i = txt.index(key) + len(key); j = txt.index('\n', i)
    raw = txt[i:j].rstrip(); semi = raw.endswith(';'); AN = json.loads(raw.rstrip(';'))
    for pid, a in AN.items():
        if 'bf' not in a: continue
        f = fit(pid); fl = lambda v: [round(float(x), 1) for x in v]
        a['bf']['fr'] = fl(f['fr']); a['c'] = fl(f['c']); a['s'] = fl(f['s']); a['tilt'] = round(float(f['tilt']) * 0.8, 1)
        if pid in FIX: a['bf']['fr'] = FIX[pid]      # 눈으로 맞춘 값 (자동 값보다 머리 선에 더 붙음)
        a['w0'] = a.get('w0', a['w']); a['w'] = round(float(min(max(a['w0'], 0.85 * f['Wb']), 1.15 * f['Wb'])), 1)      # 모자·핀 크기: 머리 폭에 맞게 (너무 작거나 큰 것만)
        print(pid.ljust(11), 'band', a['bf']['fr'], 'crown', a['c'], 'side', a['s'], 'tilt', a['tilt'], 'w', a['w0'], '→', a['w'])
    open(pth, 'w', encoding='utf-8').write(txt[:i] + json.dumps(AN, ensure_ascii=False) + (';' if semi else '') + txt[j:])
