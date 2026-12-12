"""203단계: 기타 동물 새 그림(테두리 없는 판) → 원래 패키지 칸 자리에 맞춰 바꿔 넣기
   새 그림은 칸 크기·그림 크기가 원본과 달라서, 칸마다 원본 그림의 바닥·가운데에 맞추고
   한 장 전체는 같은 비율(원본/새 그림 높이의 중앙값)로 키움 → 장식·밥그릇 기준점이 그대로 맞음.
   원본은 sprites_orig/ 에 한 번만 보관. 사용: python3 fit_new_art.py <새그림> <pid> <stage> <atlas> <열> <줄> ..."""
import json, os, shutil, sys
import numpy as np
from PIL import Image

PK = '/home/claude/other_animals/'
M = json.load(open(PK + 'manifest.json'))


def clean(im):
    """희미한 배경 얼룩(투명도 1~2) 지우기: 진한 부분에서 3px 안쪽만 남김"""
    a = np.array(im)
    A = a[:, :, 3]
    core = Image.fromarray(((A >= 40) * 255).astype('uint8'))
    from PIL import ImageFilter
    near = np.array(core.filter(ImageFilter.MaxFilter(7))) > 0
    a[:, :, 3] = np.where(near & (A >= 6), A, 0)
    return Image.fromarray(a)


def bb(im):
    return im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()


def fit(new_path, pid, stage, atlas, cols, rows):
    rel = f'sprites/{pid}/{stage}/{atlas}.png'
    orig = PK + 'sprites_orig/' + rel
    if not os.path.exists(orig):
        os.makedirs(os.path.dirname(orig), exist_ok=True); shutil.copy(PK + rel, orig)
    old = Image.open(orig).convert('RGBA')
    fr = M['pets'][pid]['stages'][stage]['atlases'][atlas]['frames']
    assert len(fr) == cols * rows, (len(fr), cols, rows)
    new = clean(Image.open(new_path).convert('RGBA'))
    W, H = new.size; cw, ch = W / cols, H / rows
    cells, pairs = [], []
    for i in range(len(fr)):
        c, r = i % cols, i // cols
        cell = new.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch)))
        x, y, w, h = fr[i]['rect']
        ob = bb(old.crop((x, y, x + w, y + h))); nb = bb(cell)
        cells.append((cell, nb, ob))
        if ob and nb: pairs.append(((ob[3] - ob[1]) / (nb[3] - nb[1]), (ob[2] - ob[0]) / (nb[2] - nb[0])))
    s = float(np.median([p[0] for p in pairs] + [p[1] for p in pairs]))
    out = Image.new('RGBA', old.size)
    for i, (cell, nb, ob) in enumerate(cells):
        x, y, w, h = fr[i]['rect']
        if not nb: continue
        piece = cell.crop(nb); piece = piece.resize((max(1, round(piece.width * s)), max(1, round(piece.height * s))), Image.LANCZOS)
        if ob:
            cx = (ob[0] + ob[2]) / 2; bot = ob[3]
        else:
            cx = w / 2; bot = h * 0.85
        px = round(cx - piece.width / 2); py = round(bot - piece.height)
        px = min(max(px, 0), w - piece.width) if piece.width <= w else (w - piece.width) // 2
        py = min(max(py, 0), h - piece.height) if piece.height <= h else h - piece.height
        layer = Image.new('RGBA', (w, h)); layer.alpha_composite(piece, (px, py)) if px >= 0 and py >= 0 else layer.paste(piece, (px, py), piece)
        out.alpha_composite(layer, (x, y))
    out.save(PK + rel)
    print(rel, 'scale %.2f' % s)


if __name__ == '__main__':
    a = sys.argv[1:]
    for k in range(0, len(a), 6):
        fit(a[k], a[k + 1], a[k + 2], a[k + 3], int(a[k + 4]), int(a[k + 5]))
