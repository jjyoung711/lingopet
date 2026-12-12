"""29단계: 요크셔테리어(yorkie)·잭 러셀 테리어(jrt) 54컷 시트(6열×9행, 1024×1536 RGBA) → 칸 나누기 + 미리보기
   경계: x = round(c·W/6), y = round(r·H/9) (c, r는 0부터). 칸마다 이웃 칸이 섞였는지(가장자리에 닿은 덩어리) 검사."""
import numpy as np, json, os, sys
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/newpets/'
SHEETS = {'yorkie': '/mnt/user-data/uploads/fdc5feb1-image.png', 'jrt': '/mnt/user-data/uploads/08528694-image.png'}
def cells(pid):
    im = np.array(Image.open(SHEETS[pid]).convert('RGBA')); H, W = im.shape[:2]
    xs = [round(c * W / 6) for c in range(7)]; ys = [round(r * H / 9) for r in range(10)]
    out = {}
    for r in range(9):
        for c in range(6):
            cell = im[ys[r]:ys[r + 1], xs[c]:xs[c + 1]].copy()
            a = cell[..., 3]; a[a < 10] = 0; cell[a == 0] = 0
            out[(r + 1, c + 1)] = cell
    return out, (W, H, xs, ys)
def edge_report(cell):
    a = cell[..., 3] > 40; lab, n = ndi.label(a, structure=np.ones((3, 3)))
    if not n: return 'empty'
    sl = ndi.find_objects(lab); area = ndi.sum(a, lab, range(1, n + 1)); h, w = a.shape; bad = []
    for i in range(n):
        y0, y1, x0, x1 = sl[i][0].start, sl[i][0].stop, sl[i][1].start, sl[i][1].stop
        if (y0 == 0 or x0 == 0 or y1 == h or x1 == w) and area[i] > 15: bad.append((int(area[i]), 'T' if y0 == 0 else '', 'L' if x0 == 0 else '', 'B' if y1 == h else '', 'R' if x1 == w else ''))
    return bad
if __name__ == '__main__':
    for pid in SHEETS:
        C, (W, H, xs, ys) = cells(pid)
        rep = {f'{r},{c}': edge_report(C[(r, c)]) for (r, c) in C}
        print(pid, W, H, 'cells', len(C), 'touching edges:', {k: v for k, v in rep.items() if v})
        # 미리보기: 체크무늬 바탕(투명 확인) + 칸 경계 + 번호
        sc = 1; pv = Image.new('RGBA', (W, H), (255, 255, 255, 255)); d = ImageDraw.Draw(pv)
        for y in range(0, H, 16):
            for x in range(0, W, 16):
                if (x // 16 + y // 16) % 2: d.rectangle([x, y, x + 15, y + 15], fill=(228, 232, 238, 255))
        pv.alpha_composite(Image.open(SHEETS[pid]).convert('RGBA'))
        d = ImageDraw.Draw(pv)
        for x in xs: d.line([(x, 0), (x, H)], fill=(255, 60, 60, 255), width=2)
        for y in ys: d.line([(0, y), (W, y)], fill=(255, 60, 60, 255), width=2)
        for (r, c) in C: d.text((xs[c - 1] + 4, ys[r - 1] + 3), f'{r}-{c}', fill=(200, 0, 0, 255))
        pv.convert('RGB').save(OUT + f'{pid}_cells_preview.png')

def frames(pid):
    """내용으로 다시 자르기: 그림 덩어리마다 '가운데가 들어 있는 칸'에 붙임 → 귀·발이 격자선을 넘어도 잘리지 않고, 옆 칸 그림이 섞이지 않음"""
    im = np.array(Image.open(SHEETS[pid]).convert('RGBA')); H, W = im.shape[:2]
    xs = [round(c * W / 6) for c in range(7)]; ys = [round(r * H / 9) for r in range(10)]
    a0 = im[..., 3].copy(); near = ndi.binary_dilation(a0 > 150, iterations=2); a0[(a0 < 30) | ((a0 < 110) & ~near)] = 0; im[..., 3] = a0; im[a0 == 0] = 0      # 바탕의 옅은 얼룩 지움
    a = im[..., 3]; solid = a > 24
    grp = ndi.binary_dilation(solid, iterations=2)                 # 외곽선 틈·반짝이 조각을 가까운 덩어리와 묶음
    # 이웃 칸 그림끼리 맞닿은 곳: 격자선 ±28px 안에서 알파가 가장 옅은 길(심)을 찾아 묶음만 끊음 (그림 자체는 그대로)
    cost = a.astype(np.float64) + grp * 30.0
    def seam_h(y0, band=28):
        lo, hi = max(0, y0 - band), min(H, y0 + band); C = cost[lo:hi].copy(); n, w = C.shape; acc = C.copy(); back = np.zeros((n, w), int)
        for x in range(1, w):
            prev = acc[:, x - 1]; up = np.r_[np.inf, prev[:-1]]; dn = np.r_[prev[1:], np.inf]; st = np.vstack([up, prev, dn]); k = np.argmin(st, 0)
            acc[:, x] += st[k, np.arange(n)]; back[:, x] = k - 1
        y = int(np.argmin(acc[:, -1])); path = []
        for x in range(w - 1, -1, -1): path.append((lo + y, x)); y = max(0, min(n - 1, y + back[y, x]))
        return path
    def seam_v(x0, band=28):
        return [(y, x) for (x, y) in seam_h_T(x0, band)]
    def seam_h_T(x0, band):
        lo, hi = max(0, x0 - band), min(W, x0 + band); C = cost[:, lo:hi].T.copy(); n, w = C.shape; acc = C.copy(); back = np.zeros((n, w), int)
        for y in range(1, w):
            prev = acc[:, y - 1]; up = np.r_[np.inf, prev[:-1]]; dn = np.r_[prev[1:], np.inf]; st = np.vstack([up, prev, dn]); k = np.argmin(st, 0)
            acc[:, y] += st[k, np.arange(n)]; back[:, y] = k - 1
        xq = int(np.argmin(acc[:, -1])); path = []
        for y in range(w - 1, -1, -1): path.append((lo + xq, y)); xq = max(0, min(n - 1, xq + back[xq, y]))
        return path
    cut = np.zeros_like(grp)
    for r in range(1, 9):
        for (y, x) in seam_h(ys[r]): cut[max(0, y - 1):y + 2, x] = True
    for c in range(1, 6):
        for (y, x) in seam_v(xs[c]): cut[y, max(0, x - 1):x + 2] = True
    grp = grp & ~cut
    lab, n = ndi.label(grp, structure=np.ones((3, 3))); sl = ndi.find_objects(lab)
    own = {}
    for i in range(n):
        ys_, xs_ = sl[i]; m = (lab[ys_, xs_] == i + 1) & solid[ys_, xs_]
        if m.sum() < 12: continue
        yy, xx = np.nonzero(m); cy = ys_.start + yy.mean(); cx = xs_.start + xx.mean()
        r = int(np.searchsorted(ys, cy, 'right')) - 1; c = int(np.searchsorted(xs, cx, 'right')) - 1
        own.setdefault((min(8, r) + 1, min(5, c) + 1), []).append(i + 1)
    out = {}
    for key, ids in own.items():
        m = np.isin(lab, ids); m = ndi.binary_dilation(m, iterations=1) & (a > 0)
        yy, xx = np.nonzero(m); y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
        fr = im[y0:y1, x0:x1].copy(); fr[~m[y0:y1, x0:x1]] = 0
        r, c = key; out[key] = {'img': fr, 'x': int(x0 - xs[c - 1]), 'y': int(y0 - ys[r - 1]), 'cw': xs[c] - xs[c - 1], 'ch': ys[r] - ys[r - 1], 'gx': int(x0), 'gy': int(y0)}
    return out

# ── 512 칸 공간으로 맞추기: 펫마다 배율 하나, 줄마다 바닥선 하나(그 줄 서 있는 그림들의 발 위치 중간값) → 발 위치가 같은 높이 ──
FLOOR, TARGET_H, CX = 477, 440, 250
AIR = {(9, 5)}                                                       # 점프: 바닥에서 떠 있는 그림 → 줄 바닥선 기준 그대로(내리지 않음)
EXPR = {'normal': (1, 1), 'happy': (1, 3), 'dirty': (2, 3), 'hungry': (2, 1), 'thirsty': (2, 2), 'lonely': (2, 4)}
def head_x(f):
    """머리 가로 자리 (그림 위쪽 45%의 알파 무게중심, 칸 좌표)"""
    a = f['img'][..., 3] > 80; ys, xs = np.nonzero(a); t, b = ys.min(), ys.max(); m = ys < t + (b - t) * 0.45
    return f['x'] + float(xs[m].mean())
def place(pid):
    """→ { (r,c): (RGBA image at 512-space scale, X, Y) } + scale.
       배율: 펫마다 하나(보통 그림 키 440). 세로: 서 있는 그림은 발을 바닥선(477)에, 점프는 그 줄 바닥선 기준 높이 그대로.
       가로: 1·2줄(표정)은 그림마다 머리 자리를 보통 그림 머리에 맞춤(표정이 바뀌어도 얼굴이 제자리) · 나머지 줄은 그 줄 첫 그림의 머리를 맞추고 줄 안의 움직임은 그대로"""
    F = frames(pid); n0 = F[(1, 1)]; s = TARGET_H / n0['img'].shape[0]
    floors = {r: float(np.median([F[(r, c)]['y'] + F[(r, c)]['img'].shape[0] for c in range(1, 7) if (r, c) not in AIR])) for r in range(1, 10)}
    H0 = head_x(n0); X0 = CX - (n0['img'].shape[1] / 2) * s           # 보통 그림: 가로 가운데 CX
    hx0 = X0 + (H0 - n0['x']) * s                                      # 512 공간에서 보통 그림의 머리 x
    out = {}
    for (r, c), f in F.items():
        im = Image.fromarray(f['img']); w, h = im.size; W2, H2 = max(1, round(w * s)), max(1, round(h * s))
        big = im.resize((W2, H2), Image.LANCZOS)
        if r <= 2: X = hx0 - (head_x(f) - f['x']) * s
        else: dx = H0 - head_x(F[(r, 1)]); X = hx0 + (f['x'] + dx - H0) * s
        Y = FLOOR - H2 if (r, c) not in AIR else FLOOR - (floors[r] - f['y']) * s
        out[(r, c)] = (big, int(round(X)), int(round(Y)))
    return out, s
def sharpen(im):
    from PIL import ImageFilter
    rgb = im.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2)); a = im.getchannel('A')
    o = rgb.convert('RGBA'); o.putalpha(a); return o
def expr_sheet(pid, P):
    sheet = Image.new('RGBA', (1536, 1024), (0, 0, 0, 0)); boxes = {}
    for e, (r, c) in EXPR.items():
        big, X, Y = P[(r, c)]; col, row = {'normal': (0, 0), 'happy': (1, 0), 'dirty': (2, 0), 'hungry': (0, 1), 'thirsty': (1, 1), 'lonely': (2, 1)}[e]
        X = max(4, min(512 - 4 - big.size[0], X)); Y = max(4, min(512 - 4 - big.size[1], Y))
        cell = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); cell.alpha_composite(sharpen(big), (X, Y)); sheet.alpha_composite(cell, (col * 512, row * 512))
        a = np.array(cell)[..., 3] > 60; ys, xs = np.nonzero(a); boxes[e] = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    return sheet, boxes

CLIP_CELLS = [(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (2, 5), (2, 6), (5, 1), (5, 2), (5, 3), (5, 4), (5, 5), (5, 6), (6, 4), (6, 5), (6, 6), (8, 4), (8, 5), (8, 6)] + [(3, c) for c in range(1, 7)] + [(4, c) for c in range(1, 7)]      # + 먹기 6 · 마시기 6 (그릇이 그려진 그림)      # 끝 셋 = 왼쪽으로 걷기 (잭 러셀은 좌우를 뒤집지 않고 이 그림으로 걸음)
def clip_seq():
    k = {rc: i for i, rc in enumerate(CLIP_CELLS)}; f = lambda *rc: [k[x] for x in rc]
    return {'blink': f((1, 1), (1, 2), (1, 1)), 'smile': f((1, 1), (1, 3), (1, 3), (1, 3), (1, 3), (1, 1)), 'wave': f((1, 1), (1, 6), (1, 6), (1, 6), (1, 6), (1, 6), (1, 1)),
            'tilt': f((1, 1), (1, 5), (1, 5), (1, 5), (1, 5), (1, 1)), 'sit': f((1, 1), (1, 4), (1, 4), (1, 4), (1, 4), (1, 1)), 'bliss': f((2, 6), (2, 6), (2, 6)),
            'walkL': f((8, 4), (8, 5), (8, 6), (8, 5)), 'eat': f(*[(3, c) for c in range(1, 7)]), 'drink': f(*[(4, c) for c in range(1, 7)]), 'sleepy': f((2, 5),), 'sleep': f((6, 4), (6, 5), (6, 6), (6, 5), (6, 6)), 'wet': f((5, 1),), 'foam': f((5, 2),), 'scrub': f((5, 3),), 'rinse': f((5, 4),), 'towel': f((5, 5),), 'dry': f((5, 6),)}
def build(pid):
    import base64, io
    P, s = place(pid); sheet, bx = expr_sheet(pid, P)
    sheet.save(HERE + f'/pets/{pid}.webp', quality=90, method=6)
    small = sheet.resize((768, 512), Image.LANCZOS); buf = io.BytesIO(); small.save(buf, 'WEBP', quality=86, method=6)
    sm = json.load(open(HERE + '/../assets/pets_small.json')); sm[pid] = base64.b64encode(buf.getvalue()).decode(); json.dump(sm, open(HERE + '/../assets/pets_small.json', 'w'))
    # 동작 프레임 54칸 → clips/<id>.webp (6×9, 칸 256 = 512 공간의 절반). 방 그림(보통 칸)과 같은 배율·같은 자리
    C = 256; atlas = Image.new('RGBA', (C * 6, C * 4), (0, 0, 0, 0)); cut = []
    for k, (r, c) in enumerate(CLIP_CELLS):
        big, X, Y = P[(r, c)]
        im = sharpen(big).resize((max(1, round(big.size[0] / 2)), max(1, round(big.size[1] / 2))), Image.LANCZOS)
        x, y = round(X / 2), round(Y / 2); x2, y2 = max(1, min(C - 1 - im.size[0], x)), max(1, min(C - 1 - im.size[1], y))
        if (x2, y2) != (x, y): cut.append((r, c, x2 - x, y2 - y))
        cell = Image.new('RGBA', (C, C), (0, 0, 0, 0)); cell.alpha_composite(im, (x2, y2))
        atlas.alpha_composite(cell, ((k % 6) * C, (k // 6) * C))
    atlas.save(HERE + f'/clips/{pid}.webp', quality=88, method=6)
    # 머리·목 자리(대략): 보통 그림의 위쪽 45%에서 알파 무게중심
    a = np.array(sheet)[0:512, 0:512, 3] > 80; ys, xs = np.nonzero(a); top, bot = ys.min(), ys.max()
    hm = a.copy(); hm[int(top + (bot - top) * 0.45):] = False; hy, hx = np.nonzero(hm); hcx, hcy = int(hx.mean()), int(hy.mean())
    ext = [min(b[0] for b in bx.values()), min(b[1] for b in bx.values()), max(b[2] for b in bx.values())]
    nk = [hcx - 8, int(top + (bot - top) * 0.47), 112]
    man = {'file': f'pets/{pid}.webp', 'box': bx['normal'], 'off': {e: [0, 0] for e in EXPR}, 'ext': ext, 'neck': nk, 'neckL': [nk[0], nk[1] + 34, 112], 'head': [hcx, hcy, 160]}
    M = json.load(open(HERE + '/../src/pet_manifest.json')); M['pets'][pid] = man; json.dump(M, open(HERE + '/../src/pet_manifest.json', 'w'))
    return {'scale': s, 'man': man, 'cut': cut, 'sheet_kb': os.path.getsize(HERE + f'/pets/{pid}.webp') // 1024, 'clip_kb': os.path.getsize(HERE + f'/clips/{pid}.webp') // 1024, 'small_kb': len(sm[pid]) * 3 // 4 // 1024}

CHEER_CELLS = {'muscle': (9, 1), 'win': (9, 2), 'pom': (9, 3), 'pom2': (9, 4), 'jump': (9, 5), 'pom3': (9, 6), 'cheer': (7, 1), 'wink': (7, 6), 'yay': (7, 4)}
def cheer(pid):
    """응원 포즈 → cheer/<id>-<pose>.webp (키 약 360px, 한 펫 안에서는 같은 배율) + 크기 표"""
    F = frames(pid); s = 360 / F[(7, 1)]['img'].shape[0]; out = {}
    for pose, rc in CHEER_CELLS.items():
        im = Image.fromarray(F[rc]['img']); w, h = im.size; big = sharpen(im.resize((round(w * s), round(h * s)), Image.LANCZOS))
        pad = Image.new('RGBA', (big.size[0] + 8, big.size[1] + 8), (0, 0, 0, 0)); pad.alpha_composite(big, (4, 4))
        pad.save(HERE + f'/cheer/{pid}-{pose}.webp', quality=88, method=6); out[pose] = list(pad.size)
    return out
