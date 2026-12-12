"""80단계: 2048 보강 시트 연결
   · Idle_01~04 (6×6, 칸 ≈341): 12마리 대기 동작 — 1행 1~3 눈 깜빡임 · 4~6 미소 / 2행 1~3 손 흔들기 · 4~6 고개 중립·왼쪽·오른쪽
   · Dry_HeadTilt_Cheers (5×5, 칸 ≈410): 13마리 '완전히 마른' 목욕 끝 그림 · 정글리안 고개 3컷 · 몰티즈·포메·랙돌 근육·승리·점프 응원
   맞추기: 펫마다 배율 하나(대기 중립 그림의 면적 = 표정 시트 보통 그림의 면적). 프레임마다 발 바닥선을 보통 그림 바닥선에,
           가로는 아랫몸(발 쪽 30%)의 가운데를 보통 그림의 아랫몸 가운데에 → 고개·앞발만 움직이고 몸은 제자리 (칸 경계에 맞춰 확대하지 않음)
   결과: clips/<id>.webp 에 칸을 덧붙이고 src/clip_meta.js 의 seq에 blink·smile·wave·tilt·dry 추가 · cheer/<id>-muscle|win|jump.webp + src/cheer_meta.js"""
import numpy as np, json, os, sys
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'; IN = '/home/claude/in2048/'
IDLE = {'idle01.webp': ['maltese', 'greyhound', 'shihtzu'], 'idle02.png': ['pom', 'golden', 'korshort'],
        'idle03.webp': ['british', 'siamese', 'ragdoll'], 'idle04.png': ['minirex', 'lop', 'hamster']}
DRY = {(1, 1): 'maltese', (1, 2): 'greyhound', (1, 3): 'shihtzu', (1, 4): 'pom', (1, 5): 'golden', (2, 1): 'korshort', (2, 2): 'british', (2, 3): 'siamese',
       (2, 4): 'ragdoll', (2, 5): 'minirex', (3, 1): 'lop', (3, 2): 'hamster', (3, 3): 'djungarian'}
DJ_TILT = [(3, 4), (3, 5), (4, 1)]                                     # 정글리안 고개: 중립 · 왼쪽 · 오른쪽
CHEERS = {'maltese': [(4, 2), (4, 3), (4, 4)], 'pom': [(4, 5), (5, 1), (5, 2)], 'ragdoll': [(5, 3), (5, 4), (5, 5)]}      # 근육 · 승리 · 점프

def clean(a):
    al = a[..., 3].copy(); near = ndi.binary_dilation(al > 150, iterations=2); al[(al < 30) | ((al < 110) & ~near)] = 0
    a[..., 3] = al; a[al == 0] = 0; return a
def split(path, cols, rows):
    """단단한 부분(알파>150) 덩어리를 가운데가 든 칸에 주고, 옅은 픽셀은 가장 가까운 단단한 그림의 칸으로 → 칸 선을 넘은 앞발·귀도 잘리지 않음"""
    im = clean(np.array(Image.open(path).convert('RGBA'))); H, W = im.shape[:2]; al = im[..., 3]
    xs = [round(c * W / cols) for c in range(cols + 1)]; ys = [round(r * H / rows) for r in range(rows + 1)]
    lab, n = ndi.label(al > 150, structure=np.ones((3, 3))); sl = ndi.find_objects(lab); cid = np.zeros(al.shape, np.int16)
    for i in range(n):
        m = lab[sl[i]] == i + 1
        if m.sum() < 4: continue
        yy, xx = np.nonzero(m); cy, cx = sl[i][0].start + yy.mean(), sl[i][1].start + xx.mean()
        r = min(rows - 1, int(np.searchsorted(ys, cy, 'right')) - 1); c = min(cols - 1, int(np.searchsorted(xs, cx, 'right')) - 1)
        cid[sl[i]][m] = r * cols + c + 1
    dist, (iy, ix) = ndi.distance_transform_edt(cid == 0, return_indices=True); own = cid[iy, ix]; own[(al == 0) | (dist > 7)] = 0
    F = {}
    for v in np.unique(own):
        if not v: continue
        m = own == v; yy, xx = np.nonzero(m); y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1
        fr = im[y0:y1, x0:x1].copy(); fr[~m[y0:y1, x0:x1]] = 0; r, c = (v - 1) // cols + 1, (v - 1) % cols + 1
        F[(int(r), int(c))] = fr
    return F
def body_bottom(a):
    cnt = (a > 60).sum(1); idx = np.nonzero(cnt >= max(3, cnt.max() * 0.10))[0]; return int(idx.max()) + 1
def low_x(a):
    """아랫몸(발 쪽 30%) 가운데"""
    m = a > 60; ys, xs = np.nonzero(m); t, b = ys.min(), ys.max(); k = ys > b - (b - t) * 0.3; return float(xs[k].mean())
def area(a): return int((a > 60).sum())
def sharpen(im, pct=45):
    rgb = im.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.2, percent=pct, threshold=2)); o = rgb.convert('RGBA'); o.putalpha(im.getchannel('A')); return o
def normal(pid): return np.array(Image.open(HERE + f'/pets/{pid}.webp').convert('RGBA'))[0:512, 0:512]
def placer(pid, ref):
    N = normal(pid)[..., 3]; s = (area(N) / max(1, area(ref[..., 3]))) ** 0.5; nb, nx = body_bottom(N), low_x(N)
    def place(fr):
        im = Image.fromarray(fr); big = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS); a = np.array(big)[..., 3]
        X, Y = round(nx - low_x(a)), round(nb - body_bottom(a))
        X = max(0, min(512 - big.width, X)) if big.width <= 512 else X      # 칸 밖으로 나가면 안쪽으로 (귀·머리가 잘리지 않게)
        cell = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); cell.alpha_composite(sharpen(big), (max(0, X), max(0, Y)), (max(0, -X), max(0, -Y)))
        cut = [X < 0, Y < 0, X + big.width > 512, Y + big.height > 512]
        return cell.resize((256, 256), Image.LANCZOS), cut
    return place, s
def read_meta(name, key=None):
    s = open(SRC + name, encoding='utf-8').read(); i = s.index('{', s.index(key) if key else 0); j = s.rindex('}') + 1; return json.loads(s[i:j]), s[:i], s[j:]
def write_meta(name, d, head, tail): open(SRC + name, 'w', encoding='utf-8').write(head + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + tail)
TMP = HERE + '/clips_new/'
def atlas_cells(meta):
    pth = TMP + os.path.basename(meta['img']); im = Image.open(pth if os.path.exists(pth) else HERE + '/' + meta['img']).convert('RGBA'); C = im.width // meta['cols']; used = max([f for q in meta['seq'].values() for f in q] + [-1]) + 1
    return [im.crop(((k % meta['cols']) * C, (k // meta['cols']) * C, (k % meta['cols'] + 1) * C, (k // meta['cols'] + 1) * C)) for k in range(used)]
def save_atlas(pid, cells, cols):
    rows = (len(cells) + cols - 1) // cols; A = Image.new('RGBA', (256 * cols, 256 * rows), (0, 0, 0, 0))
    for k, c in enumerate(cells): A.alpha_composite(c.resize((256, 256)) if c.size != (256, 256) else c, ((k % cols) * 256, (k // cols) * 256))
    os.makedirs(TMP, exist_ok=True); A.save(TMP + f'{pid}.webp', quality=86, method=6); return rows      # 다 끝난 뒤에 한꺼번에 옮김 (중간에 멈춰도 그림·표가 어긋나지 않게)

def build():
    import shutil; shutil.rmtree(TMP, ignore_errors=True)
    clips, ch, ct = read_meta('clip_meta.js'); rep = {}
    for p in clips: os.path.exists(HERE + f"/{clips[p]['img']}") and None
    # 1) 대기 동작
    for sheet, pids in IDLE.items():
        F = split(IN + sheet, 6, 6)
        for k, pid in enumerate(pids):
            r0 = 2 * k + 1; G = {(r - r0 + 1, c): F[(r, c)] for (r, c) in F if r in (r0, r0 + 1)}
            place, s = placer(pid, G[(1, 1)]); meta = clips[pid]; cells = atlas_cells(meta); idx = {}; cuts = []
            for key in sorted(G):
                cell, cut = place(G[key]); idx[key] = len(cells); cells.append(cell)
                if any(cut): cuts.append(key)
            q = lambda *ks: [idx[x] for x in ks]
            seq = dict(meta['seq'])
            seq.update({'blink': q((1, 1), (1, 3), (1, 2), (1, 3), (1, 1)), 'smile': q((1, 4), (1, 5), (1, 5), (1, 5), (1, 6), (1, 6)),
                        'wave': q((2, 1), (2, 2), (2, 3), (2, 2), (2, 3), (2, 1)), 'tilt': q((2, 4), (2, 5), (2, 5), (2, 5), (2, 4), (2, 6), (2, 6), (2, 6), (2, 4))})
            ms = dict(meta.get('ms', {})); ms.update({'blink': 70, 'smile': 150, 'wave': 170, 'tilt': 150})
            meta = dict(meta, seq=seq, ms=ms, cols=6); meta['rows'] = save_atlas(pid, cells, 6); clips[pid] = meta
            rep[pid] = {'s': round(s, 3), 'frames': len(G), 'cuts': cuts}
    # 2) 목욕 완료 · 정글리안 고개 · 응원
    D = split(IN + 'dry.png', 5, 5)
    for rc, pid in DRY.items():
        place, s = placer(pid, D[rc]); meta = clips[pid]; cells = atlas_cells(meta)
        cell, cut = place(D[rc]); seq = dict(meta['seq']); seq['dry'] = [len(cells)]; cells.append(cell)
        if pid == 'djungarian':
            # 고개 3컷은 마른 그림과 같은 배율로 (같은 그림체·같은 크기)
            tp, _ = placer(pid, D[DJ_TILT[0]]); t = []
            for k in DJ_TILT: c2, _ = tp(D[k]); t.append(len(cells)); cells.append(c2)
            seq['tilt'] = [t[0], t[1], t[1], t[1], t[0], t[2], t[2], t[2], t[0]]
        ms = dict(meta.get('ms', {})); ms.setdefault('dry', 300); ms.setdefault('tilt', 150)
        meta = dict(meta, seq=seq, ms=ms); meta['rows'] = save_atlas(pid, cells, meta['cols']); clips[pid] = meta
        rep.setdefault(pid, {})['dry_s'] = round(s, 3); rep[pid]['dry_cut'] = cut
    import shutil
    for f in os.listdir(TMP): shutil.move(TMP + f, HERE + '/clips/' + f)
    write_meta('clip_meta.js', clips, ch, ct)
    cheer, hh, tt = read_meta('cheer_meta.js', 'CHEER_IMG')
    for pid, keys in CHEERS.items():
        ref = Image.open(HERE + f'/cheer/{pid}-cheer.webp'); a0 = np.array(ref)[..., 3]; ys = np.nonzero((a0 > 60).any(1))[0]; h0 = ys.max() - ys.min()      # 지금 있는 폼폼 응원과 같은 크기
        # 승리 그림(보통 몸)의 키를 폼폼 그림 키에 맞춘 배율 하나를 세 그림에 같이 씀
        win = D[keys[1]]; hw = np.nonzero((win[..., 3] > 60).any(1))[0]; s = h0 / (hw.max() - hw.min())
        for pose, k in zip(['muscle', 'win', 'jump'], keys):
            im = Image.fromarray(D[k]); big = sharpen(im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS))
            pad = Image.new('RGBA', (big.width + 8, big.height + 8), (0, 0, 0, 0)); pad.alpha_composite(big, (4, 4)); pad.save(HERE + f'/cheer/{pid}-{pose}.webp', quality=88, method=6)
            cheer.setdefault(pid, {})[pose] = list(pad.size)
        rep.setdefault(pid, {})['cheer_s'] = round(s, 3)
    write_meta('cheer_meta.js', cheer, hh, tt)
    return rep
if __name__ == '__main__':
    print(json.dumps(build(), ensure_ascii=False))
