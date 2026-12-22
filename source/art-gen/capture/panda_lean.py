"""stage 7b (Dot 6a14091 fallback): panda young water/food from the ORIGINAL intact sitting frame (main sheet cell 0) only.
Frames 1-6 = that same image with a small whole-body lean: horizontal shear about the feet line (feet stay planted, the head moves
toward the bowl) and a slight vertical squash anchored at the feet (head dips). No pixel is redrawn, recoloured or cut.
mouth = the sitting frame's point through the same affine; touch = just outside the front paw (a front-facing sitting panda cannot put its mouth on the bowl without hiding it); rows recomputed (unpadded coords). Writes NEW files
assets/trial/panda-y-<kind>-lean.webp and frames.json entries; the previous entries stay under other keys.
Usage: python panda_lean.py <trial_root>"""
import json, sys, numpy as np
from PIL import Image
T = sys.argv[1]
LEAN = {1: (.03, .99), 2: (.06, .975), 3: (.09, .96), 4: (.11, .95), 5: (.115, .945), 6: (.11, .95)}      # (shear, squash)
def rows(im, u, n=32):
    a = np.asarray(im)[..., 3] > 128; yy = a.any(1).nonzero()[0]; out = []
    for y in np.linspace(yy.min(), yy.max(), n).astype(int):
        e = np.diff(np.concatenate([[0], a[y].astype(int), [0]])); s, t = (e == 1).nonzero()[0], (e == -1).nonzero()[0]
        out.append([round(float(u(y)), 6)] + [round(float(u(v)), 6) for p in zip(s, t) for v in p])
    return out
for Q in (T + '/assets/room-feed/frames.json', T + '/source/packs/room_feed/assets/room-feed/frames.json'):
    q = json.loads(open(Q, encoding='utf-8', newline='').read()); PAD = q['padding']; gx, gy = q['grid']; S = q['size']; A = q['actions']['panda@young']
    u = lambda px: (px / S - PAD) / (1 - 2 * PAD); p = lambda v: (PAD + v * (1 - 2 * PAD)) * S
    for kind in ('water', 'food'):
        base = A.get(kind + 'Main') or A.get('waterBack' if kind == 'water' else kind)      # frame data of main's sheet
        A.setdefault(kind + 'Main', base)
        sheet = Image.open(T + '/assets/room-feed/panda-y-%s.webp' % kind).convert('RGBA'); cell = lambda i: sheet.crop((i % gx * S, i // gx * S, i % gx * S + S, i // gx * S + S))
        sit = cell(0); fy = np.asarray(sit)[..., 3].__gt__(20).any(1).nonzero()[0].max()      # feet line
        f0 = base['frames'][0]; atlas = Image.new('RGBA', sheet.size); frames = []
        for i in range(8):
            if i in (0, 7): im, fr = cell(i), base['frames'][i]
            else:
                k, s = LEAN[i]
                # output (x,y) samples input (x - k*(fy-y)/s ... ) : x_in = x_out + k*(y_out - fy)/s, y_in = fy + (y_out - fy)/s
                im = sit.transform((S, S), Image.AFFINE, (1, k / s, -k * fy / s, 0, 1 / s, fy - fy / s), resample=Image.BICUBIC)
                fwd = lambda x, y: (x + k * (fy - y), fy - (fy - y) * s)
                mx, my = fwd(p(f0['mouth'][0]), p(f0['mouth'][1])); tx, ty = fwd(p(f0['touch'][0]), p(f0['touch'][1]))
                fr = {kk: vv for kk, vv in f0.items() if kk not in ('rows', 'bodyRows', 'headBox', 'headMatrix', 'transform')}
                R = rows(im, u); low = [r for r in R if r[0] > u(fy) - .1]; edge = max(max(r[1:]) for r in low)      # the bowl beside the front paw, not under the chest
                fr.update(mouth=[round(float(u(mx)), 5), round(float(u(my)), 5)], touch=[round(float(edge + .03), 5), round(float(u(fy) - .03), 5)], rows=R)
            atlas.alpha_composite(im, (i % gx * S, i // gx * S)); frames.append(fr)
        dst = 'assets/trial/panda-y-%s-lean.webp' % kind
        if Q.startswith(T + '/assets'): atlas.save(T + '/' + dst, 'WEBP', quality=95, method=6)
        A[kind] = dict(base, src=dst, frames=frames); print(kind, 'contact mouth', frames[4]['mouth'], 'sit mouth', f0['mouth'])
    open(Q, 'w', encoding='utf-8', newline='').write(json.dumps(q, ensure_ascii=False, separators=(',', ':')))