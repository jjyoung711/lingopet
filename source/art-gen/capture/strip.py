"""Frame strip: rows before/after, columns = every frame in [t0,t1] step dt, cropped to box.
Usage: python strip.py <dir> <out.png> t0 t1 dt x0,y0,x1,y1"""
import sys, os
import av
from PIL import Image, ImageDraw, ImageFont
d, outp, t0, t1, dt = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
box = tuple(int(v) for v in sys.argv[6].split(','))
ts = [round(t0 + i * dt, 3) for i in range(int((t1 - t0) / dt) + 1)]
f = ImageFont.truetype('arial.ttf', 14)
def grab(p):
    c = av.open(p); s = c.streams.video[0]; out = []; i = 0
    for fr in c.decode(s):
        t = float(fr.pts * s.time_base)
        while i < len(ts) and t >= ts[i]: out.append(fr.to_image().crop(box)); i += 1
        if i >= len(ts): break
    c.close(); return out
rows = [grab(os.path.join(d, n + '.mp4')) for n in ('before', 'after')]
w, h = box[2] - box[0], box[3] - box[1]; S = 2
sheet = Image.new('RGB', (w * S * len(ts), (h * S + 18) * 2), 'white'); dr = ImageDraw.Draw(sheet)
for r, row in enumerate(rows):
    for c, im in enumerate(row):
        sheet.paste(im.resize((w * S, h * S), Image.LANCZOS), (c * w * S, r * (h * S + 18) + 18))
        dr.text((c * w * S + 3, r * (h * S + 18) + 2), f"{'BA'[r]} {ts[c]:.2f}", fill='black', font=f)
sheet.save(outp)
