"""펫 숍 탭 7개 · 장소 버튼 6개용 그림 아이콘 → src/ui_icons_shop.js (UI_ICON_SRC에 더함). 재료는 앱 안의 실제 그림 (침대·모자·감자·보관함·배경·욕조 등).
   실행: cd build && python3 make_shopicons.py   (사이트 그림은 /home/claude/site_out/korean-tamagotchi 에서 읽음)"""
import base64, io, json, re, sys
from PIL import Image, ImageDraw
SITE = '/home/claude/site_out/korean-tamagotchi/'
SRC = '/home/claude/hub/src/'
N = 96      # 가로세로 (화면에서는 28~34px로 보여서 3배 화면에서도 선명)
atlas_js = open(SRC + 'furn_atlas.js').read()
SHEETS = json.loads(re.search(r'const FURN_SHEETS = (\[.*?\]);', atlas_js, re.S).group(1))
ATLAS = json.loads(re.search(r'const FURN_ATLAS = (\{.*?\});', atlas_js, re.S).group(1))
def sprite(key):
    i, x, y, w, h = ATLAS[key]; return Image.open(SITE + SHEETS[i][0]).convert('RGBA').crop((x, y, x + w, y + h))
def fit(im, size=N, pad=0.04):
    im = im.convert('RGBA'); bb = im.getbbox(); im = im.crop(bb) if bb else im
    s = size * (1 - 2 * pad); r = min(s / im.width, s / im.height)
    im = im.resize((max(1, round(im.width * r)), max(1, round(im.height * r))), Image.LANCZOS)
    c = Image.new('RGBA', (size, size), (0, 0, 0, 0)); c.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2)); return c
def circle(im, bg=None):
    S = N * 4; im = im.resize((S, S), Image.LANCZOS).convert('RGBA')
    if bg: b = Image.new('RGBA', (S, S), bg); b.alpha_composite(im); im = b
    m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).ellipse((0, 0, S - 1, S - 1), fill=255)
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0)); out.paste(im, (0, 0), m); return out.resize((N, N), Image.LANCZOS)
def crop_bg(path, box):
    return Image.open(SITE + path).convert('RGB').crop(box)
out = {}
out['bed'] = fit(sprite('furn3/dog/bed-princess.webp'))
out['hat'] = fit(Image.open(SITE + 'acc/hat-tophat.webp'))
out['potato'] = fit(Image.open(SITE + 'assets/farm/shop/potato.png'))
out['box'] = fit(Image.open(SITE + 'assets/paw-jewel-box/art/basic-closed.webp'))
# 꾸미기: 벽지 + 바닥을 한 장 (둥근 네모)
wall = Image.open(SITE + 'deco/wall-lavender.webp').convert('RGB'); floor = Image.open(SITE + 'deco/floor-oak.webp').convert('RGB')
W, H = 4 * N, 4 * N
sw = wall.crop((0, 0, wall.width, int(wall.height * 0.80))).resize((W, int(H * 0.66)), Image.LANCZOS)
fl = floor.crop((0, int(floor.height * 0.05), floor.width, int(floor.height * 0.62))).resize((W, H - sw.height), Image.LANCZOS)
card = Image.new('RGB', (W, H)); card.paste(sw, (0, 0)); card.paste(fl, (0, sw.height))
d = ImageDraw.Draw(card); d.rectangle((0, sw.height - 7, W, sw.height + 5), fill=(250, 244, 232))      # 걸레받이 선
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).rounded_rectangle((int(W * .06), int(H * .06), int(W * .94), int(H * .94)), radius=int(W * .2), fill=255)
dec = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dec.paste(card.convert('RGBA'), (0, 0), m); out['decor'] = dec.resize((N, N), Image.LANCZOS)
# 장소: 배경 그림을 둥글게 (수평선이 보이게)
out['p-yard'] = circle(crop_bg('assets/yard/background.webp', (300, 40, 940, 680)))
out['p-beach'] = circle(crop_bg('assets/picnic/beach/background.webp', (300, 0, 940, 640)))
out['p-camp'] = circle(crop_bg('assets/picnic/camp/background.webp', (300, 40, 940, 680)))
out['p-club'] = circle(crop_bg('assets/club/background.webp', (300, 60, 940, 700)))
out['p-bath'] = circle(fit(Image.open(SITE + 'assets/bathroom/art/default/tub.png'), N * 4, 0.05), bg=(205, 232, 230, 255))
def uri(im):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=88, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
js = '  /* make_shopicons.py: 펫 숍 탭·장소 버튼 그림 (앱 안의 실제 그림을 작게) */\n  Object.assign(UI_ICON_SRC, ' + json.dumps({k: uri(v) for k, v in out.items()}) + ');\n'
js += "  const SHIC = (k, cls) => `<img class=\"shic${cls ? ' ' + cls : ''}\" src=\"${UI_ICON_SRC[k]}\" alt=\"\" draggable=\"false\">`;      // 숍 탭·장소 그림 한 개 (img)\n"
open(SRC + 'ui_icons_shop.js', 'w').write(js)
print({k: len(uri(v)) for k, v in out.items()}, len(js))
if len(sys.argv) > 1:      # 미리보기
    sheet = Image.new('RGBA', (N * len(out), N), (250, 246, 236, 255))
    for i, v in enumerate(out.values()): sheet.alpha_composite(v, (i * N, 0))
    sheet.convert('RGB').resize((sheet.width * 2, N * 2)).save('/tmp/shots/shopicons.png')
