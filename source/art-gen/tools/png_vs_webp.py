"""Compare the play21 PNG master with pets/maltese.webp on opaque fur (blockiness + difference)."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

root = sys.argv[1]
w = Image.open(root + '/pets/maltese.webp').convert('RGBA')
p = Image.open(root + '/source/packs/play21/src/adult/dogs/maltese.png').convert('RGB')
A = np.asarray(w)[..., 3] > 250
m = ndimage.binary_erosion(A, iterations=4)
cols = np.zeros(w.width - 1, bool); cols[7::8] = True
for nm, im in (('webp', w.convert('RGB')), ('png', p)):
    a = np.asarray(im).astype(float).mean(2)
    dx = np.abs(np.diff(a, axis=1)); mm = m[:, 1:] & m[:, :-1]
    print(nm, 'fur 8px-boundary step %.3f  inner %.3f' % (dx[mm & cols[None, :]].mean(), dx[mm & ~cols[None, :]].mean()))
pa = np.asarray(p).astype(float); wa = np.asarray(w.convert('RGB')).astype(float)
d = np.abs(pa - wa).max(2)[A]
print('png vs webp on opaque: mean %.2f  p99 %.1f' % (d.mean(), np.percentile(d, 99)))
print('png corner colors', pa[0, 0], pa[5, 700], pa[1000, 1500])
