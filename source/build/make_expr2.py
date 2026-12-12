"""72단계: 새 표정 시트(3×2, 1536×1024) → pets/<id>.webp 교체.
   · 보통 얼굴을 예전 보통 그림의 상자(box)에 맞춤(키·발 위치·가운데) → 모든 표정에 같은 배율·이동 → 동작 그림(목욕·잠·먹기)과 크기·바닥이 그대로 맞음
   · 표정마다 발 쪽(아래 30%) 가운데·발끝으로 off 계산 (얼굴이 바뀌어도 몸이 튀지 않음) · 옅은 바탕 얼룩 지움"""
import numpy as np, json, os, sys, base64, io
from PIL import Image
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'
POS = {'normal': (0, 0), 'happy': (1, 0), 'dirty': (2, 0), 'hungry': (0, 1), 'thirsty': (1, 1), 'lonely': (2, 1)}
def clean(a):
    al = a[..., 3].copy(); near = ndi.binary_dilation(al > 150, iterations=2); al[(al < 30) | ((al < 110) & ~near)] = 0
    lab, n = ndi.label(al > 24); 
    if n > 1:
        sizes = ndi.sum(np.ones_like(al), lab, range(1, n + 1)); keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= max(60, sizes.max() * 0.004)])
        al[~ndi.binary_dilation(keep, iterations=2)] = 0
    a[..., 3] = al; a[al == 0] = 0; return a
def bbox(cell):
    ys, xs = np.nonzero(cell[..., 3] > 60); return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
def feet(cell):
    a = cell[..., 3] > 60; ys, xs = np.nonzero(a); t, b = ys.min(), ys.max(); m = ys > b - (b - t) * 0.3; return float(xs[m].mean()), float(b + 1)
def run(pid, path):
    M = json.load(open(SRC + 'pet_manifest.json')); man = M['pets'][pid]; ob = man['box']
    src = clean(np.array(Image.open(path).convert('RGBA'))); cells = {e: src[r * 512:(r + 1) * 512, c * 512:(c + 1) * 512] for e, (c, r) in POS.items()}
    nb = bbox(cells['normal']); s = (ob[3] - ob[1]) / (nb[3] - nb[1])
    tx = (ob[0] + ob[2]) / 2 - s * (nb[0] + nb[2]) / 2; ty = ob[3] - s * nb[3]
    sheet = Image.new('RGBA', (1536, 1024), (0, 0, 0, 0)); out = {}
    for e, (c, r) in POS.items():
        im = Image.fromarray(cells[e]); big = im.resize((round(512 * s), round(512 * s)), Image.LANCZOS)
        cell = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
        cx0, cy0 = max(0, -round(tx)), max(0, -round(ty)); part = big.crop((cx0, cy0, min(big.width, cx0 + 512), min(big.height, cy0 + 512)))      # 칸 밖으로 나가는 부분은 잘라서 붙임
        cell.alpha_composite(part, (max(0, round(tx)), max(0, round(ty))))
        sheet.alpha_composite(cell, (c * 512, r * 512)); out[e] = np.array(cell)
    fx0, fy0 = feet(out['normal']); off = {}
    for e in POS: fx, fy = feet(out[e]); off[e] = [round(fx0 - fx), round(fy0 - fy)]
    boxes = {e: bbox(out[e]) for e in POS}
    old = HERE + f'/pets/{pid}.webp'; bak = HERE + f'/pets/{pid}.v1.webp'
    if not os.path.exists(bak) and os.path.exists(old): os.rename(old, bak)
    sheet.save(old, 'WEBP', quality=90, method=6)
    sm = json.load(open(HERE + '/../assets/pets_small.json')); buf = io.BytesIO(); sheet.resize((768, 512), Image.LANCZOS).save(buf, 'WEBP', quality=86, method=6); sm[pid] = base64.b64encode(buf.getvalue()).decode(); json.dump(sm, open(HERE + '/../assets/pets_small.json', 'w'))
    man['box'] = boxes['normal']; man['off'] = off
    man['ext'] = [min(b[0] + off[e][0] for e, b in boxes.items()), min(b[1] + off[e][1] for e, b in boxes.items()), max(b[2] + off[e][0] for e, b in boxes.items())]
    man['v'] = 2; M['pets'][pid] = man; json.dump(M, open(SRC + 'pet_manifest.json', 'w'), ensure_ascii=False)
    return {'s': round(s, 3), 'old': ob, 'new': man['box'], 'off': off, 'kb': os.path.getsize(old) // 1024}
if __name__ == '__main__':
    for pid in sys.argv[1:]: print(pid, run(pid, f'/home/claude/exprin/{pid}.png'))
