"""rollout (Dot: neck items must be occluded by the lowered head, not faded): per feed pose, an alpha sheet that is 0 where
the head is drawn and 1 elsewhere. The head part of the rig is moved with each frame's headMatrix (maltese-feed6.json).
Writes NEW files assets/trial/maltese-y6-food-headmask.webp / -water-headmask.webp (never overwrites).
Usage: python head_mask6.py <trial_root>"""
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
T = sys.argv[1]
RIG = os.path.join(T, 'source/art-gen/maltese-pilot/rig'); M = json.load(open(os.path.join(T, 'assets/trial/maltese-feed6.json'), encoding='utf-8'))
S = M['size']; head = np.asarray(Image.open(os.path.join(RIG, 'parts_head.png')).convert('RGBA')).astype(np.float32)[..., 3] / 255
for kind in ('food', 'water'):
    d = M['actions'][kind]; cols, rows = d['grid']; out = np.full((rows * S, cols * S), 255, np.uint8)
    for i, fr in enumerate(d['frames']):
        a, b, c, e, tx, ty = fr['headMatrix']; R = np.array([[a, c], [b, e]]); t = np.array([tx * S, ty * S])
        Ri = np.linalg.inv(R); Mx = np.array([[Ri[1, 1], Ri[1, 0]], [Ri[0, 1], Ri[0, 0]]]); off = -(Mx @ np.array([t[1], t[0]]))
        h = ndi.affine_transform(head, Mx, offset=off, order=1, mode='constant', cval=0)
        h = ndi.grey_dilation(h, size=(5, 5))                      # 2 px past the fur edge: no bandana sliver over the cheek
        y0, x0 = (i // cols) * S, (i % cols) * S
        out[y0:y0 + S, x0:x0 + S] = (255 * (1 - np.clip(h * 1.3, 0, 1))).astype(np.uint8)
    p = os.path.join(T, f'assets/trial/maltese-y6-{kind}-headmask.webp'); assert not os.path.exists(p), 'never overwrite'
    Image.fromarray(np.stack([np.zeros_like(out)] * 3 + [out], -1), 'RGBA').save(p, quality=80, alpha_quality=80, method=6); print(p, os.path.getsize(p))
