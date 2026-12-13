"""Home greeting rig (stage 20): each pet's normal + happy picture cut into parts that move on their own
   (head with ears and muzzle, tail, front paw) and a body layer in which the area UNDER every moving part is filled
   with the surrounding fur (inpainting) — so when a part moves, the place it left shows fur instead of a gap or a second outline.
   At rest the layers add up to the original picture (the filled area is 2 px smaller than the part that covers it).
   → hero/<id>.webp (atlas: row 0 normal, row 1 happy) + src/hero_meta.js  HERO_META = { id: { a: [W, H], p: { name: [x, y, w, h, ax, ay0, ay1] } } }
   (x, y, w, h in 512-cell units of the pet's frame; ax/ay atlas px; the atlas is drawn at scale S)"""
import sys
# 12.77.5: hero/*.webp 와 src/hero_meta.js 는 '목·어깨 패치'(LingoPet_NeckFix_22x2, 원화 크기 1:1 · 귀/꼬리 skew)로 교체되었다.
# 이 스크립트를 다시 돌리면 예전 반 크기 시트와 좌표가 다시 생기므로, 일부러 --force 를 줄 때만 실행한다.
if '--force' not in sys.argv:
    sys.exit("make_hero.py: 목·어깨 패치 적용본(hero/*.webp, src/hero_meta.js)을 덮어쓰게 됩니다. 정말 다시 만들려면 --force 를 붙이세요.")
import json, os, re, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'
S = 0.5
app = open(HERE + '/app.js').read(); i = app.index('PET_MANIFEST = '); M = json.loads(app[i + 15:app.index(';\n', i)])
t = open(SRC + 'fit_meta.js').read(); FIT = json.loads(t[t.index('{'):t.rindex('}') + 1])
h = open(SRC + 'home_hero.js').read(); h = h[h.index('const HERO_RIG = {') + 17:]; h = h[:h.index('\n  };') + 4]
RIG = json.loads(re.sub(r',\s*}', '}', re.sub(r'(\w+):', lambda m: '"' + m.group(1) + '":', h)).rstrip().rstrip(';'))
def fit(pid, e):
    m = M['pets'][pid]; dx, dy = m['off'].get(e, [0, 0]); s = FIT.get(pid, {}).get('e', {}).get(e, 1)
    if s == 1: return dx, dy, 1
    px = (m['box'][0] + m['box'][2]) / 2; py = m['box'][3]
    return s * dx + (1 - s) * px, s * dy + (1 - s) * py, s
def frame_img(pid, e, sheet, fr):
    """the expression cell drawn in frame coordinates (as figCell places it), RGBA float, size fr w×h (512 units)"""
    c, r = M['layout'][e]; cell = sheet[r * 512:(r + 1) * 512, c * 512:(c + 1) * 512]
    x, y, s = fit(pid, e); A = np.float32([[s, 0, x - fr[0]], [0, s, y - fr[1]]])
    return cv2.warpAffine(cell, A, (fr[2], fr[3]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
def ell(shape, a, fr, grow=0):
    m = np.zeros(shape, np.uint8); cv2.ellipse(m, (int(round(a[0] - fr[0])), int(round(a[1] - fr[1]))), (max(1, int(a[2] + grow)), max(1, int(a[3] + grow))), 0, 0, 360, 255, -1); return m > 0
def fill(img, region, k=2.6):      # k: a number or a per-pixel map
    """fill `region` from the surrounding opaque fur.
       stage 25: the filled fur reaches only as far as the body would (a pixel is fur when it is clearly nearer the body's
       opaque fur than the empty background around the part: d_bg > k * d_fur) — before, the whole silhouette of the part was
       filled, so a head-, ear- or tail-shaped blob of fur stayed behind when the part moved (the 'ghost')"""
    a = img[..., 3]; rgb = np.ascontiguousarray(img[..., :3])
    known = (a > 200) & ~region
    rgb2 = cv2.inpaint(rgb, (~known).astype(np.uint8) * 255, 6, cv2.INPAINT_TELEA)
    op = (~region) & (a > 200); bg = (~region) & (a < 40)
    d_op = cv2.distanceTransform((~op).astype(np.uint8), cv2.DIST_L2, 5)
    d_bg = cv2.distanceTransform((~bg).astype(np.uint8), cv2.DIST_L2, 5) if bg.any() else np.full(a.shape, 1e4, np.float32)
    t = np.clip((d_bg - np.asarray(k, np.float32) * d_op) / 6 + 0.5, 0, 1); a2 = (t * t * (3 - 2 * t)) * 255         # soft 6 px edge
    out = img.copy(); out[..., :3] = np.where(region[..., None], rgb2, rgb)
    out[..., 3] = np.where(region, np.minimum(a2, a), a).astype(np.uint8); return out
def cut(img, region, feather=0, keep=None):
    out = img.copy(); m = region.astype(np.float32)
    if feather:
        soft = np.minimum(m, cv2.GaussianBlur(cv2.erode(region.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=feather // 2).astype(np.float32), (0, 0), feather / 2))
        m = np.where(keep & region, m, soft) if keep is not None else soft      # keep = along the outline the edge stays crisp
    out[..., 3] = (out[..., 3].astype(np.float32) * m).astype(np.uint8); return out
def bbox(region, fr):
    ys, xs = np.where(region); return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
def small(img, box):
    """crop (frame px) and scale by S with premultiplied alpha"""
    x0, y0, x1, y1 = box; c = img[y0:y1, x0:x1].astype(np.float32); a = c[..., 3:4] / 255
    pm = np.concatenate([c[..., :3] * a, a * 255], 2); w, hh = max(1, round((x1 - x0) * S)), max(1, round((y1 - y0) * S))
    r = cv2.resize(pm, (w, hh), interpolation=cv2.INTER_AREA); aa = r[..., 3:4] / 255
    rgb = np.where(aa > 0.003, r[..., :3] / np.maximum(aa, 0.003), 0)
    return np.concatenate([np.clip(rgb, 0, 255), r[..., 3:4]], 2).astype(np.uint8)
META = {}; os.makedirs(HERE + '/hero', exist_ok=True)
for pid, r in RIG.items():
    m = M['pets'][pid]; fr = [m['ext'][0], m['ext'][1], m['ext'][2] - m['ext'][0], m['box'][3] - m['ext'][1]]
    sheet = np.array(Image.open(HERE + '/' + m['file']).convert('RGBA'))
    shp = (fr[3], fr[2]); ears = r.get('ears') or []
    # regions follow the picture, not only the ellipses: fur that sticks out of the head / ear / tail ellipse moves with that part
    # (otherwise it stays behind on the body when the part moves = a second outline)
    sil = np.zeros(shp, bool)
    for e in ('normal', 'happy'): sil |= frame_img(pid, e, sheet, fr)[..., 3] > 8
    hd = r['head']; yy = np.arange(shp[0])[:, None] + fr[1]; xx = np.arange(shp[1])[None, :] + fr[0]
    grow = lambda a, k: [a[0], a[1], a[2] * k, a[3] * k]
    reg = {}
    if r.get('tail'): reg['tail'] = (ell(shp, r['tail'], fr) | (ell(shp, grow(r['tail'], 1.25), fr) & ~ell(shp, grow(hd, 1.0), fr))) & sil
    for k, e in enumerate(ears): reg[f'ear{k}'] = (ell(shp, e, fr) | (ell(shp, grow(e, 1.4), fr) & ~ell(shp, hd, fr) & ((yy < e[1]) | (np.abs(xx - e[0]) < e[2] * 1.1))) | (ell(shp, grow(e, 1.9), fr) & ~ell(shp, hd, fr) & (yy < e[1]))) & sil      # stage 25: the tip above and straight below moves with the ear; not the fur beside the ear's lower half (the neck)
    # stage 25: an ear's own fur that hangs past its ellipse (a long floppy ear tip) — same colour as the ear, touching it — moves with the ear
    F0 = frame_img(pid, 'normal', sheet, fr); lab = cv2.cvtColor(np.ascontiguousarray(F0[..., :3]), cv2.COLOR_RGB2LAB).astype(np.float32)
    def wand(base, zone):
        if not base.any(): return base
        med = np.median(lab[base], axis=0); near = (np.linalg.norm(lab - med, axis=2) < 18) & zone
        n, lb = cv2.connectedComponents((near | base).astype(np.uint8))
        keep = np.isin(lb, np.unique(lb[base])) & (lb > 0); return base | (keep & near)
    # (a colour 'wand' for floppy ear tips was tried and dropped: on a shih tzu it took the brown back patch along with the ear)
    head = ell(shp, hd, fr) | (ell(shp, grow(hd, 1.2), fr) & (yy < hd[1]) & sil) | (ell(shp, grow(hd, 1.2), fr) & (yy < r['neck'][1] - 6) & sil)      # stage 25: cheek fur that sticks out below the head's middle (above the neck) turns with the head
    if 'tail' in reg: head &= ~reg['tail']
    reg = {'head': head, **reg}
    for k in range(len(ears)): reg[f'ear{k}'] &= ~reg.get('tail', np.zeros(shp, bool))
    if r.get('paw'): reg['paw'] = ell(shp, r['paw'], fr)
    if r.get('muz'): reg['muz'] = ell(shp, r['muz'], fr)
    # under a part the body is filled; inside the body it is 2 px smaller than the part (exact at rest),
    # along the outline it is the whole part (no thin copy of the outline is left behind)
    edge = cv2.dilate((~sil).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    er = lambda g: (cv2.erode(g.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) | (g & edge)      # stage 25: 1 px (was 2): less of the part's own edge is left on the body
    rows = {}
    for e in ('normal', 'happy'):
        F = frame_img(pid, e, sheet, fr)
        under = np.zeros(shp, bool)
        for k in reg:
            if k != 'muz': under |= er(reg[k])
        # stage 25: how far the hidden fur reaches, per part: a head that sticks up into the empty background gets little (no head-shaped
        # blob left behind); ears and a hamster's head sit against the body, so the body goes on behind them (no hole when they move)
        HEADK = 1.4 if pid in ('hamster', 'djungarian') else 2.6
        kmap = np.full(shp, 1.6, np.float32); kmap[reg['head']] = HEADK
        for kk in reg:
            if kk.startswith('ear') or kk == 'paw': kmap[reg[kk]] = 1.6 if pid in ('lop',) else 1.0
        parts = {'body': fill(F, under, kmap)}
        earU = np.zeros(shp, bool)
        for k in range(len(ears)): earU |= er(reg[f'ear{k}'])
        hm = reg['head'] & ~(earU & ~reg['head'])
        parts['head'] = cut(fill(F, earU & reg['head']) if len(ears) else F, hm, feather=4, keep=edge)      # stage 25: a soft inner edge (no hard line where the head meets the chest when it turns)
        for k in range(len(ears)): parts[f'ear{k}'] = cut(F, reg[f'ear{k}'])
        if 'tail' in reg: parts['tail'] = cut(F, reg['tail'])
        if 'paw' in reg: parts['paw'] = cut(F, reg['paw'])
        if 'muz' in reg: parts['muz'] = cut(F, reg['muz'], feather=8)          # sits on the unchanged head → soft edge, no seam when it grows
        rows[e] = parts
    names = list(rows['normal'].keys())
    boxes = {k: ([0, 0, fr[2], fr[3]] if k == 'body' else bbox(reg[k], fr)) for k in names}
    tiles = {e: {k: small(rows[e][k], boxes[k]) for k in names} for e in rows}
    W = sum(tiles['normal'][k].shape[1] + 2 for k in names); Hh = max(tiles['normal'][k].shape[0] for k in names)
    atlas = np.zeros((Hh * 2 + 2, W, 4), np.uint8); meta = {}; x = 0
    for k in names:
        tw, th = tiles['normal'][k].shape[1], tiles['normal'][k].shape[0]
        for ri, e in enumerate(('normal', 'happy')): atlas[ri * (Hh + 2):ri * (Hh + 2) + th, x:x + tw] = tiles[e][k]
        b = boxes[k]; meta[k] = [b[0] + fr[0], b[1] + fr[1], b[2] - b[0], b[3] - b[1], x, 0, Hh + 2, tw, th]; x += tw + 2
    Image.fromarray(atlas).save(HERE + f'/hero/{pid}.webp', 'WEBP', quality=88, method=6)
    META[pid] = {'a': [W, Hh * 2 + 2], 'p': meta}
    # check: at rest the layers add up to the original (normal)
    F = frame_img(pid, 'normal', sheet, fr).astype(np.float32); acc = np.zeros_like(F)
    for k in names:
        b = boxes[k]; L = np.zeros_like(F); L[b[1]:b[3], b[0]:b[2]] = rows['normal'][k][b[1]:b[3], b[0]:b[2]]
        a = L[..., 3:4] / 255; acc[..., :3] = L[..., :3] * a + acc[..., :3] * (1 - a); acc[..., 3:4] = a * 255 + acc[..., 3:4] * (1 - a)
    d = np.abs(acc - F); vis = F[..., 3] > 30
    print(pid, 'atlas', atlas.shape[1], 'x', atlas.shape[0], os.path.getsize(HERE + f'/hero/{pid}.webp') // 1024, 'KB  rest error: mean', round(float(d[vis][:, :3].mean()), 2), 'max-alpha', int(d[..., 3].max()))
open(SRC + 'hero_meta.js', 'w').write('  /* make_hero.py: 홈 인사 장면의 부위 그림 (몸은 움직이는 부위 밑을 털 색으로 채움) */\n  const HERO_META = ' + json.dumps(META, separators=(',', ':')) + ';\n')
print('DONE_HERO')
