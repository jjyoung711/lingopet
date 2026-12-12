"""Keeps every picture of a pet the same size as its idle ("normal") picture.
 · expression cells: scale so that the face (template match) and the whole outline agree with the idle picture
 · eating / drinking frames: scale so that the face is as big as the idle face, then the shift that lays frame 1 over the idle picture
→ src/fit_meta.js  PET_FIT = { pet: { e: { expr: scale }, a: { s, eat: [dx, dy], drink: [dx, dy] } } }   (X = s·u + dx in 512-px cell units)"""
import numpy as np, json, os, cv2
from PIL import Image
from scipy.signal import fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); s_ = open(HERE + '/app.js').read(); i = s_.find('PET_MANIFEST = '); j = s_.find(';\n', i); M = json.loads(s_[i + len('PET_MANIFEST = '):j])
t = open(HERE + '/../src/act_meta.js').read(); AM = json.loads(t[t.index('{'):t.rindex('}') + 1]); L = M['layout']; D = 2
def gray(rgba):
    a = rgba[..., 3:4].astype(np.float32) / 255; rgb = rgba[..., :3].astype(np.float32) * a + 128 * (1 - a); return cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
def match(tmpl, mov, scales):
    best = (-1, 1, 0, 0)
    for sc in scales:
        F = cv2.resize(mov, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_LINEAR)
        if F.shape[0] < tmpl.shape[0] or F.shape[1] < tmpl.shape[1]: continue
        r = cv2.matchTemplate(F, tmpl, cv2.TM_CCOEFF_NORMED); _, mx, _, loc = cv2.minMaxLoc(r)
        if mx > best[0]: best = (float(mx), float(sc), loc[0], loc[1])
    return best
def small(mask, sc):
    im = Image.fromarray((mask * 255).astype(np.uint8)); return np.array(im.resize((max(4, round(mask.shape[1] * sc)), max(4, round(mask.shape[0] * sc))), Image.BILINEAR)) > 127
def whole(ref, wgt, mov, base, lo, hi):
    R = ref.astype(np.float32); RW = R * wgt; sumw = RW.sum(); best = (-1, 1)
    def run(scales):
        nonlocal best
        for sc in scales:
            m = small(mov, sc * base / D).astype(np.float32); k = m[::-1, ::-1]; score = fftconvolve(RW, k, mode='full') / (sumw + m.sum() - fftconvolve(R, k, mode='full') + 1e-6)
            if score.max() > best[0]: best = (float(score.max()), float(sc))
    run(np.linspace(lo, hi, 13)); c = best[1]; st = (hi - lo) / 12; run(np.linspace(c - st, c + st, 9)); return best[1] * base
out = {}
for pid, m in M['pets'].items():
    sh = np.array(Image.open(HERE + '/' + m['file']).convert('RGBA')); cw = sh.shape[1] // 3; kk = 512 / cw
    cell = lambda e: sh[L[e][1] * cw:(L[e][1] + 1) * cw, L[e][0] * cw:(L[e][0] + 1) * cw]
    hx, hy, hs = [v / kk for v in m['head']]; x0, y0, x1, y1 = max(0, int(hx - 0.56 * hs)), max(0, int(hy - 0.5 * hs)), int(hx + 0.56 * hs), int(hy + 0.48 * hs)
    tm = lambda e: gray(cell(e))[y0:y1, x0:x1]; T = tm('normal')
    ref = small(cell('normal')[..., 3] > 100, kk / D); yy, xx = np.mgrid[0:ref.shape[0], 0:ref.shape[1]]
    wgt = np.where(((xx - m['head'][0] / D) / (m['head'][2] / D * 0.62)) ** 2 + ((yy - m['head'][1] / D) / (m['head'][2] / D * 0.6)) ** 2 <= 1, 3.0, 1.0).astype(np.float32)
    o = {'e': {}}; note = []
    for e in L:
        if e == 'normal': continue
        sc, sf, _, _ = match(T, gray(cell(e)), np.linspace(0.86, 1.16, 31)); sw = whole(ref, wgt, cell(e)[..., 3] > 100, kk, 0.9, 1.1)
        s = float(np.sqrt(sf * sw)) if sc >= 0.7 else sw                 # face and whole body: meet in the middle; face not found reliably → body only
        s = min(1.06, max(0.92, s))
        if abs(s - 1) >= 0.012: o['e'][e] = round(s, 3)
        note.append(f'{e}:{sf:.2f}/{sw:.2f}({sc:.2f})→{s:.3f}')
    if pid in AM:
        at = np.array(Image.open(HERE + f'/acts/{pid}.webp').convert('RGBA')); a = {}; bx0, by0, bx1, by1 = m['box']
        def face_tm(e, rx, r0, r1): g = gray(cell(e)); xa, ya = max(0, int(hx - rx * hs)), max(0, int(hy - r0 * hs)); return g[ya:int(hy + r1 * hs), xa:int(hx + rx * hs)], xa, ya
        for key, r in (('eat', 2), ('drink', 3)):
            A = AM[pid][key]; rec = {}; info = {}
            for f, e in ((0, 'normal'), (3, 'happy')):                     # the first frame is compared with the idle face, the last (smiling) frame with the idle smiling face
                fr = at[r * 256:(r + 1) * 256, f * 256:(f + 1) * 256]; G = gray(fr); est = []
                for (rx, r0, r1) in ((0.56, 0.5, 0.48), (0.4, 0.28, 0.4), (0.7, 0.62, 0.55)):     # three face windows; the middle value is used
                    c, sc, _, _ = match(face_tm(e, rx, r0, r1)[0], G, np.linspace(1.5, 2.7, 61) / kk); est.append((sc * kk, c))
                pb = (fr[..., 3] > 100).copy(); pb[max(0, A['bowl'][1] - 2):, A['bowl'][0] - 2:] = False
                refe = ref if e == 'normal' else small(cell(e)[..., 3] > 100, kk / D)
                info[f] = {'S': float(np.median([v for v, _ in est])), 'c': max(c2 for _, c2 in est), 'W': whole(refe, wgt, pb, 1.0, 1.6, 2.6), 'G': G, 'fr': fr, 'e': e, 'est': est}
            if info[0]['c'] < 0.6 and info[3]['c'] >= 0.7: info[0]['S'] = info[3]['S'] * info[0]['W'] / info[3]['W']; info[0]['from3'] = True      # face not found reliably in frame 1 → size taken from the last frame
            for f in (0, 3):
                I = info[f]; S = float(min(1.06 * I['W'], max(0.9 * I['W'], I['S'])))     # the face decides, but the body may not end up more than 10 % smaller / 6 % bigger than the idle body
                Tm, xa, ya = face_tm(I['e'], 0.56, 0.5, 0.48); c, _, x, y = match(Tm, I['G'], [S / kk])
                pm = (I['fr'][..., 3] > 100).copy(); pm[:, A['bowl'][0] - 2:] = False; ys = np.where(pm.any(axis=1))[0]; xs = np.where(pm.any(axis=0))[0]; floor = int(ys.max()) + 1
                feet = by1 - S * floor; ctr = (bx0 + bx1) / 2 - S * (xs.min() + xs.max()) / 2
                dx, dy = ((xa - x) * kk, (ya - y) * kk) if c >= 0.5 else (ctr, feet)
                dy = min(feet + 12, max(feet - 36, dy))                    # the face stays where it was; the feet may leave the floor line only a little
                rec['s' + str(f)] = round(S, 4); rec['d' + str(f)] = [round(dx), round(dy)]
                note.append(f"{key}{f}: {' '.join(f'{v:.2f}({c2:.2f})' for v, c2 in I['est'])} face {I['S']:.2f}{'*' if I.get('from3') else ''} body {I['W']:.2f} → {S:.3f}, place({c:.2f})")
            a[key] = rec
        o['a'] = a
    out[pid] = o; print(pid, json.dumps(o), '\n   ', ' | '.join(note), flush=True)
open(HERE + '/../src/fit_meta.js', 'w').write('  /* 그림끼리 크기 맞춤값 (build/make_fit.py가 만듦). e = 표정 칸에 곱할 배율 · a = 먹기·마시기 프레임을 보통 그림 위에 겹치는 배율 s와 이동 [dx, dy] (512px 칸 기준) */\n  const PET_FIT = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print('DONE_FIT')
