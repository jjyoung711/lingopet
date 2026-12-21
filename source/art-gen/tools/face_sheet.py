"""Same-scale comparison: original (nearest, view only) | Lanczos x2 | hybrid x2, face crops of
cells, on a light and a dark background. Usage: python face_sheet.py <work_dir> <name> <out.png>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont

d, name, outp = sys.argv[1:4]
f = ImageFont.truetype('arial.ttf', 20)
orig = Image.open(os.path.join(d, name + '_sheet_orig.png'))
lan = Image.open(os.path.join(d, name + '_lanczos_x2.png'))
hyb = Image.open(os.path.join(d, name + '_x2.png'))
cells = [('normal', 0, 0), ('happy', 1, 0), ('lonely(tears)', 2, 1)]
face = (240, 110, 440, 260)                # face area inside a 512 cell
bgs = [('light', (238, 242, 245)), ('dark', (30, 30, 34))]
CW, CH = 600, 450
cols = [('Original 512 (nearest, view only)', orig, 1), ('Lanczos x2', lan, 2), ('Hybrid x2 (ESRGAN face only)', hyb, 2)]
sh = Image.new('RGB', (CW * 3, (CH + 30) * len(cells) * 2), 'white'); dr = ImageDraw.Draw(sh); r = 0
for cn, cx, cy in cells:
    for bn, bc in bgs:
        y = r * (CH + 30)
        for i, (lb, im, k) in enumerate(cols):
            b = (cx * 512 + face[0], cy * 512 + face[1], cx * 512 + face[2], cy * 512 + face[3])
            cr = im.crop(tuple(v * k for v in b)).convert('RGBA')
            bg = Image.new('RGBA', cr.size, bc + (255,)); bg.alpha_composite(cr)
            sh.paste(bg.convert('RGB').resize((CW, CH), Image.NEAREST if k == 1 else Image.LANCZOS), (i * CW, y + 30))
            dr.text((i * CW + 6, y + 5), '%s | %s | %s bg' % (lb, cn, bn), fill='black', font=f)
        r += 1
sh.save(outp)
