"""206단계: 아기(유아기) 액세서리 기준점 — 아기 그림마다 정수리(c)·옆머리 핀(s)·턱 밑 목(n)·머리 너비(w)·얼굴(h)·머리띠 줄(b)
   + 표정·동작 칸마다 머리 움직임(e·f). 좌표는 아기 칸을 512로 키운 좌표 (청년 ACC_ANCHOR와 같은 방식)
   · 눈(가장 어두운 두 덩어리)과 쪽쪽이(민트색 고리)를 찾아 자동으로 정한 뒤, FIX의 값으로 눈으로 맞춤
   → src/baby_acc_meta.js (BABY_ANC, 키 'b:<품종>')"""
import json, os, sys
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'
s = open(SRC + 'baby_meta.js').read(); B = json.loads(s[s.index('{'):s.rindex('}') + 1])
o = open(SRC + 'other_meta.js').read(); i = o.index('OTHER_META = ') + 13; j = o.index(';\n', i); O = json.loads(o[i:j])
BEXPR = {'normal': 0, 'happy': 1, 'lonely': 2, 'sad': 3, 'hungry': 4, 'thirsty': 5, 'dirty': 3, 'tired': 6, 'love': 7}
BSEQ = {'blink': [0, 33, 0], 'smile': [0, 1, 1], 'wave': [1, 7, 1, 7, 1], 'tilt': [0, 32, 32, 32, 0], 'sleep': [13, 14], 'lie': [13], 'wake': [15, 0], 'walk': [16, 17],
        'eat': [0, 8, 9, 8, 9, 1], 'drink': [0, 10, 11, 10, 11, 1], 'wet': [25], 'foam': [24], 'scrub': [24], 'rinse': [25], 'dry': [26], 'towel': [26]}
BHIDE = [8, 9, 10, 11, 13, 14, 15, 24, 25, 26]
# 눈으로 맞춘 값: 자동값에 더함 (512 좌표) — c·s·n 이동, w 배율
FIX = json.load(open(HERE + '/baby_acc_fix.json')) if os.path.exists(HERE + '/baby_acc_fix.json') else {}

def meta(k):
    if k in B['pets']:
        p = B['pets'][k]; return {'img': HERE + f'/baby/{k}.webp', 'cols': B['cols'], 'rows': B['rows'], 'cell': B['cell'], 'expr': BEXPR, 'seq': BSEQ, 'hide': BHIDE, 'ink': p['ink']}
    m = O[k]; return {'img': HERE + '/' + m['src'], 'cols': m['cols'], 'rows': m['rows'], 'cell': m['cell'], 'expr': m['expr'], 'seq': m['seq'], 'hide': m.get('hide', []), 'ink': m['ink']}

def cell512(sheet, m, f):
    S = m['cell']; c = sheet.crop(((f % m['cols']) * S, (f // m['cols']) * S, (f % m['cols']) * S + S, (f // m['cols']) * S + S))
    return c.resize((512, 512), Image.LANCZOS)

def blobs(mask, minA):
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    return [(st[q][4], cen[q], st[q]) for q in range(1, n) if st[q][4] >= minA]

def find(im):
    a = np.asarray(im).astype(np.float32); A = a[:, :, 3]; rgb = a[:, :, :3]; lum = rgb @ [0.3, 0.59, 0.11]
    ys, xs = np.where(A > 40); top, bot, lft, rgt = ys.min(), ys.max(), xs.min(), xs.max()
    # 눈: 아주 어두운 덩어리 (위쪽 70% 안) — 크기가 비슷하고 높이가 비슷한 두 개
    dark = (A > 200) & (lum < 62)
    cands = [(ar, c, st) for ar, c, st in blobs(dark, 60) if top + (bot - top) * 0.08 < c[1] < top + (bot - top) * 0.7 and st[2] < 120 and st[3] < 120]
    best = None
    for p in range(len(cands)):
        for q in range(p + 1, len(cands)):
            a1, c1, _ = cands[p]; a2, c2, _ = cands[q]
            dx, dy = abs(c1[0] - c2[0]), abs(c1[1] - c2[1])
            if dx < 40 or dx > 260 or dy > 40: continue
            sc = min(a1, a2) / max(a1, a2) * (a1 + a2) - dy * 20
            if best is None or sc > best[0]: best = (sc, c1, c2)
    if not best: return None
    e1, e2 = sorted([best[1], best[2]], key=lambda c: c[0]); M = ((e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2); ed = e2[0] - e1[0]
    # 쪽쪽이: 민트색 (초록이 빨강·파랑보다 큼) 덩어리 — 눈 아래 가운데
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    mint = (A > 200) & (g > r + 18) & (g > b + 4) & (g > 120)
    pc = [(ar, c, st) for ar, c, st in blobs(mint, 80) if c[1] > M[1] and abs(c[0] - M[0]) < ed * 1.2]
    pac = max(pc, key=lambda t: t[0]) if pc else None
    # 정수리: 눈 가운데 줄에서 위로 그림 끝
    # 정수리: 눈 가운데 줄에서 위로 — 그 줄의 그림 폭이 머리 폭의 45%보다 좁아지면(귀·뿔) 거기서 멈춤
    cx = int(round(M[0])); al = A > 90; cy = int(M[1]); wmin = ed * 2.05 * 0.45
    while cy > 0 and al[cy - 1, cx]:
        L = R = cx
        while L > 0 and al[cy - 1, L - 1]: L -= 1
        while R < 511 and al[cy - 1, R + 1]: R += 1
        if R - L < wmin: break
        cy -= 1
    return {'M': M, 'ed': ed, 'eyes': [list(map(float, e1)), list(map(float, e2))], 'crown': [cx, cy], 'pac': (pac[1].tolist(), pac[2].tolist()) if pac else None, 'box': [int(lft), int(top), int(rgt), int(bot)]}

def gray(im):
    a = np.asarray(im.convert('RGBA')).astype(np.float32); al = a[:, :, 3:4] / 255
    return ((a[:, :, :3] * al + 255 * (1 - al)).mean(axis=2)).astype(np.float32), (al[:, :, 0] * 255).astype(np.float32)

def tracker(N, box):
    x0, y0, x1, y1 = [int(v) for v in box]; gN, aN = gray(N); T0 = np.dstack([gN[y0:y1, x0:x1], aN[y0:y1, x0:x1]]); tc = ((x0 + x1) / 2, (y0 + y1) / 2)
    def mk(scs, rots):
        out = []
        for sc in scs:
            for rot in rots:
                hT, wT = T0.shape[:2]; Mx = cv2.getRotationMatrix2D((wT / 2, hT / 2), -rot, sc)
                R = np.dstack([cv2.warpAffine(T0[:, :, k], Mx, (wT, hT), borderValue=255 if k == 0 else 0) for k in range(2)])
                out.append((sc, rot, cv2.resize(R, (wT // 2, hT // 2), interpolation=cv2.INTER_AREA)))
        return out
    TN = mk((0.9, 1.0, 1.1), (-16, -8, 0, 8, 16)); TW = mk((0.8, 0.9, 1.0, 1.1, 1.2), tuple(range(-40, 41, 8)))
    def one(img, temps, PAD):
        g, a = gray(img); F = cv2.resize(np.dstack([g, a]), (256, 256), interpolation=cv2.INTER_AREA); best = None
        sx0, sy0, sx1, sy1 = max(0, x0 // 2 - PAD), max(0, y0 // 2 - PAD), min(256, x1 // 2 + PAD), min(256, y1 // 2 + PAD); Fw = F[sy0:sy1, sx0:sx1]
        for sc, rot, R in temps:
            if R.shape[0] > Fw.shape[0] or R.shape[1] > Fw.shape[1]: continue
            r = cv2.matchTemplate(Fw, R, cv2.TM_CCOEFF_NORMED); _, v, _, loc = cv2.minMaxLoc(r)
            if best is None or v > best[0]: best = (v, loc, sc, rot, R.shape)
        v, loc, sc, rot, sh = best
        return {'v': round(float(v), 3), 'dx': round((sx0 + loc[0] + sh[1] / 2) * 2 - tc[0], 1), 'dy': round((sy0 + loc[1] + sh[0] / 2) * 2 - tc[1], 1), 'r': rot, 's': sc}
    def find_(img):
        r = one(img, TN, 50)
        if r['v'] < 0.75: r2 = one(img, TW, 80); r = r2 if r2['v'] > r['v'] + 0.03 else r
        return r
    return find_, [round(tc[0], 1), round(tc[1], 1)]

def bandLine(im, c, w, k=0.2):
    al = np.asarray(im)[:, :, 3] > 90; y = int(min(511, c[1] + w * k)); x0 = int(c[0])
    if not al[y, x0]:
        xs = np.where(al[y])[0]; x0 = int(xs[np.argmin(abs(xs - x0))]) if len(xs) else x0
    L = R = x0
    while L > 0 and al[y, L - 1]: L -= 1
    while R < 511 and al[y, R + 1]: R += 1
    wd = min(R - L, w * 1.25); cx = (L + R) / 2 if R - L <= w * 1.25 else c[0]
    return [round(cx, 1), y, round(wd, 1)]

def build(k):
    m = meta(k); sheet = Image.open(m['img']).convert('RGBA'); f0 = m['expr']['normal']; N = cell512(sheet, m, f0)
    d = find(N); fx = FIX.get(k, {})
    if not d: raise SystemExit('eyes not found: ' + k)
    M, ed = d['M'], d['ed']
    w = round(ed * 2.05 * fx.get('w', 1), 1)                                    # 머리(두개골) 너비 ≈ 눈 사이 × 2.05
    c = [d['crown'][0] + fx.get('c', [0, 0])[0], d['crown'][1] + w * 0.03 + fx.get('c', [0, 0])[1]]      # 털끝보다 조금 아래 = 모자 챙 가운데
    s_ = [c[0] - w * 0.40 + fx.get('s', [0, 0])[0], c[1] + w * 0.16 + fx.get('s', [0, 0])[1]]
    if d['pac']: pcen, pst = d['pac']; n = [pcen[0], pst[1] + pst[3] * 0.92]
    else: n = [M[0], M[1] + ed * 1.05]
    n = [n[0] + fx.get('n', [0, 0])[0], n[1] + fx.get('n', [0, 0])[1]]
    h = [M[0], M[1] + ed * 0.25]
    al = np.asarray(N)[:, :, 3] > 90                                             # 핀이 머리 밖이면 머리 쪽으로 당김
    for _ in range(40):
        xi, yi = int(round(s_[0])), int(round(s_[1]))
        if 0 <= xi < 512 and 0 <= yi < 512 and al[max(0, yi - 6):yi + 7, max(0, xi - 6):xi + 7].all(): break
        s_ = [s_[0] + (h[0] - s_[0]) * 0.06, s_[1] + (h[1] - s_[1]) * 0.06]
    box = [max(0, h[0] - w * 0.62), max(0, min(c[1] - 10, h[1] - w * 0.62)), min(512, h[0] + w * 0.62), min(512, n[1] - 6)]
    trk, origin = tracker(N, box)
    q = lambda t: [t['dx'], t['dy'], t['r'], t['s'], 0]
    e = {}
    for en, f in m['expr'].items(): t = trk(cell512(sheet, m, f)); e[en] = q(t) if t['v'] >= 0.5 else [0, 0, 0, 1, 0]
    used = sorted({f for sq in m['seq'].values() for f in sq} | set(m['expr'].values()))
    fr = {}
    for f in used:
        if f in m['hide']: fr[f] = 0; continue
        t = trk(cell512(sheet, m, f)); fr[f] = q(t) if t['v'] >= 0.55 else 0
    out = {'c': [round(v, 1) for v in c], 's': [round(v, 1) for v in s_], 'n': [round(v, 1) for v in n], 'w': w, 'h': [round(v, 1) for v in h], 'o': origin,
           'e': e, 'f': fr, 'b': bandLine(N, c, w), 'grid': [m['cols'], m['rows']]}
    return out, d

if __name__ == '__main__':
    keys = sys.argv[1:] or (list(B['pets']) + ['capybara', 'panda', 'red_panda'])
    ALL = {}; dbg = {}
    for k in keys:
        a, d = build(k); ALL['b:' + k] = a; dbg[k] = d
        print(k, 'w', a['w'], 'c', a['c'], 's', a['s'], 'n', a['n'], 'pac', bool(d['pac']), 'e-low', [en for en, t in a['e'].items() if t == [0, 0, 0, 1, 0] and en != 'normal'], 'f-off', [f for f, t in a['f'].items() if t == 0])
    json.dump(dbg, open('/tmp/baby_acc_dbg.json', 'w'))
    if len(keys) > 3:
        open(SRC + 'baby_acc_meta.js', 'w').write('  /* 206단계: 아기(유아기) 액세서리 기준점 (build/make_baby_acc.py가 만듦) — 키 b:<품종>, 아기 칸을 512로 키운 좌표 */\n  const BABY_ANC = ' + json.dumps(ALL, separators=(',', ':')) + ';\n')
        print('wrote', len(ALL))
