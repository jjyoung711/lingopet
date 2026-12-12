"""98단계: 한글 단원 화면 = 장난감 기차 여행 지도. 선생님이 보낸 그림 5장(기차 · 직선 선로 · 오른쪽 U자 곡선 · 왼쪽 U자 곡선 · Last Day 깃발)으로
   지도에 쓸 조각을 만듦 → build/journey/*.webp + journey/meta.json (조각마다 레일 중심선·잇는 자리, 조각 그림 픽셀 기준)
   · 99단계부터 기찻길은 한 장짜리 그림(track_full)을 그대로 씀 (예전의 조각 잇기는 make_journey_v1_pieces.py)
   python3 make_journey.py"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
SRC = '/home/claude/jr_src/'; B = os.path.dirname(os.path.abspath(__file__)) + '/'; OUT = B + 'journey/'
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.webp') or f.endswith('.json'): os.remove(OUT + f)

def key_black(path):
    """검은 바탕 → 투명. 알파 = 밝기 ÷ 주변 선로 밝기, 색은 검은색이 섞이기 전으로 되돌림"""
    a = np.array(Image.open(path).convert('RGB')).astype(np.float32)
    mx = a.max(2)
    ref = np.maximum(ndi.maximum_filter(mx, size=11), 90)
    al = np.clip((mx - 14) / (ref - 14), 0, 1)
    al[ndi.binary_erosion(mx > 70, iterations=2)] = 1
    rgb = np.where(al[..., None] > 0.02, a / np.maximum(al[..., None], 0.02), 0)
    return np.concatenate([np.clip(rgb, 0, 255), al[..., None] * 255], 2).astype(np.uint8)

from skimage import color as skc
def lab_stats(arr):
    m = arr[..., 3] > 230; lab = skc.rgb2lab(arr[..., :3] / 255.0); return lab[m].mean(0), lab[m].std(0)
def match(arr, ref):
    """곡선 조각의 나무색·레일색을 직선 조각에 맞춤 (Lab 평균·퍼짐 맞추기). 투명도는 그대로"""
    mu, sd = lab_stats(arr); rmu, rsd = ref
    lab = skc.rgb2lab(arr[..., :3] / 255.0); lab = (lab - mu) * (rsd / np.maximum(sd, 1e-3)) + rmu
    out = arr.copy(); out[..., :3] = np.clip(skc.lab2rgb(lab) * 255, 0, 255).astype(np.uint8); return out

def save(arr, name, scale, crop=None):
    im = Image.fromarray(arr, 'RGBA')
    if crop: im = im.crop(crop)
    w, h = max(1, round(im.width * scale)), max(1, round(im.height * scale))
    im = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
    im.save(OUT + name + '.webp', 'WEBP', quality=92, method=6)
    print(f'{name:10s} {w}×{h}  {os.path.getsize(OUT + name + ".webp") // 1024} KB')
    return im

meta = {}
# 99단계: 기찻길은 선생님이 보낸 한 장짜리 그림(왼쪽 위에서 들어와 8번 굽이치고 오른쪽 아래로 나감) 그대로 — 나누지 않음
tf = Image.open(SRC + 'track_full.png').convert('RGBA')
# 103단계: 7번(7번째 줄 왼쪽 굽이 시작)이 끝 — 그 뒤로 삐져나온 기찻길(왼쪽 굽이 + 8번째 줄)을 지우고 아래를 잘라 냄
#   끊는 자리 x 160은 7번 동그라미 밑에 숨음
_a = np.array(tf); _a[1756:, :160, 3] = 0; _a[1930:, :, 3] = 0; tf = Image.fromarray(_a).crop((0, 0, tf.width, 1990))
tf.save(OUT + 'track_full.webp', 'WEBP', quality=80, method=6)
# 112단계: 지도를 좌우로 넓히려고 곧은 기찻길 한 토막(침목 4개 = 159px, x 231~390)을 따로 — 가운데를 이 토막으로 반복해서 채움
tf.crop((231, 0, 390, tf.height)).save(OUT + 'track_mid.webp', 'WEBP', quality=80, method=6)
print('track_full', tf.size, os.path.getsize(OUT + 'track_full.webp') // 1024, 'KB')
# 그림 속 자리(원본 px): 가로 줄 9개의 레일 중심 y, 곧은 길이 끝나는 x(오른쪽 굽이 시작 541 · 왼쪽 굽이 시작 184),
#   첫 줄 시작 x 34, 마지막 줄 끝 x 693, 침목 반 길이 36.5
meta['track'] = {'w': tf.width, 'h': tf.height, 'rows': [141, 389.5, 638, 886.5, 1134.8, 1382.3, 1632, 1880.5],
                 'cr': 541, 'cl': 184, 'x0': 34, 'x1': 693, 'tie': 36.5, 'ml': 231, 'mw': 159, 'mr': 509}

# ── 기차 (투명 바탕 그대로): 바퀴 밑 y 823 / 깃발: 받침 밑 y 1165, 받침 가운데 x 345
tr = np.array(Image.open(SRC + 'train.png').convert('RGBA'))
im = save(tr, 'train', 600 / (1700 - 76), (76, 22, 1700, 827))
meta['train'] = {'w': im.width, 'h': im.height, 'ground': im.height * (823 - 22) / (827 - 22)}
json.dump(meta, open(OUT + 'meta.json', 'w'), indent=1)
print(json.dumps(meta))
