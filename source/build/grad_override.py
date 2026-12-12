"""203·204단계: 졸업 여행 컷 바꿔 넣기 (grad_src/)
   · <품종>-walk.png  : 가방 끌고 걷는 그림 한 장 → boardWalk·walkA·walkB (walkB는 살짝 들려 걸음처럼)
   · <품종>-walk3.png : 가로로 세 컷 (걸음 1·2·3) → walkA·walkB·boardWalk  (grad.js WALK3에 품종을 넣으면 A→B→C→B로 걸음)
   세 컷은 같은 비율·같은 바닥선으로 넣어서 걸을 때 흔들리지 않음. 그림 높이·바닥은 원래 칸(16~385)에 맞춤"""
import os
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
TOP, BOT = 16, 385
def clean(im):
    a = np.array(im); A = a[:, :, 3]
    near = np.array(Image.fromarray(((A >= 40) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
    a[:, :, 3] = np.where(near & (A >= 6), A, 0); return Image.fromarray(a)
def bb(im): return im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
def put(T, cr, piece, x, y):
    c, r = cr; cell = Image.new('RGBA', (400, 400)); cell.paste(piece, (x, y), piece); T.paste(cell, (c * 400, r * 400))
CELL = {'boardWalk': (0, 0), 'walkA': (1, 1), 'walkB': (2, 1)}
for f in sorted(os.listdir(HERE + '/grad_src')):
    if f.endswith('-walk3.png'): pid, n = f[:-10], 3
    elif f.endswith('-walk.png'): pid, n = f[:-9], 1
    else: continue
    path = HERE + f'/grad/t-{pid}.webp'; T = Image.open(path).convert('RGBA')
    src = clean(Image.open(HERE + '/grad_src/' + f).convert('RGBA')); pw = src.width / n
    panels = [src.crop((round(i * pw), 0, round((i + 1) * pw), src.height)) for i in range(n)]
    boxes = [bb(p) for p in panels]
    U = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))     # 세 컷을 같은 틀로 자름
    s = min((BOT - TOP) / (U[3] - U[1]), 392 / (U[2] - U[0]))
    frames = [p.crop(U).resize((round((U[2] - U[0]) * s), round((U[3] - U[1]) * s)), Image.LANCZOS) for p in panels]
    w, h = frames[0].size; x = (400 - w) // 2; y = BOT - h
    if n == 3:
        for nm, fr in zip(('walkA', 'walkB', 'boardWalk'), frames): put(T, CELL[nm], fr, x, y)
    else:
        put(T, CELL['walkA'], frames[0], x, y); put(T, CELL['boardWalk'], frames[0], x, y)
        up = frames[0].rotate(-2.5, resample=Image.BICUBIC, expand=True); put(T, CELL['walkB'], up, (400 - up.width) // 2, BOT - 6 - up.height)
    T.save(path, 'WEBP', quality=84, method=6); print('grad override', pid, n, 'frames', 'scale %.3f' % s)
