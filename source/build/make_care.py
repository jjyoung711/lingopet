"""157단계: 그릇 없는 먹기·마시기 + 공 없는 잠 그림 (펫마다 4×3 시트, care_src/<펫>.png)
   1줄 = 먹기 (서기 · 앙 · 오물오물 · 고개 들고 입맛) / 2줄 = 마시기 (서기 · 혀 · 할짝 · 입맛) / 3줄 = 잠 (웅크림 · 숨쉬기 · 엎드림 · 기지개)
   · 서 있는 첫 칸을 방 그림(보통 표정 칸)에 윤곽이 가장 잘 겹치게 한 배율·자리로 맞추고, 줄마다 바닥선을 같게 → 기존 동작 시트(clips/<펫>.webp) 아래에 두 줄로 붙임
   · 처음 실행할 때 원래 시트·메타를 clips_base/에 보관 → 다시 실행해도 두 번 붙지 않음
   · clip_meta.js: eat2 · drink2 · sleep(웅크림 숨쉬기로 바꿈) · lie2 · wake2 + 입 자리(mouth2: 512 좌표)"""
import json, os, shutil, numpy as np, cv2
from PIL import Image
from scipy.signal import fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = '/home/claude/care_src2/'; BASE = HERE + '/clips_base/'      # 159단계: 펫 몸만 있는 2048×1536 시트 (발 기준선 y=436)
os.makedirs(BASE, exist_ok=True)
mp = HERE + '/../src/clip_meta.js'; txt = open(mp, encoding='utf-8').read(); i0 = txt.index('{'); j0 = txt.rindex('}') + 1
META = json.loads(txt[i0:j0])
if not os.path.exists(BASE + 'meta.json'):
    json.dump(META, open(BASE + 'meta.json', 'w')); [shutil.copy2(HERE + '/' + c['img'], BASE + os.path.basename(c['img'])) for c in META.values()]
BMETA = json.load(open(BASE + 'meta.json'))
s0 = open(HERE + '/../src/pet_sheets.js', encoding='utf-8').read(); a = s0.index('PET_MANIFEST = '); b = s0.index('\n', a); PM = json.loads(s0[a + 15:b].strip().rstrip(';'))
def cells(path):
    im = np.array(Image.open(path).convert('RGBA')); H, W = im.shape[:2]; cw, ch = W // 4, H // 3
    im[..., 3] = np.where(im[..., 3] < 18, 0, im[..., 3])
    return [[im[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw].copy() for c in range(4)] for r in range(3)], cw
def bbox(m): ys, xs = np.where(m); return xs.min(), ys.min(), xs.max(), ys.max()
def fit(frame, N):
    m = (frame[..., 3] > 128).astype(np.float32); x0, y0, x1, y1 = bbox(m > 0); mc = m[y0:y1 + 1, x0:x1 + 1]; best = (-1, 0, 0, 0)
    hN = bbox(N > 0); s_guess = (hN[3] - hN[1]) / (y1 - y0)
    for s in np.linspace(s_guess * 0.8, s_guess * 1.2, 33):
        k = (cv2.resize(mc, None, fx=s, fy=s, interpolation=cv2.INTER_LINEAR) > 0.5).astype(np.float32)
        inter = fftconvolve(N, k[::-1, ::-1], mode='full'); iou = inter / (N.sum() + k.sum() - inter + 1e-6)
        j = np.unravel_index(np.argmax(iou), iou.shape)
        if iou[j] > best[0]: best = (float(iou[j]), float(s), j[1] - k.shape[1] + 1 - s * x0, j[0] - k.shape[0] + 1 - s * y0)
    return best          # 512 좌표 = s · 칸 좌표 + (dx, dy)
def floor(fr): ys = np.where((fr[..., 3] > 128).any(1))[0]; return ys.max()
def warp(fr, s, dx, dy, C):
    k = C / 512; A = np.float32([[s * k, 0, dx * k], [0, s * k, dy * k]])
    pm = fr.astype(np.float32); al = pm[..., 3:4] / 255; pm = np.concatenate([pm[..., :3] * al, pm[..., 3:4]], 2)
    w = cv2.warpAffine(pm, A, (C, C), flags=cv2.INTER_AREA if s * k < 1 else cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0))
    w = np.clip(w, 0, 255); aa = w[..., 3:4] / 255; rgb = np.where(aa > 0.003, w[..., :3] / np.maximum(aa, 0.003), 0)
    return np.concatenate([np.clip(rgb, 0, 255), w[..., 3:4]], 2).astype(np.uint8)
def tipOf(fr512, feet, drink):
    # 고개 숙인 칸: 주둥이 끝(가장 오른쪽) 근처 · 마시기는 그 아래로 늘어진 혀끝 (분홍) — 512 방 칸 좌표
    a = fr512[..., 3] > 128; ys, xs = np.where(a); X1 = xs.max(); W = xs.max() - xs.min()
    near = a[:, int(X1 - W * 0.06):X1 + 1]; yy = np.where(near.any(1))[0]; sy = float(np.median(yy)); sx = float(X1 - W * 0.035)
    if drink:
        r, g, b = [fr512[..., i].astype(int) for i in range(3)]
        pink = a & (r > 170) & (r - g > 55) & (r - b > 20) & (g < 170)
        pink[:, :int(X1 - W * 0.32)] = False; pink[:int(sy - W * 0.05), :] = False
        py, px = np.where(pink)
        if len(py) > 12: k = int(np.argmax(py)); return [round(float(px[k]), 1), round(float(py[k]), 1)]
    return [round(sx - W * 0.02, 1), round(sy + W * 0.03, 1)]
def mouth(fr512):        # 고개 숙인 칸: 머리 쪽(오른쪽) 아래 끝 = 입 (512 좌표)
    m = fr512[..., 3] > 128; ys, xs = np.where(m); x1 = xs.max(); band = m[:, int(x1 - (x1 - xs.min()) * 0.22):x1 + 1]
    yy = np.where(band.any(1))[0]; y1 = yy.max(); row = np.where(m[max(0, y1 - 6)])[0]; row = row[row > x1 - (x1 - xs.min()) * 0.22]
    return [round(float(row.mean() if len(row) else x1 - 10), 1), round(float(y1), 1)]
def headlift(fr, ref, L=0.085):
    """161단계: 밥·물 먹을 때 고개를 덜 숙이게 — 앞발 앞쪽부터 머리 쪽 세로줄만 위로 (앞발·몸은 그대로, 목 부분은 부드럽게 이어짐).
       ref = 같은 줄에서 가장 깊이 숙인 칸 (두 칸에 같은 값을 써서 흔들리지 않게). 돌려줌: (새 칸, [x0, x1, 들어 올린 px] 칸 좌표)"""
    a = ref[..., 3] > 40; H, W = a.shape; ys, xs = np.nonzero(a); fl = ys.max(); xl, xr = xs.min(), xs.max(); span = xr - xl
    band = a[fl - int(H * 0.06):fl + 1].any(axis=0); runs = []; x = 0
    while x < W:
        if band[x]:
            s0 = x
            while x < W and band[x]: x += 1
            runs.append((s0, x - 1))
        x += 1
    runs = [r for r in runs if r[1] - r[0] >= 3]; fe = runs[-1][1] if runs else int(xl + span * 0.6)      # ref = 서 있는 첫 칸: 바닥에 닿는 가장 앞(오른쪽) 덩어리 = 앞발
    fe = int(min(max(fe, xl + span * 0.45), xl + span * 0.85))
    x0, x1 = fe + 3, fe + 3 + int(span * 0.18); up = L * H
    xx = np.arange(W, dtype=np.float32); t = np.clip((xx - x0) / max(1, x1 - x0), 0, 1); dy = up * t * t * (3 - 2 * t)
    src = fr.astype(np.float32); out = np.zeros_like(src); yy = np.arange(H, dtype=np.float32)
    for i in range(W):
        if dy[i] <= 0: out[:, i] = src[:, i]; continue
        sy = yy + dy[i]; y0 = np.floor(sy).astype(int); f = (sy - y0)[:, None]; ok = (y0 >= 0) & (y0 + 1 < H); y0 = np.clip(y0, 0, H - 2)
        col = src[y0, i] * (1 - f) + src[y0 + 1, i] * f; col[~ok] = 0; out[:, i] = col
    return np.clip(out, 0, 255).astype(np.uint8), [int(x0), int(x1), round(float(up), 2)]
REPORT = {}
for pid in sorted(META):
    path = SRC + pid + '.png'
    if not os.path.exists(path): continue
    G, cw = cells(path); B = BMETA[pid]; C = Image.open(BASE + os.path.basename(B['img'])).size[0] // B['cols']
    N = (np.array(Image.open(HERE + '/' + PM['pets'][pid]['file']).convert('RGBA'))[0:512, 0:512, 3] > 128).astype(np.float32)
    # 크기: 서 있는 첫 칸의 몸 면적 = 방 그림의 몸 면적 (자세가 달라도 덩치가 같게) · 바닥선 = 방 그림 발 · 가로 = 무게중심
    #       12칸이 모두 512 칸 안에 들어가게 (기지개·엎드림이 가장 김) 필요하면 조금 줄이고 옮김
    m0 = G[0][0][..., 3] > 128; s = float(np.sqrt(N.sum() / m0.sum()))
    f0 = 436; ddy = [0, 0, 0]
    xs = [bbox(G[r][c][..., 3] > 128) for r in range(3) for c in range(4)]; ux0, ux1 = min(b[0] for b in xs), max(b[2] for b in xs)
    s = min(s, 496 / (ux1 - ux0)); cxN = float(np.where(N > 0)[1].mean()); cx0 = float(np.where(m0)[1].mean())
    dx = cxN - s * cx0; dx = min(max(dx, 8 - s * ux0), 504 - s * ux1); dy = PM['pets'][pid]['box'][3] - s * f0
    iou = 0; rows = [[warp(G[r][c], s, dx, dy + s * ddy[r], C) for c in range(4)] for r in range(3)]
    LIFT = {}
    if os.environ.get('NO_LIFT') != '1':
        for r, nm in ((0, 'eat'), (1, 'drink')):
            ref = rows[r][0]; k512 = 512 / C      # 서 있는 첫 칸에서 앞발 자리를 찾음 (머리가 바닥에 닿지 않음)
            for c in (1, 2): rows[r][c], lp = headlift(rows[r][c], ref)
            LIFT[nm] = [round(lp[0] * k512, 1), round(lp[1] * k512, 1), round(lp[2] * k512, 1)]      # 512 좌표: 이 x부터 x1까지 서서히, x1 오른쪽은 up만큼 위로
    flat = [x for rr in rows for x in rr]
    base = np.array(Image.open(BASE + os.path.basename(B['img'])).convert('RGBA')); cols = B['cols']; n0 = B['rows'] * cols
    add = (len(flat) + cols - 1) // cols; atlas = np.zeros((base.shape[0] + add * C, base.shape[1], 4), np.uint8); atlas[:base.shape[0]] = base
    for k, fr in enumerate(flat):
        f = n0 + k; atlas[(f // cols) * C:(f // cols + 1) * C, (f % cols) * C:(f % cols + 1) * C] = fr
    Image.fromarray(atlas).save(HERE + '/' + B['img'], 'WEBP', quality=86, method=6)
    big = lambda k: cv2.resize(flat[k], (512, 512), interpolation=cv2.INTER_CUBIC)
    c = json.loads(json.dumps(B)); c['rows'] = B['rows'] + add; q = lambda *ks: [n0 + k for k in ks]
    c['seq'].update({'eat2': q(0, 1, 2, 3), 'drink2': q(4, 5, 6, 7), 'sleep': q(8, 8, 9), 'lie2': q(10), 'wake2': q(11)})
    c['ms'] = dict(c.get('ms', {}), sleep=950)
    feet = PM['pets'][pid]['box'][3]; md = tipOf(big(5), feet, True)
    ea = big(2)[..., 3] > 128; tx = int(md[0]); col = ea[:, max(0, tx - 4):tx + 5].any(1); yy = np.where(col)[0]; yy = yy[(yy > md[1] - 110) & (yy < md[1] + 12)]
    me = [md[0], round(float(yy.max()), 1) if len(yy) else md[1] - 25]
    c['mouth2'] = {'eat': me, 'drink': md}      # 먹기 = 같은 주둥이 줄의 턱 끝 · 마시기 = 혀끝
    c['c2t'] = [round(float(s), 5), round(float(dx), 2), round(float(dy), 2)]
    if LIFT: c['lift2'] = LIFT      # 161단계: 고개 들어 올린 칸(먹기·마시기 2·3번째) — make_acc.py가 머리띠 접점도 같이 올림      # 160단계: 돌봄 시트 칸 좌표 → 방 512 칸 좌표 (s·p + (dx, dy)) — 머리띠 맞춤 JSON 변환용
    c['ms']['wake2'] = 820; c['ms']['lie2'] = 700
    c['noZ'] = True; zi = dict(c.get('zzIn') or {}); zi['sleep'] = False; c['zzIn'] = zi
    META[pid] = c; REPORT[pid] = {'iou': round(iou, 3), 's': round(s, 3), 'mouth': c['mouth2']}
open(mp, 'w', encoding='utf-8').write(txt[:i0] + json.dumps(META, ensure_ascii=False) + txt[j0:])
for k, v in REPORT.items(): print(k.ljust(11), v)
