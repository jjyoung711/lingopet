"""새로 그린 산책 칸(512px 36장) → 6×6 시트 + 좌표. usage: make_walk3.py CELLS_DIR OUT.json [품종 …]   (CELLS_DIR/<품종>/00.webp … 35.webp)
   재는 방법은 make_walk2.analyse 그대로 (341칸으로 줄여 재고 512로 되돌림). 다른 점: 땅에 선 칸은 줄마다 발바닥 높이가 같게 칸을 위아래로 옮김(정수 px, 다시 그리거나 늘이지 않음)."""
import json, os, sys, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
import make_walk2 as W
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = HERE + '/../../'; C = 512; K = C / 341
OUT = dict(hamster='walk/hamster.webp', djungarian='walk/djungarian.webp', panda='art/panda-yw.webp', white_poodle='art/white_poodle-yw.webp')
AIR = {25, 26, 27, 28}      # 깡충 뛰어 떠 있는 칸: 원래 높이 유지
def body(a):
    lab, n = ndi.label(a > 90); sz = ndi.sum(a > 90, lab, range(1, n + 1)); return lab == int(np.argmax(sz)) + 1
def mint(im):      # 판다: 깡충·빙글 칸 하네스가 연두(60~110°)로 그려져 목줄 색 바꾸기(95° 이상)에서 빠짐 → 그 픽셀만 색상을 민트 140°로 (밝기·채도 그대로)
    a = np.asarray(im).astype(float).copy(); h, s, v = W.hsv(a[..., :3]); m = (a[..., 3] > 0) & (h > 60) & (h < 110) & (s > .07) & (v > .4)
    mx, d = v * 255, v * 255 * s; a[m, 0] = (mx - d)[m]; a[m, 1] = mx[m]; a[m, 2] = (mx - d + d / 3)[m]; return Image.fromarray(a.round().astype('uint8'), 'RGBA')
def build(pid, src):
    cells = [Image.open(f'{src}/{pid}/{k:02d}.webp').convert('RGBA') for k in range(36)]
    if pid == 'panda': cells = [mint(c) for c in cells]
    bot = [int(np.nonzero(body(np.asarray(c)[..., 3]).any(1))[0].max()) for c in cells]; dy = []
    for k in range(36):
        r = k // 6; g = [q for q in range(r * 6, r * 6 + 6) if q not in AIR]; base = int(np.median([bot[q] for q in g])); dy.append(0 if k in AIR else base - bot[k])
    m = 0 if OUT[pid].startswith('art/') else 1; S = Image.new('RGBA', (C * 6 + 2 * m,) * 2)
    for k, c in enumerate(cells):
        q = Image.new('RGBA', (C, C)); q.paste(c, (0, dy[k])); S.paste(q, (m + k % 6 * C, m + k // 6 * C))
    S.save(ROOT + OUT[pid], 'WEBP', quality=95, alpha_quality=100, method=6)
    with tempfile.TemporaryDirectory() as t:
        s = Image.new('RGBA', (2048, 2048))
        for k in range(36): s.paste(S.crop((m + k % 6 * C, m + k // 6 * C, m + k % 6 * C + C, m + k // 6 * C + C)).resize((341, 341), 1), (1 + k % 6 * 341, 1 + k // 6 * 341))
        s.save(f'{t}/{pid}.png'); W.IN = t + '/'; o = W.analyse(pid)
    z = lambda v: round(float(v) * K, 1)
    if pid == 'white_poodle': o['tip'] = [ring(S.crop((k % 6 * C, k // 6 * C, k % 6 * C + C, k // 6 * C + C))) for k in range(36)]
    else: o['tip'] = [t and [z(t[0]), z(t[1]), t[2], t[3], z(t[4]), z(t[5])] for t in o['tip']]
    if pid == 'panda': o['tip'][32] = [173.1, 198.7, -0.64, -0.77, 20, -1]      # 등을 보이는 칸은 줄 끝이 몸 안쪽에 있어 자동으로 못 찾음 → 눈으로 잰 값, -1 = 줄을 몸 앞에 그림
    d = dict(cell=C, m=m, ax=[z(v) for v in o['ax']], gy=[z(v) for v in o['gy']], bw=z(o['bw']), fh=z(o['fh']), tip=o['tip'], img=OUT[pid])
    if o['poo']: d['poo'] = [z(v) for v in o['poo']]
    if o['pee']: d['pee'] = [z(v) for v in o['pee']]
    print(pid, 'shift', dy, 'gy', d['gy'], 'bw', d['bw'], 'fh', d['fh'], 'poo', d.get('poo'), 'pee', d.get('pee'), 'no tip', [i for i, t in enumerate(d['tip']) if not t], os.path.getsize(ROOT + OUT[pid]) // 1024, 'KB'); return d
def ring(cell):      # 흰 푸들은 긴 줄이 그려져 있지 않음 → 금색 고리 가운데에 줄을 이음
    a = np.asarray(cell).astype(float); h, s, v = W.hsv(a[..., :3]); g = (a[..., 3] > 90) & (h > 38) & (h < 62) & (s > .3) & (v > .6); lab, n = ndi.label(ndi.binary_dilation(g, iterations=2))
    if not n: return None
    sz = ndi.sum(g, lab, range(1, n + 1)); y, x = np.nonzero(g & (lab == int(np.argmax(sz)) + 1)); return [round(float(x.mean()), 1), round(float(y.mean()), 1), -0.45, -0.89, 12, 0]
if __name__ == '__main__':
    json.dump({p: build(p, sys.argv[1]) for p in (sys.argv[3:] or OUT)}, open(sys.argv[2], 'w'))
