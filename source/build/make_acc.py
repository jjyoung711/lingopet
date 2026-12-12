"""156단계: 강아지 액세서리 26종 — 보내 주신 accessory-atlas.png(4×8)·accessories.json에서 그림 영역(artRect)만 잘라 acc/<id>.webp
   + 견종마다 정수리(crown)·옆머리(sideFur)·턱 밑(neckFront)·머리 너비를 펫 그림(보통 표정 칸)에서 찾아 src/acc_meta.js 로 저장"""
import json, os
from PIL import Image
import numpy as np
SRC = '/home/claude/acc_src/'; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/acc/'
os.makedirs(OUT, exist_ok=True)
J = json.load(open(SRC + 'accessories.json', encoding='utf-8')); A = Image.open(SRC + 'accessory-atlas.png').convert('RGBA')
MAXD = 300
items = {}
for it in J['items']:
    views = {}
    for vn, v in it['views'].items():
        r, a, pv = v['atlasRect'], v['artRect'], v['pivotPx']
        im = A.crop((r['x'] + a['x'], r['y'] + a['y'], r['x'] + a['x'] + a['w'], r['y'] + a['y'] + a['h']))
        k = min(1, MAXD / max(im.size)); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        name = it['id'] + ('' if vn == 'front' else '-' + vn)
        im.save(OUT + name + '.webp', 'WEBP', quality=88, method=6, alpha_quality=100)
        views[vn] = {'img': f'acc/{name}.webp', 'aw': a['w'], 'ah': a['h'], 'px': round((pv['x'] - a['x']) / a['w'], 4), 'py': round((pv['y'] - a['y']) / a['h'], 4)}
    o = {'ko': it['nameKo'], 'cat': it['category'], 'slot': it['slot'], 'anchor': it['anchor'], 'k': it['suggestedVisibleWidthToHead'], 'v': views}
    if it.get('playProp'):
        p = it['playProp']; a = it['views']['front']['artRect']
        o['play'] = {'motion': p['motion'], 'grip': [round((p['gripPx']['x'] - a['x']) / a['w'], 4), round((p['gripPx']['y'] - a['y']) / a['h'], 4)], 'ground': [round((p['groundPivotPx']['x'] - a['x']) / a['w'], 4), round((p['groundPivotPx']['y'] - a['y']) / a['h'], 4)]}
    items[it['id']] = o
# ── 견종 기준점 (보통 표정 칸 512 좌표, 눈으로 맞춤): c = 정수리(모자 챙 가운데) · s = 옆머리(핀) · n = 턱 밑 목 앞 · w = 머리(두개골) 너비 · h = 얼굴 가운데 ──
ANC = {
  'maltese':   {'c': [326, 66], 's': [236, 92], 'n': [318, 284], 'w': 210, 'h': [330, 190]},
  'pom':       {'c': [348, 80], 's': [262, 108], 'n': [366, 262], 'w': 215, 'h': [372, 190]},
  'golden':    {'c': [326, 56], 's': [232, 88], 'n': [346, 248], 'w': 200, 'h': [345, 172]},
  'shihtzu':   {'c': [330, 76], 's': [246, 98], 'n': [332, 268], 'w': 215, 'h': [340, 190]},
  'greyhound': {'c': [302, 44], 's': [252, 62], 'n': [326, 186], 'w': 140, 'h': [330, 126]},
  'yorkie':    {'c': [318, 122], 's': [228, 152], 'n': [322, 300], 'w': 200, 'h': [330, 232]},
  'jrt':       {'c': [318, 142], 's': [232, 176], 'n': [332, 300], 'w': 190, 'h': [330, 236]},
  'chihuahua': {'c': [320, 130], 's': [226, 166], 'n': [332, 302], 'w': 205, 'h': [335, 236]},
  # 158단계: 고양이 · 햄스터 · 토끼 · 기린 · 나무늘보
  'korshort':  {'c': [285, 80], 's': [192, 112], 'n': [320, 268], 'w': 230, 'h': [300, 175]},
  'ragdoll':   {'c': [305, 76], 's': [215, 110], 'n': [348, 255], 'w': 220, 'h': [330, 175]},
  'siamese':   {'c': [300, 114], 's': [226, 142], 'n': [320, 250], 'w': 200, 'h': [310, 185]},
  'british':   {'c': [300, 82], 's': [206, 116], 'n': [320, 272], 'w': 230, 'h': [310, 190]},
  'hamster':   {'c': [265, 62], 's': [172, 100], 'n': [320, 245], 'w': 230, 'h': [280, 170]},
  'djungarian':{'c': [265, 90], 's': [176, 126], 'n': [350, 275], 'w': 230, 'h': [290, 200]},
  'lop':       {'c': [295, 48], 's': [216, 96], 'n': [320, 260], 'w': 240, 'h': [300, 180]},
  'minirex':   {'c': [300, 160], 's': [226, 186], 'n': [318, 300], 'w': 200, 'h': [310, 240]},
  'giraffe':   {'c': [318, 100], 's': [252, 126], 'n': [310, 262], 'w': 170, 'h': [320, 180]},
  'sloth':     {'c': [290, 100], 's': [196, 160], 'n': [350, 335], 'w': 260, 'h': [330, 240]},
}
import cv2
# 157단계: 새 옆모습 칸(먹기·마시기·잠) — 서 있는 옆모습 첫 칸(eat2[0], 512 좌표)에 눈으로 맞춘 정수리·옆머리·턱 밑
SIDE = {      # 160단계: 새 돌봄 시트(eat2[0])로 옮긴 값 (옛 칸 → 새 칸 머리 매칭)
  'maltese':   {'c': [350, 125], 's': [265, 160], 'n': [400, 360]},
  'pom':       {'c': [362, 151], 's': [305, 170], 'n': [419, 323]},
  'golden':    {'c': [358, 125], 's': [260, 162], 'n': [403, 342]},
  'shihtzu':   {'c': [365, 110], 's': [277, 150], 'n': [425, 300]},
  'greyhound': {'c': [350, 157], 's': [302, 181], 'n': [352, 334]},
  'yorkie':    {'c': [338, 210], 's': [278, 232], 'n': [370, 360]},
  'jrt':       {'c': [355, 200], 's': [292, 236], 'n': [360, 385]},
  'chihuahua': {'c': [345, 186], 's': [287, 216], 'n': [375, 365]},
  'korshort':  {'c': [369, 144], 's': [291, 178], 'n': [369, 355]},
  'ragdoll':   {'c': [343, 186], 's': [286, 212], 'n': [395, 353]},
  'siamese':   {'c': [350, 192], 's': [290, 215], 'n': [385, 365]},
  'british':   {'c': [357, 176], 's': [287, 211], 'n': [392, 376]},
  'hamster':   {'c': [311, 174], 's': [236, 204], 'n': [381, 374]},
  'djungarian':{'c': [338, 152], 's': [253, 182], 'n': [413, 367]},
  'lop':       {'c': [329, 137], 's': [229, 177], 'n': [394, 372]},
  'minirex':   {'c': [345, 245], 's': [285, 265], 'n': [395, 390]},
  'giraffe':   {'c': [349, 149], 's': [274, 164], 'n': [319, 299]},
  'sloth':     {'c': [332, 135], 's': [242, 190], 'n': [397, 375]},
}
s0 = open(HERE + '/../src/pet_sheets.js', encoding='utf-8').read(); i = s0.index('PET_MANIFEST = '); j = s0.index('\n', i)
M = json.loads(s0[i + 15:j].strip().rstrip(';'))
def jsobj(path, name):
    t = open(HERE + '/../src/' + path, encoding='utf-8').read(); i = t.index('const ' + name + ' = ') + len('const ' + name + ' = '); j = t.index(';\n', i)
    return json.loads(t[i:j])
FIT = jsobj('fit_meta.js', 'PET_FIT')
W2 = jsobj('walk2_meta.js', 'WALK2')
ct = open(HERE + '/../src/clip_meta.js', encoding='utf-8').read(); CL = json.loads(ct[ct.index('{'):ct.rindex('}') + 1])
BATH = {'wet', 'foam', 'scrub', 'scrub2', 'rinse', 'towel', 'dry', 'shake'}
NO_FLIP = {'jrt', 'chihuahua', 'giraffe', 'sloth'}
def gray(im):          # 흰 바탕에 얹은 회색 + 알파 → 매칭용
    a = np.asarray(im.convert('RGBA')).astype(np.float32); al = a[:, :, 3:4] / 255
    g = (a[:, :, :3] * al + 255 * (1 - al)).mean(axis=2); return g.astype(np.float32), (al[:, :, 0] * 255).astype(np.float32)
def track(d):
    A = ANC[d]; hx, hy = A['h']; w = A['w']
    sheet = Image.open(HERE + '/' + M['pets'][d]['file']).convert('RGBA'); N = sheet.crop((0, 0, 512, 512))
    x0, y0, x1, y1 = int(hx - w * 0.62), int(min(A['c'][1] - 10, hy - w * 0.62)), int(hx + w * 0.62), int(A['n'][1] - 6)
    x0, y0 = max(0, x0), max(0, y0)
    gN, aN = gray(N); T0 = np.dstack([gN[y0:y1, x0:x1], aN[y0:y1, x0:x1]]); tc = ((x0 + x1) / 2, (y0 + y1) / 2)
    def mk(scs, rots):
      temps = []
      for mir in (0, 1):
        T = T0[:, ::-1].copy() if mir else T0
        for sc in scs:
            for rot in rots:
                hT, wT = T.shape[:2]; Mx = cv2.getRotationMatrix2D((wT / 2, hT / 2), -rot, sc)
                R = np.dstack([cv2.warpAffine(T[:, :, k], Mx, (wT, hT), borderValue=255 if k == 0 else 0) for k in range(2)])
                temps.append((mir, sc, rot, cv2.resize(R, (wT // 2, hT // 2), interpolation=cv2.INTER_AREA)))
      return temps
    TN = mk((0.9, 1.0, 1.1), (-16, -8, 0, 8, 16)); TW = mk((0.8, 0.9, 1.0, 1.1, 1.2), tuple(range(-48, 49, 8)))
    def find(img, want, full=False):
        r = find1(img, want, TN, 999 if full else 70)
        if r['v'] < 0.7: r2 = find1(img, want, TW, 999 if full else 110); r = r2 if r2['v'] > r['v'] else r
        return r
    def find1(img, want, temps, PAD):     # img: 512 표시 좌표 RGBA
        g, a = gray(img); Wd, Hd = img.size[0] // 2, img.size[1] // 2; F = cv2.resize(np.dstack([g, a]), (Wd, Hd), interpolation=cv2.INTER_AREA); best = None
        hT, wT = T0.shape[:2]
        sx0, sy0 = max(0, int(x0 / 2) - PAD), max(0, int(y0 / 2) - PAD); sx1, sy1 = min(Wd, int(x1 / 2) + PAD), min(Hd, int(y1 / 2) + PAD)
        if PAD >= 999: sx0, sy0, sx1, sy1 = 0, 0, Wd, Hd
        Fw = F[sy0:sy1, sx0:sx1]
        for mir, sc, rot, R in temps:
            if (want == 'nomir' and mir) or (want == 'mir' and not mir): continue
            if R.shape[0] > Fw.shape[0] or R.shape[1] > Fw.shape[1]: continue
            r = cv2.matchTemplate(Fw, R, cv2.TM_CCOEFF_NORMED); _, v, _, loc = cv2.minMaxLoc(r)
            if best is None or v > best[0]: best = (v, loc, mir, sc, rot, R.shape)
        v, loc, mir, sc, rot, sh = best
        cx, cy = (sx0 + loc[0] + sh[1] / 2) * 2, (sy0 + loc[1] + sh[0] / 2) * 2
        return {'v': round(float(v), 3), 'dx': round(cx - tc[0], 1), 'dy': round(cy - tc[1], 1), 'r': rot, 's': sc, 'm': mir}
    out = {'o': [round(tc[0], 1), round(tc[1], 1)], 'e': {}, 'f': {}}
    ONLYW = os.environ.get('ACC_ONLYWALK') and os.path.exists('/tmp/acc_track.json')
    if ONLYW: CA = json.load(open('/tmp/acc_track.json'))[d]; out['e'], out['f'] = CA['e'], CA['f']
    if ONLYW and 'w' in CA and os.environ.get('ACC_WALK', '1') != '1': out['w'] = CA['w']
    for e, (c, r) in ([] if ONLYW else M['layout'].items()):
        cell = sheet.crop((c * 512, r * 512, c * 512 + 512, r * 512 + 512)); dx, dy = M['pets'][d]['off'].get(e, [0, 0]); sc = (FIT.get(d, {}).get('e', {}) or {}).get(e, 1)
        if sc != 1: bx = (M['pets'][d]['box'][0] + M['pets'][d]['box'][2]) / 2; by = M['pets'][d]['box'][3]; dx, dy = sc * dx + (1 - sc) * bx, sc * dy + (1 - sc) * by
        disp = Image.new('RGBA', (512, 512)); disp.alpha_composite(cell.transform((512, 512), Image.AFFINE, (1 / sc, 0, -dx / sc, 0, 1 / sc, -dy / sc), Image.BICUBIC))
        out['e'][e] = find(disp, 'nomir')
    C = None if ONLYW else CL.get(d)
    if C:
        cs = Image.open(HERE + '/' + C['img']).convert('RGBA'); cw = cs.width // C['cols']; ch = cs.height // C['rows']
        used = sorted({f for k, q in C['seq'].items() for f in q})
        bath = {f for k, q in C['seq'].items() if (k[:-1] if k.endswith('L') else k) in BATH for f in q}
        lying = {f for k, q in C['seq'].items() if k.startswith('sleep') and k != 'sleepy' for f in q}
        left = {f for k, q in C['seq'].items() if k.endswith('L') and len(k) > 1 for f in q} if d in NO_FLIP else set()
        for f in used:
            cell = cs.crop(((f % C['cols']) * cw, (f // C['cols']) * ch, (f % C['cols']) * cw + cw, (f // C['cols']) * ch + ch)).resize((512, 512), Image.LANCZOS)
            r = find(cell, 'mir' if f in left else 'nomir'); r['bath'] = f in bath; r['lie'] = f in lying; out['f'][f] = r
    C0 = CL.get(d)
    if C0 and 'eat2' in C0['seq'] and d in SIDE:
        cs = Image.open(HERE + '/' + C0['img']).convert('RGBA'); cw = cs.width // C0['cols']
        def cell512(f): return cs.crop(((f % C0['cols']) * cw, (f // C0['cols']) * cw, (f % C0['cols']) * cw + cw, (f // C0['cols']) * cw + cw)).resize((512, 512), Image.LANCZOS)
        SA = SIDE[d]; ref = C0['seq']['eat2'][0]; w = ANC[d]['w']
        sx0, sy0, sx1, sy1 = int(min(SA['s'][0], SA['c'][0] - w * 0.55)), int(SA['c'][1] - 14), int(max(SA['n'][0], SA['c'][0]) + w * 0.5), int(SA['n'][1] - 4)
        sx0, sy0, sx1, sy1 = max(0, sx0), max(0, sy0), min(512, sx1), min(512, sy1)
        gR, aR = gray(cell512(ref)); TS = np.dstack([gR[sy0:sy1, sx0:sx1], aR[sy0:sy1, sx0:sx1]]); so = ((sx0 + sx1) / 2, (sy0 + sy1) / 2)
        def mkS(scs, rots):
            L = []
            for sc in scs:
                for rot in rots:
                    h1, w1 = TS.shape[:2]; Mx = cv2.getRotationMatrix2D((w1 / 2, h1 / 2), -rot, sc)
                    R = np.dstack([cv2.warpAffine(TS[:, :, q], Mx, (w1, h1), borderValue=255 if q == 0 else 0) for q in range(2)])
                    L.append((sc, rot, cv2.resize(R, (w1 // 2, h1 // 2), interpolation=cv2.INTER_AREA)))
            return L
        SN = mkS((0.9, 1.0, 1.1), (-16, -8, 0, 8, 16)); SW = mkS((0.85, 0.95, 1.05, 1.15), tuple(range(-40, 41, 8)))
        def mS(img, L, PAD):
            g, a = gray(img); F = cv2.resize(np.dstack([g, a]), (256, 256), interpolation=cv2.INTER_AREA)
            qx0, qy0 = max(0, sx0 // 2 - PAD), max(0, sy0 // 2 - PAD); qx1, qy1 = min(256, sx1 // 2 + PAD), min(256, sy1 // 2 + PAD); Fw = F[qy0:qy1, qx0:qx1]; best = None
            for sc, rot, R in L:
                if R.shape[0] > Fw.shape[0] or R.shape[1] > Fw.shape[1]: continue
                r = cv2.matchTemplate(Fw, R, cv2.TM_CCOEFF_NORMED); _, v, _, loc = cv2.minMaxLoc(r)
                if best is None or v > best[0]: best = (v, loc, sc, rot, R.shape)
            v, loc, sc, rot, sh = best; return {'v': round(float(v), 3), 'dx': round((qx0 + loc[0] + sh[1] / 2) * 2 - so[0], 1), 'dy': round((qy0 + loc[1] + sh[0] / 2) * 2 - so[1], 1), 'r': rot, 's': sc, 'm': 0}
        sides = sorted({f for k in ('eat2', 'drink2', 'sleep', 'lie2', 'wake2') for f in C0['seq'].get(k, [])})
        out['sd'] = {'o': [round(so[0], 1), round(so[1], 1)], 'f': {}}
        for f in sides:
            im = cell512(f); r = mS(im, SN, 60)
            if r['v'] < 0.8: r2 = mS(im, SW, 80); r = r2 if r2['v'] > r['v'] + 0.03 else r
            out['sd']['f'][f] = r
    W = W2.get(d)
    if W and os.environ.get('ACC_WALK', '1') == '1':          # 산책(공원) 그림: 칸을 방 그림과 같은 크기로 키워서 같은 방법으로 머리를 찾음
        ws = Image.open(HERE + '/' + W['img']).convert('RGBA'); Cc, m = W['cell'], W['m']; box = M['pets'][d]['box']; fk = (box[3] - box[1]) / W['fh']
        out['w'] = {'k': round(fk, 4), 'f': []}
        bigs = []
        for k in range(36):
            cell = ws.crop((m + (k % 6) * Cc, m + (k // 6) * Cc, m + (k % 6) * Cc + Cc, m + (k // 6) * Cc + Cc)); bigs.append(cell.resize((round(Cc * fk), round(Cc * fk)), Image.LANCZOS))
        t0 = find(bigs[0], 'nomir', True); out['w']['f'].append(t0)
        # 2단계: 공원 첫 칸의 머리를 새 본으로 (같은 그림체끼리 비교) → 첫 칸 자리 근처에서만 찾음 → 두 변환을 합침
        c0 = (tc[0] + t0['dx'], tc[1] + t0['dy']); hT, wT = T0.shape[:2]
        g0, a0 = gray(bigs[0]); B0 = np.dstack([g0, a0])
        bx0, by0 = int(c0[0] - wT / 2), int(c0[1] - hT / 2); T1 = B0[max(0, by0):by0 + hT, max(0, bx0):bx0 + wT]
        def mk1(scs, rots):
            L = []
            for sc in scs:
                for rot in rots:
                    h1, w1 = T1.shape[:2]; Mx = cv2.getRotationMatrix2D((w1 / 2, h1 / 2), -rot, sc)
                    R = np.dstack([cv2.warpAffine(T1[:, :, q], Mx, (w1, h1), borderValue=255 if q == 0 else 0) for q in range(2)])
                    L.append((sc, rot, cv2.resize(R, (w1 // 2, h1 // 2), interpolation=cv2.INTER_AREA)))
            return L
        TA = mk1((0.9, 1.0, 1.1), (-16, -8, 0, 8, 16)); TB = mk1((0.85, 0.95, 1.05, 1.15), tuple(range(-32, 33, 8)))
        def m1(img, L, PAD):
            g, a = gray(img); Wd, Hd = img.size[0] // 2, img.size[1] // 2; F = cv2.resize(np.dstack([g, a]), (Wd, Hd), interpolation=cv2.INTER_AREA)
            sx0, sy0 = max(0, int((c0[0] - wT / 2) / 2) - PAD), max(0, int((c0[1] - hT / 2) / 2) - PAD); sx1, sy1 = min(Wd, int((c0[0] + wT / 2) / 2) + PAD), min(Hd, int((c0[1] + hT / 2) / 2) + PAD)
            Fw = F[sy0:sy1, sx0:sx1]; best = None
            for sc, rot, R in L:
                if R.shape[0] > Fw.shape[0] or R.shape[1] > Fw.shape[1]: continue
                r = cv2.matchTemplate(Fw, R, cv2.TM_CCOEFF_NORMED); _, v, _, loc = cv2.minMaxLoc(r)
                if best is None or v > best[0]: best = (v, loc, sc, rot, R.shape)
            v, loc, sc, rot, sh = best; return v, ((sx0 + loc[0] + sh[1] / 2) * 2, (sy0 + loc[1] + sh[0] / 2) * 2), sc, rot
        for k in range(1, 36):
            v, ck, sc, rot = m1(bigs[k], TA, 50)
            if v < 0.75: v2 = m1(bigs[k], TB, 60); v, ck, sc, rot = v2 if v2[0] > v + 0.06 else (v, ck, sc, rot)      # 크게 기운 자세는 확실히 더 맞을 때만
            out['w']['f'].append({'v': round(float(v), 3), 'dx': round(ck[0] - tc[0], 1), 'dy': round(ck[1] - tc[1], 1), 'r': t0['r'] + rot, 's': round(t0['s'] * sc, 3), 'm': 0})
    return out
TR = json.load(open('/tmp/acc_track.json')) if os.path.exists('/tmp/acc_track.json') and not os.environ.get('ACC_RETRACK') else {d: track(d) for d in ANC}
json.dump(TR, open('/tmp/acc_track.json', 'w'))
anc = {d: {'c': A['c'], 's': A['s'], 'n': A['n'], 'w': A['w'], 'o': TR[d]['o']} for d, A in ANC.items()}
WMIN = {}; WOFF = {d: (31, 32, 33, 34) for d in W2}      # 공원 빙글(뒤·왼쪽 모습)은 잠깐 숨김
BANDY = {'lop': 0.34}
def bandLine(im, c, w, k=0.2):      # 158단계: 머리띠 = 정수리 조금 아래 줄에서 머리 윤곽의 양 끝 (그 줄 너비 · 가운데)
    al = np.asarray(im)[:, :, 3] > 90; y = int(min(511, c[1] + w * k)); x0 = int(c[0])
    if not al[y, x0]:
        xs = np.where(al[y])[0]; x0 = int(xs[np.argmin(abs(xs - x0))]) if len(xs) else x0
    L = R = x0
    while L > 0 and al[y, L - 1]: L -= 1
    while R < 511 and al[y, R + 1]: R += 1
    wd = min(R - L, w * 1.25); cx = (L + R) / 2 if R - L <= w * 1.25 else c[0]
    return [round(cx, 1), y, round(wd, 1)]
OVR = {'golden': {16: [-25, 8, 14, 1.0, 0]}, 'greyhound': {4: [40, 263, -5, 0.95, 0]},
       'minirex': {16: [-8, 26, 14, 1.0, 0]}, 'djungarian': {26: [-5.5, 25, 10, 1.0, 0]}}
for f in (69, 70, 71): OVR.setdefault('sloth', {})[f] = 'copy:68'      # 눈으로 맞춘 칸 (자동 맞춤이 빗나간 갸웃·잠)
q = lambda t: [t['dx'], t['dy'], t['r'], t['s'], t['m']]
for d in anc:
    anc[d]['e'] = {e: q(t) for e, t in TR[d]['e'].items()}
    anc[d]['f'] = {f: (0 if (t.get('bath') or t['v'] < 0.45) else q(t)) for f, t in TR[d]['f'].items()}
    for f, v in OVR.get(d, {}).items(): anc[d]['f'][str(f)] = anc[d]['f'][v[5:]] if isinstance(v, str) else v
    # 기운 없는 얼굴(고개 숙임): 맞춤이 미덥지 않으면 그림 정보(neckL − neck)만큼 머리를 옮김
    t = TR[d]['e'].get('lonely'); pm = M['pets'][d]
    if t and (t['v'] < 0.7 or abs(t['r']) >= 32 or abs(t['dy']) > 90) and pm.get('neckL'): anc[d]['e']['lonely'] = [pm['neckL'][0] - pm['neck'][0], pm['neckL'][1] - pm['neck'][1], 0, 1.0, 0]
    anc[d]['b'] = bandLine(Image.open(HERE + '/' + M['pets'][d]['file']).convert('RGBA').crop((0, 0, 512, 512)), ANC[d]['c'], ANC[d]['w'], BANDY.get(d, 0.2))
    if 'sd' in TR[d]:
        anc[d]['sd'] = dict(SIDE[d], o=TR[d]['sd']['o'])
        C0 = CL[d]; cs = Image.open(HERE + '/' + C0['img']).convert('RGBA'); cw = cs.width // C0['cols']; f = C0['seq']['eat2'][0]
        anc[d]['sd']['b'] = bandLine(cs.crop(((f % C0['cols']) * cw, (f // C0['cols']) * cw, (f % C0['cols']) * cw + cw, (f // C0['cols']) * cw + cw)).resize((512, 512), Image.LANCZOS), SIDE[d]['c'], ANC[d]['w'])
        for f, t in TR[d]['sd']['f'].items(): anc[d]['f'][str(f)] = 0 if t['v'] < 0.45 else q(t) + [1]      # 끝의 1 = 옆모습 기준점 사용
    if 'w' in TR[d]: anc[d]['wk'] = {'k': TR[d]['w']['k'], 'f': [(0 if t['v'] < WMIN.get(d, 0.56) or (k == 5 and t['v'] < 0.75) or k in WOFF.get(d, ()) else q(t)) for k, t in enumerate(TR[d]['w']['f'])]}
# 160단계: 머리띠 맞춤 (LingoPet_Headband_Fits_18.json, 머리 모양 7가지 그림 × 정면·옆모습) — 보통 표정 칸(idle)과 돌봄 12칸의 머리띠 양 끝 접점
#   · 돌봄 칸(옆모습)의 머리 움직임도 이 접점으로: 첫 칸(eat-1) 머리띠 줄 → 그 칸 머리띠 줄 (닮음 변환) → 모자·리본도 같이 따라감
BF_SRC = '/home/claude/band_src/'; BART = {}
if os.path.exists(BF_SRC + 'fits.json'):
    BJ = json.load(open(BF_SRC + 'fits.json')); TCL, TCR = BJ['tileContacts']['left'], BJ['tileContacts']['right']
    BID = {'maltese': 'maltese', 'italian_greyhound': 'greyhound', 'shih_tzu': 'shihtzu', 'pomeranian': 'pom', 'golden_retriever': 'golden', 'yorkshire_terrier': 'yorkie', 'jack_russell': 'jrt', 'chihuahua': 'chihuahua', 'orange_tabby': 'korshort', 'blue_cat': 'british', 'siamese': 'siamese', 'ragdoll': 'ragdoll', 'white_rabbit': 'minirex', 'lop_rabbit': 'lop', 'golden_hamster': 'hamster', 'dwarf_hamster': 'djungarian', 'giraffe': 'giraffe', 'sloth': 'sloth'}
    atl = Image.open(BF_SRC + 'atlas.png').convert('RGBA'); os.makedirs(HERE + '/acc/bf', exist_ok=True)
    for row, its in BJ['atlasRects'].items():
        for it, vv in its.items():
            for view, (x, y, w, h) in vv.items():
                t = atl.crop((x, y, x + w, y + h)); bb = t.getbbox(); nm = f'acc/bf/{row}-{it}-{view}.webp'
                t.crop(bb).save(HERE + '/' + nm, 'WEBP', quality=90, method=6)
                BART.setdefault(row, {}).setdefault(it, {})[view] = {'img': nm, 'b': [bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]]}
    BART['tc'] = [[TCL['x'], TCL['y']], [TCR['x'], TCR['y']]]
    NM = ['eat-1', 'eat-2', 'eat-3', 'eat-4', 'drink-1', 'drink-2', 'drink-3', 'drink-4', 'sleep-1', 'sleep-2', 'sleep-3', 'sleep-4']
    P = lambda f: [f['leftPx']['x'], f['leftPx']['y'], f['rightPx']['x'], f['rightPx']['y']]
    for bk, br in BJ['breeds'].items():
        d = BID[bk]
        if d not in anc: continue
        bf = {'row': br['artRow'], 'fr': P(br['frames']['idle'])}
        C0 = CL[d]
        if 'c2t' in C0 and 'sd' in anc[d]:
            k0, ox, oy = C0['c2t']; n0 = C0['seq']['eat2'][0]
            T = lambda v: [round(k0 * v[0] + ox, 1), round(k0 * v[1] + oy, 1), round(k0 * v[2] + ox, 1), round(k0 * v[3] + oy, 1)]
            ln = [T(P(br['frames'][n])) for n in NM]; bf['sd'] = ln[0]
            LF = C0.get('lift2') or {}
            def lifted(q, nm):      # 161단계: 고개를 들어 올린 칸이면 접점도 같은 만큼 위로
                if nm not in LF: return q
                x0, x1, up = LF[nm]; f = lambda x: up * (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - x0) / max(1, x1 - x0))))
                return [q[0], round(q[1] - f(q[0]), 1), q[2], round(q[3] - f(q[2]), 1)]
            ln = [lifted(L, NM[k].split('-')[0]) if NM[k].split('-')[-1] in ('2', '3') and NM[k].split('-')[0] in ('eat', 'drink') else L for k, L in enumerate(ln)]
            SA, w = SIDE[d], ANC[d]['w']
            sx0, sy0 = max(0, min(SA['s'][0], SA['c'][0] - w * 0.55)), max(0, SA['c'][1] - 14); sx1, sy1 = min(512, max(SA['n'][0], SA['c'][0]) + w * 0.5), min(512, SA['n'][1] - 4)
            o = [round((sx0 + sx1) / 2, 1), round((sy0 + sy1) / 2, 1)]; anc[d]['sd']['o'] = o
            L0 = np.array(ln[0][:2]); v0 = np.array(ln[0][2:]) - L0; a0 = np.arctan2(v0[1], v0[0])
            for k, L in enumerate(ln):
                L1 = np.array(L[:2]); v1 = np.array(L[2:]) - L1; sc = float(np.hypot(*v1) / np.hypot(*v0)); r = float(np.arctan2(v1[1], v1[0]) - a0)
                Rm = np.array([[np.cos(r), -np.sin(r)], [np.sin(r), np.cos(r)]]); To = L1 + sc * Rm @ (np.array(o) - L0)
                anc[d]['f'][str(n0 + k)] = [round(float(To[0] - o[0]), 1), round(float(To[1] - o[1]), 1), round(float(np.degrees(r)), 1), round(sc, 3), 0, 1]
        anc[d]['bf'] = bf
anc['maltese']['adj'] = {'fruit-mandarin': [0, 16], 'fruit-apple': [0, 10], 'fruit-avocado': [0, 8]}      # 말티즈: 과일이 머리털 위에 살짝 묻히게
open(HERE + '/../src/acc_meta.js', 'w', encoding='utf-8').write('  /* make_acc.py: 강아지 액세서리 26종 그림·기준점 (accessories.json) + 견종별 정수리·옆머리·턱 밑 (보통 표정 칸, 512 좌표) */\n  const ACC_META = ' + json.dumps(items, ensure_ascii=False) + ';\n  const ACC_ANCHOR = ' + json.dumps(anc) + ';\n  const ACC_BANDART = ' + json.dumps(BART) + ';\n')
for d in TR:
    e = TR[d]['e']; fv = sorted(v['v'] for v in TR[d]['f'].values())
    print(d, {k: (v['v'], v['dx'], v['dy'], v['r']) for k, v in e.items()}, 'frames', len(fv), 'min', fv[:3] if fv else '', 'median', fv[len(fv)//2] if fv else '')

# 166단계: 정면 머리띠·모자·핀 자리를 방 그림에서 다시 찾음 (acc_meta.js의 ACC_ANCHOR를 고침)
import runpy; runpy.run_path(HERE + '/fit_heads.py', run_name='__main__')
