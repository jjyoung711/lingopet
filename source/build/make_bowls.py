"""158단계: 그릇 가구 그림마다 밥·물이 담긴 입구(타원) 자리 → src/bowl_meta.js  BOWL_OPEN[그림 경로] = { f: [cx, cy, rx, ry], w: [...] } (그림 상자에 대한 비율)
   물: 하늘색 영역 · 밥: 물 그릇을 그림 가운데 기준으로 뒤집은 자리 (두 그릇이 좌우 대칭). 한 그릇짜리(햄스터 Food Bowl)는 가운데"""
import json, os, numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(HERE + '/../src/furn_atlas.js', encoding='utf-8').read()
def obj(n): i = s.index('const ' + n + ' = ') + len('const ' + n + ' = '); j = s.index(';\n', i); return json.loads(s[i:j])
SH, A = obj('FURN_SHEETS'), obj('FURN_ATLAS'); cache = {}
OUT = {}
import colorsys
def comp(mask, minfrac, H):
    lab, n = ndimage.label(ndimage.binary_closing(mask, iterations=2))
    if not n: return None
    sizes = ndimage.sum(mask, lab, range(1, n + 1)); big = int(np.argmax(sizes)) + 1
    if sizes[big - 1] < minfrac: return None
    ys, xs = np.where(lab == big); return xs.min(), xs.max(), ys.min(), ys.max()
for k, (si, x, y, w, h) in A.items():
    if 'bowl' not in k: continue
    f = SH[si][0]; cache.setdefault(f, Image.open(HERE + '/' + f).convert('RGBA')); im = np.asarray(cache[f].crop((x, y, x + w, y + h))).astype(np.float32) / 255
    r, g, b, a = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b); sat = (mx - mn) / np.maximum(mx, 1e-3)
    hue = np.zeros_like(mx); d = np.maximum(mx - mn, 1e-6)
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    top = np.zeros_like(a, bool); top[: int(h * 0.7)] = True
    water = (a > 0.8) & (hue > 165) & (hue < 215) & (sat > 0.12) & (mx > 0.55) & top
    food = (a > 0.8) & top & ((((hue < 55) | (hue > 340)) & (sat > 0.35) & (mx < 0.9) & (mx > 0.2)) | ((hue >= 55) & (hue < 100) & (sat > 0.3)) | (mx < 0.28))
    wb = comp(water, w * h * 0.012, h); fb = comp(food & ~water, w * h * 0.012, h)
    el = lambda bb: [round((bb[0] + bb[1]) / 2 / w, 4), round((bb[2] + bb[3]) / 2 / h, 4), round((bb[1] - bb[0]) / 2 / w, 4), round((bb[3] - bb[2]) / 2 / h, 4)]
    o = {}
    if wb:
        o['w'] = el(wb); cxw, cyw, rxw, ryw = o['w']; mcx = 1 - cxw          # 밥 그릇 = 물 그릇의 거울 자리 근처에서만 찾음 (그릇 몸통 색과 섞이지 않게)
        X0, X1, Y0, Y1 = int((mcx - rxw * 1.25) * w), int((mcx + rxw * 1.25) * w), int((cyw - ryw * 1.5) * h), int((cyw + ryw * 1.5) * h)
        win = np.zeros_like(food); win[max(0, Y0):Y1, max(0, X0):X1] = True; fb2 = comp(food & ~water & win, w * h * 0.006, h)
        if fb2:
            e2 = el(fb2)
            o['f'] = e2 if 0.6 < e2[2] / rxw < 1.35 and 0.5 < e2[3] / ryw < 1.6 else [round(mcx, 4), cyw, rxw, ryw]
        else: o['f'] = [round(mcx, 4), cyw, rxw, ryw]
    elif fb: o['f'] = el(fb)
    if not o: o = {'f': [0.5, 0.3, 0.33, 0.13]}
    if 'w' not in o: o['one'] = 1
    OUT[k] = o
# 무료 기본 그릇 (SVG, viewBox 110×42): 입구 = 안쪽 타원
OUT['plain'] = {'f': [30 / 110, 20 / 42, 16 / 110, 3.4 / 42], 'w': [80 / 110, 20 / 42, 16 / 110, 3.4 / 42]}
open(HERE + '/../src/bowl_meta.js', 'w', encoding='utf-8').write('  /* make_bowls.py: 그릇 그림마다 밥·물 입구 (그림 상자 비율 cx, cy, rx, ry) */\n  const BOWL_OPEN = ' + json.dumps(OUT) + ';\n')
# 확인용 그림
from PIL import ImageDraw
ims = []
for k in [k for k in A if 'bowl' in k]:
    si, x, y, w, h = A[k]; c = cache[SH[si][0]].crop((x, y, x + w, y + h)); bg = Image.new('RGBA', c.size, (200, 170, 130, 255)); bg.alpha_composite(c); d = ImageDraw.Draw(bg)
    for key, col in (('f', 'red'), ('w', 'blue')):
        if key in OUT[k]: cx, cy, rx, ry = OUT[k][key]; d.ellipse(((cx - rx) * w, (cy - ry) * h, (cx + rx) * w, (cy + ry) * h), outline=col, width=3)
    ims.append(bg.convert('RGB').resize((200, int(200 * h / w))))
cols = 6; H = max(i.height for i in ims); O = Image.new('RGB', (200 * cols, H * ((len(ims) + cols - 1) // cols)), 'white')
for i, im in enumerate(ims): O.paste(im, ((i % cols) * 200, (i // cols) * H))
O.save('/tmp/bowl_open.png'); print(len(OUT), O.size)
