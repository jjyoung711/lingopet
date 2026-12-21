"""round-05: re-encode an MP4 smaller (review repo limit 500 KB). Usage: python shrink5.py <in.mp4> <out.mp4> [max_kb]"""
import os, sys
import av
src, dst = sys.argv[1:3]; lim = int(sys.argv[3]) * 1024 if len(sys.argv) > 3 else 480 * 1024
assert not os.path.exists(dst), 'never overwrite'
for width, crf in ((400, 34), (360, 36), (320, 38), (300, 40), (270, 42)):
    tmp = dst + '.tmp.mp4'
    with av.open(src) as a, av.open(tmp, 'w') as b:
        vi = a.streams.video[0]; h = int(vi.height * width / vi.width) // 2 * 2
        vo = b.add_stream('libx264', rate=30); vo.width, vo.height, vo.pix_fmt = width, h, 'yuv420p'; vo.options = {'crf': str(crf), 'preset': 'slow'}
        for f in a.decode(vi):
            for p in vo.encode(f.reformat(width=width, height=h, format='yuv420p')): b.mux(p)
        for p in vo.encode(): b.mux(p)
    if os.path.getsize(tmp) <= lim: os.replace(tmp, dst); print(dst, width, crf, os.path.getsize(dst)); break
    os.remove(tmp)
else: print('too big')
