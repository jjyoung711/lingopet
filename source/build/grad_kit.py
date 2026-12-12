"""189단계: 졸업 공용 그림을 줄임 — 파일 수 한도(아티팩트 512) 때문에
   · kit.webp      = 학사모·한국 지도·비행기표 아이콘(칸 192) + 부엉이 3동작(0.5배) + 탑승기·순항기·착륙기(원본 크기)
   · flightcab.webp = 비행 배경 2×2(1800) 위 + 기내 창문(1600) 아래
   원본(2048 PNG)에서 바로 만들고 GRAD_META.pack / GRAD_META.sheets 를 고침. 예전 icons/owl/planes/flight/cabin.webp는 지움"""
import json, os, re
from PIL import Image
SRC = '/home/claude/grad_assets/assets/graduation/'
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/grad/'
mp = HERE + '/../src/grad_meta.js'; js = open(mp, encoding='utf-8').read()
M = json.loads(js[js.index('{'):js.rindex(';')])
OBJ = Image.open(SRC + M['objectsFile']).convert('RGBA'); OB = M['objects']
def obj(n): x, y, w, h = OB[n]; return OBJ.crop((x, y, x + w, y + h))
def fit(im, S):
    k = min(S / im.width, S / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    o = Image.new('RGBA', (S, S)); o.alpha_composite(im, ((S - im.width) // 2, (S - im.height) // 2)); return o
parts = [(n, fit(obj(n), 192)) for n in ('capButton', 'koreaButton', 'ticket')]
parts += [(n, obj(n).resize((round(OB[n][2] * .5), round(OB[n][3] * .5)), Image.LANCZOS)) for n in ('owlIdle', 'owlPoint', 'owlRead')]
parts += [(n, obj(n)) for n in ('planeBoard', 'planeCruise', 'planeLand')]
# 선반 쌓기: 한 줄에 너비 1024까지
W = 1024; x = y = row = 0; rects = {}; place = []
for n, im in parts:
    if x + im.width > W: x = 0; y += row + 4; row = 0
    rects[n] = [x, y, im.width, im.height]; place.append((n, im, x, y)); x += im.width + 4; row = max(row, im.height)
H = y + row; kit = Image.new('RGBA', (W, H))
for n, im, px, py in place: kit.alpha_composite(im, (px, py))
kit.save(OUT + 'kit.webp', 'WEBP', quality=86, method=6)
fl = Image.open(SRC + M['backdropsFile']).convert('RGB').resize((1800, 1800), Image.LANCZOS)
cb = Image.open(SRC + M['cabin']['file']).convert('RGB').resize((1600, 1600), Image.LANCZOS)
fc = Image.new('RGB', (1800, 3404), (255, 255, 255)); fc.paste(fl, (0, 0)); fc.paste(cb, (0, 1804))
fc.save(OUT + 'flightcab.webp', 'WEBP', quality=80, method=6)
for f in ('icons.webp', 'owl.webp', 'planes.webp', 'flight.webp', 'cabin.webp'):
    if os.path.exists(OUT + f): os.remove(OUT + f)
M['pack'] = {'kit': {'size': [W, H], 'r': rects}}
M['sheets'] = {'flightcab': {'size': [1800, 3404], 'flight': [0, 0, 1800, 1800], 'cabin': [0, 1804, 1600, 1600]}}
open(mp, 'w', encoding='utf-8').write('  /* 171단계: 졸업(서울 유학) 좌표 — 원본 2048 기준 (build/make_grad.py · grad_kit.py가 만듦) */\n  const GRAD_META = ' + json.dumps(M, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('kit', (W, H), os.path.getsize(OUT + 'kit.webp') // 1024, 'KB · flightcab', os.path.getsize(OUT + 'flightcab.webp') // 1024, 'KB · grad files', len(os.listdir(OUT)))
