"""86단계: 방 아이콘 7개 (위생·애정도·밥·물·산책·샵·장난감) — 첨부한 한 장(투명 배경)에서 잘라 128px webp로
   → src/ui_icons_meta.js (data URI, 파일 수 늘지 않게 index.html 안에)"""
import numpy as np, json, base64, io, os
from PIL import Image
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'; IN = '/home/claude/iconsin/icons.png'
NAMES = [['clean', 'aff', 'food', 'water'], ['walk', 'shop', 'toys']]
COLS = [[310, 628, 990], [332, 650]]            # 줄마다 아이콘 사이 경계 x
def which(cx, cy):
    r = 0 if cy < 620 else 1; c = int(np.searchsorted(COLS[r], cx)); return NAMES[r][c]
def main():
    im = np.asarray(Image.open(IN).convert('RGBA')).copy(); al = im[..., 3]
    al[al >= 248] = 255; im[..., 3] = al                                   # 안쪽은 완전히 불투명하게 (원본이 253 정도라 살짝 비침)
    lab, n = ndi.label(al > 8, structure=np.ones((3, 3))); groups = {}
    for i, sl in enumerate(ndi.find_objects(lab)):
        m = lab[sl] == i + 1
        if m.sum() < 30: continue
        yy, xx = np.nonzero(m); k = which(sl[1].start + xx.mean(), sl[0].start + yy.mean())
        g = groups.setdefault(k, [10 ** 6, 10 ** 6, 0, 0, []]); g[0] = min(g[0], sl[1].start); g[1] = min(g[1], sl[0].start); g[2] = max(g[2], sl[1].stop); g[3] = max(g[3], sl[0].stop); g[4].append(i + 1)
    out, meta = {}, {}
    for k, (x0, y0, x1, y1, ids) in groups.items():
        keep = np.isin(lab[y0:y1, x0:x1], ids); cr = im[y0:y1, x0:x1].copy(); cr[~keep] = 0      # 옆 아이콘 조각이 섞이지 않게
        w, h = x1 - x0, y1 - y0; S = int(max(w, h) * 1.06); can = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        can.alpha_composite(Image.fromarray(cr), ((S - w) // 2, (S - h) // 2))
        ic = can.convert('RGBa').resize((128, 128), Image.LANCZOS).convert('RGBA')            # 투명 가장자리가 검게 번지지 않게 (곱한 알파로 줄임)
        ic.save(HERE + f'/uiicons/{k}.png'); b = io.BytesIO(); ic.save(b, 'WEBP', quality=92, alpha_quality=100, method=6)
        out[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(); meta[k] = [w, h, len(b.getvalue())]
    open(SRC + 'ui_icons_meta.js', 'w').write('  /* make_uiicons.py: 방 아이콘 7개 (첨부 그림). 쓸 때는 NEW_IC.x (32×32 svg 안의 그림이라 기존 아이콘 자리·크기 그대로) */\n  const UI_ICON_SRC = ' + json.dumps(out) + ';\n')
    print(json.dumps(meta))
main()
