"""194단계: 세로 교실 — 원화(정사각 5열×4줄)를 폰 화면에 맞게 4열×5줄로 다시 짬
   · 가운데 열(3열)을 바닥 틈에서 잘라 내고 양쪽을 붙임 (마루판이 가로라 이음매가 안 보임)
   · 위쪽 칠판·교탁·부엉이 자리는 칠판 가운데로 같은 너비만큼 잘라 씀 (y 600~650에서 섞음)
   · 5번째 줄 = 4번째 줄 띠를 360px 아래에 한 번 더 (바닥 틈 1966~2004에서 섞음)
   결과: grad/campus.webp(가로 1200) + grad/floor.webp(바닥 이음 타일) + GRAD_META.room2 {size, seats, owl}"""
import json, os
import numpy as np
from PIL import Image
SRC = '/home/claude/grad_assets/assets/graduation/'
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/grad/'
mp = HERE + '/../src/grad_meta.js'; js = open(mp, encoding='utf-8').read()
M = json.loads(js[js.index('{'):js.rindex(';')])
O = np.asarray(Image.open(SRC + M['roomFile']).convert('RGB')).astype(np.float32)
X0, CUT_L, CUT_R, X1 = 80, 840, 1210, 1968           # 남길 가로: [80,840) + [1210,1968)
F = 20                                               # 가운데 이음 섞는 폭
TOP_X = 321                                          # 위 띠 가로 시작 = 칠판(500~1660) 가운데가 화면 가운데 (198단계)
LW, RW = CUT_L - X0, X1 - CUT_R; W = LW + RW         # 760 + 758 = 1518
ROW5 = 360; H = 2048 + ROW5                          # 5번째 줄을 360 아래에
def rows(a):      # 가운데 열을 빼고 붙인 띠 (이음매 F px 섞기)
    L = a[:, X0:CUT_L + F]; R = a[:, CUT_R - F:X1]
    out = np.zeros((a.shape[0], W, 3), np.float32)
    out[:, :LW - F] = L[:, :LW - F]; out[:, LW + F:] = R[:, 2 * F:]
    t = np.linspace(0, 1, 2 * F)[None, :, None]
    out[:, LW - F:LW + F] = L[:, LW - F:LW + F] * (1 - t) + R[:, :2 * F] * t
    return out
canvas = np.zeros((H, W, 3), np.float32)
R0 = rows(O)                                          # 원화 전체 높이
canvas[:2048] = R0
top = O[:, TOP_X:TOP_X + W]
a, b = 600, 650                                       # 위 띠 → 줄 띠 섞기
canvas[:a] = top[:a]
t = np.linspace(0, 1, b - a)[:, None, None]; canvas[a:b] = top[a:b] * (1 - t) + R0[a:b] * t
band = R0[1600:2048]                                  # 4번째 줄 띠 (위아래 바닥 포함)
y0 = 1600 + ROW5                                      # 1960
s0, s1 = 1966, 2004                                   # 둘 다 바닥인 곳에서 섞기
canvas[s1:y0 + band.shape[0]] = band[s1 - y0:]
t = np.linspace(0, 1, s1 - s0)[:, None, None]; canvas[s0:s1] = canvas[s0:s1] * (1 - t) + band[s0 - y0:s1 - y0] * t
img = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))
OW = 1200; k = OW / W; OH = round(H * k)
img.resize((OW, OH), Image.LANCZOS).save(OUT + 'campus.webp', 'WEBP', quality=80, method=6)
tile = img.crop((0, H - 80, W, H)).resize((OW, round(80 * k)), Image.LANCZOS)      # 맨 아래 바닥 → 아래로 이어 붙일 타일
tile.save(OUT + 'floor.webp', 'WEBP', quality=78, method=6)
# 좌석: 원화 1·2·4·5열 → 새 0~3열, 5번째 줄은 4번째 줄 + 360
def mx(x): return x - X0 if x < CUT_L else x - CUT_R + LW
seats = []
for r in range(5):
    src = M['seats'][min(r, 3) * 5:(min(r, 3) + 1) * 5]
    for c, s in enumerate([src[0], src[1], src[3], src[4]]):
        dy = ROW5 if r == 4 else 0
        seats.append({'seat': len(seats) + 1, 'centerX': mx(s['centerX']), 'petTop': s['petTop'] + dy, 'petSize': s['petSize'], 'clipY': s['clipY'] + dy,
                      'desk': [mx(s['desk'][0]), s['desk'][1] + dy, s['desk'][2], s['desk'][3]]})
ob = M['lecture']['owlBox']
M['room2'] = {'size': [W, H], 'seats': seats, 'owl': [ob[0] - TOP_X, ob[1], ob[2], ob[3]], 'window': [1, 5, 9, 13, 17]}
open(mp, 'w', encoding='utf-8').write('  /* 171단계: 졸업(서울 유학) 좌표 — 원본 2048 기준 (build/make_grad.py · grad_kit.py · make_campus2.py가 만듦) */\n  const GRAD_META = ' + json.dumps(M, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('campus', (OW, OH), os.path.getsize(OUT + 'campus.webp') // 1024, 'KB · floor', tile.size, '· seats', len(seats), seats[0], seats[19])
