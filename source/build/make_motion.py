"""70단계: 동작 시트 → 펫마다 동작 아틀라스(clips/<id>.webp)에 칸 추가 + PET_CLIPS 갱신.
   · 칸 나누기: 격자선 ±band 안에서 알파가 가장 옅은 길(심)로 이웃 그림끼리만 끊고, 덩어리는 '가운데가 들어 있는 칸'에 붙임 (귀·꼬리·샤워기·그릇이 격자선을 넘어도 잘리지 않음)
   · 라벨 지우기(빠진 동작 시트): 칸 위쪽 띠 안의 작은 짙은 회색 글자 조각만 지움 (흰 털·거품·눈의 흰색은 건드리지 않음)
   · 배치: 펫의 방 그림(표정 시트 한 칸 512) 공간에 — 몸 크기는 펫마다 한 배율(기준 그림의 알파 면적 비), 바닥선은 보통 그림의 발, 가로 가운데는 보통 그림 가운데"""
import numpy as np, json, os, sys, re
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'
def seam(cost, y0, band, horiz=True):
    C = cost if horiz else cost.T
    H, W = C.shape; lo, hi = max(0, y0 - band), min(H, y0 + band); A = C[lo:hi].copy(); n, w = A.shape; acc = A.copy(); back = np.zeros((n, w), np.int8)
    for x in range(1, w):
        prev = acc[:, x - 1]; up = np.r_[np.inf, prev[:-1]]; dn = np.r_[prev[1:], np.inf]; st = np.vstack([up, prev, dn]); k = np.argmin(st, 0)
        acc[:, x] += st[k, np.arange(n)]; back[:, x] = k - 1
    y = int(np.argmin(acc[:, -1])); path = []
    for x in range(w - 1, -1, -1): path.append((lo + y, x)); y = max(0, min(n - 1, y + int(back[y, x])))
    return path if horiz else [(x, yy) for (yy, x) in path]
def grid(path, cols, rows, labels=False):
    im = np.array(Image.open(path).convert('RGBA')); H, W = im.shape[:2]
    xs = [round(c * W / cols) for c in range(cols + 1)]; ys = [round(r * H / rows) for r in range(rows + 1)]; cw, ch = W / cols, H / rows
    a0 = im[..., 3].copy(); near = ndi.binary_dilation(a0 > 150, iterations=2); a0[(a0 < 30) | ((a0 < 110) & ~near)] = 0; im[..., 3] = a0; im[a0 == 0] = 0
    if labels:          # 글자: 짙은 회색(채도 낮음), 작은 조각, 칸 위쪽 23% 띠
        rgb = im[..., :3].astype(int); mx, mn = rgb.max(-1), rgb.min(-1); dark = (im[..., 3] > 60) & (mx < 135) & (mx - mn < 34)
        band = np.zeros((H, W), bool)
        for r in range(rows): band[ys[r]:int(ys[r] + ch * 0.23)] = True
        lab, n = ndi.label(ndi.binary_dilation(dark & band, iterations=1)); sl = ndi.find_objects(lab); kill = np.zeros((H, W), bool)
        for i, s in enumerate(sl):
            if s is None: continue
            hgt = s[0].stop - s[0].start; area = (lab[s] == i + 1).sum()
            if hgt <= 24 and area <= 700: kill[s] |= (lab[s] == i + 1)
        kill = ndi.binary_dilation(kill, iterations=2) & band & ((im[..., 3] < 255) | dark | True)
        # 글자 둘레의 옅은 안티에일리어싱까지 (짙은 글자 둘레 2px)
        im[kill & ((mx < 190) | (im[..., 3] < 200))] = 0
    a = im[..., 3]; solid = a > 24; grp = ndi.binary_dilation(solid, iterations=2)
    cost = a.astype(np.float64) + grp * 30.0; cut = np.zeros_like(grp); band = max(10, int(min(cw, ch) * 0.2))
    for r in range(1, rows):
        for (y, x) in seam(cost, ys[r], band, True): cut[max(0, y - 1):y + 2, x] = True
    for c in range(1, cols):
        for (y, x) in seam(cost, xs[c], band, False): cut[y, max(0, x - 1):x + 2] = True
    grp = grp & ~cut
    lab, n = ndi.label(grp, structure=np.ones((3, 3))); sl = ndi.find_objects(lab); own = {}
    for i in range(n):
        ys_, xs_ = sl[i]; m = (lab[ys_, xs_] == i + 1) & solid[ys_, xs_]
        if m.sum() < 14: continue
        yy, xx = np.nonzero(m); cy = ys_.start + yy.mean(); cx = xs_.start + xx.mean()
        r = int(np.searchsorted(ys, cy, 'right')) - 1; c = int(np.searchsorted(xs, cx, 'right')) - 1
        own.setdefault((min(rows - 1, r) + 1, min(cols - 1, c) + 1), []).append(i + 1)
    out = {}
    for key, ids in own.items():
        m = np.isin(lab, ids); m = ndi.binary_dilation(m, iterations=1) & (a > 0)
        yy, xx = np.nonzero(m); y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
        fr = im[y0:y1, x0:x1].copy(); fr[~m[y0:y1, x0:x1]] = 0
        r, c = key; out[key] = {'img': fr, 'x': int(x0 - xs[c - 1]), 'y': int(y0 - ys[r - 1]), 'gx': int(x0), 'gy': int(y0)}
    return out, (W, H, xs, ys)
def contact(F, cols, rows, path, sz=150):
    sheet = Image.new('RGBA', (cols * sz, rows * sz), (235, 240, 245, 255))
    for (r, c), f in F.items():
        im = Image.fromarray(f['img']); k = min((sz - 6) / im.width, (sz - 6) / im.height, 1.2); im = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))))
        cell = Image.new('RGBA', (sz, sz), (255, 255, 255, 255)); cell.alpha_composite(im, ((sz - im.width) // 2, sz - 3 - im.height)); sheet.alpha_composite(cell, ((c - 1) * sz, (r - 1) * sz))
    sheet.convert('RGB').save(path, quality=85)
if __name__ == '__main__':
    F, g = grid('/home/claude/motin/missing_a.png', 8, 9, labels=True)
    print(len(F), 'cells', g[:2]); contact(F, 8, 9, '/tmp/sh/missing_contact.jpg')

def blobs(path, rows, cols, attach=48):
    """격자 대신 그림 덩어리로: 라벨(작고 짙은 회색, 떨어져 있는 글자) 지우기 → 큰 덩어리 = 그림 하나 → 가까운 물방울·거품·샤워기를 붙임 → 줄·칸 순서로"""
    im = np.array(Image.open(path).convert('RGBA')); H, W = im.shape[:2]
    a0 = im[..., 3].copy(); near = ndi.binary_dilation(a0 > 150, iterations=2); a0[(a0 < 30) | ((a0 < 110) & ~near)] = 0; im[..., 3] = a0; im[a0 == 0] = 0
    solid = im[..., 3] > 24
    lab, n = ndi.label(solid, structure=np.ones((3, 3))); sl = ndi.find_objects(lab)
    rgb = im[..., :3].astype(int); mx, mn = rgb.max(-1), rgb.min(-1)
    info = []
    for i, s in enumerate(sl):
        m = lab[s] == i + 1; area = int(m.sum()); h = s[0].stop - s[0].start; w = s[1].stop - s[1].start
        px = m & solid[s]; dark = ((mx[s] < 140) & (mx[s] - mn[s] < 36))[px].mean() if area else 0
        info.append({'i': i + 1, 's': s, 'area': area, 'h': h, 'w': w, 'dark': dark, 'cy': s[0].start + h / 2, 'cx': s[1].start + w / 2})
    letters = [c for c in info if c['h'] <= 24 and c['area'] <= 500 and c['dark'] > 0.55]
    for c in letters: im[c['s']][lab[c['s']] == c['i']] = 0
    rest = [c for c in info if c not in letters and c['area'] >= 6]
    big = sorted([c for c in rest if c['area'] >= 1800], key=lambda c: c['cy'])
    # 줄 나누기: 가운데 높이가 크게 벌어지는 곳
    ys = np.array([c['cy'] for c in big]); order = np.argsort(ys); gaps = np.diff(ys[order]); cuts = sorted(np.argsort(gaps)[-(rows - 1):])
    rowsL = []; st = 0
    for k in cuts: rowsL.append([big[j] for j in order[st:k + 1]]); st = k + 1
    rowsL.append([big[j] for j in order[st:]])
    figs = {}
    for r, row in enumerate(rowsL):
        row = sorted(row, key=lambda c: c['cx'])
        # 한 그림이 덩어리 둘로 나뉜 경우(예: 귀): 같은 줄에서 가로로 크게 겹치는 덩어리는 합침
        merged = []
        for c in row:
            if merged and min(merged[-1]['x1'], c['s'][1].stop) - max(merged[-1]['x0'], c['s'][1].start) > 0.45 * min(c['w'], merged[-1]['x1'] - merged[-1]['x0']): merged[-1]['ids'].append(c['i']); merged[-1]['x1'] = max(merged[-1]['x1'], c['s'][1].stop); merged[-1]['x0'] = min(merged[-1]['x0'], c['s'][1].start); merged[-1]['y0'] = min(merged[-1]['y0'], c['s'][0].start); merged[-1]['y1'] = max(merged[-1]['y1'], c['s'][0].stop)
            else: merged.append({'ids': [c['i']], 'x0': c['s'][1].start, 'x1': c['s'][1].stop, 'y0': c['s'][0].start, 'y1': c['s'][0].stop})
        for k, f in enumerate(merged): figs[(r + 1, k + 1)] = f
    # 작은 조각 → 가장 가까운 그림 상자 (attach px 안)
    for c in rest:
        if c['area'] >= 1800: continue
        best, bd = None, 1e9
        for key, f in figs.items():
            dx = max(f['x0'] - c['cx'], 0, c['cx'] - f['x1']); dy = max(f['y0'] - c['cy'], 0, c['cy'] - f['y1']); d = (dx * dx + dy * dy) ** 0.5
            if d < bd: bd, best = d, key
        if best and bd <= attach: figs[best]['ids'].append(c['i'])
    out = {}
    for key, f in figs.items():
        m = np.isin(lab, f['ids']); m = ndi.binary_dilation(m, iterations=1) & (im[..., 3] > 0)
        yy, xx = np.nonzero(m); y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
        fr = im[y0:y1, x0:x1].copy(); fr[~m[y0:y1, x0:x1]] = 0
        out[key] = {'img': fr, 'gx': int(x0), 'gy': int(y0)}
    return out, [len(r) for r in rowsL], len(letters)

MAN = json.load(open(SRC + 'pet_manifest.json'))
def normal_cell(pid):
    im = Image.open(HERE + f'/pets/{pid}.webp').convert('RGBA'); return np.array(im.crop((0, 0, 512, 512)))
def body_bottom(a):
    cnt = (a > 60).sum(1); thr = max(6, cnt.max() * 0.10); idx = np.nonzero(cnt >= thr)[0]; return int(idx.max()) + 1 if len(idx) else a.shape[0]
def mass_x(a):
    m = (a > 60).astype(float); cols = m.sum(0); return float((cols * np.arange(len(cols))).sum() / max(1, cols.sum()))
def placer(pid, ref_img):
    """기준 그림(ref)의 알파 면적을 보통 그림과 같게 하는 배율 + 보통 그림의 발·가운데"""
    N = normal_cell(pid); na = N[..., 3]; box = MAN['pets'][pid]['box']
    area_n = (na > 60).sum(); area_r = (ref_img[..., 3] > 60).sum(); s = (area_n / max(1, area_r)) ** 0.5
    floor = body_bottom(na); cx = mass_x(na)
    def place(img):
        im = Image.fromarray(img); W2, H2 = max(1, round(im.width * s)), max(1, round(im.height * s)); big = im.resize((W2, H2), Image.LANCZOS)
        a = np.array(big)[..., 3]; X = cx - mass_x(a); Y = floor - body_bottom(a)
        return big, int(round(X)), int(round(Y))
    return place, s
def sharpen(im):
    rgb = im.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.4, percent=60, threshold=2)); o = rgb.convert('RGBA'); o.putalpha(im.getchannel('A')); return o
def read_clips():
    s = open(SRC + 'clip_meta.js', encoding='utf-8').read(); i = s.index('{'); j = s.rindex('}') + 1; return json.loads(s[i:j]), s[:i], s[j:]
def _np(o):
    if isinstance(o, (np.integer,)): return int(o)
    if isinstance(o, (np.floating,)): return float(o)
    raise TypeError(type(o))
def write_clips(d, head, tail):
    txt = head + json.dumps(d, ensure_ascii=False, separators=(',', ':'), default=_np) + tail      # 먼저 글자로 만든 뒤에 씀 (실패하면 파일을 비우지 않음)
    open(SRC + 'clip_meta.js', 'w', encoding='utf-8').write(txt)
def atlas_cells(meta):
    """기존 아틀라스 → 칸 목록 (256×256 RGBA)"""
    if not meta: return []
    im = Image.open(HERE + '/' + meta['img']).convert('RGBA'); C = im.width // meta['cols']; out = []
    used = max([f for q in meta['seq'].values() for f in q] + [-1]) + 1
    for k in range(used): out.append(im.crop(((k % meta['cols']) * C, (k // meta['cols']) * C, (k % meta['cols'] + 1) * C, (k // meta['cols'] + 1) * C)))
    return out
def to_cell(big, X, Y):
    C = 256; im = sharpen(big).resize((max(1, round(big.width / 2)), max(1, round(big.height / 2))), Image.LANCZOS)
    x, y = round(X / 2), round(Y / 2); x = max(1, min(C - 1 - im.width, x)); y = max(1, min(C - 1 - im.height, y))
    cell = Image.new('RGBA', (C, C), (0, 0, 0, 0)); cell.alpha_composite(im, (x, y)); return cell
def save_atlas(pid, cells, cols=6):
    C = 256; rows = (len(cells) + cols - 1) // cols; A = Image.new('RGBA', (C * cols, C * rows), (0, 0, 0, 0))
    for k, c in enumerate(cells): A.alpha_composite(c, ((k % cols) * C, (k // cols) * C))
    A.save(HERE + f'/clips/{pid}.webp', quality=86, method=6); return rows

# 빠진 동작 시트 배치표 (1부터 센 줄·칸)
BATH = {'maltese': (1, 1), 'greyhound': (1, 5), 'shihtzu': (2, 1), 'pom': (2, 5), 'golden': (3, 1), 'korshort': (3, 5), 'british': (4, 1), 'siamese': (4, 5),
        'ragdoll': (5, 1), 'minirex': (5, 5), 'lop': (6, 1), 'hamster': (6, 5), 'djungarian': (7, 1)}
SLEEP = {'maltese': (8, 1), 'greyhound': (8, 2), 'shihtzu': (8, 3), 'pom': (8, 4), 'golden': (8, 5), 'korshort': (8, 6), 'british': (8, 7), 'siamese': (8, 8),
         'ragdoll': (9, 1), 'minirex': (9, 2), 'lop': (9, 3), 'hamster': (9, 4), 'djungarian': (9, 5)}
EAT = {'maltese': {'eat': (7, 5), 'drink': (7, 6)}, 'pom': {'eat': (7, 7), 'drink': (7, 8)}}
CHEER = {'maltese': (9, 6), 'pom': (9, 7), 'ragdoll': (9, 8)}
def build_missing():
    F, counts, nl = blobs('/home/claude/motin/missing_a.png', 9, 8)
    clips, head, tail = read_clips(); report = {}
    for pid, (r, c) in BATH.items():
        place, s = placer(pid, F[(r, c)]['img'])
        old = clips.get(pid); cells = atlas_cells(old); seq = dict(old['seq']) if old else {}; base = len(cells)
        names = ['wet', 'foam', 'rinse', 'towel']
        for k, nm in enumerate(names): cells.append(to_cell(*place(F[(r, c + k)]['img'])))
        seq.update({'wet': [base], 'foam': [base + 1], 'scrub': [base + 1], 'rinse': [base + 2], 'towel': [base + 3]}); seq.pop('dry', None)
        cells.append(to_cell(*place(F[SLEEP[pid]]['img']))); seq['sleep'] = [base + 4]
        if pid in EAT:
            for nm, rc in EAT[pid].items(): seq[nm] = [len(cells)]; cells.append(to_cell(*place(F[rc]['img'])))
        rows = save_atlas(pid, cells)
        m = dict(old) if old else {}; m.update({'img': f'clips/{pid}.webp', 'cols': 6, 'rows': rows, 'seq': seq, 'ms': dict((old or {}).get('ms', {}), sleep=1000), 'noZ': True, 'still': True})
        clips[pid] = m; report[pid] = [round(s, 3), len(cells), rows]
    write_clips(clips, head, tail)
    # 응원 포즈 → cheer/<id>-cheer.webp (키 360, 다른 펫의 응원 그림과 같은 크기 틀)
    cm = open(SRC + 'cheer_meta.js', encoding='utf-8').read(); i = cm.index('{'); j = cm.rindex('}') + 1; CH = json.loads(cm[i:j])
    for pid, rc in CHEER.items():
        im = Image.fromarray(F[rc]['img']); k = 360 / im.height; big = sharpen(im.resize((round(im.width * k), 360), Image.LANCZOS))
        pad = Image.new('RGBA', (big.width + 8, big.height + 8), (0, 0, 0, 0)); pad.alpha_composite(big, (4, 4)); pad.save(HERE + f'/cheer/{pid}-cheer.webp', quality=88, method=6)
        CH.setdefault(pid, {})['cheer'] = list(pad.size)
    open(SRC + 'cheer_meta.js', 'w', encoding='utf-8').write(cm[:i] + json.dumps(CH, separators=(',', ':')) + cm[j:])
    return report, F
def preview(pids, path):
    """확인용: 보통 그림과 같은 512 공간에 놓인 동작 칸들 (바닥선 빨강)"""
    clips, _, _ = read_clips(); rowsI = []
    for pid in pids:
        N = Image.fromarray(normal_cell(pid)).resize((256, 256)); m = clips[pid]; A = Image.open(HERE + '/' + m['img']).convert('RGBA'); C = 256
        names = [n for n in ['wet', 'foam', 'rinse', 'towel', 'sleep', 'eat', 'drink'] if n in m['seq']]
        row = Image.new('RGBA', (C * (len(names) + 1), C), (255, 255, 255, 255)); row.alpha_composite(N, (0, 0))
        for k, nm in enumerate(names):
            f = m['seq'][nm][0]; cell = A.crop(((f % m['cols']) * C, (f // m['cols']) * C, (f % m['cols'] + 1) * C, (f // m['cols'] + 1) * C)); row.alpha_composite(cell, ((k + 1) * C, 0))
        fl = body_bottom(np.array(N)[..., 3]); d = np.array(row); d[fl:fl + 1, :, :] = [230, 60, 60, 255]; rowsI.append(Image.fromarray(d))
    W = max(r.width for r in rowsI); out = Image.new('RGBA', (W, 256 * len(rowsI)), (255, 255, 255, 255))
    for k, r in enumerate(rowsI): out.alpha_composite(r, (0, k * 256))
    out.convert('RGB').resize((W // 2, 128 * len(rowsI))).save(path, quality=85)

def row_placer(pid, F, ref_key, colw):
    """줄 단위 배치: 기준 그림(서 있는 첫 칸)으로 배율·가로를 정하고, 같은 줄의 다른 칸은 칸 안의 위치 차이를 그대로 (걷기·먹기가 제자리에서 흔들리지 않게)"""
    N = normal_cell(pid); na = N[..., 3]; ref = F[ref_key]['img']
    s = ((na > 60).sum() / max(1, (ref[..., 3] > 60).sum())) ** 0.5; floor = body_bottom(na); cx = mass_x(na)
    def rel(key): r, c = key; return F[key]['gx'] - (c - 1) * colw
    def place(key):
        f = F[key]; im = Image.fromarray(f['img']); big = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
        r0 = (key[0], ref_key[1]) if (key[0], ref_key[1]) in F else ref_key
        a0 = F[r0]['img'][..., 3]; X0 = cx - mass_x(a0) * s
        X = X0 + (rel(key) - rel(r0)) * s; Y = floor - body_bottom(np.array(big)[..., 3])
        return big, int(round(X)), int(round(Y))
    return place, s
def mouth(big, X, Y, left=False):
    """고개 숙인 먹기 그림에서 입(코끝) 자리: 아래쪽 60% 안에서 가장 앞(오른쪽, 왼쪽을 보면 왼쪽) 알파 끝 → 512 공간"""
    a = np.array(big)[..., 3] > 80; H = a.shape[0]; sub = a[int(H * 0.25):int(H * 0.85)]; ys, xs = np.nonzero(sub)
    if not len(xs): return [X + big.width / 2, Y + H * 0.7]
    xe = xs.min() if left else xs.max(); yy = ys[xs == xe].mean() + int(H * 0.25)
    return [round(X + xe, 1), round(Y + yy, 1)]
def build_new2():
    clips, head, tail = read_clips(); rep = {}
    jobs = {'yorkie': [('/home/claude/motin/yorkie_right.png', 3, 6, '')], 'jrt': [('/home/claude/motin/jrt_right.png', 3, 6, ''), ('/home/claude/motin/jrt_left_a.png', 4, 6, 'L')]}
    for pid, sheets in jobs.items():
        old = clips[pid]; cells = atlas_cells(old); seq = dict(old['seq']); bowl = {}
        for path, rows, cols, suf in sheets:
            F, counts, _ = blobs(path, rows, cols); W = Image.open(path).width; colw = W / cols
            r_eat = 2 if suf == 'L' else 1
            place, s = row_placer(pid, F, (r_eat, 1), colw)
            names = (['walk', 'eat', 'bath', 'sleep'] if suf == 'L' else ['eat', 'bath', 'sleep'])
            for r, nm in enumerate(names, start=1):
                idx = []
                for c in range(1, cols + 1):
                    big, X, Y = place((r, c)); idx.append(len(cells)); cells.append(to_cell(big, X, Y))
                    if nm == 'eat' and c == 3: bowl['eat' + suf] = mouth(big, X, Y, left=(suf == 'L'))
                if nm == 'walk': seq['walkL'] = idx
                elif nm == 'eat': seq['eat' + suf] = idx
                elif nm == 'bath':
                    for k, b in enumerate(['wet', 'foam', 'scrub', 'rinse', 'towel', 'dry']): seq[b + suf] = [idx[k]]
                elif nm == 'sleep': seq['sleepIn' + suf] = idx[:2]; seq['sleep' + suf] = idx[2:]
            rep[pid + suf] = [round(s, 3), counts]
        rows_n = save_atlas(pid, cells)
        m = dict(old); m.update({'rows': rows_n, 'seq': seq, 'bowlAt': bowl, 'bowlIn': {'eat': False, 'eatL': False}, 'noZ': True}); m['ms'] = dict(old.get('ms', {}), sleep=1100, walkL=130)
        clips[pid] = m
    write_clips(clips, head, tail); return rep
