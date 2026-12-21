"""Per-frame pet visibility from a recording: white-fur pixel count in the room floor area.
Usage: python visibility.py <video.mp4> [t0 t1]  -> prints frames where the pet area drops below 35% of its median"""
import sys
import av, numpy as np
p = sys.argv[1]; t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0; t1 = float(sys.argv[3]) if len(sys.argv) > 3 else 1e9
c = av.open(p); s = c.streams.video[0]; rows = []
for fr in c.decode(s):
    t = float(fr.pts * s.time_base)
    if t < t0: continue
    if t > t1: break
    a = fr.to_ndarray(format='rgb24').astype(int)
    a = a[int(a.shape[0] * 0.35):]                      # below speech bubbles
    m = (a.min(2) > 228) & (a.max(2) - a.min(2) < 16)
    rows.append((t, int(m.sum())))
med = float(np.median([r[1] for r in rows]))
gone = [(round(t, 3), n) for t, n in rows if n < med * 0.35]
print('median', med, 'frames', len(rows))
# group runs
runs = []
for t, n in gone:
    if runs and t - runs[-1][1] < 0.05: runs[-1][1] = t
    else: runs.append([t, t])
print('missing runs (start,end,dur):', [(a, b, round(b - a + 1 / 30, 3)) for a, b in runs])
