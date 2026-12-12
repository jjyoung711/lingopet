"""206단계 확인용: 아기 그림에 액세서리를 앱과 같은 계산으로 얹어 한 장에 (모자+반다나 / 핀+나비넥타이 / 머리띠)"""
import json, sys
from PIL import Image, ImageDraw
sys.path.insert(0, '/home/claude/hub/build'); import make_baby_acc as MB
SRC = '/home/claude/hub/src/'; HERE = '/home/claude/hub/build'
t = open(SRC + 'acc_meta.js').read(); i = t.index('ACC_META = ') + 11; j = t.index(';\n', i); META = json.loads(t[i:j])
t = open(SRC + 'baby_acc_meta.js').read(); i = t.index('BABY_ANC = ') + 11; j = t.index(';\n', i); ANC = json.loads(t[i:j])
def piece(img, a, id):
    it = META[id]; v0 = it['v']['front']; at = a['c'] if it['anchor'] == 'crown' else a['s'] if it['anchor'] == 'sideFur' else a['n']
    k = it['k'] * a['w'] / v0['aw']; w, hh = v0['aw'] * k, v0['ah'] * k
    sink = a['w'] * 0.13 if it['v'].get('right') else a['w'] * 0.05 if it['cat'] in ('fruit-toppers', 'toy-props') else 0
    L, T = at[0] - v0['px'] * w, at[1] + sink - v0['py'] * hh
    if it['cat'] == 'bands' and a.get('b'): b = a['b']; w = b[2] * 1.04; hh = v0['ah'] * w / v0['aw']; L = b[0] - w / 2; T = b[1] - hh * 0.9
    im = Image.open(HERE + '/' + v0['img']).convert('RGBA').resize((max(1, round(w)), max(1, round(hh))), Image.LANCZOS)
    img.alpha_composite(im, (round(L), round(T))) if L >= 0 and T >= 0 else img.paste(im, (round(L), round(T)), im)
SETS = [('hat-beret', 'neck-bandana'), ('clip-daisy', 'neck-velvet'), ('band-polka', None), ('hat-tophat', 'neck-check'), ('kr-daenggi', None)]
keys = sys.argv[1:] or [k[2:] for k in ANC]
tiles = []
for k in keys:
    a = ANC['b:' + k]; m = MB.meta(k); sheet = Image.open(m['img']).convert('RGBA'); N = MB.cell512(sheet, m, m['expr']['normal'])
    row = Image.new('RGBA', (256 * len(SETS), 270), (236, 240, 244, 255))
    for n, (hd, nk) in enumerate(SETS):
        c = N.copy()
        if nk: piece(c, a, nk)
        piece(c, a, hd)
        row.alpha_composite(c.resize((256, 256)), (n * 256, 0))
    ImageDraw.Draw(row).text((4, 256), k, fill=(0, 0, 0, 255)); tiles.append(row)
out = Image.new('RGB', (256 * len(SETS), 270 * len(tiles)), 'white')
for n, t in enumerate(tiles): out.paste(t.convert('RGB'), (0, n * 270))
out.save(sys.argv[0].replace('.py', '') + '.jpg' if False else '/tmp/cmp/bacc.jpg', quality=78); print(out.size)
