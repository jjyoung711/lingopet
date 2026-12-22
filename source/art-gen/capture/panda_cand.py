"""stage 7 (Dot 5982687): isolated test of Dot's panda young drinking candidate (source/art-gen/candidates/panda/young-drinking-v1.png,
3 cells: mid lean / deep lean mouth shut / deep lean tiny tongue). Builds NEW files only:
  assets/trial/panda-y-water-cand.webp (+ frames.json entry 'trialCand' kept beside the live one; switch with --use)
Frames: 0 and 7 = the existing intact sitting frames; 1-3 = mid lean; 4,6 = deep lean shut; 5 = deep lean tongue.
Candidate cells are placed at 1:1 scale with their feet on the existing lowered frame's feet line and the rump at its rump x,
so the size stays the same as the current lowered pose. mouth = under the nose (dark blob), touch = mouth + the existing offset,
rows = alpha spans (unpadded coords, the format frames.json uses). Usage: python panda_cand.py <trial_root> [--use]"""
import json, sys, numpy as np
from PIL import Image
T = sys.argv[1]; USE = '--use' in sys.argv
P = T + '/assets/room-feed/frames.json'; d = json.loads(open(P, encoding='utf-8', newline='').read()); PAD = d['padding']; gx, gy = d['grid']; S = d['size']
w = d['actions']['panda@young'].get('waterBack') or d['actions']['panda@young']['water']; src = Image.open(T + '/' + w['src']).convert('RGBA')
C = Image.open(T + '/source/art-gen/candidates/panda/young-drinking-v1.png').convert('RGBA'); cells = [C.crop((i * 724, 0, i * 724 + 724, 724)) for i in range(3)]
cell = lambda im, i: im.crop((i % gx * S, i // gx * S, i % gx * S + S, i // gx * S + S))
bbox = lambda im: np.asarray(im)[..., 3].__gt__(20).nonzero()
ref = cell(src, 4); ys, xs = bbox(ref); feet, rump = ys.max(), xs.min()
u = lambda px: (px / S - PAD) / (1 - 2 * PAD)
def place(c, dy=0):
    cy, cx = bbox(c); im = Image.new('RGBA', (S, S)); im.alpha_composite(c, (int(rump - cx.min()), int(feet - cy.max() + dy))); return im
def nose(im):
    a = np.asarray(im).astype(int); dark = (a[..., 3] > 200) & (a[..., :3].sum(-1) < 140); yy, xx = dark.nonzero()
    face = np.asarray(im)[..., 3] > 20; fy, fx = face.nonzero(); right = xx > fx.min() + (fx.max() - fx.min()) * .45      # face side
    yy, xx = yy[right], xx[right]; lo = yy > np.percentile(yy, 80); return xx[lo].mean(), yy[lo].max()      # lowest dark blob = nose/mouth
def rows(im, n=32):
    a = np.asarray(im)[..., 3] > 128; yy = a.any(1).nonzero()[0]; out = []
    for y in np.linspace(yy.min(), yy.max(), n).astype(int):
        r = a[y]; e = np.diff(np.concatenate([[0], r.astype(int), [0]])); s, t = (e == 1).nonzero()[0], (e == -1).nonzero()[0]
        out.append([round(float(u(y)), 6)] + [round(float(u(v)), 6) for p in zip(s, t) for v in p])
    return out
plan = {0: ('src', 0), 1: ('c', 0, 0), 2: ('c', 0, 0), 3: ('c', 0, 0), 4: ('c', 1, 0), 5: ('c', 2, 0), 6: ('c', 1, 0), 7: ('src', 7)}
atlas = Image.new('RGBA', src.size); frames = []
dm = np.subtract(w['frames'][4]['touch'], w['frames'][4]['mouth'])
for i in range(8):
    p = plan[i]; im = cell(src, p[1]) if p[0] == 'src' else place(cells[p[1]], p[2])
    atlas.alpha_composite(im, (i % gx * S, i // gx * S))
    if p[0] == 'src': frames.append(w['frames'][p[1]]); continue
    nx, ny = nose(im); m = [round(float(u(nx)), 5), round(float(u(ny + 14)), 5)]
    f = {k: v for k, v in w['frames'][4].items() if k not in ('rows', 'bodyRows', 'headBox', 'headMatrix', 'transform')}
    f.update(mouth=m, touch=[round(m[0] + dm[0], 5), round(m[1] + dm[1], 5)], rows=rows(im)); frames.append(f)
    print(i, 'mouth', m)
dst = 'assets/trial/panda-y-water-cand.webp'; atlas.save(T + '/' + dst, 'WEBP', quality=92, method=6)
entry = dict(w, src=dst, frames=frames)
for Q in (P, T + '/source/packs/room_feed/assets/room-feed/frames.json'):
    q = json.loads(open(Q, encoding='utf-8', newline='').read()); a = q['actions']['panda@young']
    a['waterCand'] = entry
    if USE: a.setdefault('waterBack', a['water']); a['water'] = entry
    open(Q, 'w', encoding='utf-8', newline='').write(json.dumps(q, ensure_ascii=False, separators=(',', ':')))
prev = atlas.resize((atlas.width // 4, atlas.height // 4)); bg = Image.new('RGBA', prev.size, (214, 178, 138, 255)); bg.alpha_composite(prev); bg.convert('RGB').save(T + '/source/art-gen/candidates/panda/atlas_preview.jpg', quality=85)
print(dst, 'use' if USE else 'kept beside')