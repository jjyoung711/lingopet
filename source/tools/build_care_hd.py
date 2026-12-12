"""Build the 512px eat/drink sheets used while the pet is in contact with the bowl.
Source: ZIP 행동원화 meals.png (same art as the in-app 256px atlas cells; matched by silhouette IoU ~1.0).
White poodle: the sheets are a little darker than the app's current brighter fur -> per-channel tone curve fitted on the app's own atlas."""
import numpy as np, sys, os
from PIL import Image
from scipy.ndimage import binary_erosion
ZIP = open('/tmp/zip22_path.txt').read().strip(); SITE = '/home/claude/site_out/korean-tamagotchi/'; OUT = '/home/claude/hub/packs/care_hd/assets/care-hd/'
SRC = ZIP + '/화질_자료/행동원화/'
JOBS = [('capybara', 'baby', 'capybara-b', 24, None), ('capybara', 'young', 'capybara-y', 24, None), ('panda', 'baby', 'panda-b', 24, None), ('panda', 'young', 'panda-y', 24, None),
        ('red_panda', 'baby', 'red_panda-b', 24, None), ('red_panda', 'young', 'red_panda-y', 24, None), ('white_poodle', 'baby', 'white_poodle-b', 12, 'art/white_poodle-b.webp'), ('white_poodle', 'young', 'white_poodle-y', 12, 'art/white_poodle-y.webp')]
def tone_lut(hd, atlas_path, first, n):
    at = Image.open(SITE + atlas_path).convert('RGBA'); W, H = at.size; cw, ch = W / 8, H / 12; X = []; Y = []
    for k in range(n):
        f = first + k; a = at.crop((round((f % 8) * cw), round((f // 8) * ch), round((f % 8 + 1) * cw), round((f // 8 + 1) * ch))).resize((256, 256), Image.LANCZOS)
        h = hd.crop(((k % 4) * 512, (k // 4) * 512, (k % 4 + 1) * 512, (k // 4 + 1) * 512)).resize((256, 256), Image.LANCZOS)
        A = np.array(a).astype(np.float32); Hh = np.array(h).astype(np.float32); m = binary_erosion((A[..., 3] > 250) & (Hh[..., 3] > 250), iterations=3)
        X.append(Hh[..., :3][m]); Y.append(A[..., :3][m])
    X = np.concatenate(X); Y = np.concatenate(Y); bins = np.linspace(0, 255, 33); ctr = (bins[:-1] + bins[1:]) / 2; luts = []
    for c in range(3):
        idx = np.clip(np.digitize(X[:, c], bins) - 1, 0, 31); cur = np.array([np.median(Y[idx == b, c]) if (idx == b).sum() > 30 else np.nan for b in range(32)]); ok = ~np.isnan(cur)
        xs = np.concatenate([[0], ctr[ok], [255]]); ys = np.concatenate([[0], cur[ok], [255]]); ys = np.maximum.accumulate(ys); luts.append((xs, ys))
    return luts
for br, st, name, first, atlas in JOBS:
    im = Image.open(f'{SRC}{br}/{st}/meals.png').convert('RGBA')
    if atlas:
        luts = tone_lut(im, atlas, first, 8); a = np.array(im).astype(np.float32)
        for c in range(3): a[..., c] = np.interp(a[..., c], luts[c][0], luts[c][1])
        im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA')
    # keep transparent pixels' colour tidy (no coloured fringes through lossy alpha)
    a = np.array(im); a[a[..., 3] == 0] = 0; im = Image.fromarray(a, 'RGBA')
    im.save(OUT + name + '.webp', 'WEBP', quality=93, method=5, alpha_quality=100); print(name, im.size, os.path.getsize(OUT + name + '.webp') // 1024, 'KB', 'toned' if atlas else '')
