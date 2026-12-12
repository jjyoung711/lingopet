"""Djungarian motion frames (stage 20) → clips/djungarian.webp + src/clip_meta.js
   The provided sheets (6×4 cells of 256 px) are drawn at their own size and floor line. Each sheet gets one scale + shift that lays its
   standing frame over the room picture (pets/djungarian.webp, normal cell) — outline overlap (IoU) search — so a clip starts and ends
   exactly where the still picture stands; rows that stand on a different floor line are moved onto the same floor.
   Every frame is then drawn into the 512-px cell space of the room picture (atlas cell = 256 px = half scale).
   PET_CLIPS = { djungarian: { img, cols, rows, seq: { name: [frame…] }, ms: { name: ms per frame } } }"""
import json, os, numpy as np, cv2
from PIL import Image
from scipy.signal import fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); UP = '/mnt/user-data/uploads/'
C = 256
def cells(path):
    im = np.array(Image.open(path).convert('RGBA')); return [[im[r * 256:(r + 1) * 256, c * 256:(c + 1) * 256] for c in range(6)] for r in range(4)]
pet = np.array(Image.open(HERE + '/pets/djungarian.webp').convert('RGBA'))[0:512, 0:512]
N = (pet[..., 3] > 128).astype(np.float32)
def fit(frame):
    """scale s and shift (dx, dy): 512-cell point = s · frame point + (dx, dy), best outline overlap with the normal cell"""
    m = (frame[..., 3] > 128).astype(np.float32); best = (-1, 0, 0, 0)
    for s in np.linspace(1.5, 2.6, 45):
        k = cv2.resize(m, None, fx=s, fy=s, interpolation=cv2.INTER_LINEAR) > 0.5; k = k.astype(np.float32)
        inter = fftconvolve(N, k[::-1, ::-1], mode='full'); iou = inter / (N.sum() + k.sum() - inter + 1e-6)
        j = np.unravel_index(np.argmax(iou), iou.shape)
        if iou[j] > best[0]: best = (float(iou[j]), float(s), j[1] - k.shape[1] + 1, j[0] - k.shape[0] + 1)
    return best
def floor(frame): ys = np.where((frame[..., 3] > 128).any(1))[0]; return ys.max()
D = cells(UP + 'd871554a-image.png'); B = cells(UP + '0e3d2414-image.png')
fd = fit(D[0][0]); fb = fit(B[0][0]); print('d871554a standing frame → room picture: IoU %.3f  s %.3f  shift %d,%d' % fd); print('0e3d2414 standing frame → room picture: IoU %.3f  s %.3f  shift %d,%d' % fb)
use = []            # (name, frames, sheet fit, extra dy in frame px)
fl0 = floor(D[0][0])
use.append(('wave', D[0], fd, 0)); use.append(('blink', D[1], fd, 0)); use.append(('seed', D[3], fd, fl0 - floor(D[3][0])))
# 0e3d2414 (bow / sniff) is drawn with another body shape (narrower, taller head: IoU 0.91) → switching from the still picture would jump, so it is not used
atlas = np.zeros((C * len(use), C * 6, 4), np.uint8); idx = {}
for r, (name, row, f, ddy) in enumerate(use):
    _, s, dx, dy = f; idx[name] = list(range(r * 6, r * 6 + 6))
    for c, fr in enumerate(row):
        A = np.float32([[s * C / 512, 0, dx * C / 512], [0, s * C / 512, (dy + s * ddy) * C / 512]])
        pm = fr.astype(np.float32); a = pm[..., 3:4] / 255; pm = np.concatenate([pm[..., :3] * a, pm[..., 3:4]], 2)
        w = cv2.warpAffine(pm, A, (C, C), flags=cv2.INTER_CUBIC if s * C / 512 > 1 else cv2.INTER_AREA, borderValue=(0, 0, 0, 0))
        w = np.clip(w, 0, 255); aa = w[..., 3:4] / 255; rgb = np.where(aa > 0.003, w[..., :3] / np.maximum(aa, 0.003), 0)
        atlas[r * C:(r + 1) * C, c * C:(c + 1) * C] = np.concatenate([np.clip(rgb, 0, 255), w[..., 3:4]], 2).astype(np.uint8)
os.makedirs(HERE + '/clips', exist_ok=True); Image.fromarray(atlas).save(HERE + '/clips/djungarian.webp', 'WEBP', quality=86, method=6)
w, b, sd = idx['wave'], idx['blink'], idx['seed']
SEQ = {'wave': [w[0], w[1], w[2], w[3], w[4], w[3], w[4], w[5], w[0]],           # hello: paw up, wave twice, back
       'blink': [b[0], b[1], b[2], b[4], b[5]],                                     # quick blink
       'smile': [b[0], b[2], b[3], b[3], b[3], b[4], b[5]],                        # eyes close into a smile
       'seed': [sd[0], sd[1], sd[2], sd[4], sd[5], sd[4], sd[5], sd[4], sd[5], sd[3], sd[0]]}   # finds a seed and nibbles it
MS = {'wave': 105, 'blink': 55, 'smile': 90, 'seed': 120}
meta = {'djungarian': {'img': 'clips/djungarian.webp', 'cols': 6, 'rows': len(use), 'seq': SEQ, 'ms': MS}}
open(HERE + '/../src/clip_meta.js', 'w').write('  /* make_clips.py: 정글리안 햄스터 동작 프레임 (제공된 시트 d871554a·0e3d2414를 방 그림 크기·발 위치에 맞춤) */\n  const PET_CLIPS = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
print('atlas', atlas.shape[1], 'x', atlas.shape[0], os.path.getsize(HERE + '/clips/djungarian.webp') // 1024, 'KB')
# check: frame 0 of each clip vs the room picture (outline overlap, foot line)
def msk(img): return img[..., 3] > 128
Nn = cv2.resize(pet, (C, C), interpolation=cv2.INTER_AREA); Nm = msk(Nn); fy = np.where(Nm.any(1))[0].max()
for name, ii in idx.items():
    f0 = atlas[(ii[0] // 6) * C:(ii[0] // 6 + 1) * C, (ii[0] % 6) * C:(ii[0] % 6 + 1) * C]; m = msk(f0)
    print(f'  {name}: IoU with still picture {np.logical_and(m, Nm).sum() / np.logical_or(m, Nm).sum():.3f}, foot line {np.where(m.any(1))[0].max()} (still {fy}), floor of each frame',
          [int(np.where(msk(atlas[(i // 6) * C:(i // 6 + 1) * C, (i % 6) * C:(i % 6 + 1) * C]).any(1))[0].max()) for i in ii])
print('DONE_CLIPS')
