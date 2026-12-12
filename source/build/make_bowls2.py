"""159단계: 빈 식기 PNG (empty_pet_bowls_all_styles.zip) → 방 가구 그림 교체 + 칸마다 안쪽 테두리 마스크
   · 그림: 투명 여백을 잘라 bowl2/<키>.webp
   · 칸(f 밥 · w 물): 안쪽 벽 고리(윤곽선으로 둘러싸인 매끈한 면)를 찾아 구멍을 채운 것 = 입구 전체(안쪽 벽 + 바닥). 하트 그릇은 하트 모양 그대로
   · front: 칸 입구보다 앞(아래)에 있는 그릇 몸통 = 펫 입 위로 덮는 앞 테두리 · m: 입이 닿을 곳
   · 햄스터 급수기: 유리통 안쪽(수위) · 노즐 끝
   결과 src/bowl2_meta.js — 좌표는 잘라 낸 그림 상자 비율(0~1)"""
import json, os, numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = '/home/claude/bowls_src/'; OUT = HERE + '/bowl2/'
os.makedirs(OUT, exist_ok=True)
J = json.load(open(SRC + 'empty_bowls.json'))
TH = {t['id']: {a['animal']: a for a in t['assets']} for t in J['themes']}
SB = {}
for a in J['storybook'][0]['assets']: SB.setdefault(a['style'], {})[a['animal']] = a
PRE = {'dog': 'dog', 'cat': 'cat', 'hamster': 'ham', 'rabbit': 'rab'}
STY = {'2': 'classic_royal', '3': 'princess', '4': 'space', 'modern': 'modern_city', 'gothic': 'gothic', 'dancheong': 'hanok_palace', 'baroque': 'baroque', 'cozy_cabin': 'cozy_cabin', 'pure_white': 'pure_white', 'brick_pop': 'brick_pop', 'jungle_haven': 'jungle_haven'}
MAP = {}      # 가구 ID → (키, 파일, 밥 쪽, 물 쪽)
for sp, pre in PRE.items():
    line = 'bowl' if sp == 'hamster' else 'bowls'
    a = SB['natural'][sp]; MAP[f'{pre}.{line}.1'] = (f'sb-natural-{sp}', a.get('file') or a['foodFile'], a.get('food', 'one'), a.get('water'))
    for k, th in STY.items():
        a = TH[th][sp]; MAP[f'{pre}.{line}.{k}'] = (f'{th}-{sp}', a['file'], a['food'], a['water'])
for i, st in enumerate(['natural', 'antique', 'princess', 'space']): MAP[f'ham.bottle.{i + 1}'] = (f'sb-{st}-bottle', SB[st]['hamster']['waterBottleFile'], None, 'bottle')
FIX = {'space-dog:f': (181, 276, 60, 27), 'space-dog:w': (333, 276, 60, 27), 'baroque-dog:f': (160, 194, 70, 31), 'sb-natural-cat:f': (162, 256, 72, 33),
       'classic_royal-cat:w': (358, 223, 74, 29), 'classic_royal-cat:f': (165, 223, 75, 29), 'space-cat:f': (163, 250, 77, 35), 'space-cat:w': (345, 250, 74, 35), 'modern_city-cat:w': (350, 210, 80, 30),
       'baroque-cat:w': (350, 184, 78, 31), 'space-hamster:f': (190, 250, 68, 36), 'space-hamster:w': (343, 250, 68, 36), 'pure_white-hamster:f': (157, 202, 80, 34),
       'space-rabbit:f': (187, 282, 66, 34), 'space-rabbit:w': (341, 282, 70, 34), 'pure_white-rabbit:w': (360, 205, 80, 32)}
GLASS = {'natural': (194, 140, 281, 270, 22), 'antique': (198, 188, 284, 258, 12), 'princess': (200, 184, 282, 254, 12), 'space': (222, 186, 298, 262, 34)}      # 유리통 안 (x0, y0, x1, y1, 모서리)
FIX_OLD = {}      # 자동으로 못 찾은 칸: '키:f|w' → (cx, cy, rx, ry) 512 칸
TIP = {'natural': (206, 333), 'antique': (209, 336), 'princess': (206, 340), 'space': (229, 330)}      # 노즐 끝 (512 칸, 눈으로 맞춤)
def openings(rgba):
    im = rgba.astype(np.float32); a = im[..., 3] > 200
    rgb = cv2.bilateralFilter(rgba[..., :3].copy(), 7, 30, 7)
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
    g = np.sqrt((cv2.Sobel(lab, cv2.CV_32F, 1, 0, ksize=3) ** 2 + cv2.Sobel(lab, cv2.CV_32F, 0, 1, ksize=3) ** 2).sum(2))
    edge = ndimage.binary_dilation((g > np.percentile(g[a], 72)) | ~a, iterations=1)
    lb, n = ndimage.label(~edge); ys, xs = np.where(a); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); W, H = x1 - x0, y1 - y0
    C = []
    for i in range(1, n + 1):
        m = lb == i; s = m.sum()
        if s < W * H * 0.02: continue
        yy, xx = np.where(m)
        if yy.min() <= y0 + 1 or xx.min() <= x0 + 1 or xx.max() >= x1 - 1 or yy.mean() > y0 + H * 0.62: continue
        f = ndimage.binary_fill_holes(m)
        if f.sum() < s * 1.15: f = ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=4))      # 고리가 살짝 끊긴 경우
        hole = f.sum() / s - 1; fy, fx = np.where(f)
        hull = cv2.convexHull(np.stack([fx, fy], 1).astype(np.int32)); sol = f.sum() / max(1, cv2.contourArea(hull))
        C.append({'m': f, 'ring': hole > 0.15, 'hole': hole, 'sol': sol, 's': f.sum(), 'top': fy.min(), 'cx': fx.mean(), 'cy': fy.mean(), 'w': fx.max() - fx.min(), 'h': fy.max() - fy.min()})
    # 다른 후보의 가운데를 품은 것(받침 판 등)은 뺌
    C = [c for c in C if not any(o is not c and c['m'][int(o['cy']), int(o['cx'])] for o in C)]
    return C, (x0, y0, x1, y1)
def poly(m, bx, by, bw, bh, eps=1.2):
    cs, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea)
    c = cv2.approxPolyDP(c, eps, True)[:, 0, :]
    return [[round((x - bx) / bw, 4), round((y - by) / bh, 4)] for x, y in c]
META, REP = {}, []
for fid, (key, file, fs, ws) in MAP.items():
    if key in META: META[key]['ids'].append(fid); continue
    rgba = np.asarray(Image.open(SRC + file).convert('RGBA')).copy(); a = rgba[..., 3] > 8
    ys, xs = np.where(a); bx, by, ex, ey = max(0, xs.min() - 2), max(0, ys.min() - 2), min(512, xs.max() + 3), min(512, ys.max() + 3); bw, bh = ex - bx, ey - by
    _im = Image.fromarray(rgba[by:ey, bx:ex]); _k = min(1, 340 / max(_im.size)); _im = _im.resize((round(_im.width * _k), round(_im.height * _k)), Image.LANCZOS) if _k < 1 else _im
    _im.save(OUT + key + '.webp', 'WEBP', quality=88, method=6, alpha_quality=100)      # 방에서는 폭 100px 안팎 → 340px면 충분
    o = {'img': f'bowl2/{key}.webp', 'vb': [int(bw), int(bh)], 'ids': [fid]}
    nb = lambda x, y: [round((x - bx) / bw, 4), round((y - by) / bh, 4)]
    if ws == 'bottle':
        st = key.split('-')[1]; im = rgba.astype(np.float32) / 255; mx = im[..., :3].max(2); mn = im[..., :3].min(2); sat = (mx - mn) / np.maximum(mx, 1e-3)
        glass = (rgba[..., 3] > 120) & (sat < 0.1) & (mx > 0.5) & (mx < 0.93)
        glass[TIP[st][1] - 60:, :] = False
        lb, n = ndimage.label(ndimage.binary_opening(glass, iterations=2)); sz = ndimage.sum(glass, lb, range(1, n + 1)); g = lb == (int(np.argmax(sz)) + 1)
        x0g, y0g, x1g, y1g, rr = GLASS[st]; gm = np.zeros((512, 512), np.uint8); cv2.rectangle(gm, (x0g + rr, y0g), (x1g - rr, y1g), 1, -1); cv2.rectangle(gm, (x0g, y0g + rr), (x1g, y1g - rr), 1, -1)
        for cx_, cy_ in ((x0g + rr, y0g + rr), (x1g - rr, y0g + rr), (x0g + rr, y1g - rr), (x1g - rr, y1g - rr)): cv2.circle(gm, (cx_, cy_), rr, 1, -1)
        g = gm.astype(bool) & (rgba[..., 3] > 60); gy, gx = np.where(g)
        o['bottle'] = {'p': poly(g, bx, by, bw, bh), 'b': nb(gx.min(), gy.min()) + nb(gx.max(), gy.max()), 'tip': nb(*TIP[st])}
        META[key] = o; REP.append((key, file, o)); continue
    C, bb = openings(rgba); X0, Y0, X1, Y1 = bb
    if fs == 'one':
        R = [c for c in C if c['ring'] and c['sol'] > 0.8]; pick = {'f': max(R or C, key=lambda c: c['s'])}
    else:
        L = [c for c in C if c['cx'] < (X0 + X1) / 2]; R = [c for c in C if c['cx'] >= (X0 + X1) / 2]
        def best(S):
            R = [c for c in S if c['ring'] and c['sol'] > 0.8 and c['h'] < c['w'] * 0.95]
            if R: return max(R, key=lambda c: c['s'])
            return min(S, key=lambda c: c['top']) if S else None
        side = {'left': best(L), 'right': best(R)}; pick = {'f': side[fs], 'w': side[ws]}
    # 입구 = 타원: 너비·위쪽 = 안쪽 벽(초승달)의 좌우 끝·꼭대기 · 아래쪽 = 앞 테두리 안쪽 선(세로로 가장 센 경계)
    gray = cv2.GaussianBlur(cv2.cvtColor(rgba[..., :3].copy(), cv2.COLOR_RGB2GRAY).astype(np.float32), (3, 3), 0); gyy = cv2.Sobel(gray, cv2.CV_32F, 0, 1, ksize=3)
    def ellipse_of(c, key):
        if key in FIX: ex, ey, rx, ry = FIX[key]
        else:
            yy, xx = np.where(c['m']); cx = (xx.min() + xx.max()) / 2; rx = (xx.max() - xx.min()) / 2 * 0.97; top = yy.min(); ry = rx * 0.45
            lo, hi = int(top + ry * 1.5), int(min(511, top + ry * 2.9)); band = np.abs(gyy[lo:hi, int(cx - rx * 0.3):int(cx + rx * 0.3)]).mean(1)
            bot = lo + int(np.argmax(band)) if len(band) else top + ry * 2; ry = max(rx * 0.32, min(rx * 0.62, (bot - top) / 2)); ex, ey = cx, top + ry
        m = np.zeros((512, 512), np.uint8); cv2.ellipse(m, (int(round(ex)), int(round(ey))), (int(round(rx)), int(round(ry))), 0, 0, 360, 1, -1)
        return m.astype(bool) & (rgba[..., 3] > 60)
    for k in list(pick):
        fk = f'{key}:{k}'
        if pick[k] is None and fk not in FIX: continue
        pick[k] = dict(pick[k] or {}, m=ellipse_of(pick[k], fk))
    front = np.zeros_like(a)
    for k, c in pick.items():
        if c is None: continue
        m = c['m']; yy, xx = np.where(m); x0, x1, y0, y1 = xx.min(), xx.max(), yy.min(), yy.max()
        cx, cy = xx.mean(), yy.mean()
        o[k] = {'p': poly(m, bx, by, bw, bh), 'b': nb(x0, y0) + nb(x1, y1), 'c': nb(cx, cy), 'm': nb(cx, cy + (y1 - cy) * 0.35)}
        for x in range(max(0, x0 - 4), min(512, x1 + 5)):
            col = np.where(m[:, x])[0]; yb = col.max() if len(col) else y1 - (y1 - y0) * 0.15
            front[int(yb) + 1:, x] = True
    front &= rgba[..., 3] > 60
    for k in ('f', 'w'):
        if k in pick and pick[k] is not None: front &= ~pick[k]['m']
    front = ndimage.binary_opening(front, iterations=1)
    cs, _ = cv2.findContours(front.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    o['front'] = [[[round((x - bx) / bw, 4), round((y - by) / bh, 4)] for x, y in cv2.approxPolyDP(c, 1.0, True)[:, 0, :]] for c in cs if cv2.contourArea(c) > 80]
    META[key] = o; REP.append((key, file, o))
open(HERE + '/../src/bowl2_meta.js', 'w', encoding='utf-8').write('  /* make_bowls2.py: 빈 식기 그림 · 칸(밥 f · 물 w) 안쪽 마스크 · 앞 테두리 · 입 닿는 곳 · 햄스터 급수기 (그림 상자 비율) */\n  const BOWL2 = ' + json.dumps(META, separators=(',', ':')) + ';\n  const BOWL2_OF = ' + json.dumps({i: k for k, v in META.items() for i in v['ids']}, separators=(',', ':')) + ';\n')
# 확인 그림: 밥(빨강) · 물(파랑) 마스크 · 앞 테두리(초록 선) · 입(점) · 급수기(하늘 · 노즐 점)
ims = []
for key, file, o in REP:
    im = Image.open(OUT + key + '.webp').convert('RGBA'); w, h = im.size; bg = Image.new('RGBA', im.size, (200, 180, 150, 255)); bg.alpha_composite(im)
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    P = lambda pts: [(x * w, y * h) for x, y in pts]
    for k, col in (('f', (230, 60, 40, 120)), ('w', (40, 120, 255, 120))):
        if k in o: d.polygon(P(o[k]['p']), fill=col); mx, my = o[k]['m'][0] * w, o[k]['m'][1] * h; d.ellipse((mx - 5, my - 5, mx + 5, my + 5), fill=(0, 0, 0, 255))
    for fp in o.get('front', []): d.line(P(fp) + [P(fp)[0]], fill=(0, 170, 0, 255), width=2)
    if 'bottle' in o: d.polygon(P(o['bottle']['p']), fill=(60, 180, 255, 130)); tx, ty = o['bottle']['tip'][0] * w, o['bottle']['tip'][1] * h; d.ellipse((tx - 5, ty - 5, tx + 5, ty + 5), fill=(255, 0, 0, 255))
    bg.alpha_composite(ov); ImageDraw.Draw(bg).text((4, 4), key, fill='black')
    t = bg.convert('RGB'); t.thumbnail((250, 200)); ims.append(t)
cols = 8; O = Image.new('RGB', (250 * cols, 200 * ((len(ims) + cols - 1) // cols)), 'white')
for i, t in enumerate(ims): O.paste(t, ((i % cols) * 250, (i // cols) * 200))
O.save('/tmp/bowl2_check.png'); print(len(META), 'bowls', len(MAP), 'items', O.size)
