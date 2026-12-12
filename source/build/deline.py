"""204단계: 기타 동물 옛 그림의 바깥 테두리(갈색 선) 지우기 — 모양·크기는 그대로, 선만 안쪽 털 색으로 칠함
   · 바깥에서 W px 안쪽까지의 '띠' 중, 바로 안쪽(깊이 W+2 이상) 털보다 많이 어두운 점만 바꿈
     (눈·코·입·판다 검은 털처럼 두꺼운 어두운 부분은 안쪽도 어두워서 그대로)
   · 안쪽 기준점이 멀면(가는 효과선·물방울 등) 건드리지 않음
   원본은 sprites_orig/ (fit_new_art.py와 같은 곳)에 보관. 새 그림(new_art/)이 있는 장은 건너뜀"""
import json, os, shutil, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

PK = '/home/claude/other_animals/'
W, DEEP, NEAR, DROP = 4, 6, 9, 26


def deline(im):
    a = np.array(im.convert('RGBA')).astype(np.float32)
    A = a[:, :, 3]; obj = A > 24
    d = ndi.distance_transform_edt(obj)                     # 바깥까지 거리
    lum = a[:, :, 0] * .3 + a[:, :, 1] * .59 + a[:, :, 2] * .11
    deep = obj & (d >= DEEP)
    dist2, (iy, ix) = ndi.distance_transform_edt(~deep, return_indices=True)
    ref = a[iy, ix, :3]; rlum = lum[iy, ix]
    band = obj & (d <= W) & (dist2 <= NEAR)
    edge = (A > 0) & ~obj & (dist2 <= NEAR)                 # 반투명 가장자리도 선 색이라 같이
    dark = (lum < rlum - DROP)
    m = (band & dark) | edge
    out = a.copy()
    out[:, :, :3][m] = ref[m]
    # 바뀐 띠만 살짝 부드럽게 (털 결이 줄무늬로 보이지 않게)
    sm = np.stack([ndi.uniform_filter(out[:, :, c], 3) for c in range(3)], -1)
    mm = ndi.binary_dilation(m, iterations=1) & (A > 0)
    out[:, :, :3][mm] = sm[mm]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def run(targets):
    for rel in targets:
        orig = PK + 'sprites_orig/' + rel
        if not os.path.exists(orig):
            os.makedirs(os.path.dirname(orig), exist_ok=True); shutil.copy(PK + rel, orig)
        deline(Image.open(orig)).save(PK + rel)
        print('deline', rel)


if __name__ == '__main__':
    M = json.load(open(PK + 'manifest.json'))
    NEW = {f[:-4] for f in os.listdir(PK + 'new_art')}      # 'capybara-young-expression' 등
    SKIP = {'graduation-scenes', 'train'}
    T = []
    for pid in ('capybara', 'panda', 'red_panda'):
        for st in ('baby', 'young'):
            for at in M['pets'][pid]['stages'][st]['atlases']:
                if at in SKIP or f'{pid}-{st}-{at}' in NEW: continue
                T.append(f'sprites/{pid}/{st}/{at}.png')
    if len(sys.argv) > 1: T = [t for t in T if any(k in t for k in sys.argv[1:])]
    run(T)
