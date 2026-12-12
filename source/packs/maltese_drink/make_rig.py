#!/usr/bin/env python3
"""Maltese (young) drinking rig: split the room's idle cell (pets/maltese.webp, cell 0) into body / head layers.
Both layers are cut from the SAME original pixels, so tuft, ears, eyes, nose, fur shading and head size are identical in every pose.
Output: 1536x512 webp = [body | head | ring], 512px cells, same frame as the idle sprite.
The ring layer is the original pixels along the head border: it is shown at rest (pixel-faithful seam) and fades out while the head is away."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/lingopet/pets/maltese.webp')
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/rig_out'); OUT.mkdir(parents=True, exist_ok=True)
S = 4
cell = Image.open(SRC).convert('RGBA').crop((0, 0, 512, 512))
HEAD = [(140,262),(128,215),(135,160),(170,110),(235,62),(255,36),(300,28),(345,32),(352,48),(400,58),(450,90),(488,150),(492,205),(480,245),(466,262),(430,277),(392,283),(345,287),(300,286),(250,281),(200,273),(165,268)]

def poly(p, blur=0.0, hard=False):
    m = Image.new('L', (512 * S, 512 * S), 0)
    ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in p], fill=255)
    m = m.resize((512, 512), Image.LANCZOS)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return m
def ell(cx, cy, rx, ry, blur=0.0):
    m = Image.new('L', (512 * S, 512 * S), 0)
    ImageDraw.Draw(m).ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=255)
    m = m.resize((512, 512), Image.LANCZOS)
    return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m

def upper(m):
    big = m.filter(ImageFilter.MaxFilter(15))
    cut = Image.new('L', (512, 512), 0); ImageDraw.Draw(cut).rectangle([150, 0, 512, 232], fill=255)
    return ImageChops.lighter(m, ImageChops.multiply(big, cut))
mh_hard0 = upper(poly(HEAD))
mh_hard = mh_hard0.filter(ImageFilter.MaxFilter(5))     # hole in the body, grown 2px so no gray outline fringe of the head is left on the body
mh = mh_hard0.filter(ImageFilter.GaussianBlur(0.7))     # soft head cut (what the head layer keeps)
solid = cell.getchannel('A').point(lambda v: 255 if v > 128 else 0)   # where the original really has fur
a = np.array(cell).astype(float)
# body fur colour under the chin: sample chest just below the head outline
chest = a[308:332, 250:400].reshape(-1, 4); chest = chest[chest[:, 3] > 250]
col = tuple(int(v) for v in chest[:, :3].mean(axis=0))
print('chest fur', col)

head = cell.copy(); head.putalpha(ImageChops.multiply(cell.getchannel('A'), mh))

# keep zone: along the chin line and the tail root the body keeps the ORIGINAL pixels in a 4px ring under the head border,
# so the soft head edge never meets background -> rest pose is pixel-identical to the idle sprite (no seam)
K = ImageChops.lighter(poly([(150,246),(210,240),(300,236),(395,262),(395,300),(250,302),(150,282)], 0.5), ell(150, 232, 30, 40))
inner = mh_hard.filter(ImageFilter.MinFilter(9))                   # head area shrunk by ~4px
ring = ImageChops.multiply(ImageChops.subtract(mh_hard, inner), K)
hole = mh_hard                      # 3-layer rig: the ring is its own layer (fades out while the head is away)

body = cell.copy()
body.putalpha(ImageChops.multiply(cell.getchannel('A'), ImageChops.invert(hole)))
ringL = cell.copy(); ringL.putalpha(ImageChops.multiply(cell.getchannel('A'), ring))
GAP = poly([(126,232),(205,232),(222,262),(196,296),(130,296)], 1.0)      # rump / tail-root gap that the head used to hide
fill_area = ImageChops.multiply(mh_hard, ImageChops.lighter(solid, GAP))
# 1) neck / nape fur behind the head, so the body is never see-through where the head used to be
Z = poly([(150,262),(200,246),(260,240),(330,242),(400,256),(446,276),(430,298),(350,306),(250,302),(180,294),(150,280)], 3.0)
for cx_, cy_, r_ in [(172,250,18),(194,242,15),(219,238,18),(247,236,16),(274,235,19),(303,238,15),(331,241,18),(360,249,16),(389,257,17),(418,269,15)]:
    Z = ImageChops.lighter(Z, ell(cx_, cy_, r_, r_ * 0.85, 0.7))
nape = ImageChops.multiply(Z, fill_area)
sh = Image.new('RGBA', (512, 512), col + (255,)); sh.putalpha(nape)      # constant colour + alpha mask (no dark fringe from blending toward transparent black)
body.alpha_composite(sh)
# 2) rump / tail root that sat behind the head's left edge (rounded, same white fur)
tail_fill = ImageChops.multiply(ell(150, 232, 27, 37, 1.2), fill_area)
tf = Image.new('RGBA', (512, 512), (252, 252, 252, 255)); tf.putalpha(tail_fill); body.alpha_composite(tf)

sheet = Image.new('RGBA', (1536, 512), (0, 0, 0, 0)); sheet.paste(body, (0, 0)); sheet.paste(head, (512, 0)); sheet.paste(ringL, (1024, 0))
sheet.save(OUT / 'maltese_rig.webp', lossless=True, quality=100, method=6)
body.save(OUT / 'body.png'); head.save(OUT / 'head.png'); ringL.save(OUT / 'ring.png')
# self-check: body + head at rest must equal the original idle cell
rest = body.copy(); rest.alpha_composite(ringL); rest.alpha_composite(head)
bg = Image.new('RGBA', (512, 512), (95, 150, 205, 255))
o = bg.copy(); o.alpha_composite(cell); r = bg.copy(); r.alpha_composite(rest)
d = np.abs(np.array(o).astype(int) - np.array(r).astype(int)).max(axis=2)
print('rest vs original: max diff', int(d.max()), ' pixels>8:', int((d > 8).sum()), ' pixels>24:', int((d > 24).sum()))
Image.fromarray((np.clip(d * 8, 0, 255)).astype('uint8')).save('/tmp/rig_diff.png')
print('wrote', OUT / 'maltese_rig.webp', (OUT / 'maltese_rig.webp').stat().st_size)
