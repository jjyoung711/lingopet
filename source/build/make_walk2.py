"""83단계: 새 산책 시트 15장 (2048×2048, 6×6, 칸 341 + 바깥 1px) → walk/<id>.webp + src/walk2_meta.js
   칸마다 잼: 몸(가장 큰 덩어리)의 몸통 가운데 x(좌우 흔들림 없애기), 줄마다 바닥선, 그려진 짧은 리드줄의 끝점·방향·두께,
   똥(3행 6칸)·오줌(4행 4칸) 자리. 줄 끝 = 민트색 줄 가운데 털(몸)에서 가장 먼 점 (얼굴·배·허공이 아니라 줄 위)"""
import json, os, sys, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.graph import MCP_Geometric
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'; IN = '/home/claude/walk3in/'
CELL, M = 341, 1
ROWS = ['walk', 'sniff', 'poop', 'pee', 'hop', 'spin']
KEYS = dict(maltese='Maltese', greyhound='ItalianGreyhound', shihtzu='ShihTzu', pom='Pomeranian', golden='GoldenRetriever', korshort='OrangeTabby',
            british='BlueGrayCat', siamese='Siamese', ragdoll='Ragdoll', minirex='WhiteRabbit', lop='LopRabbit', hamster='GoldenHamster',
            djungarian='Djungarian', yorkie='YorkshireTerrier', jrt='JackRussell')
def _hints():
    try: m = json.load(open('/mnt/user-data/uploads/6228be9a-Walk_Behaviors_Manifest_1.json'))
    except Exception: return {}
    sh = {x['key']: x for x in m['sheets']}; res = {}
    for pid, key in KEYS.items():
        if key not in sh: continue
        arr = [None] * 36
        for f in sh[key]['frames']:
            c = f.get('lead_tip_candidate_local') or {}
            if 'x' in c: arr[f['index']] = (float(c['x']), float(c['y']))
        res[pid] = arr
    return res
HINT = _hints()

def hsv(rgb):
    r, g, b = [rgb[..., i] / 255.0 for i in range(3)]
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b); d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rm = m & (mx == r); gm = m & (mx == g) & ~rm; bm = m & ~rm & ~gm
    h[rm] = ((g - b)[rm] / d[rm]) % 6; h[gm] = (b - r)[gm] / d[gm] + 2; h[bm] = (r - g)[bm] / d[bm] + 4
    return h * 60, np.where(mx > 0, d / np.maximum(mx, 1e-6), 0), mx

def analyse(pid):
    im = np.asarray(Image.open(IN + pid + '.png').convert('RGBA')).astype(np.int32)
    H, S, V = hsv(im[..., :3].astype(float))
    out = {'ax': [], 'tip': [], 'bot': [], 'box': []}
    for k in range(36):
        r, c = divmod(k, 6); x0, y0 = M + CELL * c, M + CELL * r
        a = im[y0:y0 + CELL, x0:x0 + CELL, 3]; h, s, v = H[y0:y0 + CELL, x0:x0 + CELL], S[y0:y0 + CELL, x0:x0 + CELL], V[y0:y0 + CELL, x0:x0 + CELL]
        op = a > 90
        lab, n = ndi.label(op); sz = ndi.sum(op, lab, range(1, n + 1)); body = lab == (int(np.argmax(sz)) + 1)
        ys, xs = np.nonzero(body); bx0, by0, bx1, by1 = xs.min(), ys.min(), xs.max(), ys.max()
        mint = op & (h > 95) & (h < 185) & (s > 0.07) & (v > 0.45)      # 리드줄 민트: 시트마다 색이 조금씩 달라 넓게 (골든·주황 고양이는 103~140°)
        gold = op & (h > 25) & (h < 60) & (s > 0.35) & (v > 0.55)
        fur = body & ~ndi.binary_dilation(mint, iterations=2)      # 금색 고리는 빼지 않음 (골든·주황 털이 금색으로 잡히는 것을 막음)
        fys = np.nonzero(fur.any(1))[0]; fy0, fy1 = int(fys.min()), int(fys.max())      # 털만의 위아래 (리드줄 길이에 흔들리지 않게)
        band = fur & (np.arange(CELL)[:, None] > fy0 + (fy1 - fy0) * 0.35) & (np.arange(CELL)[:, None] < fy0 + (fy1 - fy0) * 0.8)
        out['ax'].append(round(float(np.nonzero(band)[1].mean()), 1))
        out['bot'].append(int(by1)); out['box'].append([int(bx0), int(by0), int(bx1), int(by1)]); out.setdefault('ftop', []).append(fy0)
        # 줄 끝: 목줄(몸 안쪽 민트)에서 시작해 줄을 따라 가장 멀리 간 점 = 짧은 리드줄의 자유 끝
        #   (꼬리·머리 옆을 지나도 '털에서 먼 점'처럼 중간에서 멈추지 않음). 머리에 가려 끊긴 줄은 털 위로 비싸게 건너감
        lab2, n2 = ndi.label(mint, structure=np.ones((3, 3)))
        if n2:
            sz2 = ndi.sum(mint, lab2, range(1, n2 + 1)); keep = np.isin(lab2, [i + 1 for i in range(n2) if sz2[i] >= 20]); mint = mint & keep
        my, mx = np.nonzero(mint)
        if not len(my): out['tip'].append(None); continue
        # 줄(목줄+리드)을 따라 가장 긴 길의 두 끝 가운데 몸 바깥으로 더 나간 끝 = 리드줄 자유 끝
        #   시작점 = 털에서 가장 먼 민트 픽셀(반드시 리드 위). 머리에 가린 곳은 털 위로 비싸게 건너감, 허공은 못 건넘
        dist = ndi.distance_transform_edt(~fur)
        cost = np.where(mint, 1.0, np.where(op, 12.0, 1e6))
        mcp = lambda p: MCP_Geometric(cost).find_costs([p])[0]
        dd = dist[my, mx]; j0 = int(np.argmax(dd))
        def far_end(g):
            gm = np.where(g[my, mx] < 1e5, g[my, mx], -1); return int(np.argmax(gm))
        g0 = mcp((my[j0], mx[j0])); j1 = far_end(g0)
        g1 = mcp((my[j1], mx[j1])); j2 = far_end(g1)
        # 두 끝 가운데 어느 쪽이 리드 끝인지: 매니페스트 후보점(줄 맨 위 민트, 미검증)에 가까운 끝. 둘 다 멀면 후보점에서 가장 가까운 줄 픽셀
        hint = HINT.get(pid, [None] * 36)[k]; src = 'end'
        if hint is not None:
            dc = [np.hypot(mx[j] - hint[0], my[j] - hint[1]) for j in (j1, j2)]
            if min(dc) <= 28: tj = (j1, j2)[int(np.argmin(dc))]
            else:                                                     # 두 끝 모두 멀면: 후보점 근처(20px 안)에서 줄을 따라 가장 먼 픽셀
                jh = int(np.argmin(np.hypot(mx - hint[0], my - hint[1]))); gh = mcp((my[jh], mx[jh])); jo = far_end(gh); go = mcp((my[jo], mx[jo]))
                near = np.hypot(mx - mx[jh], my - my[jh]) < 20; gv = np.where(near & (go[my, mx] < 1e5), go[my, mx], -1); tj = int(np.argmax(gv)); src = 'hint'
        else: tj = j2 if dd[j2] >= dd[j1] else j1
        gt = mcp((my[tj], mx[tj])); jf = far_end(gt); g = mcp((my[jf], mx[jf]))   # 반대쪽 끝에서 잰 줄 길이
        gm = np.where(g[my, mx] < 1e5, g[my, mx], -1); D = float(gm[tj])
        far = (gm >= D - 2.0) & (np.hypot(mx - mx[tj], my - my[tj]) < 8)
        tx, ty = float(mx[far].mean()), float(my[far].mean())
        out.setdefault('src', []).append(src)
        # 방향: 줄을 따라 10~22px 안쪽 → 끝
        sel = (gm > D - 22) & (gm < D - 10) & (np.hypot(mx - tx, my - ty) < 30)
        if sel.sum() > 4: cx, cy = mx[sel].mean(), my[sel].mean(); dx, dy = tx - cx, ty - cy; L = max(1e-6, np.hypot(dx, dy)); dx, dy = dx / L, dy / L
        else: dx, dy = -0.7, -0.7
        # 두께: 끝에서 줄을 따라 5~19px 띠의 넓이 ÷ 14
        sel2 = (gm > D - 19) & (gm < D - 5) & (np.hypot(mx - tx, my - ty) < 26); w = float(sel2.sum()) / 14.0
        out['tip'].append([round(tx, 1), round(ty, 1), round(float(dx), 3), round(float(dy), 3), round(min(14.0, max(4.0, w)), 1), round(D, 1)])
    # 줄마다 바닥선: 땅에 선 칸들의 몸 아래끝 가운데값 (점프 줄은 첫·끝 칸)
    gy = []
    for r in range(6):
        ks = [r * 6, r * 6 + 5] if ROWS[r] == 'hop' else list(range(r * 6, r * 6 + 6))
        gy.append(float(np.median([out['bot'][k] for k in ks])))
    out['gy'] = gy
    # 똥: 3행 6칸에서 몸과 떨어진 갈색 덩어리 · 오줌: 4행 4칸의 떨어진 노란 방울 (가장 아래)
    def parts(k, cond):
        r, c = divmod(k, 6); x0, y0 = M + CELL * c, M + CELL * r
        a = im[y0:y0 + CELL, x0:x0 + CELL, 3] > 60; lab, n = ndi.label(a); sz = ndi.sum(a, lab, range(1, n + 1)); bi = int(np.argmax(sz)) + 1
        res = []
        for i in range(1, n + 1):
            if i == bi or sz[i - 1] < 25: continue
            ys, xs = np.nonzero(lab == i); hh = H[y0:y0 + CELL, x0:x0 + CELL][ys, xs].mean()
            if cond(hh): res.append([int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1, int(sz[i - 1])])
        return res
    poo = sorted(parts(17, lambda hh: 10 < hh < 45), key=lambda b: -b[4])
    out['poo'] = poo[0][:4] if poo else None
    pee = parts(21, lambda hh: 30 < hh < 70)
    out['pee'] = [round(np.mean([(b[0] + b[2]) / 2 for b in pee]), 1), max(b[3] for b in pee)] if pee else None
    out['bw'] = out['box'][0][2] - out['box'][0][0]
    out['fh'] = round(out['gy'][0] - out['ftop'][0], 1)      # 서 있는 칸(0)의 털 높이 (귀 끝~발): 방에서 보이는 크기와 맞출 때 씀
    return out

if __name__ == '__main__':
    ids = sys.argv[1:] or sorted(json.load(open(IN + 'map.json')).keys())
    os.makedirs(HERE + '/walk', exist_ok=True)
    meta = {}
    for pid in ids:
        o = analyse(pid); wp = HERE + f'/walk/{pid}.webp'
        if os.environ.get('W2FORCE') or not os.path.exists(wp) or os.path.getmtime(wp) < os.path.getmtime(IN + pid + '.png'): Image.open(IN + pid + '.png').save(wp, 'WEBP', quality=95, alpha_quality=100, method=6)
        meta[pid] = dict(img=f'walk/{pid}.webp', cell=CELL, m=M, **{k: o[k] for k in ('ax', 'gy', 'tip', 'poo', 'pee', 'bw', 'fh')})
        print(pid, 'gy', o['gy'], 'poo', o['poo'], 'pee', o['pee'], 'missing tips', sum(1 for t in o['tip'] if t is None), 'hint', [i for i, x in enumerate(o.get('src', [])) if x == 'hint'], os.path.getsize(HERE + f'/walk/{pid}.webp') // 1024, 'KB')
    p = SRC + 'walk2_meta.js'
    old = {}
    if os.path.exists(p):
        s = open(p, encoding='utf-8').read(); old = json.loads(s[s.index('{', s.index('WALK2')):s.rindex('}') + 1])
    old.update(meta)
    open(p, 'w', encoding='utf-8').write('  /* make_walk2.py: 새 산책 시트 (6×6, 칸 341). ax=몸통 가운데 x, gy=줄마다 바닥선, tip=[줄 끝 x, y, 방향 x, y, 두께, 털에서 거리], poo=똥 자리(18번째 칸), pee=오줌 방울 아래 */\n  const WALK2 = '
                                         + json.dumps(old, separators=(',', ':')) + ';\n')
