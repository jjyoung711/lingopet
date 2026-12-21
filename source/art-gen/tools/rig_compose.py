"""Compose maltese@young feeding + turn cells from ONE body, ONE head, ONE tongue (rig_parts.py output).
No new drawing: every cell is the same parts moved about the fixed neck joint; feet never move.
Writes assets/trial/maltese-y-food.webp, maltese-y-water.webp, maltese-turn.webp, maltese-feed.json
and source/art-gen/maltese-pilot/rig/poses_*.png (check sheets).
Usage: python rig_compose.py <trial_root>"""
import sys, os, json, math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

T = sys.argv[1]
RIG = os.path.join(T, 'source/art-gen/maltese-pilot/rig'); OUTA = os.path.join(T, 'assets/trial')
J = json.load(open(os.path.join(T, 'assets/room-feed/frames.json'), encoding='utf-8'))
ORIG = J['actions']['maltese@young']
meta = json.load(open(os.path.join(RIG, 'parts.json')))
S = meta['size']
ld = lambda n: np.asarray(Image.open(os.path.join(RIG, n)).convert('RGBA')).astype(np.float32) / 255

def premul(a): b = a.copy(); b[..., :3] *= b[..., 3:4]; return b
BODY, HEAD, HEADN, TONG = (premul(ld(n)) for n in ('parts_body.png', 'parts_head.png', 'parts_head_notongue.png', 'parts_tongue.png'))
def despike(p, region, r=8):
    # round-02: thin pointed fur slivers left by the head/body cut looked like a horn under the chin when the head
    # lowers. A grey opening (disk r) of the alpha removes protrusions thinner than ~2r; applied only in `region`.
    yy, xx = np.mgrid[:S, :S]; disk = (yy[:2*r+1, :2*r+1] - r) ** 2 + (xx[:2*r+1, :2*r+1] - r) ** 2 <= r * r
    a = p[..., 3]; o = ndi.grey_opening(a, footprint=disk)
    keep = np.where(region(yy, xx), np.minimum(1, o / np.maximum(a, 1e-4)), 1)
    return p * keep[..., None]
_chin = lambda yy, xx: yy > 500
HEAD, HEADN = (despike(despike(h, _chin), lambda yy, xx: (yy > 470) & (xx < 720), 18) for h in (HEAD, HEADN))   # + rounder cut corner at the neck
def chin_fade(p):
    # the straight cut under the chin turns into a pointed wedge once the head is lowered: fade the cut edge out
    yy = np.arange(S, dtype=np.float32)[:, None]; xx = np.arange(S)[None, :]
    # (lowered poses only; the faded edge is then re-sharpened so the chin keeps a crisp, rounded outline)
    k = np.where(xx > 600, np.clip((575 - yy) / 50, 0, 1) ** 1.5, 1)
    a = p[..., 3]; a2 = np.clip((a * k - 0.3) / 0.25, 0, 1); return p * (a2 / np.maximum(a, 1e-4))[..., None]
HEADC, HEADNC = chin_fade(HEAD), chin_fade(HEADN)
BODY = despike(BODY, lambda yy, xx: (yy < 600) & (xx > 620))
FULL = premul(np.asarray(Image.open(os.path.join(T, ORIG['food']['src'])).convert('RGBA').crop((0, 0, S, S))).astype(np.float32) / 255)
# round-03: frames.json points (mouth/touch/neck/rows/headBox) are normalised to the SPRITE box, not the padded cell.
# round-01/02 read and wrote them as cell coordinates: the game's touch point sat ~28 px off the drawn tongue tip.
PAD = ORIG['food']['padding']
s2c = lambda v: (np.asarray(v, float) * (1 - 2 * PAD) + PAD) * S          # sprite-normalised -> cell px
c2s = lambda px: (np.asarray(px, float) / S - PAD) / (1 - 2 * PAD)         # cell px -> sprite-normalised
MOUTH0 = s2c(ORIG['food']['frames'][0]['mouth'])
TOUCH0 = s2c(ORIG['food']['frames'][0]['touch'])
NECK = s2c(meta['neck'])                                                  # (also from frames.json: sprite-normalised)
ATT = np.array(meta['tongueAttach'])
tb = meta['tongueBox']; TIP0 = np.array([(tb[0] + tb[2]) / 2, tb[3]])

# seam = where the head cut runs through solid fur (not the head's outer outline); band = fur within 45 px of it
_hm = HEAD[..., 3] > 0.5; _bm = BODY[..., 3] > 0.5
_seam = _hm & ~ndi.binary_erosion(_hm, iterations=2) & ndi.binary_dilation(_bm, iterations=6) & (FULL[..., 3] > 0.95)
SEAM_BAND = (np.clip(1 - ndi.distance_transform_edt(~_seam) / 45, 0, 1) * (FULL[..., 3] > 0))

USE_BAND = False

def mat(rot_deg, pivot, after):
    """2x3 forward matrix: rotate about pivot, then translate by `after`."""
    r = math.radians(rot_deg); c, s = math.cos(r), math.sin(r)
    R = np.array([[c, -s], [s, c]]); t = pivot - R @ pivot + after
    return R, t
def apply(img, R, t, order=1):
    # forward p' = R p + t  ->  input = R^-1 (p' - t); ndimage uses (row, col) = (y, x)
    Ri = np.linalg.inv(R); M = np.array([[Ri[1, 1], Ri[1, 0]], [Ri[0, 1], Ri[0, 0]]])
    off = -(M @ np.array([t[1], t[0]]))
    return np.stack([ndi.affine_transform(img[..., k], M, offset=off, order=order, mode='constant', cval=0) for k in range(4)], -1)
def over(dst, src): return src + dst * (1 - src[..., 3:4])
def pt(R, t, p): return R @ p + t

def head_pose(rot, mouth_to):
    """head rotated `rot` deg about the neck joint, then shifted so its mouth lands on mouth_to (px)."""
    R, t0 = mat(rot, NECK, np.zeros(2)); m = pt(R, t0, MOUTH0)
    return R, t0 + (mouth_to - m)

def tongue_layer(R, t, ext, ang, sway=0.0):
    """tongue scaled from its attachment (ext: 1 = as drawn, >1 out, 0 = in), bent by ang, then carried by the head."""
    if ext <= 0: return None, None
    sx = 1 + (ext - 1) * 0.12 + sway
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    L = np.array([[c, -s], [s, c]]) @ np.diag([sx, ext])
    lt = ATT - L @ ATT
    RR = R @ L; tt = R @ lt + t
    return apply(TONG, RR, tt), pt(RR, tt, TIP0)

def neck_band(R, t):
    """fur that keeps the joint closed: the original fur around the cut, carried half way with the head."""
    Rh, th = mat(math.degrees(math.atan2(R[1, 0], R[0, 0])) / 2, NECK, np.zeros(2))
    half_t = (t - (pt(Rh, th, NECK) - NECK)) * 0  # pivot stays; translation split below
    band = SEAM_BAND
    src = FULL * band[..., None]
    # half rotation + half of the head's translation
    full_shift = t - (pt(mat(math.degrees(math.atan2(R[1, 0], R[0, 0])), NECK, np.zeros(2))[0], mat(math.degrees(math.atan2(R[1, 0], R[0, 0])), NECK, np.zeros(2))[1], NECK) - NECK)
    return apply(src, Rh, th + full_shift / 2)

FEET = int(round(meta['feetY'] * S)) if meta['feetY'] < 1 else int(meta['feetY'])
FEET = 842                                            # lowest opaque row of every cell (pose_check feet_y)
_col_top = np.array([np.argmax(BODY[:, x, 3] > 0.05) if (BODY[:, x, 3] > 0.05).any() else FEET for x in range(S)])
def crouched(c):
    # front body (shoulders, chest, forelegs) sinks up to CROUCH px toward the fixed feet line; rear stays
    if c <= 0: return BODY
    X = np.arange(S); d = CROUCH * c * np.clip((X - 0.38 * S) / (0.22 * S), 0, 1) ** 2 * (3 - 2 * np.clip((X - 0.38 * S) / (0.22 * S), 0, 1))
    top = np.minimum(_col_top, FEET - 40).astype(np.float32)
    k = (FEET - top) / np.maximum(FEET - top - d, 1)                     # >1: column squeezed toward the feet
    Y = np.arange(S, dtype=np.float32)[:, None]
    ysrc = np.where(Y <= FEET, FEET - (FEET - Y) * k[None, :], Y)
    xsrc = np.broadcast_to(X[None, :].astype(np.float32), ysrc.shape)
    return np.stack([ndi.map_coordinates(BODY[..., ch], [ysrc, xsrc], order=1, mode='constant') for ch in range(4)], -1)
CROUCH = 56      # round-02: deeper shoulder drop (Dot: weight shift / foreleg bend)

def cell(rot, mouth_to, ext=1.0, ang=0.0, sway=0.0, crouch=0.0, tip_to=None):
    R, t = head_pose(rot, mouth_to)
    img = crouched(crouch).copy()
    if tip_to is not None and ext > 0:                  # longest tongue = tip exactly at the contact point (+ a small dip)
        lo, hi = 0.3, 3.0
        for _ in range(30):
            mid = (lo + hi) / 2; _, tp = tongue_layer(R, t, mid, ang, sway)
            if tp[1] < tip_to[1]: lo = mid
            else: hi = mid
        ext = (lo + hi) / 2
    if USE_BAND and (abs(rot) > 0.01 or np.hypot(*(mouth_to - MOUTH0)) > 0.5): img = over(img, neck_band(R, t))
    tongue_on = not (ext == 1.0 and ang == 0.0 and sway == 0.0)
    low = crouch >= 0.5
    img = over(img, apply((HEADNC if low else HEADN) if tongue_on else (HEADC if low else HEAD), R, t))
    tip = pt(R, t, TIP0)
    if tongue_on:
        tl, tip = tongue_layer(R, t, ext, ang, sway)
        if tl is not None: img = over(img, tl)
    # touch = where the tongue meets the bowl: the tongue tip (drawn tongue, or the resting tongue tip under the mouth).
    # The game places the pet so the contact pose's touch sits on the bowl, so the tongue lands on the water / food.
    return img, {'mouth': pt(R, t, MOUTH0), 'touch': (tip if tongue_on and ext > 0 else pt(R, t, TIP0)), 'R': R, 't': t}

def unpremul(a):
    o = a.copy(); al = np.clip(o[..., 3:4], 1e-6, 1); o[..., :3] = np.where(o[..., 3:4] > 1e-6, o[..., :3] / al, 0)
    return (np.clip(o, 0, 1) * 255 + .5).astype(np.uint8)

def rows_of(a, step_rows):
    al = a[..., 3] > 0.5; out = []
    for y in step_rows:
        r = al[min(S - 1, int(round(float(s2c([0, y])[1]))))]
        if not r.any(): continue
        d = np.diff(np.concatenate([[0], r.astype(np.int8), [0]])); st = np.where(d == 1)[0]; en = np.where(d == -1)[0]
        row = [round(float(y), 6)]
        for s0, e0 in zip(st, en): row += [round(float(c2s(s0)), 6), round(float(c2s(e0)), 6)]
        out.append(row)
    return out
YS = [r[0] for r in ORIG['food']['frames'][0]['rows']]
BODY_ROWS = rows_of(BODY, [r[0] for r in ORIG['food']['frames'][0]['bodyRows']])

def bbox(a):
    ys, xs = np.where(a[..., 3] > 0.05); return [round(float(c2s(v)), 6) for v in (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)]

O = {k: s2c(ORIG['food']['frames'][i]['mouth']) for k, i in (('a1', 1), ('a2', 2), ('a3', 3), ('c', 4))}
Ow = {k: s2c(ORIG['water']['frames'][i]['mouth']) for k, i in (('a1', 1), ('a2', 2), ('a3', 3), ('c', 4))}
up = lambda p, dy, dx=0: p + np.array([dx, dy]) * S

# pose tables: (name, rot, mouth target, tongue ext, tongue angle, sway) + crouch amount + tongue tip target
FOOD = [('rest', 0, MOUTH0, 1, 0, 0),
        ('lower1', 4, O['a1'], 1, 0, 0), ('lower2', 8, O['a2'], 1, 0, 0), ('lower3', 12, O['a3'], 1, 0, 0), ('contact', 15, O['c'], 1, 0, 0),
        ('tongue_out', 15, up(O['c'], .004), 1.75, 0, 0),           # 혀 내밀어 집기
        ('chew_up', 13, up(O['c'], -.018), 0, 0, 0),                 # 씹기: 입 닫고 살짝 들기
        ('chew_down', 15, up(O['c'], -.006), 0, 0, 0),               # 씹기: 다시 내려감
        ('swallow', 9, up(O['c'], -.05, -.01), 0, 0, 0)]             # 삼키기: 고개 들며 목 늘림
WATER = [('rest', 0, MOUTH0, 1, 0, 0),
         ('lower1', 4, Ow['a1'], 1, 0, 0), ('lower2', 8, Ow['a2'], 1, 0, 0), ('lower3', 12, Ow['a3'], 1, 0, 0), ('contact', 16, Ow['c'], 1, 0, 0),
         ('lap_down', 16, up(Ow['c'], .006), 2.1, -14, .05),          # 핥기: 혀를 길게 내려 물을 뜸
         ('lap_up', 15, up(Ow['c'], -.004), 1.35, 10, 0),             # 핥기: 혀를 말아 올림
         ('tongue_in', 15, up(Ow['c'], -.012), 0, 0, 0),              # 혀 들어감
         ('swallow', 9, up(Ow['c'], -.05, -.01), 0, 0, 0)]
CROUCH_OF = {'lower1': .25, 'lower2': .55, 'lower3': .85, 'contact': 1, 'tongue_out': 1, 'chew_up': .9, 'chew_down': 1,
             'lap_down': 1, 'lap_up': 1, 'tongue_in': 1, 'swallow': .6}
DIP = {'tongue_out': 8, 'lap_down': 16, 'lap_up': -6}     # round-03: tongue visibly reaches into the food / down to the water     # px past the contact point (lap_up: tongue curled back above it)
SEQ = {'contactFrame': 4, 'approach': [1, 2, 3, 4], 'cycle': [5, 6, 7], 'recover': [8, 3, 1, 0]}

def build(kind, table, base):
    cols, rows = 4, 3; sheet = np.zeros((rows * S, cols * S, 4), np.uint8); frames = []
    contact_touch = None
    for i, (name, rot, m_to, ext, ang, sw) in enumerate(table):
        cr = CROUCH_OF.get(name, 0.0)
        tip_to = None
        if ext > 1 and contact_touch is not None: tip_to = contact_touch + np.array([0, DIP.get(name, 4)])
        img, info = cell(rot, np.array(m_to, float), ext, ang, sw, cr, tip_to)
        if name == 'contact': contact_touch = info['touch']
        u = unpremul(img); y0, x0 = (i // cols) * S, (i % cols) * S; sheet[y0:y0 + S, x0:x0 + S] = u
        R, t = info['R'], info['t']; neck = c2s(pt(R, t, NECK))
        fr = {'name': name, 'mouth': [round(float(v), 4) for v in c2s(info['mouth'])], 'touch': [round(float(v), 4) for v in c2s(info['touch'])],
              'neck': [round(float(v), 4) for v in neck], 'headBox': bbox(img), 'rows': rows_of(img, YS), 'bodyRows': BODY_ROWS,
              'transform': [0, 0, 0], 'headMatrix': [round(float(R[0, 0]), 5), round(float(R[1, 0]), 5), round(float(R[0, 1]), 5), round(float(R[1, 1]), 5), round(float(t[0] / S), 5), round(float(t[1] / S), 5)]}
        frames.append(fr)
    src = f'assets/trial/maltese-y-{kind}.webp'
    Image.fromarray(sheet, 'RGBA').save(os.path.join(T, src), lossless=False, quality=92, method=6, alpha_quality=100)
    d = {k: v for k, v in base.items() if k not in ('frames', 'src', 'rig')}
    d.update({'src': src, 'grid': [cols, rows], 'sequence': SEQ, 'frames': frames, 'ownTongue': True})
    return d, sheet

def preview(sheet, table, name):
    cols = 4; n = len(table); w = 300
    out = Image.new('RGB', (cols * w, ((n + cols - 1) // cols) * w), (238, 226, 204))
    for i in range(n):
        y0, x0 = (i // cols) * S, (i % cols) * S
        c = Image.fromarray(sheet[y0:y0 + S, x0:x0 + S], 'RGBA').resize((w, w), Image.LANCZOS)
        out.paste(c, ((i % cols) * w, (i // cols) * w), c)
    out.save(os.path.join(RIG, name))

manifest = {'size': S, 'actions': {}}
for kind, table in (('food', FOOD), ('water', WATER)):
    d, sh = build(kind, table, ORIG[kind]); manifest['actions'][kind] = d; preview(sh, table, f'poses_{kind}.png')
    print(kind, [(f['name'], f['mouth'], f['neck']) for f in d['frames']])

# --- turn: face slides from the 3/4 side toward the middle (front), body/head silhouette unchanged ---
lum = HEAD[..., :3].mean(2) / np.clip(HEAD[..., 3], 1e-3, 1)
hm = HEAD[..., 3] > 0.5
dark = hm & (lum < 0.45)
lab, n = ndi.label(ndi.binary_dilation(dark, iterations=2)); sizes = ndi.sum(dark, lab, range(1, n + 1))
feat = np.isin(lab, [1 + i for i, s in enumerate(sizes) if s > 150])                     # eyes, nose, mouth line
feat = ndi.binary_fill_holes(ndi.binary_dilation(feat, iterations=4)) & hm            # incl. eye shine
feat |= ndi.binary_dilation(TONG[..., 3] > 0.05, iterations=3)
# fur under the features: neighbour fill from the surrounding head fur
fur = HEADN.copy(); hole = feat.copy(); known = hm & ~hole
for _ in range(200):
    if not hole.any(): break
    acc = np.zeros(fur.shape[:2] + (4,), np.float32); cnt = np.zeros(hole.shape, np.float32)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        kk = np.roll(np.roll(known, dy, 0), dx, 1); acc += np.roll(np.roll(fur, dy, 0), dx, 1) * kk[..., None]; cnt += kk
    ok = hole & (cnt > 1); fur[ok] = acc[ok] / cnt[ok, None]; known |= ok; hole &= ~ok
fur = ndi.gaussian_filter(fur, (3, 3, 0)) * feat[..., None] + HEAD * (~feat)[..., None]
featL = HEAD * ndi.gaussian_filter(feat.astype(np.float32), 1.0)[..., None]
ys, xs = np.where(hm); hcx = (xs.min() + xs.max()) / 2
fy, fx = np.where(feat); fcx = fx.mean()
turn_cells = []
for k in (0.5, 1.0):
    dx = (hcx - fcx) * k
    R = np.eye(2); t = np.array([dx, 0.0])
    img = over(BODY, fur); img = over(img, apply(featL, R, t))
    turn_cells.append(unpremul(img))
tsheet = np.concatenate([unpremul(over(BODY, HEAD))] + turn_cells, 1)   # 0 rest (never shown), 1 half, 2 front
# round-02: the turn sheet is built from the generated diagonal/front poses (r2/gen); the face-slide version is kept only as a reference
Image.fromarray(tsheet, 'RGBA').save(os.path.join(RIG, 'turn_faceslide_round01.webp'), quality=92, method=6, alpha_quality=100)
manifest['turn'] = {'src': 'assets/trial/maltese-turn.webp', 'grid': [3, 1], 'padding': ORIG['food']['padding'], 'shift': round(float((hcx - fcx) / S), 4)}
json.dump(manifest, open(os.path.join(OUTA, 'maltese-feed.json'), 'w'), separators=(',', ':'))
prev = Image.new('RGB', (900, 300), (238, 226, 204))
for i, c in enumerate([unpremul(over(BODY, HEAD))] + turn_cells):
    im = Image.fromarray(c, 'RGBA').resize((300, 300), Image.LANCZOS); prev.paste(im, (i * 300, 0), im)
prev.save(os.path.join(RIG, 'poses_turn.png'))
print('turn shift px', round(float(hcx - fcx), 1))
