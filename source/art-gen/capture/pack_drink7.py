"""round-02 drinking REVISE pack: per pet
- <pet>_phases_dpr3.png : revised (y7), bare pet, native DPR3 crops at rest | mid-lower | lowest/lap | return (slow-motion run, frame ids 0, 2, 5/6, 8)
- <pet>_phone_bare.png  : original | revised at phone display size (1/3 of DPR3 = CSS px), same phases where the original shows them
- <pet>_y6_vs_y7_body.png : body layer alone (head hidden) at the lowest pose, reviewed y6 vs new y7, plus the full cel
- <pet>_clip_bare.webp / <pet>_clip_acc.webp : original | revised animated, normal speed, without / with hat + bandana
Usage: pack_drink7.py <ro2dp_dir> <out_dir> <trial_root>"""
import sys, os, json
from PIL import Image, ImageDraw
D, O, T = sys.argv[1:4]; os.makedirs(O, exist_ok=True)
lab = lambda im, s: (ImageDraw.Draw(im).text((6, 4), s, fill='black'), im)[1]
def framed(im, txt):
    c = Image.new('RGB', (im.width, im.height + 22), 'white'); c.paste(im, (0, 22)); return lab(c, txt)
def row(ims, gap=6):
    W = Image.new('RGB', (sum(i.width for i in ims) + gap * (len(ims) - 1), max(i.height for i in ims)), 'white'); x = 0
    for i in ims: W.paste(i, (x, 0)); x += i.width + gap
    return W
def save(im, name):
    p = os.path.join(O, name); im.save(p, optimize=True)
    if os.path.getsize(p) > 480_000: os.remove(p); p = p[:-4] + '.webp'; im.save(p, quality=90, method=6)
    print(os.path.basename(p), os.path.getsize(p) // 1000, 'KB')
PH = [('rest', [0]), ('mid-lower', [2]), ('lowest / lap', [5, 6]), ('return', [8])]
for b in ('british_y', 'maltese_y'):
    S = json.load(open(os.path.join(D, 'r7slow', b, 'drink.json'), encoding='utf-8'))['shots']
    rv = S['revised']['shots']; og = S['original']['shots']
    pick = lambda shots, ids: next((x for x in shots if x[2] in ids), None)
    cells, phone = [], []
    for nm, ids in PH:
        r = pick(rv, ids); o = pick(og, ids)
        ri = Image.open(os.path.join(D, 'r7slow', b, r[0])).convert('RGB'); cells.append(framed(ri, f'revised y7  {nm}  f{r[2]}'))
        oi = Image.open(os.path.join(D, 'r7slow', b, o[0])).convert('RGB') if o else Image.new('RGB', ri.size, (235, 235, 235))
        th = lambda im: im.resize((im.width // 3, im.height // 3), Image.LANCZOS)
        phone.append(row([framed(th(oi), f'orig f{o[2] if o else "-"}'), framed(th(ri), f'y7 {nm}')], 2))
    save(row(cells), f'{b}_phases_dpr3.png'); save(row(phone, 10), f'{b}_phone_bare.png')
    for run, tag in (('r7bare', 'bare'), ('r7acc', 'acc')):
        J = json.load(open(os.path.join(D, run, b, 'drink.json'), encoding='utf-8'))['shots']; o, r = J['original']['shots'], J['revised']['shots']; n = min(len(o), len(r)); fr = []
        for i in range(n):
            a = Image.open(os.path.join(D, run, b, o[i][0])).convert('RGB'); c = Image.open(os.path.join(D, run, b, r[i][0])).convert('RGB')
            fr.append(row([framed(a, f'original f{o[i][2]}'), framed(c, f'revised y7 f{r[i][2]}')]).resize(((a.width * 2 + 6) // 2, (a.height + 22) // 2), Image.LANCZOS))
        p = os.path.join(O, f'{b}_clip_{tag}.webp'); fr[0].save(p, save_all=True, append_images=fr[1:], duration=240, loop=0, quality=70, method=6); print(os.path.basename(p), os.path.getsize(p) // 1000, 'KB')
# body layer alone (head hidden) from the rig scripts' parts: y6 vs y7 lowest pose, cut from the sheets' head mask is not possible, so show the body part files
