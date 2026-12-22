"""stage 7c (Dot 4e1b530): panda young water/food with the ORIGINAL head-down pose from main's pets/panda.webp (3x2, cell 5),
unchanged pixels, scaled by the same factor that maps main's atlas cell 0 onto the feeding sheet's sitting frame, feet on the
sitting feet line, rump at the sitting rump x. Frames 0/7 = feeding sheet's sitting frame, 1-2 = the stage-7b small lean
(transition), 3-6 = the head-down pose (6 rises back by 2 %). mouth = just under the nose; touch = in front of the paws on
the bowl side. Writes NEW assets/trial/panda-y-<kind>-down.webp + frames.json entries (water/food; Main/lean kept).
Usage: python panda_down.py <trial_root>"""
import json, sys, numpy as np
from PIL import Image
T = sys.argv[1]
atl = Image.open(T + '/pets/panda.webp').convert('RGBA'); C = atl.width // 3
bb = lambda im: (lambda a: (a.any(0).nonzero()[0].min(), a.any(0).nonzero()[0].max(), a.any(1).nonzero()[0].min(), a.any(1).nonzero()[0].max()))(np.asarray(im)[..., 3] > 20)
a0 = atl.crop((0, 0, C, C)); a5 = atl.crop((2 * C, C, 3 * C, 2 * C)); NOSE5 = (308, 303)      # nose blob in cell 5 (measured on the 512 cell)
def rows(im, u, n=32):
    a = np.asarray(im)[..., 3] > 128; yy = a.any(1).nonzero()[0]; out = []
    for y in np.linspace(yy.min(), yy.max(), n).astype(int):
        e = np.diff(np.concatenate([[0], a[y].astype(int), [0]])); s, t = (e == 1).nonzero()[0], (e == -1).nonzero()[0]
        out.append([round(float(u(y)), 6)] + [round(float(u(v)), 6) for p in zip(s, t) for v in p])
    return out
for Q in (T + '/assets/room-feed/frames.json', T + '/source/packs/room_feed/assets/room-feed/frames.json'):
    q = json.loads(open(Q, encoding='utf-8', newline='').read()); PAD = q['padding']; gx, gy = q['grid']; S = q['size']; A = q['actions']['panda@young']
    u = lambda px: (px / S - PAD) / (1 - 2 * PAD)
    for kind in ('water', 'food'):
        base = A[kind + 'Main']; lean = Image.open(T + '/assets/trial/panda-y-%s-lean.webp' % kind).convert('RGBA'); A.setdefault(kind + 'Lean', A[kind])
        cell = lambda im, i: im.crop((i % gx * S, i // gx * S, i % gx * S + S, i // gx * S + S))
        sit = cell(lean, 0); sx0, sx1, sy0, sy1 = bb(sit); ax0, ax1, ay0, ay1 = bb(a0); k = (sx1 - sx0) / (ax1 - ax0)
        d5 = a5.resize((round(C * k), round(C * k)), Image.LANCZOS); dx0, dx1, dy0, dy1 = bb(d5)
        down = Image.new('RGBA', (S, S)); ox, oy = sx0 - dx0, sy1 - dy1; down.alpha_composite(d5, (ox, oy))
        nose = (ox + NOSE5[0] * k, oy + NOSE5[1] * k); mouth = (nose[0], nose[1] + 14 * k)
        low = np.asarray(down)[..., 3][sy1 - 40:sy1] > 128; edge = low.any(0).nonzero()[0].max()
        touch = (edge + 0.03 * S * (1 - 2 * PAD), sy1 - 0.03 * S * (1 - 2 * PAD))
        atlas = Image.new('RGBA', lean.size); frames = []
        for i in range(8):
            if i in (0, 1, 2, 7): im, fr = cell(lean, i), A[kind + 'Lean']['frames'][i]
            else:
                im = down
                if i == 6: im = Image.new('RGBA', (S, S)); im.alpha_composite(down.resize((S, round(S * .98))), (0, round(sy1 * .02)))
                fr = {kk: vv for kk, vv in base['frames'][4].items() if kk not in ('rows', 'bodyRows', 'headBox', 'headMatrix', 'transform')}
                fr.update(mouth=[round(float(u(mouth[0])), 5), round(float(u(mouth[1])), 5)], touch=[round(float(u(touch[0])), 5), round(float(u(touch[1])), 5)], rows=rows(im, u))
            atlas.alpha_composite(im, (i % gx * S, i // gx * S)); frames.append(fr)
        dst = 'assets/trial/panda-y-%s-down.webp' % kind
        if Q.startswith(T + '/assets'): atlas.save(T + '/' + dst, 'WEBP', quality=95, method=6)
        A[kind] = dict(base, src=dst, frames=frames); print(kind, 'scale', round(k, 3), 'mouth', frames[4]['mouth'], 'touch', frames[4]['touch'])
    open(Q, 'w', encoding='utf-8', newline='').write(json.dumps(q, ensure_ascii=False, separators=(',', ':')))