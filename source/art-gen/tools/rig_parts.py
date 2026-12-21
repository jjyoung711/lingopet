"""Cut maltese@young feeding frame 0 into reusable parts (no new drawing):
   body (below the neck boundary), head (headPath), tongue (pink pixels under the mouth),
   head-without-tongue (tongue area filled with surrounding fur).
Writes source/art-gen/maltese-pilot/rig/parts_*.png and parts_check.png.
Usage: python rig_parts.py <trial_root>"""
import sys, json, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

T = sys.argv[1]
OUT = os.path.join(T, 'source/art-gen/maltese-pilot/rig'); os.makedirs(OUT, exist_ok=True)
J = json.load(open(os.path.join(T, 'assets/room-feed/frames.json'), encoding='utf-8'))
A = J['actions']['maltese@young']['food']; R = A['rig']; S = J['size']
atlas = Image.open(os.path.join(T, A['src'])).convert('RGBA')
cell = atlas.crop((0, 0, S, S)); rgba = np.asarray(cell).astype(np.float32)
alpha = rgba[..., 3] / 255

# head mask from the rig's headPath (512 base -> 1024 cell); quadratic curves sampled
k = S / R['base']; pts = []; cur = (0, 0)
tok = re.findall(r'[MLHVQZ]|-?\d+(?:\.\d+)?', R['headPath']); i = 0
while i < len(tok):
    c = tok[i]; i += 1
    if c == 'M' or c == 'L': cur = (float(tok[i]), float(tok[i + 1])); i += 2; pts.append(cur)
    elif c == 'H': cur = (float(tok[i]), cur[1]); i += 1; pts.append(cur)
    elif c == 'V': cur = (cur[0], float(tok[i])); i += 1; pts.append(cur)
    elif c == 'Q':
        cx, cy, x, y = map(float, tok[i:i + 4]); i += 4
        for s in np.linspace(0, 1, 12)[1:]:
            pts.append(((1 - s) ** 2 * cur[0] + 2 * (1 - s) * s * cx + s * s * x, (1 - s) ** 2 * cur[1] + 2 * (1 - s) * s * cy + s * s * y))
        cur = (x, y)
m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in pts], fill=255)
head_hard = np.asarray(m) > 127
# drop the tail tufts the path also encloses: keep the biggest blob of the head area (thin bridges cut first)
hb = ndi.binary_erosion(head_hard & (np.asarray(cell)[..., 3] > 150), iterations=2); lb, nb = ndi.label(hb)
print('head blobs', sorted([int(v) for v in ndi.sum(hb, lb, range(1, nb + 1))], reverse=True)[:6])
big = lb == (1 + int(np.argmax(ndi.sum(hb, lb, range(1, nb + 1)))))
tufts = ndi.binary_dilation(hb & ~big, iterations=7)
head_hard = head_hard & ~tufts
# back-of-neck tufts (behind the head, belong to the back): everything below-left of the cheek line goes to the body
X0, Y0 = np.meshgrid(np.arange(S), np.arange(S))
xx, yy = X0 * 1024 / S, Y0 * 1024 / S     # 1024-cell coordinates
# tail/back stay on the body; the cut follows the drawn gap between tail and head (dark sliver 305,440 -> 357,470 -> hole)
tailside = ((xx < 290) & (yy > 405)) | ((xx >= 290) & (xx < 357) & (yy > 440 + (xx - 305) * 0.58)) | ((xx >= 357) & (xx < 385) & (yy > 470 + (xx - 357) * 1.7))
backside = (xx < 470) & (yy > 430 + (xx - 300) * 1.08)
head_hard &= ~(tailside | backside)
# body = only fur connected to the legs; loose tufts left over (between tail and head) ride with the head
bodyish = ~head_hard & (np.asarray(cell)[..., 3] > 128); lbb, nbb = ndi.label(bodyish)
main = lbb == lbb[int(0.88 * S), int(0.45 * S)]
szs = ndi.sum(bodyish, lbb, range(1, nbb + 1)); smalls = [i + 1 for i, v in enumerate(szs) if v < 5000]
loose = np.isin(lbb, smalls) & (Y0 < 0.6 * S)      # small loose tufts only (the tail is its own big piece and stays)
print('loose tuft px', int(loose.sum()))
head_hard |= ndi.binary_dilation(loose, iterations=2) & (np.asarray(cell)[..., 3] > 0)
np.save(os.path.join(OUT, '_headmask.npy'), head_hard)
# soft seam: head fades out over 10 px below its cut line; body keeps 14 px of overlap above it
dist_in = ndi.distance_transform_edt(head_hard); dist_out = ndi.distance_transform_edt(~head_hard)
head_w = np.clip(dist_in / 10, 0, 1)
body_w = np.clip(1 - (dist_in - 22) / 6, 0, 1)            # body fur runs 22 px up under the head: the joint never opens            # 1 below the cut and 14 px into the head, then off
body_w[head_hard & (X0 < 470 * S / 1024)] = 0; head_w[head_hard & (X0 < 470 * S / 1024)] = 1           # no overlap fringe along the back cut (it showed as a sliver)
head_a = alpha * head_w; body_a = alpha * body_w

# tongue: pink pixels near the mouth
mx, my = A['frames'][0]['mouth']; X, Y = np.meshgrid(np.arange(S), np.arange(S))
r, g, b = rgba[..., 0], rgba[..., 1], rgba[..., 2]
pink = (r > 170) & (r - g > 45) & (r - b > 25) & (alpha > 0.5)
near = (np.abs(X - mx * S) < 70) & (Y > my * S - 30) & (Y < my * S + 80)
lab, n = ndi.label(pink & near)
sizes = ndi.sum(pink & near, lab, range(1, n + 1)); tongue = lab == (1 + int(np.argmax(sizes)))
tongue = ndi.binary_dilation(tongue, iterations=3) & (alpha > 0.3) & (rgba[..., :3].min(2) < 215)   # pink + its rim, no white fur
ty, tx = np.where(tongue); tb = (int(tx.min()), int(ty.min()), int(tx.max()) + 1, int(ty.max()) + 1)
# attachment line = top rows of the tongue (just under the mouth line)
attach = (float(tx.mean()), float(ty.min()))

# head without tongue: fill tongue pixels from the fur around them (iterative neighbour average)
fill = rgba.copy(); hole = ndi.binary_dilation(tongue, iterations=2) & (Y > attach[1] + 3); known = ~hole & (alpha > 0.9)
for _ in range(80):
    if not hole.any(): break
    acc = np.zeros_like(fill[..., :3]); cnt = np.zeros(hole.shape)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
        kk = np.roll(np.roll(known, dy, 0), dx, 1); vv = np.roll(np.roll(fill[..., :3], dy, 0), dx, 1)
        acc += vv * kk[..., None]; cnt += kk
    ok = hole & (cnt > 2)
    fill[ok, :3] = acc[ok] / cnt[ok, None]; fill[ok, 3] = 255; known |= ok; hole &= ~ok
# keep the mouth's dark smile line: only pixels that were pink get replaced
notongue = rgba.copy(); repl = ndi.binary_dilation(tongue, iterations=2) & (Y > attach[1] + 3)
notongue[repl] = fill[repl]

def save(arr, a, name):
    o = arr.copy(); o[..., 3] = np.clip(a, 0, 1) * 255
    Image.fromarray(o.astype(np.uint8), 'RGBA').save(os.path.join(OUT, name))
save(rgba, body_a, 'parts_body.png')
save(rgba, head_a, 'parts_head.png')
save(notongue, head_a, 'parts_head_notongue.png')
tg = rgba.copy(); save(tg, alpha * tongue, 'parts_tongue.png')
meta = {'neck': R['neck'], 'mouth': [mx, my], 'feetY': R['feetY'], 'tongueBox': tb, 'tongueAttach': attach, 'size': S, 'padding': A['padding']}
json.dump(meta, open(os.path.join(OUT, 'parts.json'), 'w'), indent=1)

# check sheet: recomposed == original? + each part on dark
def comp(*layers):
    bg = Image.new('RGBA', (S, S), (60, 60, 70, 255))
    for L in layers: bg.alpha_composite(L)
    return bg
P = lambda n: Image.open(os.path.join(OUT, n))
rec = comp(P('parts_body.png'), P('parts_head.png'))
orig = comp(cell)
diff = np.abs(np.asarray(rec).astype(int) - np.asarray(orig).astype(int)).max(2)
print('recompose max diff', int(diff.max()), 'pixels >8:', int((diff > 8).sum()), 'tongue px', int(tongue.sum()), 'box', tb, 'attach', attach)
sheet = Image.new('RGB', (S // 2 * 5, S // 2))
for j, im in enumerate((orig, comp(P('parts_body.png')), comp(P('parts_head.png')), comp(P('parts_head_notongue.png')), comp(P('parts_tongue.png')))):
    sheet.paste(im.convert('RGB').resize((S // 2, S // 2)), (j * S // 2, 0))
sheet.save(os.path.join(OUT, 'parts_check.png'))
