"""171단계: 졸업(서울 유학) 원화 → 화면용 파생 그림 + 좌표 데이터

   원본: /home/claude/grad_assets/assets/graduation/*.png (2048 투명 원본은 그대로 두고 읽기만 함)
   결과: build/grad/*.webp, src/grad_meta.js

   · t-<품종>.webp   여행 컷 (펫마다, 비행할 때와 졸업 창에서만 읽음) 칸 400px, 4열×2줄
                     [0,0 캐리어 정지][0,1 계단][0,2 창 얼굴][0,3 인사] / [0,4 졸업사진][보행 A][보행 B][액자에 넣은 사진]
                     보행 시트(칸 336)는 같은 비율로 400에 맞춤 → 두 시트의 펫 크기가 같음(원화 높이 비 1.19 = 400/336)
   · c-<품종>.webp   교실 컷 (그 반에 앉은 펫만 읽음) 칸 256px, 5열×5줄
                     0~3줄 = 원화 1~4행(듣기·준비·동작·마무리) × 5벌 / 4줄 [액자에 넣은 사진]
   · icons.webp      학사모·한국 지도·비행기표 (칸 192, 비율 유지해 가운데)
   · owl.webp        부엉이 교수님 3동작 (0.5배)
   · planes.webp     탑승기·순항기·착륙기 (원본 크기)
   · flight.webp     비행 배경 2×2 (1800)
   · cabin.webp      기내 창문 배경 (1600)
   · campus.webp     20석 강의실 (1800)
"""
import json, os, re
from PIL import Image

SRC = '/home/claude/grad_assets/assets/graduation/'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = HERE + '/grad/'
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT): os.remove(OUT + f)

SPEC = open('/mnt/user-data/uploads/0f5f560d-LingoPet_Graduation_Claude_KO.txt', encoding='utf-8').read()
META = json.loads(SPEC[SPEC.index('{"canvas"'):].strip())
ORDER = META['suitcaseWalk']['speciesOrder']
APP = {'maltese': 'maltese', 'italian_greyhound': 'greyhound', 'shih_tzu': 'shihtzu', 'pomeranian': 'pom', 'golden_retriever': 'golden',
       'yorkshire_terrier': 'yorkie', 'jack_russell': 'jrt', 'chihuahua': 'chihuahua', 'orange_tabby': 'korshort', 'blue_cat': 'british',
       'siamese': 'siamese', 'ragdoll': 'ragdoll', 'white_rabbit': 'minirex', 'lop_rabbit': 'lop', 'golden_hamster': 'hamster',
       'dwarf_hamster': 'djungarian', 'giraffe': 'giraffe', 'sloth': 'sloth'}
FILES = sorted(f for f in os.listdir(SRC) if f.startswith('Pet_'))
assert len(FILES) == 18
def save(im, name, q=82): im.save(OUT + name, 'WEBP', quality=q, method=6); return os.path.getsize(OUT + name)

A = META['petAtlas']; I0, C0 = A['inset'], A['cell']
def cell(P, r, c): return P.crop((I0 + C0 * c, I0 + C0 * r, I0 + C0 * (c + 1), I0 + C0 * (r + 1)))
SW = META['suitcaseWalk']; WALK = Image.open(SRC + SW['file']).convert('RGBA')
def walk(i, p):
    k = 2 * i + p; x, y = SW['inset'] + SW['cell'] * (k % SW['columns']), SW['inset'] + SW['cell'] * (k // SW['columns'])
    return WALK.crop((x, y, x + SW['cell'], y + SW['cell'])).resize((400, 400), Image.LANCZOS)

OBJ = Image.open(SRC + META['objectsFile']).convert('RGBA'); OB = META['objects']
def obj(n): x, y, w, h = OB[n]; return OBJ.crop((x, y, x + w, y + h))

# 액자: 가운데 투명한 창(사진 자리)을 찾음 → 초상을 그 뒤에 넣고 액자를 위에
FRAME = obj('photoFrame'); fa = FRAME.getchannel('A'); FW, FH = FRAME.size
def hole():
    cx, cy = FW // 2, FH // 2; x0 = x1 = cx; y0 = y1 = cy
    while x0 > 0 and fa.getpixel((x0 - 1, cy)) < 20: x0 -= 1
    while x1 < FW - 1 and fa.getpixel((x1 + 1, cy)) < 20: x1 += 1
    while y0 > 0 and fa.getpixel((cx, y0 - 1)) < 20: y0 -= 1
    while y1 < FH - 1 and fa.getpixel((cx, y1 + 1)) < 20: y1 += 1
    return x0, y0, x1 + 1, y1 + 1
HX0, HY0, HX1, HY1 = hole(); HW, HH = HX1 - HX0, HY1 - HY0
def framed(P):
    por = cell(P, 0, 4); bb = por.getchannel('A').point(lambda a: 255 if a > 30 else 0).getbbox(); por = por.crop(bb)
    k = min(HW * 0.9 / por.width, HH * 0.93 / por.height)      # 학사모 위·양옆에 여백, 가운 아래는 창 아래 끝에 닿음
    por = por.resize((round(por.width * k), round(por.height * k)), Image.LANCZOS)
    out = Image.new('RGBA', FRAME.size, (0, 0, 0, 0)); back = Image.new('RGBA', (HW, HH))
    for yy in range(HH):                                          # 사진 바탕: 옅은 하늘색 → 크림 (그림자 없는 스튜디오 느낌)
        t = yy / max(1, HH - 1); c = tuple(round(a + (b - a) * t) for a, b in zip((214, 233, 246), (250, 241, 226))) + (255,)
        for xx in range(HW): back.putpixel((xx, yy), c)
    out.alpha_composite(back, (HX0, HY0))
    out.alpha_composite(por, (HX0 + (HW - por.width) // 2, HY1 - por.height))
    out.alpha_composite(FRAME)
    return out
def fit(im, S):                                                   # 비율을 지켜 S×S 칸 가운데
    k = min(S / im.width, S / im.height); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    o = Image.new('RGBA', (S, S)); o.alpha_composite(im, ((S - im.width) // 2, (S - im.height) // 2)); return o

total = 0
for i, n in enumerate(ORDER):
    f = FILES[i]; assert re.match(r'Pet_%02d_' % (i + 1), f), (i, f)
    P = Image.open(SRC + f).convert('RGBA'); assert P.size == (2048, 2048), f
    fr = framed(P)
    T = Image.new('RGBA', (1600, 800))
    for c in range(4): T.alpha_composite(cell(P, 0, c), (400 * c, 0))
    T.alpha_composite(cell(P, 0, 4), (0, 400)); T.alpha_composite(walk(i, 0), (400, 400)); T.alpha_composite(walk(i, 1), (800, 400)); T.alpha_composite(fit(fr, 400), (1200, 400))
    total += save(T, 't-%s.webp' % APP[n], 84)
    Cs = Image.new('RGBA', (1280, 1280))
    for r in range(4):
        for c in range(5): Cs.alpha_composite(cell(P, r + 1, c).resize((256, 256), Image.LANCZOS), (256 * c, 256 * r))
    Cs.alpha_composite(fit(fr, 256), (0, 1024))
    total += save(Cs, 'c-%s.webp' % APP[n], 84)

ic = Image.new('RGBA', (576, 192))
for k, nm in enumerate(['capButton', 'koreaButton', 'ticket']): ic.alpha_composite(fit(obj(nm), 192), (192 * k, 0))
total += save(ic, 'icons.webp', 88)

def pack(names, k, name, vertical):
    ims = [obj(n) for n in names]; ims = [im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS) for im in ims]
    W = max(im.width for im in ims) if vertical else sum(im.width for im in ims) + 4 * len(ims)
    H = sum(im.height for im in ims) + 4 * len(ims) if vertical else max(im.height for im in ims)
    sheet = Image.new('RGBA', (W, H)); rects = {}; p = 0
    for nm, im in zip(names, ims):
        xy = (0, p) if vertical else (p, 0); sheet.alpha_composite(im, xy); rects[nm] = [xy[0], xy[1], im.width, im.height]; p += (im.height if vertical else im.width) + 4
    return sheet, rects, [W, H]
owl, OWL, OWLS = pack(['owlIdle', 'owlPoint', 'owlRead'], 0.5, 'owl', False); total += save(owl, 'owl.webp', 86)
pl, PLN, PLS = pack(['planeBoard', 'planeCruise', 'planeLand'], 1.0, 'planes', True); total += save(pl, 'planes.webp', 86)

def big(file, S, name, q=80):
    im = Image.open(SRC + file).convert('RGB'); assert im.size == (2048, 2048), file
    return save(im.resize((S, S), Image.LANCZOS), name, q)
total += big(META['backdropsFile'], 1800, 'flight.webp')
total += big(META['cabin']['file'], 1600, 'cabin.webp')
total += big(META['roomFile'], 1800, 'campus.webp')

meta = dict(META)
meta['app'] = [APP[n] for n in ORDER]                             # 출석부 순서 → 앱 품종 id
meta['pack'] = {'owl': {'size': OWLS, 'k': 0.5, 'r': OWL}, 'planes': {'size': PLS, 'k': 1.0, 'r': PLN}}
meta['frameHole'] = [HX0, HY0, HW, HH, FW, FH]
meta['files'] = {'flight': 1800, 'cabin': 1600, 'campus': 1800}
meta['acts'] = ['Typing on a laptop', 'Raising a paw to ask a question', 'Reading a book', 'Taking notes with a pencil', 'Passing a handout to a friend', 'Looking out the window, ears up',
                'Nodding along with headphones', 'Eating a piece of gimbap', 'Following the chalk on the board', 'Studying a chart with a magnifier', 'Practicing a presentation',
                'Organizing notes with sticky tabs', 'Writing with a carrot pen', 'Lifting a floppy ear and nodding', 'Snacking on sunflower seeds', 'Reviewing seed word cards',
                'Checking the horns in a hand mirror', 'Dozing off, then waking up']
open(HERE + '/../src/grad_meta.js', 'w', encoding='utf-8').write(
    '  /* 171단계: 졸업(서울 유학) 좌표 — 원본 2048 기준 (build/make_grad.py가 만듦) */\n  const GRAD_META = ' + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('files', len(os.listdir(OUT)), 'KB', total // 1024, 'hole', (HX0, HY0, HW, HH))
# 189단계: 공용 그림은 kit.webp · flightcab.webp 두 장으로 다시 묶음
import runpy; runpy.run_path(HERE + '/grad_kit.py')
# 203단계: 손으로 바꾼 여행 컷 (grad_src/*-walk.png)
runpy.run_path(HERE + "/grad_override.py")
