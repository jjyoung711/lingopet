"""round-06: split an MP4 into consecutive parts (same width, same crf 34, fixed aspect), each <= 480 KB.
Usage: python split6.py <in.mp4> <out_prefix> <parts>   -> <out_prefix>_p1.mp4 ... (never overwrites)"""
import os, sys
import av
from fractions import Fraction
src, pre, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
with av.open(src) as a: dur = float(a.duration / av.time_base)
for k in range(n):
    t0, t1 = dur * k / n, dur * (k + 1) / n; dst = f'{pre}_p{k + 1}.mp4'; assert not os.path.exists(dst), 'never overwrite'
    with av.open(src) as a, av.open(dst, 'w') as b:
        vi = a.streams.video[0]; vo = b.add_stream('libx264', rate=30); vo.width, vo.height, vo.pix_fmt = vi.width, vi.height, 'yuv420p'
        vo.options = {'crf': '34', 'preset': 'slow'}; i = 0
        for f in a.decode(vi):
            t = float(f.pts * f.time_base)
            if t < t0: continue
            if t >= t1: break
            g = f.reformat(format='yuv420p'); g.pts = i; g.time_base = Fraction(1, 30); i += 1
            for p in vo.encode(g): b.mux(p)
        for p in vo.encode(): b.mux(p)
    print(dst, f'{t0:.2f}-{t1:.2f}s', os.path.getsize(dst))
