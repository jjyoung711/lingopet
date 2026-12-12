"""Cut the white background out of the 21 play sheets (3 x 2 cells of 512) and show each pose on a dark backdrop for checking."""
import sys, glob, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC, OUT = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 and __name__ == "__main__" else (None, None)
def cut(path, thr=252):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
    near = a.min(2) >= thr
    lab, n = nd.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    # also drop tiny islands of white enclosed by nothing (holes between legs) only if large and pure white
    holes = near & ~bg
    hl, hn = nd.label(holes)
    sizes = nd.sum(holes, hl, range(1, hn + 1))
    for i, s in enumerate(sizes, 1):
        if s > 1500:
            comp = hl == i
            if a[comp].min() >= 254: bg |= comp
    fg = ~bg
    fg = nd.binary_opening(fg, iterations=1)
    alpha = nd.gaussian_filter(fg.astype(np.float32), 0.7)
    alpha = np.clip(alpha * 1.15, 0, 1)
    rgba = np.dstack([a.astype(np.uint8), (alpha * 255).astype(np.uint8)])
    return Image.fromarray(rgba, 'RGBA')
if __name__ == '__main__':
  os.makedirs(OUT, exist_ok=True)
  for f in sorted(glob.glob(SRC + '/**/*.png', recursive=True)):
      rel = os.path.relpath(f, SRC).replace('/', '__')[:-4]
      im = cut(f); im.save(OUT + '/' + rel + '.png')
      dark = Image.new('RGBA', im.size, (40, 60, 70, 255)); dark.alpha_composite(im); dark.convert('RGB').resize((768, 512)).save(OUT + '/chk_' + rel + '.jpg', quality=80)
      print(rel)
