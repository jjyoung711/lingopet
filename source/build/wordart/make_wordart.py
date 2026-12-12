"""Word pictures from the GPT sheets (3x3, transparent PNG) → wordart/<id>.webp + ../../src/wordart_meta.js
   id = bNN-k (batch, cell 1..9, left→right, top→bottom) as in manifest.json.  Loose marks (sparkles, ticks, ?) stay with the drawing of their cell."""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
UP = '/mnt/user-data/uploads/%s-image.png'
SHEETS = {'01': '5822a2b1', '02': '91b51888', '03': 'a4145c3a', '04': 'c49571fc', '05': '68ef6522', '06': '90616925', '07': 'b501e557', '08': '3bd42e6b',
          '09': '464e84ad', '10': '17360b26', '12': 'c248eeca', '13': '1ce69f28', '14': '555131e2', '15': '9033b907', '16': 'aa89e29b', '17': 'fe3fe463', '18': '1097b826'}
MAXD, PAD = 360, 3
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here)
M = json.load(open('manifest.json'))
cells = {c['id']: c for b in M['batches'] for c in b['cells']}
sizes, report = {}, []
for bid, sid in SHEETS.items():
    im = Image.open(UP % sid).convert('RGBA'); a = np.array(im); H, W = a.shape[:2]
    al = a[..., 3].copy(); al[al < 10] = 0; a[..., 3] = al
    lab, n = ndi.label(ndi.binary_dilation(al > 30, iterations=2))
    objs = ndi.find_objects(lab); area = ndi.sum(al > 30, lab, range(1, n + 1))
    got = {}
    for i, sl in enumerate(objs):
        if area[i] < 25: continue
        cy, cx = (sl[0].start + sl[0].stop) / 2, (sl[1].start + sl[1].stop) / 2
        got.setdefault((min(2, int(cy // (H / 3))), min(2, int(cx // (W / 3)))), []).append(i + 1)
    assert len(got) == 9, (bid, sorted(got))
    for (r, c), ids in sorted(got.items()):
        k = r * 3 + c + 1; cid = f'b{bid}-{k}'; assert cid in cells, cid
        keep = np.isin(lab, ids)
        ys, xs = np.where(keep & (al > 0)); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        over = max(0, c * W / 3 - x0, x1 - (c + 1) * W / 3, r * H / 3 - y0, y1 - (r + 1) * H / 3)
        cut = a[y0:y1, x0:x1].copy(); cut[..., 3] = np.where(keep[y0:y1, x0:x1], cut[..., 3], 0)
        p = Image.fromarray(cut, 'RGBA'); s = min(1.0, MAXD / max(p.size))
        if s < 1: p = p.resize((round(p.width * s), round(p.height * s)), Image.LANCZOS)
        out = Image.new('RGBA', (p.width + 2 * PAD, p.height + 2 * PAD), (0, 0, 0, 0)); out.paste(p, (PAD, PAD))
        out.save(f'{cid}.webp', 'WEBP', quality=86, method=6)
        sizes[cid] = [out.width, out.height]
        report.append((cid, cells[cid]['ko'], out.size, len(ids), int(over), os.path.getsize(f'{cid}.webp')))
# word → picture id.  A word with two meanings in the app (차) is told apart by its English meaning.
words = {}
for b in M['batches']:
    for c in b['cells']:
        if c['id'] not in sizes: continue
        key = c['ko'] + '|' + c['en'] if c['ko'] == '차' else c['ko']
        words[key] = c['id']
for ko, cid in M['reuse'].items():
    if cid in sizes: words[ko] = cid
# 게시 파일 수를 줄이려고 묶음마다 한 장(3×3)으로 다시 붙임: wordart/bNN.webp. 그림 사이 10px 띄움(옆 그림이 묻어나지 않게)
GAP = 10; rects = {}
for bid in SHEETS:
    ids = [f'b{bid}-{k}' for k in range(1, 10)]
    cw = max(sizes[i][0] for i in ids) + GAP; ch = max(sizes[i][1] for i in ids) + GAP
    sheet = Image.new('RGBA', (cw * 3, ch * 3), (0, 0, 0, 0))
    for k, i in enumerate(ids):
        im = Image.open(f'{i}.webp'); x, y = (k % 3) * cw + GAP // 2, (k // 3) * ch + GAP // 2
        sheet.paste(im, (x, y)); rects[i] = [sheet.width, sheet.height, x, y, im.width, im.height]
    sheet.save(f'b{bid}.webp', 'WEBP', quality=86, method=6)
print('sheets', len(SHEETS), sum(os.path.getsize(f'b{b}.webp') for b in SHEETS) // 1024, 'KB')
js = ('  /* 단어 그림 (지피티 시트를 칸별로 잘라 묶음마다 한 장으로 다시 붙인 wordart/bNN.webp). 단어 → 그림 id(bNN-k), id → [시트 가로, 세로, x, y, w, h]. 그림이 없는 단어는 예전 그림 그대로 */\n'
      '  const WORDART_WORDS = ' + json.dumps(words, ensure_ascii=False) + ';\n'
      '  const WORDART_RECT = ' + json.dumps(rects) + ';\n')
open('../../src/wordart_meta.js', 'w', encoding='utf-8').write(js)
for r in report:
    if r[4] > 20 or r[3] > 6: print('check', r)
print(len(sizes), 'pictures,', len(words), 'words;', sum(r[5] for r in report) // 1024, 'KB')
