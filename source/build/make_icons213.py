"""213단계: 청소기(방 청소 단추) · 퀘스트 · 포토카드 앨범 아이콘 — 첨부 그림(투명 배경)을 잘라 160px webp로
   → src/ui_icons_more.js (UI_ICON_SRC에 더함 · 쓸 때는 UIC('vac'|'quest'|'album'))"""
import numpy as np, json, base64, io, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'; IN = '/home/claude/iconsin/v213/'
NAMES = {'vac': 'vac.png', 'quest': 'quest.png', 'album': 'album.png'}
out, meta = {}, {}
for k, f in NAMES.items():
    im = np.asarray(Image.open(IN + f).convert('RGBA')).copy(); al = im[..., 3]
    al[al < 10] = 0; al[al >= 248] = 255; im[..., 3] = al
    ys, xs = np.nonzero(al); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    cr = im[y0:y1, x0:x1]; w, h = x1 - x0, y1 - y0; S = int(max(w, h) * 1.06)
    can = Image.new('RGBA', (S, S), (0, 0, 0, 0)); can.alpha_composite(Image.fromarray(cr), ((S - w) // 2, (S - h) // 2))
    ic = can.convert('RGBa').resize((160, 160), Image.LANCZOS).convert('RGBA')
    os.makedirs(HERE + '/uiicons', exist_ok=True); ic.save(HERE + f'/uiicons/{k}.png')
    b = io.BytesIO(); ic.save(b, 'WEBP', quality=92, alpha_quality=100, method=6)
    out[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(); meta[k] = [int(w), int(h), len(b.getvalue())]
open(SRC + 'ui_icons_more.js', 'w').write('  /* make_icons213.py: 청소기 · 퀘스트 · 앨범 아이콘 (첨부 그림) */\n  Object.assign(UI_ICON_SRC, ' + json.dumps(out) + ');\n')
print(json.dumps(meta))
