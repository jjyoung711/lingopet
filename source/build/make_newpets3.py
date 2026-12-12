"""76단계: 새 펫 3마리(기린 giraffe · 나무늘보 sloth · 치와와 chihuahua)
   입력: /home/claude/newpet3/<id>.png  8열×12행 동작 시트 (1024×1536, 칸 128)
         /home/claude/exprin/<id>.png   3×2 표정 시트 (1536×1024, 칸 512)
   출력: pets/<id>.webp (표정) · assets/pets_small.json · src/pet_manifest.json
         clips/<id>.webp (동작 9줄×8칸, 칸 256 = 512 공간의 절반) · src/clip_meta.js
         cheer/<id>-<pose>.webp · src/cheer_meta.js · dj/<id>.webp · src/dj_meta.js · walk/<id>.webp (걷기 8 + 소변 4 + 대변 4)
   · 표정: 보통 그림을 정해진 크기(키·너비 한도)로, 발을 바닥선 FLOOR에 → 6칸 모두 같은 배율·같은 이동
   · 동작: 시트 전체에 배율 하나(보통 그림 면적이 표정 보통 그림과 같게), 가로 이동도 하나(1줄 1칸의 몸 가운데 = 표정 보통 그림)
           줄마다 바닥선만 맞춤(그 줄 그림들 발 위치의 중간값 → FLOOR). 칸 안의 움직임은 원본 그대로 → 프레임마다 따로 확대하지 않음"""
import numpy as np, json, os, sys, base64, io
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'
IDS = ['giraffe', 'sloth', 'chihuahua']
LIM = {'giraffe': (452, 400), 'sloth': (400, 446), 'chihuahua': (430, 400)}      # 보통 그림 (키 한도, 너비 한도) — 512 칸
FLOOR, CX = 474, 250
POS = {'normal': (0, 0), 'happy': (1, 0), 'dirty': (2, 0), 'hungry': (0, 1), 'thirsty': (1, 1), 'lonely': (2, 1)}

def clean(a):
    """바탕의 아주 옅은 얼룩(알파 1~30)과 그림에서 떨어진 옅은 번짐 지움"""
    al = a[..., 3].copy(); near = ndi.binary_dilation(al > 150, iterations=2); al[(al < 30) | ((al < 110) & ~near)] = 0
    a[..., 3] = al; a[al == 0] = 0; return a
def bbox(m):
    ys, xs = np.nonzero(m); return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
def body_bottom(a):
    cnt = (a > 60).sum(1); thr = max(3, cnt.max() * 0.10); idx = np.nonzero(cnt >= thr)[0]; return int(idx.max()) + 1 if len(idx) else a.shape[0]
def mass_x(a):
    m = (a > 60).astype(float); cols = m.sum(0); return float((cols * np.arange(len(cols))).sum() / max(1, cols.sum()))
def feet(cell):
    a = cell[..., 3] > 60; ys, xs = np.nonzero(a); t, b = ys.min(), ys.max(); m = ys > b - (b - t) * 0.3; return float(xs[m].mean()), float(b + 1)
def sharpen(im, pct=60):
    rgb = im.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.4, percent=pct, threshold=2)); o = rgb.convert('RGBA'); o.putalpha(im.getchannel('A')); return o

# ── 표정 시트 ──
def expr(pid):
    src = clean(np.array(Image.open(f'/home/claude/exprin/{pid}.png').convert('RGBA')))
    cells = {e: src[r * 512:(r + 1) * 512, c * 512:(c + 1) * 512].copy() for e, (c, r) in POS.items()}
    for e, c in cells.items():                                          # 칸마다 작은 떨어진 조각(옆 칸 번짐) 정리: 큰 덩어리 근처만 남김
        al = c[..., 3]; lab, n = ndi.label(al > 24)
        if n > 1:
            sz = ndi.sum(np.ones_like(al), lab, range(1, n + 1)); keep = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= max(40, sz.max() * 0.003)])
            al[~ndi.binary_dilation(keep, iterations=2)] = 0; c[al == 0] = 0
    nb = bbox(cells['normal'][..., 3] > 60); Hn, Wn = nb[3] - nb[1], nb[2] - nb[0]
    s = min(LIM[pid][0] / Hn, LIM[pid][1] / Wn)
    tx = CX - s * (nb[0] + nb[2]) / 2; ty = FLOOR - s * nb[3]
    sheet = Image.new('RGBA', (1536, 1024), (0, 0, 0, 0)); out = {}
    for e, (c, r) in POS.items():
        big = Image.fromarray(cells[e]).resize((round(512 * s), round(512 * s)), Image.LANCZOS)
        cell = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
        cx0, cy0 = max(0, -round(tx)), max(0, -round(ty)); part = big.crop((cx0, cy0, min(big.width, cx0 + 512), min(big.height, cy0 + 512)))
        cell.alpha_composite(sharpen(part, 40), (max(0, round(tx)), max(0, round(ty))))
        sheet.alpha_composite(cell, (c * 512, r * 512)); out[e] = np.array(cell)
    fx0, fy0 = feet(out['normal']); off = {}
    for e in POS: fx, fy = feet(out[e]); off[e] = [round(fx0 - fx), round(fy0 - fy)]
    boxes = {e: bbox(out[e][..., 3] > 60) for e in POS}
    sheet.save(HERE + f'/pets/{pid}.webp', 'WEBP', quality=90, method=6)
    sm = json.load(open(HERE + '/../assets/pets_small.json')); buf = io.BytesIO(); sheet.resize((768, 512), Image.LANCZOS).save(buf, 'WEBP', quality=86, method=6)
    sm[pid] = base64.b64encode(buf.getvalue()).decode(); json.dump(sm, open(HERE + '/../assets/pets_small.json', 'w'))
    a = out['normal'][..., 3] > 80; ys, xs = np.nonzero(a); top, bot = ys.min(), ys.max()
    hm = a.copy(); hm[int(top + (bot - top) * 0.40):] = False; hy, hx = np.nonzero(hm); hcx, hcy = int(hx.mean()), int(hy.mean())
    nky = int(top + (bot - top) * (0.36 if pid == 'giraffe' else 0.47)); row = np.nonzero(a[nky])[0]; nkx = int((row.min() + row.max()) / 2) if len(row) else hcx
    man = {'file': f'pets/{pid}.webp', 'box': boxes['normal'], 'off': off,
           'ext': [min(b[0] + off[e][0] for e, b in boxes.items()), min(b[1] + off[e][1] for e, b in boxes.items()), max(b[2] + off[e][0] for e, b in boxes.items())],
           'neck': [nkx, nky, 100 if pid != 'sloth' else 120], 'neckL': [nkx, nky + 30, 100], 'head': [hcx, hcy, 160], 'v': 2}
    M = json.load(open(SRC + 'pet_manifest.json')); M['pets'][pid] = man; json.dump(M, open(SRC + 'pet_manifest.json', 'w'), ensure_ascii=False)
    return out['normal'], s, man

# ── 동작 시트(80단계: 2048×3072, 8×12, 칸 256 — 1024×1536 패널 네 장을 붙인 것) ──
#    칸 나누기: 단단한 부분 덩어리 → 가운데가 든 칸, 옅은 픽셀 → 가장 가까운 그림 (칸 선을 넘은 귀·꼬리·그릇도 잘리지 않음)
#    패널 맞추기: 오른쪽 패널(5~8열)의 그림 크기를 왼쪽 패널에 맞춤(1행·8행 키 비율) → 4열→5열에서 몸 크기가 튀지 않음
#                 줄마다 오른쪽 절반의 바닥선을 왼쪽 절반 바닥선에 · 걷기 줄은 아랫몸 가운데도 맞춤
def frames(pid):
    sys.path.insert(0, HERE); import make_2048_extras as X
    im = X.clean(np.array(Image.open(f'/home/claude/in2048/{pid}.webp').convert('RGBA'))); H, W = im.shape[:2]; al = im[..., 3]
    cw, ch = W // 8, H // 12; xs = [c * cw for c in range(9)]; ys = [r * ch for r in range(13)]
    lab, n = ndi.label(al > 150, structure=np.ones((3, 3))); sl = ndi.find_objects(lab); cid = np.zeros(al.shape, np.int16)
    for k in range(n):
        m = lab[sl[k]] == k + 1
        if m.sum() < 4: continue
        yy, xx = np.nonzero(m); cy, cx = sl[k][0].start + yy.mean(), sl[k][1].start + xx.mean()
        cid[sl[k]][m] = min(11, int(cy // ch)) * 8 + min(7, int(cx // cw)) + 1
    dist, (iy, ix) = ndi.distance_transform_edt(cid == 0, return_indices=True); own = cid[iy, ix]; own[(al == 0) | (dist > 7)] = 0
    F = {}
    for v in np.unique(own):
        if not v: continue
        m = own == v; yy, xx = np.nonzero(m); y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
        fr = im[y0:y1, x0:x1].copy(); fr[~m[y0:y1, x0:x1]] = 0; r, c = int((v - 1) // 8 + 1), int((v - 1) % 8 + 1)
        F[(r, c)] = {'img': fr, 'x': int(x0 - xs[c - 1]), 'y': int(y0 - ys[r - 1])}
    hgt = lambda k: float(np.ptp(np.nonzero((F[k]['img'][..., 3] > 60).any(1))[0]))
    med = lambda v: float(np.median(v))
    kTop = med([hgt((1, c)) for c in range(1, 5)]) / med([hgt((1, c)) for c in range(5, 9)])
    kBot = (med([hgt((8, c)) for c in range(1, 5)]) / med([hgt((8, c)) for c in range(5, 9)]) + med([hgt((9, c)) for c in range(1, 5)]) / med([hgt((9, c)) for c in range(5, 9)])) / 2
    def resc(f, k):                                                    # 발 가운데를 기준으로 키움 (칸 안 자리 유지)
        a = f['img'][..., 3]; b0, x0 = body_bottom(a), lowx(a); im2 = Image.fromarray(f['img']); w, h = max(1, round(im2.width * k)), max(1, round(im2.height * k))
        g = np.array(im2.resize((w, h), Image.LANCZOS)); a2 = g[..., 3]
        return {'img': g, 'x': int(round(f['x'] + x0 - lowx(a2))), 'y': int(round(f['y'] + b0 - body_bottom(a2)))}
    for (r, c) in list(F):
        if c >= 5: F[(r, c)] = resc(F[(r, c)], kTop if r <= 6 else kBot)
    for r in range(1, 13):
        L = [(r, c) for c in range(1, 5) if (r, c) not in AIRY]; R_ = [(r, c) for c in range(5, 9) if (r, c) not in AIRY]
        dy = med([F[k]['y'] + body_bottom(F[k]['img'][..., 3]) for k in L]) - med([F[k]['y'] + body_bottom(F[k]['img'][..., 3]) for k in R_])
        dx = med([F[k]['x'] + lowx(F[k]['img'][..., 3]) for k in L]) - med([F[k]['x'] + lowx(F[k]['img'][..., 3]) for k in R_]) if r in (1, 8, 9) else 0
        for c in range(5, 9): F[(r, c)]['y'] += int(round(dy)); F[(r, c)]['x'] += int(round(dx))
    return F, {'kTop': round(kTop, 3), 'kBot': round(kBot, 3)}, (cw, ys)
def lowx(a):
    m = a > 60; ys_, xs_ = np.nonzero(m); t, b = ys_.min(), ys_.max(); k = ys_ > b - (b - t) * 0.3; return float(xs_[k].mean())

ROWS = [1, 3, 4, 5, 6, 7, 8, 9, 10]                                    # 아틀라스에 넣는 줄 (2줄 표정은 표정 시트가 대신 · 11 응원 · 12 DJ는 따로)
AIRY = {(11, 7), (11, 8), (6, 8)}
def place_all(pid, normal512):
    F, cross, (cw, ch) = frames(pid)
    ref = F[(1, 1)]['img']; s = ((normal512[..., 3] > 60).sum() / max(1, (ref[..., 3] > 60).sum())) ** 0.5
    X0 = lowx(normal512[..., 3]) - (F[(1, 1)]['x'] + lowx(ref[..., 3])) * s      # 칸 안 x → 512 공간 x (아랫몸 가운데 기준)
    rx0 = F[(1, 1)]['x'] + lowx(ref[..., 3]); rowdx = {}
    for r in (1, 8):                                                   # 서 있기·오른쪽 걷기 줄은 아랫몸 가운데를 보통 그림에 (방에서 걷기 그림으로 바뀔 때 옆으로 튀지 않게)
        rowdx[r] = float(np.median([F[(r, c)]['x'] + lowx(F[(r, c)]['img'][..., 3]) for c in range(1, 9)])) - rx0
    mx0 = F[(1, 1)]['x'] + mass_x(ref[..., 3])                         # 왼쪽 걷기는 그림 전체의 가운데를 맞춤 (머리가 왼쪽에 있어서)
    rowdx[9] = float(np.median([F[(9, c)]['x'] + mass_x(F[(9, c)]['img'][..., 3]) for c in range(1, 9)])) - mx0
    floors = {}
    for r in range(1, 13):
        bs = [F[(r, c)]['y'] + body_bottom(F[(r, c)]['img'][..., 3]) for c in range(1, 9) if (r, c) in F and (r, c) not in AIRY]
        floors[r] = float(np.median(bs)) if bs else 0
    def put(key):
        f = F[key]; im = Image.fromarray(f['img']); big = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
        X = X0 + (f['x'] - rowdx.get(key[0], 0)) * s; Y = FLOOR - (floors[key[0]] - f['y']) * s
        return big, int(round(X)), int(round(Y))
    return F, put, s, cross, floors

def to_cell(big, X, Y, C=256):
    im = sharpen(big).resize((max(1, round(big.width / 2)), max(1, round(big.height / 2))), Image.LANCZOS)
    x, y = round(X / 2), round(Y / 2); cut = [x < 0, y < 0, x + im.width > C, y + im.height > C]
    cell = Image.new('RGBA', (C, C), (0, 0, 0, 0)); cell.alpha_composite(im, (max(0, x), max(0, y)), (max(0, -x), max(0, -y))); return cell, cut

def clip_seq(k):
    f = lambda *rc: [k[x] for x in rc]
    return {'blink': f((1, 1), (1, 2), (1, 3), (1, 2), (1, 1)), 'smile': f((1, 1), (1, 4), (1, 4), (1, 4), (1, 4), (1, 1)), 'wave': f((1, 1), (1, 5), (1, 6), (1, 5), (1, 6), (1, 5), (1, 1)),
            'tilt': f((1, 1), (1, 7), (1, 7), (1, 7), (1, 1), (1, 8), (1, 8), (1, 8), (1, 1)),
            'bliss': f((7, 6), (7, 6), (7, 6)), 'play': f((7, 1), (7, 2), (7, 3), (7, 4), (7, 4), (7, 1)),
            'eat': f((3, 1), (3, 2), (3, 3), (3, 4), (3, 5), (3, 8)), 'drink': f((4, 1), (4, 2), (4, 3), (4, 4), (4, 5), (4, 8)),
            'wet': f((5, 1),), 'foam': f((5, 2),), 'scrub': f((5, 3),), 'scrub2': f((5, 4),), 'rinse': f((5, 5),), 'shake': f((5, 6),), 'towel': f((5, 7),), 'dry': f((5, 8),),
            'sleepy': f((6, 1),), 'sleepIn': f((6, 2), (6, 3)), 'sleep': f((6, 4), (6, 5), (6, 4), (6, 5), (6, 6)), 'wake': f((6, 7), (6, 8)),
            'walk': f(*[(8, c) for c in range(1, 9)]), 'walkL': f(*[(9, c) for c in range(1, 9)]),
            'pee': f(*[(10, c) for c in range(1, 5)]), 'poo': f(*[(10, c) for c in range(5, 9)])}
MS = {'tilt': 150, 'wake': 400, 'blink': 70, 'smile': 120, 'wave': 130, 'tilt': 140, 'sit': 140, 'seed': 140, 'bliss': 200, 'play': 220, 'sleepy': 400, 'sleep': 1100, 'eat': 300, 'drink': 300,
      'wet': 300, 'foam': 300, 'scrub': 300, 'rinse': 300, 'towel': 300, 'dry': 300, 'walk': 110, 'walkL': 110, 'pee': 600, 'poo': 600}

def build(pid):
    normal512, se, man = expr(pid)
    F, put, s, cross, floors = place_all(pid, normal512)
    cells, k, cuts = [], {}, []
    for r in ROWS:
        P = {c: put((r, c)) for c in range(1, 9) if (r, c) in F}
        lo = min(X for (_, X, _) in P.values()); hi = max(X + b.width for (b, X, _) in P.values()); sh = 2 - lo if lo < 2 else 510 - hi if hi > 510 else 0      # 줄 전체를 함께 옮겨 칸 안에 (프레임끼리는 그대로)
        for c in range(1, 9):
            if c not in P: cells.append(Image.new('RGBA', (256, 256), (0, 0, 0, 0))); continue
            big, X, Y = P[c]; cell, cut = to_cell(big, X + sh, Y); k[(r, c)] = len(cells); cells.append(cell)
            if any(cut): cuts.append((r, c, cut))
    C = 256; A = Image.new('RGBA', (C * 8, C * len(ROWS)), (0, 0, 0, 0))
    for i, cell in enumerate(cells): A.alpha_composite(cell, ((i % 8) * C, (i // 8) * C))
    A.save(HERE + f'/clips/{pid}.webp', quality=86, method=6)
    meta = {'img': f'clips/{pid}.webp', 'cols': 8, 'rows': len(ROWS), 'seq': clip_seq(k), 'ms': MS, 'hub': 1, 'noZ': True, 'zzIn': {'sleep': 1}, 'own8': 1}
    sc = open(SRC + 'clip_meta.js', encoding='utf-8').read(); i = sc.index('{'); j = sc.rindex('}') + 1; d = json.loads(sc[i:j]); d[pid] = meta
    open(SRC + 'clip_meta.js', 'w', encoding='utf-8').write(sc[:i] + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + sc[j:])
    # 산책: 걷기 8 + 소변 4 + 대변 4 → walk/<id>.webp (4×4, 칸 256) — 다른 펫 산책 그림과 같은 짜임
    os.makedirs(HERE + '/walk', exist_ok=True); WA = Image.new('RGBA', (C * 4, C * 4), (0, 0, 0, 0))
    for n, rc in enumerate([(8, c) for c in range(1, 9)] + [(10, c) for c in range(1, 9)]):
        WA.alpha_composite(cells[k[rc]], ((n % 4) * C, (n // 4) * C))
    WA.save(HERE + f'/walk/{pid}.webp', quality=86, method=6)
    return {'expr_s': round(se, 3), 'motion_s': round(s, 3), 'box': man['box'], 'cross': cross, 'cuts': cuts, 'floors': {r: round(v, 1) for r, v in floors.items()},
            'clip_kb': os.path.getsize(HERE + f'/clips/{pid}.webp') // 1024, 'pet_kb': os.path.getsize(HERE + f'/pets/{pid}.webp') // 1024}

# ── 응원 포즈 (11줄): 근육질·응원·치어리딩(폼폼 셋)·점프 ──
CHEER = {'muscle': (11, 1), 'win': (11, 2), 'pom': (11, 3), 'pom2': (11, 4), 'pom3': (11, 5), 'cheer': (11, 6), 'yay': (11, 7), 'jump': (11, 8)}
def cheer(pid):
    """응원 포즈 8개를 한 장에 가로로 모음 → cheer/<id>.webp (게시 파일 수를 줄임). 표: 포즈 → [w, h, x, y], _pack, _size"""
    F, _, _ = frames(pid); s = 360 / F[(11, 2)]['img'].shape[0]; tiles = []
    for pose, rc in CHEER.items():
        im = Image.fromarray(F[rc]['img']); big = sharpen(im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS))
        pad = Image.new('RGBA', (big.width + 8, big.height + 8), (0, 0, 0, 0)); pad.alpha_composite(big, (4, 4)); tiles.append((pose, pad))
    W = sum(t.width for _, t in tiles) + 4 * (len(tiles) - 1); H = max(t.height for _, t in tiles)
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out = {}; x = 0
    for pose, t in tiles: sheet.alpha_composite(t, (x, 0)); out[pose] = [t.width, t.height, x, 0]; x += t.width + 4
    sheet.save(HERE + f'/cheer/{pid}.webp', quality=88, method=6); out['_pack'] = f'cheer/{pid}.webp'; out['_size'] = [W, H]
    for pose in CHEER:                                                   # 예전 따로 된 그림은 지움 (쓰지 않음)
        try: os.remove(HERE + f'/cheer/{pid}-{pose}.webp')
        except FileNotFoundError: pass
    sc = open(SRC + 'cheer_meta.js', encoding='utf-8').read(); i = sc.index('{', sc.index('CHEER_IMG')); j = sc.rindex('}') + 1; d = json.loads(sc[i:j]); d[pid] = out
    open(SRC + 'cheer_meta.js', 'w', encoding='utf-8').write(sc[:i] + json.dumps(d, ensure_ascii=False) + sc[j:])
    return {'size': [W, H], 'kb': os.path.getsize(HERE + f'/cheer/{pid}.webp') // 1024}

# ── DJ (12줄 8칸) → dj/<id>.webp (4×2, 칸 256) · 기기 자리를 모든 칸에서 같게 (make_dj.py와 같은 방식) ──
def dj(pid):
    sys.path.insert(0, HERE); import make_dj as MD
    F, _, _ = frames(pid); out = []
    for c in range(1, 9):
        part = F[(12, c)]['img'].copy(); al = part[..., 3]
        lab, n = ndi.label(ndi.binary_dilation(al > 40, iterations=1)); sz = ndi.sum(al > 40, lab, range(1, n + 1)); keep = [int(np.argmax(sz)) + 1]
        for i in range(1, n + 1):                                         # 음표(작은 빨강·초록 조각)는 빼고 앱이 박자에 맞춰 띄움
            if i in keep: continue
            m = (lab == i) & (al > 40); px = part[m][:, :3].astype(int)
            if not len(px): continue
            r_, g_, b_ = px[:, 0].mean(), px[:, 1].mean(), px[:, 2].mean()
            if not (sz[i - 1] < 900 and ((r_ > 180 and g_ < 140) or (g_ > 140 and r_ < 140))): keep.append(i)
        m = np.isin(lab, keep) & (al > 0); part[~m] = 0
        rgb = part[..., :3].astype(int); dark = (part[..., 3] > 200) & (rgb.max(-1) < 100) & (rgb.max(-1) - rgb.min(-1) < 30)
        dl, dn = ndi.label(dark); dk = dl == (np.argmax(ndi.sum(dark, dl, range(1, dn + 1))) + 1) if dn else dark
        dy, dx = np.nonzero(dk); out.append({'img': part, 'deck': [int(dx.min()), int(dy.min()), int(dx.max()) + 1, int(dy.max()) + 1]})
    C = MD.C; ref = out[0]['deck']; s = MD.DECK_W / (ref[2] - ref[0]); atlas = Image.new('RGBA', (C * 4, C * 2), (0, 0, 0, 0))
    for k, f in enumerate(out):
        im = Image.fromarray(f['img']); big = sharpen(im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)); d = f['deck']
        X, Y = round(C / 2 - (d[0] + d[2]) / 2 * s), round(MD.DECK_Y - d[3] * s)
        cell = Image.new('RGBA', (C, C), (0, 0, 0, 0)); cell.alpha_composite(big, (max(0, X), max(0, Y)), (max(0, -X), max(0, -Y))); atlas.alpha_composite(cell, ((k % 4) * C, (k // 4) * C))
    atlas.save(HERE + f'/dj/{pid}.webp', quality=88, method=6)
    a0 = np.array(atlas)[0:C, 0:C]; rgb = a0[..., :3].astype(int)
    teal = (a0[..., 3] > 200) & (rgb[..., 1] > 140) & (rgb[..., 0] < 110) & (rgb[..., 2] > 110); teal[:int(C * 0.55)] = False
    red = (a0[..., 3] > 200) & (rgb[..., 0] > 190) & (rgb[..., 1] < 130); red[:int(C * 0.55)] = False
    cen = lambda m: [round(float(np.nonzero(m)[1].mean()), 1), round(float(np.nonzero(m)[0].mean()), 1)] if m.any() else None
    sc = open(SRC + 'dj_meta.js', encoding='utf-8').read(); i = sc.index('{', sc.index('DJ_META')); j = sc.rindex('}') + 1; d = json.loads(sc[i:j])
    d[pid] = {'img': f'dj/{pid}.webp', 'discR': cen(teal), 'discL': cen(red)}
    open(SRC + 'dj_meta.js', 'w', encoding='utf-8').write(sc[:i] + json.dumps(d) + sc[j:])
    return d[pid], round(s, 2)

if __name__ == '__main__':
    for pid in ([a for a in sys.argv[1:] if not a.startswith('--')] or IDS):
        if '--cheer-only' in sys.argv: print(pid, 'cheer', cheer(pid)); continue
        print(pid, json.dumps(build(pid))); print('  cheer', cheer(pid)); print('  dj', dj(pid))
