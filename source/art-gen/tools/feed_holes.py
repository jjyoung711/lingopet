"""Holes inside the pet silhouette (transparent/semi-transparent pixels enclosed by the body) and neck zoom.
Usage: python feed_holes.py <atlas.webp> <out_prefix> <frames>"""
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
src, pre, fr = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')]
im = Image.open(src).convert('RGBA'); c = im.size[0] // 4
res = {}; zooms = []
f = ImageFont.truetype('arial.ttf', 24)
for i in fr:
    cell = im.crop(((i % 4) * c, (i // 4) * c, (i % 4 + 1) * c, (i // 4 + 1) * c)); a = np.asarray(cell)[..., 3]
    solid = a > 200
    filled = ndi.binary_fill_holes(solid)
    holes = filled & ~solid
    lab, n = ndi.label(holes); sizes = ndi.sum(holes, lab, range(1, n + 1)) if n else []
    big = [(int(s), [int(v) for v in ndi.center_of_mass(holes, lab, k + 1)]) for k, s in enumerate(sizes) if s >= 4]
    # partially transparent pixels well inside the body (alpha 9..200 at >=6px from the outer edge)
    inner = ndi.binary_erosion(filled, iterations=6)
    semi = inner & (a < 245)
    res[i] = dict(holes_px=int(holes.sum()), hole_blobs=big[:10], semi_inside_px=int(semi.sum()))
    # neck/face zoom: head+chest region = top 55% of the bbox, right 60%
    ys, xs = np.where(solid); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    box = (int(x0 + (x1 - x0) * 0.35), int(y0), int(x1), int(y0 + (y1 - y0) * 0.75))
    z = cell.crop(box); bg = Image.new('RGBA', z.size, (40, 40, 48, 255)); bg.alpha_composite(z)
    m = Image.fromarray((semi | holes).astype(np.uint8) * 255).crop(box)
    red = Image.new('RGBA', z.size, (255, 0, 0, 255)); bg.paste(red, (0, 0), m)
    zooms.append((i, bg.convert('RGB')))
H = max(z.size[1] for _, z in zooms); W = sum(z.size[0] for _, z in zooms)
sheet = Image.new('RGB', (W, H + 34), 'white'); d = ImageDraw.Draw(sheet); x = 0
for i, z in zooms:
    sheet.paste(z, (x, 34)); d.text((x + 6, 4), f'frame {i}: holes {res[i]["holes_px"]}px, semi {res[i]["semi_inside_px"]}px (red)', fill='black', font=f); x += z.size[0]
sheet.save(pre + '_neck.png'); print(json.dumps(res))
