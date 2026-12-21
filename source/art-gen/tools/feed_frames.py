"""Close-up of feeding atlas frames on a dark background (shows holes/gaps in the fur).
Usage: python feed_frames.py <atlas.webp> <out.png> <frames comma list> [cols rows]"""
import sys
from PIL import Image, ImageDraw, ImageFont
src, out, fr = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')]
cols, rows = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (4, 2)
im = Image.open(src).convert('RGBA'); c = im.size[0] // cols
f = ImageFont.truetype('arial.ttf', 28)
cells = [im.crop(((i % cols) * c, (i // cols) * c, (i % cols + 1) * c, (i // cols + 1) * c)) for i in fr]
# common crop box (union of alpha bbox) so sizes are comparable
bb = [x.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox() for x in cells]
box = (min(b[0] for b in bb) - 8, min(b[1] for b in bb) - 8, max(b[2] for b in bb) + 8, max(b[3] for b in bb) + 8)
w, h = box[2] - box[0], box[3] - box[1]; S = min(1.0, 520 / w)
tw, th = int(w * S), int(h * S)
sheet = Image.new('RGB', (tw * len(fr), (th + 40) * 2), 'white'); d = ImageDraw.Draw(sheet)
for k, (i, x) in enumerate(zip(fr, cells)):
    x = x.crop(box).resize((tw, th), Image.LANCZOS)
    for r, bg in enumerate(((40, 40, 48, 255), (226, 178, 130, 255))):
        b = Image.new('RGBA', (tw, th), bg); b.alpha_composite(x); sheet.paste(b.convert('RGB'), (k * tw, r * (th + 40) + 40))
    d.text((k * tw + 8, 6), f'frame {i}  bbox {bb[k][2]-bb[k][0]}x{bb[k][3]-bb[k][1]}', fill='black', font=f)
sheet.save(out); print(out, [(i, b) for i, b in zip(fr, bb)])
