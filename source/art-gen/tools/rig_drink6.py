"""rollout round-02 drinking pilot: rig_compose6 generalised to another pet's young WATER poses (no new drawing).
Parts come from that pet's own water cell 0, cut along its rig headPath; the tongue is the maltese rig tongue
(already in the app), scaled to the pet's mouth. Every cell = the same parts moved about the fixed neck joint,
feet never move; the front body sinks a little (cats crouch on the forelegs to drink, the head barely bobs while lapping).
Writes NEW files: assets/trial/<pet>-y6-water.webp, <pet>-y6-water-headmask.webp, <pet>-drink6.json and
source/art-gen/maltese-pilot/rig/<pet>_poses6_water.png (check sheet).  Never overwrites.
Usage: python rig_drink6.py <trial_root> <pet> [crouch_px] [tongue_scale]"""
import sys, os, json, math, re
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

T, PET = sys.argv[1:3]
CROUCH = float(sys.argv[3]) if len(sys.argv) > 3 else 40
TSC = float(sys.argv[4]) if len(sys.argv) > 4 else 0.62
RIG = os.path.join(T, 'source/art-gen/maltese-pilot/rig'); OUTA = os.path.join(T, 'assets/trial')
J = json.load(open(os.path.join(T, 'assets/room-feed/frames.json'), encoding='utf-8'))
ORIG = J['actions'][f'{PET}@young']['water']; S = J['size']; RG = ORIG['rig']; PAD = ORIG['padding']
TAG = os.environ.get('LP_TAG', '6')      # round-02 REVISE writes y7 / drink7 (new files; the reviewed y6 set stays as it was)
outs = [os.path.join(OUTA, f'{PET}-y{TAG}-water.webp'), os.path.join(OUTA, f'{PET}-y{TAG}-water-headmask.webp'), os.path.join(OUTA, f'{PET}-drink{TAG}.json')]
for p in outs: assert not os.path.exists(p), 'never overwrite ' + p

cols0 = Image.open(os.path.join(T, ORIG['src'])).size[0] // S
cell = Image.open(os.path.join(T, ORIG['src'])).convert('RGBA').crop((0, 0, S, S)); rgba = np.asarray(cell).astype(np.float32); alpha = rgba[..., 3] / 255

# head mask from headPath (M/L/C/Q/Z, base 512 -> cell px, same reading as rig_parts.py)
k = S / RG['base']; tok = re.findall(r'[MLCQZ]|-?\d+(?:\.\d+)?', RG['headPath']); pts = []; cur = (0, 0); i = 0
while i < len(tok):
    c = tok[i]; i += 1
    if c in 'ML': cur = (float(tok[i]), float(tok[i + 1])); i += 2; pts.append(cur)
    elif c == 'C':
        x1, y1, x2, y2, x, y = map(float, tok[i:i + 6]); i += 6
        for s in np.linspace(0, 1, 16)[1:]:
            u = 1 - s; pts.append((u**3*cur[0] + 3*u*u*s*x1 + 3*u*s*s*x2 + s**3*x, u**3*cur[1] + 3*u*u*s*y1 + 3*u*s*s*y2 + s**3*y))
        cur = (x, y)
    elif c == 'Q':
        cx, cy, x, y = map(float, tok[i:i + 4]); i += 4
        for s in np.linspace(0, 1, 12)[1:]:
            pts.append(((1-s)**2*cur[0] + 2*(1-s)*s*cx + s*s*x, (1-s)**2*cur[1] + 2*(1-s)*s*cy + s*s*y))
        cur = (x, y)
m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in pts], fill=255)
head_hard = (np.asarray(m) > 127) & (alpha > 0.02)
hb = ndi.binary_erosion(head_hard & (alpha > 0.6), iterations=2); lb, nb = ndi.label(hb)
big = lb == (1 + int(np.argmax(ndi.sum(hb, lb, range(1, nb + 1)))))
head_hard &= ~ndi.binary_dilation(hb & ~big, iterations=7)            # tail tips etc. the outline also encloses stay on the body
_L = rgba[..., :3].mean(-1); _thr = np.median(_L[head_hard & (alpha > .95)]) - 10
for _x in range(S):        # the real chin: from the bottom of the cut upwards, darker chest fur / see-through fringe goes back to the body
    _ys = np.where(head_hard[:, _x])[0]
    if not len(_ys) or _ys[-1] + 3 >= S or alpha[_ys[-1] + 3, _x] < 0.9: continue      # only where the chest is right below
    for _y in _ys[::-1][:40]:
        if _L[_y, _x] < _thr or alpha[_y, _x] < 0.6: head_hard[_y, _x] = False
        else: break
body_reg = ~head_hard & (alpha > 0.5); d_body = ndi.distance_transform_edt(~body_reg)      # distance to the body fur: only the neck seam overlaps (no ring along the head's outer outline)
_lum0 = rgba[..., :3].mean(-1); head_a = alpha * np.where(head_hard & ~((d_body < 7) & (_lum0 < np.median(_lum0[head_hard & (alpha > .95)]) - 12)), np.clip((d_body - 1) / 2, 0, 1), 0);      # crisp chin edge (no see-through fur fringe, no dark chest pixels); the rebuilt neck dome lies under it
body_a = alpha * np.where(head_hard, np.clip(1 - (d_body - 12) / 2, 0, 1), 1)
lum = rgba[..., :3].mean(-1); fur = np.median(lum[(alpha > 0.95) & ~head_hard]); near = ndi.distance_transform_edt(~head_hard) < 30
body_a = np.where(near & (lum > fur + 35), 0, body_a)      # light rim pixels of the old head edge would show as a sliver once the head moves
# round-02 drinking REVISE (Dot 3e2cbfb): the head cut left a flat cut-out edge on the body. Rebuild the hidden neck/shoulder as a
# rounded dome on the body layer (the body alone must look whole), coloured from the body's own fur just below the cut.
NECK_H = float(os.environ.get('LP_NECKH', 64))
_top = np.full(S, -1); _cols = []
for x in range(S):
    ys = np.where(body_reg[:, x])[0]
    if len(ys) and ys[0] > 3 and head_hard[max(0, ys[0] - 4), x]: _top[x] = ys[0]; _cols.append(x)
xl, xr = min(_cols), max(_cols); cut = ndi.median_filter(np.interp(np.arange(S), _cols, _top[_cols]), 9)
Yg = np.arange(S, dtype=np.float32)[:, None]; Xg = np.arange(S)[None, :]
uu = np.clip((Xg - xl) / max(1, xr - xl), 0, 1); yt = cut[None, :] - NECK_H * (np.sin(np.pi * uu) ** 1.4)
inx = (Xg >= xl) & (Xg <= xr)
dome = np.clip(Yg - yt + 0.5, 0, 1) * inx * (Yg < cut[None, :] + 16)
lumb = rgba[..., :3].mean(-1)
src_m = (body_reg & (Yg > cut[None, :] + 4) & (Yg < cut[None, :] + 90) & (np.abs(lumb - fur) < 14)).astype(np.float32)
_fillc = np.stack([ndi.gaussian_filter(rgba[..., c] / 255 * src_m, 26) / np.maximum(ndi.gaussian_filter(src_m, 26), 1e-4) for c in range(3)], -1)
_hf = rgba[..., :3] / 255 - np.stack([ndi.gaussian_filter(rgba[..., c] / 255, 3) for c in range(3)], -1)
_tex = np.roll(_hf, -110, axis=0) * 0.8        # fur grain from the chest below, moved up
wfill = dome * np.clip((cut[None, :] + 16 - Yg) / 10, 0, 1)        # new fur fades into the original fur over 10 px below the old cut
_dm = dome > 0
rgba[..., :3] = np.where(_dm[..., None], (np.clip(_fillc + _tex, 0, 1) * 255) * wfill[..., None] + rgba[..., :3] * (1 - wfill[..., None]), rgba[..., :3])
body_a = np.where(_dm, np.maximum(dome, body_a * (Yg >= cut[None, :])), body_a)
body_a = np.where(~head_hard & ~_dm & (alpha <= 0.5) & (d_body > 3), 0, body_a)        # the head's outer anti-alias rim is not bodydef premul(a): b = a.copy(); b[..., :3] *= b[..., 3:4]; return b
def premul(a): b = a.copy(); b[..., :3] *= b[..., 3:4]; return b
_seam = ndi.binary_dilation(head_hard, iterations=26) & (Yg < cut.max() + 20)        # round off the cut's corner tabs where the dome meets the back and chest
_op = ndi.grey_opening(body_a, footprint=(np.hypot(*np.mgrid[-9:10, -9:10]) <= 9))
body_a = np.where(_seam, np.minimum(body_a, ndi.gaussian_filter(_op, 1.0)), body_a)
body_a = np.where(head_hard & ~_dm & (Yg < cut[None, :] + 2), 0, body_a)        # above the old cut only the rebuilt dome belongs to the body
body_a = np.where(_seam & ~_dm & (rgba[..., :3].mean(-1) > fur + 12), 0, body_a)        # pale outline rim left at the cut corners
# one clean, smooth top outline over the whole neck/shoulder (no step where the dome meets the back, no jagged rim)
_xa, _xb = max(0, xl - 70), min(S, xr + 25); _top0 = np.full(S, float(S))
for _x in range(_xa, _xb):
    _r = np.where(body_a[:, _x] > 0.5)[0]
    if len(_r): _top0[_x] = _r[0]
_seg = _top0[_xa:_xb]; _T = _seg.copy(); _ok = _seg < S
_X = np.arange(_xa, _xb); _w = np.clip((_X - _xa) / max(1, xl - 20 - _xa), 0, 1) * np.clip((_xb - _X) / 25, 0, 1); _w = _w * _w * (3 - 2 * _w)
_T[_ok] = ndi.gaussian_filter1d(_seg[_ok], 3); _T[_ok] = np.minimum(_seg[_ok], _seg[_ok] - _w[_ok] * (_seg[_ok] - np.minimum(_seg[_ok], ndi.gaussian_filter1d(_seg[_ok], 12))))      # tapered: untouched at both ends
for _j, _x in enumerate(range(_xa, _xb)):
    if not _ok[_j] or _w[_j] <= 0 or not (0.5 < _seg[_j] - _T[_j] < 30): continue        # only raise a dip; never fill down a side edge
    _y0 = int(_T[_j]) - 2; _y1 = int(_seg[_j]) + 6
    _ys = np.arange(_y0, _y1); _new = np.clip(_ys - _T[_j] + 0.5, 0, 1)
    _gap = body_a[_ys, _x] < 0.5
    rgba[_ys[_gap], _x, :3] = np.clip(_fillc[_ys[_gap], _x] + _tex[_ys[_gap], _x], 0, 1) * 255
    body_a[_ys, _x] = np.maximum(body_a[_ys, _x], _new)
def part(a): o = rgba.copy() / 255; o[..., 3] = a; return premul(o)
HEAD, BODY = part(head_a), part(body_a)
_cl = ndi.grey_closing(BODY[..., 3], size=(11, 11)); _fill = near & (_cl > BODY[..., 3] + 0.08)      # thin see-through gaps at the seam read as a light line: fill them with fur
_furc = np.median(rgba[(alpha > 0.95) & ~head_hard][:, :3], 0) / 255; BODY[_fill, :3] = _furc * _cl[_fill, None]; BODY[_fill, 3] = _cl[_fill]
FULL = premul(rgba / 255)

s2c = lambda v: (np.asarray(v, float) * (1 - 2 * PAD) + PAD) * S
c2s = lambda px: (np.asarray(px, float) / S - PAD) / (1 - 2 * PAD)
MOUTH0 = s2c(ORIG['frames'][0]['mouth']); NECK = s2c(RG['neck'])

# borrowed tongue: maltese rig tongue, scaled about its attachment, attachment put just under this pet's mouth line
mm = json.load(open(os.path.join(RIG, 'parts.json'))); TG = np.asarray(Image.open(os.path.join(RIG, 'parts_tongue.png')).convert('RGBA')).astype(np.float32) / 255
ATTm = np.array(mm['tongueAttach']); ATT = MOUTH0 + np.array([0, 6])
Rt = np.eye(2) * TSC; tt = ATT - Rt @ ATTm
def apply(img, R, t, order=1):
    Ri = np.linalg.inv(R); M = np.array([[Ri[1, 1], Ri[1, 0]], [Ri[0, 1], Ri[0, 0]]]); off = -(M @ np.array([t[1], t[0]]))
    return np.stack([ndi.affine_transform(img[..., c], M, offset=off, order=order, mode='constant', cval=0) for c in range(4)], -1)
TONG = apply(premul(TG), Rt, tt); tb = mm['tongueBox']; TIP0 = Rt @ np.array([(tb[0] + tb[2]) / 2, tb[3]]) + tt

def mat(rot, pivot): r = math.radians(rot); c, s = math.cos(r), math.sin(r); R = np.array([[c, -s], [s, c]]); return R, pivot - R @ pivot
def over(dst, src): return src + dst * (1 - src[..., 3:4])
def pt(R, t, p): return R @ p + t
def head_pose(rot, mouth_to): R, t0 = mat(rot, NECK); return R, t0 + (mouth_to - pt(R, t0, MOUTH0))
def tongue_layer(R, t, ext, ang, sway=0.0):
    if ext <= 0: return None, None
    a = math.radians(ang); c, s = math.cos(a), math.sin(a); L = np.array([[c, -s], [s, c]]) @ np.diag([1 + (ext - 1) * 0.12 + sway, ext])
    lt = ATT - L @ ATT; RR = R @ L; tt2 = R @ lt + t
    return apply(TONG, RR, tt2), pt(RR, tt2, TIP0)
ys_, xs_ = np.where(alpha > 0.5); FEET = int(ys_.max())
_col_top = np.array([np.argmax(BODY[:, x, 3] > 0.05) if (BODY[:, x, 3] > 0.05).any() else FEET for x in range(S)])
NX = NECK[0] / S
def crouched(c):
    if c <= 0: return BODY
    X = np.arange(S); r = np.clip((X - (NX - 0.22) * S) / (0.2 * S), 0, 1); d = CROUCH * c * r * r * (3 - 2 * r)   # chest + forelegs side
    top = np.minimum(_col_top, FEET - 40).astype(np.float32); kk = (FEET - top) / np.maximum(FEET - top - d, 1)
    Y = np.arange(S, dtype=np.float32)[:, None]; ysrc = np.where(Y <= FEET, FEET - (FEET - Y) * kk[None, :], Y)
    return np.stack([ndi.map_coordinates(BODY[..., ch], [ysrc, np.broadcast_to(X[None, :].astype(np.float32), ysrc.shape)], order=1, mode='constant') for ch in range(4)], -1)
def cell_img(rot, mouth_to, ext, ang, sway, crouch, tip_to):
    R, t = head_pose(rot, mouth_to); img = crouched(crouch).copy()
    if tip_to is not None and ext > 0:
        lo, hi = 0.3, 4.0
        for _ in range(30):
            mid = (lo + hi) / 2; _, tp = tongue_layer(R, t, mid, ang, sway)
            if tp[1] < tip_to[1]: lo = mid
            else: hi = mid
        ext = (lo + hi) / 2
    img = over(img, apply(HEAD, R, t)); tip = pt(R, t, MOUTH0 + np.array([0, 10]))
    if ext > 0:
        tl, tip = tongue_layer(R, t, ext, ang, sway); img = over(img, tl)
    hm = apply(np.stack([head_a] * 4, -1), R, t)[..., 0]
    return img, hm, {'mouth': pt(R, t, MOUTH0), 'touch': tip, 'R': R, 't': t}
def unpremul(a):
    o = a.copy(); al = np.clip(o[..., 3:4], 1e-6, 1); o[..., :3] = np.where(o[..., 3:4] > 1e-6, o[..., :3] / al, 0); return (np.clip(o, 0, 1) * 255 + .5).astype(np.uint8)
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
YS = [r[0] for r in ORIG['frames'][0]['rows']]; BODY_ROWS = rows_of(BODY, [r[0] for r in ORIG['frames'][0]['bodyRows']])
def bbox(a): ys, xs = np.where(a[..., 3] > 0.05); return [round(float(c2s(v)), 6) for v in (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)]
Ow = {k2: s2c(ORIG['frames'][i2]['mouth']) for k2, i2 in (('a1', 1), ('a2', 2), ('a3', 3), ('c', 4))}
up = lambda p, dy, dx=0: p + np.array([dx, dy]) * S
# cat lapping: head goes down once and stays; only the tongue moves (flick down, curl up), small head bob
WATER = [('rest', 0, MOUTH0, 0, 0, 0), ('lower1', 6, up(Ow['a1'], .01), 0, 0, 0), ('lower2', 13, up(Ow['a2'], .025, .006), 0, 0, 0),
         ('lower3', 20, up(Ow['a3'], .04, .01), 0, 0, 0), ('contact', 24, up(Ow['c'], .055, .012), 0, 0, 0),
         ('lap_down', 25, up(Ow['c'], .06, .012), 2.2, -10, .04), ('lap_up', 24, up(Ow['c'], .052, .012), 1.3, 12, 0),
         ('tongue_in', 23, up(Ow['c'], .05, .011), 0, 0, 0), ('swallow', 10, up(Ow['c'], -.01, -.004), 0, 0, 0)]
CROUCH_OF = {'lower1': .25, 'lower2': .55, 'lower3': .85, 'contact': 1, 'lap_down': 1, 'lap_up': 1, 'tongue_in': 1, 'swallow': .5}
DIP = {'lap_down': 14, 'lap_up': -6}
SEQ = {'contactFrame': 4, 'approach': [1, 2, 3, 4], 'cycle': [5, 6, 7], 'recover': [8, 3, 1, 0]}
cols, rows = 4, 3; sheet = np.zeros((rows * S, cols * S, 4), np.uint8); mask = np.full((rows * S, cols * S), 255, np.uint8); frames = []; contact = None
for i, (name, rot, m_to, ext, ang, sw) in enumerate(WATER):
    tip_to = contact + np.array([0, DIP.get(name, 4)]) if (ext > 1 and contact is not None) else None
    img, hm, info = cell_img(rot, np.array(m_to, float), ext, ang, sw, CROUCH_OF.get(name, 0.0), tip_to)
    if name == 'contact': contact = info['touch']
    y0, x0 = (i // cols) * S, (i % cols) * S; sheet[y0:y0 + S, x0:x0 + S] = unpremul(img)
    mask[y0:y0 + S, x0:x0 + S] = (255 * (1 - np.clip(ndi.grey_dilation(hm, size=(5, 5)) * 1.3, 0, 1))).astype(np.uint8)
    R, t = info['R'], info['t']
    frames.append({'name': name, 'mouth': [round(float(v), 4) for v in c2s(info['mouth'])], 'touch': [round(float(v), 4) for v in c2s(info['touch'])],
                   'neck': [round(float(v), 4) for v in c2s(pt(R, t, NECK))], 'headBox': bbox(img), 'rows': rows_of(img, YS), 'bodyRows': BODY_ROWS,
                   'transform': [0, 0, 0], 'headMatrix': [round(float(R[0, 0]), 5), round(float(R[1, 0]), 5), round(float(R[0, 1]), 5), round(float(R[1, 1]), 5), round(float(t[0] / S), 5), round(float(t[1] / S), 5)]})
src = f'assets/trial/{PET}-y{TAG}-water.webp'
Image.fromarray(sheet, 'RGBA').save(os.path.join(T, src), lossless=False, quality=92, method=6, alpha_quality=100)
Image.fromarray(np.stack([np.zeros_like(mask)] * 3 + [mask], -1), 'RGBA').save(outs[1], quality=80, alpha_quality=80, method=6)
d = {k2: v for k2, v in ORIG.items() if k2 not in ('frames', 'src', 'rig')}; d.update({'src': src, 'grid': [cols, rows], 'sequence': SEQ, 'frames': frames, 'ownTongue': True})
json.dump({'size': S, 'actions': {'water': d}}, open(outs[2], 'w'), separators=(',', ':'))
w = 300; pv = Image.new('RGB', (cols * w, rows * w), (238, 226, 204))
for i in range(len(WATER)):
    c = Image.fromarray(sheet[(i // cols) * S:(i // cols + 1) * S, (i % cols) * S:(i % cols + 1) * S], 'RGBA').resize((w, w), Image.LANCZOS); pv.paste(c, ((i % cols) * w, (i // cols) * w), c)
pv.save(os.path.join(RIG, f'{PET}_poses{TAG}_water.png'))
print(PET, 'feet', FEET, 'neck', NECK.round(1), [(f['name'], f['mouth'], f['touch']) for f in frames])
