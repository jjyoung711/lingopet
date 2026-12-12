"""204단계: 58장 테두리 없는 원화 검사 — 크기·투명도·칸별 그림 위치(옛 그림과 비교)"""
import json, os, sys
import numpy as np
from PIL import Image
NEW = sys.argv[1]; PK = '/home/claude/other_animals/'
M = json.load(open(PK + 'manifest.json'))
def bb(im): return im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
worst = []
for root, _, fs in os.walk(NEW):
    for f in sorted(fs):
        rel = os.path.relpath(os.path.join(root, f), NEW); pid, st, a = rel[:-4].split('/')
        new = Image.open(os.path.join(root, f)); mode = new.mode; new = new.convert('RGBA')
        oldp = PK + 'sprites_orig/sprites/' + rel if os.path.exists(PK + 'sprites_orig/sprites/' + rel) else PK + 'sprites/' + rel
        old = Image.open(oldp).convert('RGBA')
        A = M['pets'][pid]['stages'][st]['atlases'].get(a) or M['pets'][pid]['stages'][st]['scenes']['graduationScenes']
        fr = A['frames']; ds = []; empty = 0
        for i, q in enumerate(fr):
            x, y, w, h = q['rect']; nb = bb(new.crop((x, y, x + w, y + h))); ob = bb(old.crop((x, y, x + w, y + h)))
            if not nb: empty += 1; continue
            if ob: ds.append(max(abs(nb[k] - ob[k]) for k in range(4)))
        semi = (np.array(new.getchannel('A')) == 0).mean()
        print(f'{rel:38s} {new.size} {"OK " if new.size == old.size else "SIZE!"} {mode} frames {len(fr)} empty {empty} transparent {semi:.2f} edgeShift median {int(np.median(ds)) if ds else -1} max {max(ds) if ds else -1}')
        worst.append((max(ds) if ds else 0, rel))
print('largest shifts', sorted(worst)[-5:])
