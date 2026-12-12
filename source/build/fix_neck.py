"""80단계: 목걸이 자리 다시 — 머리 무게중심에서 몸통 쪽으로 62%, 그리고 머리 아랫선 쪽으로 (얼굴 위가 아니라 목에)"""
import json, sys, numpy as np
from PIL import Image
import importlib.util
src = open('/home/claude/hub/build/make_walk.py').read()
ns = {'__file__': '/home/claude/hub/build/make_walk.py'}; exec(src[:src.index('def neck(')], ns)
body, bbox = ns['body'], ns['bbox']
K0 = 0.62; KS = {'djungarian': 0.82, 'hamster': 0.82, 'minirex': 0.78, 'lop': 0.72, 'sloth': 0.82}      # 목이 안 보이는 동물은 몸통 쪽으로 더
def neck(a, K=K0):
    m = body(a[..., 3] if a.ndim == 3 else a); x0, y0, x1, y1 = bbox(m); w, h = x1 - x0, y1 - y0
    hm = m.copy(); hm[:, :int(x0 + w * 0.55)] = False; hm[int(y0 + h * 0.55):] = False
    tm = m.copy(); tm[:, int(x0 + w * 0.65):] = False; tm[:int(y0 + h * 0.4)] = False
    if hm.sum() < 50 or tm.sum() < 50: return [round(x0 + w * 0.55), round(y0 + h * 0.5)]
    hy, hx = np.nonzero(hm); ty, tx = np.nonzero(tm); H = (hx.mean(), hy.mean()); T = (tx.mean(), ty.mean())
    return [round(H[0] + (T[0] - H[0]) * K, 1), round(H[1] + (T[1] - H[1]) * K, 1)]
p = '/home/claude/hub/src/clip_meta.js'; s = open(p, encoding='utf-8').read(); i = s.index('{', s.index('const PET_CLIPS')); j = s.rindex('}') + 1
clips = json.loads(s[i:j])
for pid, c in clips.items():
    if 'wk' not in c['seq']: continue
    A = Image.open('/home/claude/hub/build/' + c['img']).convert('RGBA'); C = A.width // c['cols']; out = []
    for f in c['seq']['wk'] + c['seq']['wpee'] + c['seq']['wpoo']:
        cell = A.crop(((f % c['cols']) * C, (f // c['cols']) * C, (f % c['cols'] + 1) * C, (f // c['cols'] + 1) * C)).resize((512, 512), Image.LANCZOS)
        out.append(neck(np.array(cell), KS.get(pid, K0)))
    c['wneck'] = out
open(p, 'w', encoding='utf-8').write(s[:i] + json.dumps(clips, ensure_ascii=False, separators=(',', ':')) + s[j:])
print('ok', len(clips))
