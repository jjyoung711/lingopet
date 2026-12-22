"""drinking pilot pack: per pet one animated webp (original | revised, same crop, same timing, 120ms frames)
and native DPR3 closeup pairs at contact/lap. Each file <=480KB.  Usage: pack_drink.py <close_dir> <out_dir> pet_y [pet_y...]"""
import sys, os, json
from PIL import Image, ImageDraw
C, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)
for b in sys.argv[3:]:
    D = json.load(open(os.path.join(C, b, 'drink.json'), encoding='utf-8'))
    o = D['shots']['original']['shots']; r = D['shots']['revised']['shots']; n = min(len(o), len(r))
    def pair(i, scale):
        a = Image.open(os.path.join(C, b, o[i][0])).convert('RGB'); c = Image.open(os.path.join(C, b, r[i][0])).convert('RGB')
        w, h = a.size; W = Image.new('RGB', (w * 2 + 6, h + 30), 'white'); W.paste(a, (0, 30)); W.paste(c, (w + 6, 30))
        d = ImageDraw.Draw(W); d.text((8, 8), f'original  f{o[i][2]}  t={o[i][1]:.2f}s', fill='black'); d.text((w + 14, 8), f'revised  f{r[i][2]}  t={r[i][1]:.2f}s', fill='black')
        return W if scale == 1 else W.resize((int(W.width * scale), int(W.height * scale)), Image.LANCZOS)
    for sc, q in ((0.5, 70), (0.42, 60), (0.36, 55)):
        fr = [pair(i, sc) for i in range(n)]; p = os.path.join(O, f'{b}_clip.webp')
        fr[0].save(p, save_all=True, append_images=fr[1:], duration=240, loop=0, quality=q, method=6)
        if os.path.getsize(p) <= 480_000: break
    # closeups: first revised shot at contact (frame >= contact) and first in the lap cycle, native size
    pick = [i for i in range(n) if r[i][2] >= 4][:1] + [i for i in range(n) if r[i][2] in (5, 6)][:1]
    for k, i in enumerate(dict.fromkeys(pick)):
        p = os.path.join(O, f'{b}_closeup_{k}.png'); pair(i, 1).save(p, optimize=True)
        if os.path.getsize(p) > 480_000: im = Image.open(p); os.remove(p); im.save(p[:-4] + '.webp', quality=88, method=6)
    print(b, n, sorted(f for f in os.listdir(O) if f.startswith(b)), [(f, os.path.getsize(os.path.join(O, f)) // 1000) for f in os.listdir(O) if f.startswith(b)])
