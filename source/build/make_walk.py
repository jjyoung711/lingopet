"""80단계: 산책 그림
   · 기존 15마리: /home/claude/walkin/<id>.png (4×4: 1~2행 걷기 8 · 3행 소변 4 · 4행 대변 4) → clips/<id>.webp 끝에 16칸을 덧붙임 (파일 수를 늘리지 않음)
     배율: 펫마다 하나(걷기 첫 그림의 면적 = 표정 시트 보통 그림의 면적 → 방과 같은 몸 크기) · 줄마다 바닥선·몸 가운데(가장 큰 덩어리)를 보통 그림에 맞춤
     → 같은 줄 안의 움직임은 그대로, 걷기 → 배변 → 걷기에서 발 높이·자리가 튀지 않음
   · 새 3마리: 이미 동작 그림에 있는 오른쪽 걷기(8)·소변(4)·대변(4)을 그대로 씀
   · 목 자리(목걸이·리드줄 연결점): 프레임마다 머리(오른쪽 위)와 몸통 가운데 사이 → clip_meta seq 'wk'·'wpee'·'wpoo' + 'wneck'
   · 목줄 5색: leash.png 위 행(목걸이+리드줄 한 그림)만 → img/walk_leash.webp 한 장 (아래 행 목걸이 그림은 쓰지 않음)
   · 공원: img/walk_park.webp"""
import numpy as np, json, os, sys
from PIL import Image
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'; IN = '/home/claude/walkin/'
sys.path.insert(0, HERE); import make_2048_extras as X
OLD = ['maltese', 'greyhound', 'shihtzu', 'pom', 'golden', 'korshort', 'british', 'siamese', 'ragdoll', 'minirex', 'lop', 'hamster', 'djungarian', 'yorkie', 'jrt']
NEW = ['giraffe', 'sloth', 'chihuahua']
COLORS = ['coral', 'sky', 'mint', 'lavender', 'gold']

def body(a):
    """가장 큰 덩어리(몸) — 소변 방울·변 그림은 빼고"""
    lab, n = ndi.label(a > 60);
    if not n: return a > 60
    sz = ndi.sum(np.ones_like(lab), lab, range(1, n + 1)); return lab == int(np.argmax(sz)) + 1
def bbox(m): ys, xs = np.nonzero(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def neck(cell512):
    """오른쪽을 보는 옆모습: 머리 = 몸 상자 오른쪽 45%·위 55%의 무게중심, 몸통 = 왼쪽 65%·아래 60% → 머리에서 몸통 쪽으로 40%"""
    m = body(cell512[..., 3]); x0, y0, x1, y1 = bbox(m); w, h = x1 - x0, y1 - y0
    hm = m.copy(); hm[:, :int(x0 + w * 0.55)] = False; hm[int(y0 + h * 0.55):] = False
    tm = m.copy(); tm[:, int(x0 + w * 0.65):] = False; tm[:int(y0 + h * 0.4)] = False
    if hm.sum() < 50 or tm.sum() < 50: return [round(x0 + w * 0.62), round(y0 + h * 0.4)]
    hy, hx = np.nonzero(hm); ty, tx = np.nonzero(tm); H = (hx.mean(), hy.mean()); T = (tx.mean(), ty.mean())
    return [round(H[0] + (T[0] - H[0]) * 0.4, 1), round(H[1] + (T[1] - H[1]) * 0.4, 1)]

def build_old(pid, clips):
    F = X.split(IN + f'{pid}.png', 4, 4); N = X.normal(pid)[..., 3]; box = json.load(open(SRC + 'pet_manifest.json'))['pets'][pid]['box']
    s = (X.area(N) / max(1, X.area(F[(1, 1)][..., 3]))) ** 0.5; nb = X.body_bottom(N); ncx = (box[0] + box[2]) / 2
    mw = max(F[k].shape[1] for k in F); s = min(s, 490 / mw)                # 옆모습이 길면 칸(512) 안에 들어오게 펫 전체 배율을 조금 줄임 (프레임마다 따로 줄이지 않음)
    meta = clips[pid]; cells = X.atlas_cells(meta); seq = dict(meta['seq']); idx = []; necks = []; cuts = []
    rows = {1: [(1, c) for c in range(1, 5)] + [(2, c) for c in range(1, 5)], 3: [(3, c) for c in range(1, 5)], 4: [(4, c) for c in range(1, 5)]}
    for r, keys in rows.items():
        bigs = []
        for k in keys:
            im = Image.fromarray(F[k]); big = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS); bigs.append(big)
        # 줄 기준: 바닥선은 줄 그림들 발 위치의 중간값, 가로는 몸(가장 큰 덩어리) 가운데의 중간값 — 칸 안 자리 차이는 그대로
        rel = [(X.body_bottom(np.array(b)[..., 3]), (lambda bb: (bb[0] + bb[2]) / 2)(bbox(body(np.array(b)[..., 3])))) for b in bigs]      # (발 바닥선, 몸 가운데)
        for (k, b), (bot, cx) in zip(zip(keys, bigs), rel):
            Xp, Yp = round(ncx - cx), round(nb - bot)                         # 프레임마다 몸 가운데를 보통 그림 가운데에, 발을 바닥선에 (걷기 → 배변 → 걷기에서 튀지 않음)
            cell = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); cell.alpha_composite(X.sharpen(b), (max(0, Xp), max(0, Yp)), (max(0, -Xp), max(0, -Yp)))
            if Xp < 0 or Yp < 0 or Xp + b.width > 512 or Yp + b.height > 512: cuts.append(k)
            necks.append(neck(np.array(cell))); idx.append(len(cells)); cells.append(cell.resize((256, 256), Image.LANCZOS))
    seq['wk'], seq['wpee'], seq['wpoo'] = idx[:8], idx[8:12], idx[12:16]
    meta = dict(meta, seq=seq); meta['rows'] = X.save_atlas(pid, cells, meta['cols']); meta['wneck'] = necks
    ms = dict(meta.get('ms', {})); ms.update({'wk': 120, 'wpee': 600, 'wpoo': 600}); meta['ms'] = ms
    clips[pid] = meta
    return {'s': round(s, 3), 'cuts': cuts}
def build_new(pid, clips):
    meta = clips[pid]; seq = dict(meta['seq']); A = Image.open(HERE + '/' + meta['img']).convert('RGBA'); C = A.width // meta['cols']; necks = []
    order = seq['walk'] + seq['pee'] + seq['poo']
    for f in order:
        cell = np.array(A.crop(((f % meta['cols']) * C, (f // meta['cols']) * C, (f % meta['cols'] + 1) * C, (f // meta['cols'] + 1) * C)).resize((512, 512), Image.LANCZOS)); necks.append(neck(cell))
    seq['wk'], seq['wpee'], seq['wpoo'] = list(seq['walk']), list(seq['pee']), list(seq['poo'])
    ms = dict(meta.get('ms', {})); ms.update({'wk': 120, 'wpee': 600, 'wpoo': 600})
    clips[pid] = dict(meta, seq=seq, wneck=necks, ms=ms); return {'n': len(necks)}

def leash():
    F = X.split(IN + 'leash.png', 5, 2); tiles = []
    for c in range(1, 6):
        im = Image.fromarray(F[(1, c)]); k = 220 / im.height; tiles.append(X.sharpen(im.resize((round(im.width * k), 220), Image.LANCZOS)))
    W = sum(t.width + 8 for t in tiles); sheet = Image.new('RGBA', (W, 228), (0, 0, 0, 0)); rects = {}; x = 0
    for col, t in zip(COLORS, tiles): sheet.alpha_composite(t, (x + 4, 4)); rects[col] = [x, 0, t.width + 8, 228]; x += t.width + 8
    os.makedirs(HERE + '/img', exist_ok=True); sheet.save(HERE + '/img/walk_leash.webp', quality=88, method=6)
    # 색 (목걸이·리드줄을 그릴 때 씀): 각 그림의 가장 많은 진한 색
    col = {}
    for c, t in zip(COLORS, tiles):
        a = np.array(t); m = (a[..., 3] > 200); rgb = a[..., :3][m].astype(int); sat = rgb.max(1) - rgb.min(1); px = rgb[sat > 60]
        med = np.median(px, 0).astype(int) if len(px) else np.array([200, 100, 100]); col[c] = '#%02X%02X%02X' % tuple(med)
    return {'img': 'img/walk_leash.webp', 'size': [W, 228], 'rects': rects, 'color': col}
def park():
    im = Image.open(IN + 'park.png').convert('RGB'); im.save(HERE + '/img/walk_park.webp', quality=95, method=6)
    a = np.array(im).astype(int); H = a.shape[0]
    # 산책길(베이지 띠): 줄마다 '밝은 베이지' 비율이 높은 구간
    beige = (a[..., 0] > 220) & (a[..., 1] > 200) & (a[..., 2] > 160) & (a[..., 0] - a[..., 2] > 25) & (a[..., 0] - a[..., 2] < 90)
    frac = beige.mean(1); rows = np.nonzero(frac > 0.6)[0]
    return {'img': 'img/walk_park.webp', 'size': [im.width, H], 'path': [round(rows.min() / H, 3), round(rows.max() / H, 3)] if len(rows) else [0.7, 0.9]}

if __name__ == '__main__':
    s = open(SRC + 'clip_meta.js', encoding='utf-8').read(); i = s.index('{'); j = s.rindex('}') + 1; clips = json.loads(s[i:j]); rep = {}
    import shutil; shutil.rmtree(X.TMP, ignore_errors=True)
    for pid in OLD:
        if 'wk' in clips[pid].get('seq', {}): rep[pid] = 'already'; continue
        rep[pid] = build_old(pid, clips)
    for pid in NEW: rep[pid] = build_new(pid, clips)
    for f in os.listdir(X.TMP): shutil.move(X.TMP + f, HERE + '/clips/' + f)
    open(SRC + 'clip_meta.js', 'w', encoding='utf-8').write(s[:i] + json.dumps(clips, ensure_ascii=False, separators=(',', ':')) + s[j:])
    L = leash(); P = park()
    open(SRC + 'walk_meta.js', 'w', encoding='utf-8').write('  /* make_walk.py: 산책 목줄(위 행 그림만)·공원 */\n  const WALK_ART = ' + json.dumps({'leash': L, 'park': P}, ensure_ascii=False) + ';\n')
    print(json.dumps(rep, ensure_ascii=False)); print(json.dumps({'leash': L['color'], 'park': P}))
