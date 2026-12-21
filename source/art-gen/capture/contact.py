"""Contact sheet from before/after mp4s: rows = time points, cols = before | after.
Usage: python contact.py <dir> <out.png> <t0,t1,...> [crop_w]"""
import sys, os
import av
from PIL import Image, ImageDraw, ImageFont

d, outp, ts = sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3].split(',')]
f = ImageFont.truetype('arial.ttf', 26)

def grab(path, times):
    c = av.open(path); st = c.streams.video[0]; res = {}; want = sorted(times); i = 0
    for fr in c.decode(st):
        t = float(fr.pts * st.time_base)
        while i < len(want) and t >= want[i]:
            res[want[i]] = fr.to_image(); i += 1
        if i >= len(want): break
    c.close(); return res

A, B = grab(os.path.join(d, 'before.mp4'), ts), grab(os.path.join(d, 'after.mp4'), ts)
w, h = next(iter(A.values())).size
s = 1.0; cw, ch = int(w * s), int(h * s)
sheet = Image.new('RGB', (cw * 2, (ch + 34) * len(ts)), 'white'); dr = ImageDraw.Draw(sheet)
for r, t in enumerate(ts):
    y = r * (ch + 34)
    for c, (lb, src) in enumerate((('before', A), ('after', B))):
        if t in src: sheet.paste(src[t].resize((cw, ch), Image.LANCZOS), (c * cw, y + 34))
        dr.text((c * cw + 8, y + 4), f'{lb}  t={t:.2f}s', fill='black', font=f)
sheet.save(outp)
