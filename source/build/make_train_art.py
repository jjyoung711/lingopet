"""132단계: 기차 여행 지도 그림 — 보내 주신 기차·증기·펫 그림을 잘라 기차(기관차·객차·바퀴)와 탑승 펫 그림으로.
   원본: /home/claude/train_src/ (사용자 첨부 원본 그대로)
   결과: journey/train/*.webp, journey/ride/<품종>-0.webp(가만히) · -1.webp(손 흔들며 웃기), journey/train_meta.json"""
import json, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

SRC = '/home/claude/train_src/'
OUT = '/home/claude/hub/build/journey/'
os.makedirs(OUT + 'train', exist_ok=True); os.makedirs(OUT + 'ride', exist_ok=True)

def save(im, path, q=84):
    im.save(path, 'WEBP', quality=q, method=5, alpha_quality=100)

# ── 기차: 객차(왼쪽, 연결 고리 포함) · 기관차(오른쪽) ──
T = Image.open(SRC + '18319a50.png').convert('RGBA')
X0, Y0, X1, Y1 = 72, 160, 1700, 830            # 그림이 있는 범위
SPLIT = 768                                     # 연결 고리(회색 고리) 바로 오른쪽
S = 0.5                                         # 결과 크기 (원본의 절반 — 화면에서 160~200px 너비로 씀)
ROOF = (700, 360)                               # 기관차 지붕이 객차 쪽으로 튀어나온 부분: x 700 이후 · y 360 위는 기관차
def part(x0, x1, keep):
    im = T.crop((x0, Y0, x1, Y1)); a = np.asarray(im).copy()
    yy, xx = np.mgrid[Y0:Y1, x0:x1]
    a[~keep(xx, yy), 3] = 0
    im = Image.fromarray(a)
    return im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS)
save(part(X0, SPLIT, lambda x, y: ~((x >= ROOF[0]) & (y < ROOF[1]))), OUT + 'train/wagon.webp')
save(part(ROOF[0], X1, lambda x, y: (x >= SPLIT) | (y < ROOF[1])), OUT + 'train/loco.webp')

# 바퀴: 둥근 그림을 그대로 오려 내고, 돌아가는 게 보이게 테두리 홈 6개 + 축 옆 작은 핀을 그려 넣음
WHEELS = {'s': [(229.5, 702.0, 106)], 'l': [(969.0, 699.0, 126)]}
def wheel(cx, cy, r, pin):
    box = (round(cx - r), round(cy - r), round(cx + r), round(cy + r))
    im = T.crop(box).copy()
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((1, 1, im.width - 2, im.height - 2), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(0.8))
    a = np.asarray(im).copy(); a[:, :, 3] = np.minimum(a[:, :, 3], np.asarray(m)); im = Image.fromarray(a)
    d = ImageDraw.Draw(im, 'RGBA'); c = im.width / 2
    import math
    for k in range(6):
        t = k * math.pi / 3
        x1, y1 = c + math.cos(t) * r * 0.66, c + math.sin(t) * r * 0.66
        x2, y2 = c + math.cos(t) * r * 0.86, c + math.sin(t) * r * 0.86
        d.line((x1, y1, x2, y2), fill=(150, 52, 34, 120), width=max(3, round(r * 0.07)))
    if pin:
        pr = r * 0.11; px, py = c + r * 0.5, c
        d.ellipse((px - pr, py - pr, px + pr, py + pr), fill=(196, 132, 58, 255), outline=(140, 84, 30, 255), width=2)
    return im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS)
save(wheel(229.5, 702.0, 106, False), OUT + 'train/wheel_s.webp')
save(wheel(969.0, 699.0, 126, True), OUT + 'train/wheel_l.webp')

# ── 증기 3단계 (작음 → 큼 → 흩어짐) ──
St = Image.open(SRC + '51d25106.png').convert('RGBA'); al = np.asarray(St)[:, :, 3]
puffs = []
for (a0, a1) in [(150, 560), (760, 1360), (1440, 2172)]:
    sub = al[:, a0:a1]; ys, xs = np.where(sub > 10)
    box = (a0 + xs.min() - 4, ys.min() - 4, a0 + xs.max() + 4, ys.max() + 4)
    im = St.crop(box); k = 220 / max(im.width, im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    puffs.append(im.size); save(im, OUT + f'train/steam{len(puffs)}.webp', 80)

# ── 탑승 펫: 가만히(왼쪽 칸) · 손 흔들며 웃기(오른쪽 칸). 두 칸을 같은 틀로 잘라서 바꿔 끼워도 움직이지 않게 ──
SHEETS = [('46dd119c', 4, ['maltese', 'greyhound', 'shihtzu', 'pom']), ('b78add64', 4, ['korshort', 'british', 'siamese', 'ragdoll']),
          ('060c998c', 4, ['minirex', 'lop', 'hamster', 'djungarian']), ('25f2f903', 2, ['giraffe', 'sloth']),
          ('452e53a3', 1, ['chihuahua']), ('7040ed09', 1, ['yorkie']), ('3171dd90', 1, ['jrt']), ('52922741', 1, ['golden'])]      # 137단계: 나중에 보내 주신 네 마리
ride = {}
for f, rows, names in SHEETS:
    im = Image.open(SRC + f + '.png').convert('RGBA'); W, H = im.size; cw, ch = W // 2, H // rows
    A = np.asarray(im)[:, :, 3]
    for r, name in enumerate(names):
        boxes = []
        for c in range(2):
            sub = A[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]; ys, xs = np.where(sub > 16)
            boxes.append((xs.min(), ys.min(), xs.max(), ys.max()))
        u = (min(b[0] for b in boxes) - 6, min(b[1] for b in boxes) - 6, max(b[2] for b in boxes) + 6, max(b[3] for b in boxes) + 4)
        frames = []
        for c in range(2):
            cell = im.crop((c * cw + u[0], r * ch + u[1], c * cw + u[2], r * ch + u[3]))
            k = 280 / cell.height; cell = cell.resize((round(cell.width * k), 280), Image.LANCZOS)
            save(cell, OUT + f'ride/{name}-{c}.webp', 82); frames.append(cell.size)
        idle = boxes[0]
        ride[name] = {'w': frames[0][0], 'h': frames[0][1], 'cx': round(((idle[0] + idle[2]) / 2 - u[0]) / (u[2] - u[0]), 3)}      # 몸 가운데(가만히 칸 기준)

meta = {
    'box': [X0, Y0, X1, Y1], 'split': SPLIT, 'scale': S,
    'wagon': {'w': round((SPLIT - X0) * S), 'h': round((Y1 - Y0) * S), 'wheels': [[229.5 - X0, 702 - Y0, 106], [521 - X0, 703.5 - Y0, 106]], 'rim': 464 - Y0, 'seat': [150 - X0, 655 - X0]},
    'loco': {'x0': ROOF[0] - X0, 'w': round((X1 - ROOF[0]) * S), 'h': round((Y1 - Y0) * S), 'wheels': [[969 - ROOF[0], 699 - Y0, 126], [1356.5 - ROOF[0], 698.5 - Y0, 126]], 'chimney': [1399 - ROOF[0], 236 - Y0]},
    'ground': 826 - Y0, 'steam': puffs, 'ride': ride,
}
json.dump(meta, open(OUT + 'train_meta.json', 'w'), indent=1)
print(json.dumps({k: (v if k != 'ride' else len(v)) for k, v in meta.items()})[:600])
