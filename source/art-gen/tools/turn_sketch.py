"""Rough guide images for the new turn poses, made only from the existing maltese parts:
  front  : head with the face moved to the middle + a symmetric chest/forelegs body (front half mirrored)
  diag   : halfway between the 3/4 idle and the front guide (face half way, body narrowed toward the front)
These are guides for img2img + ControlNet + IP-Adapter (reference = the original idle cel), not final art.
Writes source/art-gen/maltese-pilot/r2/gen/guide_*.png (on a flat beige backdrop, 1024).
Usage: python turn_sketch.py <trial_root>"""
import sys, os
import numpy as np
from PIL import Image

T = sys.argv[1]; RIG = os.path.join(T, 'source/art-gen/maltese-pilot/rig'); OUT = os.path.join(T, 'source/art-gen/maltese-pilot/r2/gen')
os.makedirs(OUT, exist_ok=True)
S = 1024; BG = (236, 222, 196, 255)
ld = lambda n: Image.open(os.path.join(RIG, n)).convert('RGBA')
body, head = ld('parts_body.png'), ld('parts_head.png')
turn = Image.open(os.path.join(T, 'assets/trial/maltese-turn.webp')).convert('RGBA')
front_head_full = turn.crop((2 * S, 0, 3 * S, S))            # cell 2 = front face on the same body
half_full = turn.crop((S, 0, 2 * S, S))
# head-only of the front cell: keep the head mask area
hm = np.asarray(head)[..., 3] > 10
fh = np.asarray(front_head_full).copy(); fh[..., 3] = np.where(hm, fh[..., 3], 0); front_head = Image.fromarray(fh)

b = np.asarray(body).copy(); a = b[..., 3]
ys, xs = np.where(a > 128); cx = int(np.percentile(xs, 72))      # chest centre (front of the 3/4 body)
# symmetric front body: the front half (x >= cx) mirrored to the left of cx; rear half dropped
fb = np.zeros_like(b); w = min(cx, S - cx)
fb[:, cx:cx + w] = b[:, cx:cx + w]; fb[:, cx - w:cx] = b[:, cx:cx + w][:, ::-1]
fb[int(0.74 * S):, cx - 46:cx + 46, 3] = 0          # no third leg on the mirror line: gap between the two front legs
fbI = Image.fromarray(fb)
# centre the front body under the head centre
hx = np.where(hm)[1]; hcx = int((hx.min() + hx.max()) / 2)
shift = hcx - cx
canvas = Image.new('RGBA', (S, S), BG)
canvas.alpha_composite(fbI, (shift, 0)); canvas.alpha_composite(front_head)
canvas.convert('RGB').save(os.path.join(OUT, 'guide_front.png'))
# diagonal: original body squeezed 15% toward the chest + half-way face
d = Image.new('RGBA', (S, S), BG)
bw = body.resize((int(S * 0.85), S), Image.LANCZOS); d.alpha_composite(bw, (int(S * 0.15 * cx / S), 0))
hh = np.asarray(half_full).copy(); hh[..., 3] = np.where(hm, hh[..., 3], 0); d.alpha_composite(Image.fromarray(hh))
d.convert('RGB').save(os.path.join(OUT, 'guide_diag.png'))
# reference: original idle cel (rest) on the same backdrop
r = Image.new('RGBA', (S, S), BG); r.alpha_composite(body); r.alpha_composite(head); r.convert('RGB').save(os.path.join(OUT, 'ref_idle.png'))
print('chest cx', cx, 'head cx', hcx)
