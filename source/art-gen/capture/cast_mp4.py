"""side-by-side normal-speed MP4 (original | revised) from drink_ro LP_CAST frames, phone display size (CSS px),
30 fps, both aligned at their first drinking pose, same crop. Usage: cast_mp4.py <pet_dir> <out.mp4> [seconds]"""
import sys, os, json, bisect
import av, numpy as np
from PIL import Image, ImageDraw
P, OUT = sys.argv[1:3]; SEC = float(sys.argv[3]) if len(sys.argv) > 3 else 4.6
assert not os.path.exists(OUT), 'never overwrite'
D = json.load(open(os.path.join(P, 'drink.json'), encoding='utf-8'))['shots']
cl = [D[k]['clip_css'] for k in ('original', 'revised')]
x0 = int(min(c[0] for c in cl)); y0 = int(min(c[1] for c in cl)); x1 = int(max(c[0] + c[2] for c in cl)); y1 = int(max(c[1] + c[3] for c in cl))
if os.environ.get('LP_FULLCROP'):      # union of the pet box over the whole run: the whole body stays in frame after it walks back
    bx = [r[2:6] for k in ('original', 'revised') for r in D[k]['frames_seen'] if len(r) >= 6]
    x0 = int(max(0, min(b[0] for b in bx) - 30)); y0 = int(max(0, min(b[1] for b in bx) - 50)); x1 = int(max(b[2] for b in bx) + 30); y1 = int(max(b[3] for b in bx) + 20)
_fw, _fh = Image.open(os.path.join(P, 'cast_original', '0000.jpg')).size; x1, y1 = min(x1, _fw), min(y1, _fh)      # the clip may run past the screen edge
W, H = (x1 - x0) // 2 * 2, (y1 - y0) // 2 * 2
def track(k):
    v = D[k]; ts = v['cast']; start = next(r[0] for r in v['frames_seen'] if r[1] is not None and r[1] >= 0)
    return ts, start, os.path.join(P, 'cast_' + k)
tr = {k: track(k) for k in ('original', 'revised')}
c = av.open(OUT, 'w'); s = c.add_stream('libx264', rate=30); s.width = W * 2 + 8; s.height = H + 18; s.pix_fmt = 'yuv420p'; s.options = {'crf': '23', 'preset': 'slow'}
for i in range(int(SEC * 30)):
    t = -0.7 + i / 30; canvas = Image.new('RGB', (W * 2 + 8, H + 18), 'white'); d = ImageDraw.Draw(canvas)
    for j, k in enumerate(('original', 'revised')):
        ts, st, dd = tr[k]; n = max(0, bisect.bisect_right(ts, st + t) - 1)
        im = Image.open(os.path.join(dd, f'{n:04d}.jpg')).convert('RGB').crop((x0, y0, x0 + W, y0 + H)); canvas.paste(im, (j * (W + 8), 18))
        d.text((j * (W + 8) + 4, 3), ('original' if j == 0 else 'revised y7') + f'  {t:+.2f}s', fill='black')
    for p in s.encode(av.VideoFrame.from_ndarray(np.asarray(canvas), format='rgb24')): c.mux(p)
for p in s.encode(): c.mux(p)
c.close(); print(OUT, os.path.getsize(OUT) // 1000, 'KB', W, H)
