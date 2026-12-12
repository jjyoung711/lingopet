"""81단계: 펫마다 응원 포즈 낱장(cheer/<id>-<pose>.webp)을 한 장으로 → cheer/<id>.webp (+ cheer_meta 의 _pack/_size)
   · 그림 크기는 그대로 (표의 [w, h]는 원래 그림 크기, x·y는 시트 안 자리). 그림 사이 8px 빈칸. 한 변 2048 이하로 줄 바꿈
   · 이미 한 장인 펫(_pack)은 그대로. 낱장 원본은 지우지 않음 (게시본에서만 빠짐)"""
import json, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'; GAP = 8; MAXW = 2048
POSES = ['muscle', 'win', 'pom', 'jump', 'pom2', 'pom3', 'cheer', 'wink', 'yay']
p = SRC + 'cheer_meta.js'; s = open(p, encoding='utf-8').read(); i = s.index('{', s.index('CHEER_IMG')); j = s.rindex('}') + 1; d = json.loads(s[i:j])
for pid, sheet in d.items():
    if '_pack' in sheet: continue
    poses = [q for q in POSES if q in sheet]
    ims = {q: Image.open(HERE + f'/cheer/{pid}-{q}.webp').convert('RGBA') for q in poses}
    for q in poses: assert list(ims[q].size) == sheet[q][:2], (pid, q, ims[q].size, sheet[q])
    width = min(MAXW, sum(ims[q].width + GAP for q in poses) + GAP)
    x, y, row, out = GAP, GAP, 0, {}
    for q in poses:
        w, h = ims[q].size
        if x + w + GAP > width: x, y, row = GAP, y + row + GAP, 0
        out[q] = [w, h, x, y]; x += w + GAP; row = max(row, h)
    W, H = width, y + row + GAP; img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for q in poses: img.paste(ims[q], tuple(out[q][2:]))
    img.save(HERE + f'/cheer/{pid}.webp', 'WEBP', quality=90, alpha_quality=100, method=6)
    out['_pack'] = f'cheer/{pid}.webp'; out['_size'] = [W, H]; d[pid] = out
    print(pid, len(poses), [W, H], os.path.getsize(HERE + f'/cheer/{pid}.webp') // 1024, 'KB')
open(p, 'w', encoding='utf-8').write(s[:i] + json.dumps(d, ensure_ascii=False) + s[j:])
