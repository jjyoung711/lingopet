"""Measure a hamster water-bottle rig picture (assets/hamster-care/bottles/sb-*-bottle.webp) for geometry.js.
Prints the rig entry: the sipper (tip, tubeRects, tubeBounds) is read from the picture; tank, inlet and cap are copied from a
base rig, and only when the glass body outline matches that base within 2px (otherwise measure them by hand).
usage: bottle_rig.py PICTURE [BASE_KEY=sb-natural-bottle]      self-check: bottle_rig.py --check"""
import json, os, re, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ART = HERE + '/assets/hamster-care/'
def rigs(): 
    s = open(ART + 'geometry.js', encoding='utf-8').read(); t = s[s.index('"bottles":') + 10:]; d = 0
    for n, ch in enumerate(t):
        d += ch == '{'; d -= ch == '}'
        if d == 0: return json.loads(t[:n + 1])
def runs(row):
    out, x = [], 0
    while x < len(row):
        if row[x]:
            s = x
            while x < len(row) and row[x]: x += 1
            out.append((s, x))
        else: x += 1
    return out
def measure(path, base_key='sb-natural-bottle'):
    im = Image.open(path).convert('RGBA'); W, H = im.size; A = np.asarray(im)[:, :, 3]; solid = A >= 112
    # sipper: the lowest long horizontal run that starts in the left fifth of the canvas
    rows = [(y, r[0]) for y in range(H) for r in [runs(solid[y])] if r and r[0][0] < W * .2 and r[0][1] - r[0][0] > W * .12]
    top, bot = rows[0][0], rows[-1][0]; left = int(np.median([r[1][0] for r in rows[len(rows) // 4: -len(rows) // 4 or None]]))
    # the straight part ends where the tube starts to rise (its top edge leaves the row it runs along)
    edge = [int(np.argmax(solid[top - 6:bot + 2, x])) for x in range(left + 12, int(W * .5))]; flat = int(np.median(edge[:20]))
    bend = left + 12 + next((i for i, e in enumerate(edge) if e < flat - 1), len(edge)) - 4
    rects = []
    for y in range(top - 1, bot + 3):
        r = [q for q in runs(solid[y]) if q[0] < bend]
        if not r: continue
        x0, x1 = r[0][0], min(r[0][1], bend)
        if rects and rects[-1][0] == x0 and rects[-1][2] == x1 and rects[-1][3] == y: rects[-1][3] = y + 1
        else: rects.append([x0, y, x1, y + 1])
    n = lambda r: [r[0] / W, r[1] / H, r[2] / W, r[3] / H]
    out = {'tip': [(left + 3.2) / W, (top + bot + 1) / 2 / H], 'size': [W, H], 'tubeRects': [n(r) for r in rects],
           'tubeBounds': n([min(r[0] for r in rects), rects[0][1], max(r[2] for r in rects), rects[-1][3]])}
    base = rigs()[base_key]; bim = np.asarray(Image.open(ART + 'bottles/' + base_key + '.webp').convert('RGBA'))[:, :, 3] > 40; mine = A > 40
    ys = [p[1] for p in base['tank']]; y0, y1 = int(min(ys) * H), int(max(ys) * H); lim = int(max(p[0] for p in base['tank']) * W) + 12      # glass body rows, left of the stand
    def ext(m): return np.array([[np.nonzero(m[y, :lim])[0].min(), np.nonzero(m[y, :lim])[0].max()] for y in range(y0, y1)])
    off = int(np.abs(ext(mine) - ext(bim)).max()) if (W, H) == tuple(base['size']) else 99
    if off <= 2: out.update(inlet=base['inlet'], tank=base['tank'], cap=base['cap'], scale=base['scale'])
    return out, off
if __name__ == '__main__':
    if sys.argv[1] == '--check':      # the stored rig of the basic bottle must come back from its own picture
        got, off = measure(ART + 'bottles/sb-natural-bottle.webp'); want = rigs()['sb-natural-bottle']; W, H = want['size']
        d = [abs(got['tip'][0] - want['tip'][0]) * W, abs(got['tip'][1] - want['tip'][1]) * H] + [abs(a - b) * (W if i % 2 == 0 else H) for i, (a, b) in enumerate(zip(got['tubeBounds'], want['tubeBounds']))]
        assert off == 0 and max(d) <= 3, (off, d); print('ok: tip and tube bounds within', round(max(d), 1), 'px of the stored basic rig')
    else:
        got, off = measure(sys.argv[1], *sys.argv[2:3]); print('glass body outline differs from the base by', off, 'px' + ('' if off <= 2 else ' — measure tank, inlet, cap and scale by hand'), file=sys.stderr)
        print(json.dumps(got))
