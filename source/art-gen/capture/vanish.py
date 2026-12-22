"""vanish check on drink_ro LP_CAST frames: counts the pet's own fur pixels only, inside the pet+bowl crop, below the
speech bubble; bowls (grey/blue), bubble (white) and the orange floor are excluded by colour. Usage: vanish.py <pet_dir> <kind> <fur rgb> [tol]"""
import sys, os, json
import numpy as np
from PIL import Image
P, K, RGB = sys.argv[1:4]; TOL = float(sys.argv[4]) if len(sys.argv) > 4 else 22
ref = np.array([int(v) for v in RGB.split(',')])
D = json.load(open(os.path.join(P, 'drink.json'), encoding='utf-8'))['shots'][K]; ts = D['cast']; st = next(r[0] for r in D['frames_seen'] if r[1] is not None and r[1] >= 0)
c = D['clip_css']; x0, y0, x1, y1 = int(c[0]), int(c[1] + c[3] * .30), min(375, int(c[0] + c[2])), int(c[1] + c[3])
if os.environ.get('LP_FULLCROP'):      # union of the pet box over the run: the whole body after it walks back (same crop as cast_mp4 LP_FULLCROP)
    bx = [r[2:6] for r in D['frames_seen'] if len(r) >= 6]; X0, Y0, X1, Y1 = max(0, min(b[0] for b in bx) - 30), max(0, min(b[1] for b in bx) - 50), max(b[2] for b in bx) + 30, max(b[3] for b in bx) + 20
    x0, y0, x1, y1 = int(X0), int(Y0 + (Y1 - Y0) * .30), min(375, int(X1)), min(812, int(Y1))
    print('crop', x0, y0, x1, y1, 'clip was', [int(v) for v in c])
out = []
for n, t in enumerate(ts):
    a = np.asarray(Image.open(os.path.join(P, 'cast_' + K, '%04d.jpg' % n)).convert('RGB')).astype(int)[y0:y1, x0:x1]
    out.append((round(t - st, 3), int((np.abs(a - ref).max(-1) < TOL).sum())))
base = np.median([v for t, v in out if t > -0.5])
low = [(t, v) for t, v in out if t > -0.5 and v < base * .5]
print(os.path.basename(P), K, 'base', int(base), 'frames', len(out), 'to', out[-1][0], 'LOW', low)
