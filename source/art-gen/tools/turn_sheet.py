"""stage 8 turn pilot: build a 3-cell turn sheet [idle, idle, front] for one pet (young), same layout as maltese-turn.webp
(1024 cells, the 512 room cell drawn at 75% from 0.125, like the feeding sheets), from the ORIGINAL idle cell and one
generated front pose (gen_front.py). The front pose is cut off its flat backdrop by colour distance, its colours are
matched to the original cell (per channel mean/std over the body), made left/right symmetric (the mirror swap happens
on it), and fitted to the idle cel: same feet line, same height, centred on the idle body centre.
Writes <out_webp> (never overwrites) and <out_webp>.png preview on beige.
Usage: python turn_sheet.py <trial_root> <breed> <front.png> <out_webp>"""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
T, BREED, FRONT, OUT = sys.argv[1:5]; assert not os.path.exists(OUT), 'never overwrite'
sheet = Image.open(os.environ.get('LP_SHEET') or f'{T}/pets/{BREED}.webp').convert('RGBA'); NC = int(os.environ.get('LP_COLS', '3')); cs = sheet.width // NC      # LP_SHEET/LP_COLS: baby sheets (baby/<pet>.webp, 7 columns)
idle = sheet.crop((0, 0, cs, cs)).resize((512, 512), Image.LANCZOS); ia = np.asarray(idle).astype(np.float32)
im = np.asarray(Image.open(FRONT).convert('RGB')).astype(np.float32)
bg = np.median(np.concatenate([im[:24].reshape(-1, 3), im[-24:].reshape(-1, 3), im[:, :24].reshape(-1, 3), im[:, -24:].reshape(-1, 3)]), 0)
a = np.clip((np.abs(im - bg).max(2) - float(os.environ.get('LP_T0', '18'))) / 20, 0, 1)
d = np.abs(im - bg).max(2); bl, _ = ndi.label(d < float(os.environ.get('LP_FLOOD', '9'))); edge = np.unique(np.concatenate([bl[0], bl[-1], bl[:, 0], bl[:, -1]])); bgm = np.isin(bl, edge[edge > 0])      # backdrop = flat colour reached from the border
core = ~bgm; lab, n = ndi.label(core); keep = lab == (np.bincount(lab.ravel())[1:].argmax() + 1); a = np.clip(d / 9, 0, 1)
a = a * ndi.binary_dilation(keep, iterations=3); a[ndi.binary_erosion(keep, iterations=2)] = 1
a = np.minimum(a, ndi.grey_erosion(a, size=int(os.environ.get('LP_ERODE', '5'))))      # drop the generated light outline (the originals have none)
rgb = np.where(a[..., None] > .02, (im - (1 - a[..., None]) * bg) / np.maximum(a[..., None], .02), im); rgb = np.clip(rgb, 0, 255)
# symmetric about the body centre (the front pose is shown once facing each way)
L = rgb @ np.array([.299, .587, .114], np.float32); ys, xs = np.nonzero(a > .5); y0, y1 = ys.min(), ys.max()
nz = (L < 80) & (a > .9); nz[:y0 + int(.25 * (y1 - y0))] = 0; nz[y0 + int(.6 * (y1 - y0)):] = 0; nl, nn = ndi.label(nz)
cand = [(abs(ndi.center_of_mass(nl == i)[1] - (xs.min() + xs.max()) / 2), i) for i in range(1, nn + 1) if (nl == i).sum() > 30]
big = sorted(((nl == i).sum(), i) for i in range(1, nn + 1))[-2:]      # the two eyes = the two biggest dark blobs of the face band
cx = sum(ndi.center_of_mass(nl == i)[1] for _, i in big) / 2 if len(big) == 2 else (xs.min() + xs.max()) / 2      # mirror line = between the eyes
sh = int(round(512 - cx)); rgb = np.roll(rgb, sh, 1); a = np.roll(a, sh, 1)
side = os.environ.get('LP_HALF', 'L'); src = slice(0, 512) if side == 'L' else slice(512, 1024)
if side == 'L': rgb[:, 512:] = rgb[:, 511::-1]; a[:, 512:] = a[:, 511::-1]
else: rgb[:, :512] = rgb[:, :511:-1]; a[:, :512] = a[:, :511:-1]      # one half mirrored: exactly symmetric, no ghost
# colour match to the original idle cell (body pixels)
m1, m0 = a > .9, ia[..., 3] > 240
for c in range(3):
    s1, s0 = rgb[..., c][m1], ia[..., c][m0]; rgb[..., c] = (rgb[..., c] - s1.mean()) / max(s1.std(), 1) * s0.std() + s0.mean()
rgb = np.clip(rgb, 0, 255)
fr = Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), 'RGBA')
# fit: same height and feet line as the idle cel, centred on its body centre (512 room-cell space)
iy, ix = np.nonzero(ia[..., 3] > 128); fy, fx = np.nonzero(a > .5)
k = (iy.max() - iy.min()) / (fy.max() - fy.min()); fr = fr.resize((round(1024 * k), round(1024 * k)), Image.LANCZOS)
fy0, fy1, fx0, fx1 = fy.min() * k, fy.max() * k, fx.min() * k, fx.max() * k
cell = Image.new('RGBA', (512, 512)); cell.alpha_composite(fr, (int(round((ix.min() + ix.max()) / 2 - (fx0 + fx1) / 2)), int(round(iy.max() - fy1))))
S = Image.new('RGBA', (3072, 1024))
for i, c in enumerate((idle, idle, cell)): S.alpha_composite(c.resize((768, 768), Image.LANCZOS), (i * 1024 + 128, 128))
os.makedirs(os.path.dirname(OUT), exist_ok=True); S.save(OUT, 'WEBP', quality=92, method=6)
P = Image.new('RGBA', S.size, (214, 178, 138, 255)); P.alpha_composite(S); P.convert('RGB').resize((1536, 512)).save(OUT + '.png')
print('ok', OUT, os.path.getsize(OUT), 'scale', round(k, 3), 'width idle/front', ix.max() - ix.min(), round(fx1 - fx0))
