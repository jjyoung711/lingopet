"""Per-pose checks for the original and the trial feeding atlases (maltese@young):
holes inside the body, feet line, figure width, head width, eye/nose count (double face), loose pieces.
Also builds side-by-side pose sheets from the in-app DPR3 captures, and the real-size comparison video.
Usage: python pose_check.py <trial_root>"""
import sys, os, json, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi

T = sys.argv[1]; P = os.path.join(T, 'source/art-gen/maltese-pilot'); V2 = os.path.join(P, 'v2')
J = json.load(open(os.path.join(T, 'assets/room-feed/frames.json'), encoding='utf-8'))
TJ = json.load(open(os.path.join(T, 'assets/trial/maltese-feed.json'), encoding='utf-8'))
font = ImageFont.truetype('arial.ttf', 22)

def cells(src, grid, n, S=1024):
    im = Image.open(os.path.join(T, src)).convert('RGBA'); c = grid[0]
    return [np.asarray(im.crop(((i % c) * S, (i // c) * S, (i % c + 1) * S, (i // c + 1) * S))) for i in range(n)]

def metrics(a):
    al = a[..., 3] > 128; S = al.shape[0]
    holes = ndi.binary_fill_holes(al) & ~al
    lab, n = ndi.label(holes); hs = sorted([int(v) for v in ndi.sum(holes, lab, range(1, n + 1))], reverse=True)
    pieces = ndi.label(a[..., 3] > 40)[1]
    ys, xs = np.where(al)
    lum = a[..., :3].mean(2)
    dark = al & (lum < 90)
    dl, dn = ndi.label(dark); ds = ndi.sum(dark, dl, range(1, dn + 1))
    big = [int(v) for v in ds if v > 250]
    # semi-transparent pixels inside the figure = see-through fur
    inside = ndi.binary_erosion(al, iterations=6)
    see = int((inside & (a[..., 3] < 200)).sum())
    return {'feet_y': int(ys.max()), 'width': int(xs.max() - xs.min() + 1), 'top_y': int(ys.min()),
            'hole_px': int(holes.sum()), 'biggest_hole': hs[0] if hs else 0, 'pieces': int(pieces),
            'face_dark_blobs': len(big), 'see_through_px': see}

rep = {}
for kind in ('food', 'water'):
    o = J['actions']['maltese@young'][kind]; t = TJ['actions'][kind]
    orig = [metrics(c) for c in cells(o['src'], J['grid'], len(o['frames']))]
    tri = [metrics(c) for c in cells(t['src'], t['grid'], len(t['frames']))]
    rep[kind] = {'orig': orig, 'trial': [dict(m, name=f['name']) for m, f in zip(tri, t['frames'])]}
json.dump(rep, open(os.path.join(V2, 'pose_check.json'), 'w'), indent=1)

def table(kind):
    r = rep[kind]; lines = [f'## {kind}', '', '| | pose | feet y | width | hole px (biggest) | dark blobs (eyes+nose+mouth) | see-through px | pieces |', '|---|---|---|---|---|---|---|---|']
    for lbl, rows in (('orig', r['orig']), ('trial', r['trial'])):
        for i, m in enumerate(rows):
            lines.append(f"| {lbl} | {i} {m.get('name', '')} | {m['feet_y']} | {m['width']} | {m['hole_px']} ({m['biggest_hole']}) | {m['face_dark_blobs']} | {m['see_through_px']} | {m['pieces']} |")
    return '\n'.join(lines)
open(os.path.join(V2, 'pose_check.md'), 'w', encoding='utf-8').write(table('food') + '\n\n' + table('water') + '\n')

# pose sheets from the in-app DPR3 captures (actual on-screen size x3)
for kind in ('food', 'water'):
    rows = []
    for name in ('before', 'after'):
        fs = sorted(glob.glob(os.path.join(V2, kind, f'{name}_{kind}_pose*.png')), key=lambda p: int(p.rsplit('pose', 1)[1][:-4]))
        rows.append([Image.open(p).convert('RGB') for p in fs])
    w = max(im.size[0] for r in rows for im in r); h = max(im.size[1] for r in rows for im in r)
    n = max(len(r) for r in rows); out = Image.new('RGB', (n * w, 2 * (h + 30)), 'white'); d = ImageDraw.Draw(out)
    labels = {'before': [str(i) for i in range(n)], 'after': [f"{i} {f['name']}" for i, f in enumerate(TJ['actions'][kind]['frames'])]}
    for ri, (name, r) in enumerate(zip(('before', 'after'), rows)):
        for ci, im in enumerate(r):
            out.paste(im, (ci * w, ri * (h + 30) + 30)); d.text((ci * w + 6, ri * (h + 30) + 4), f"{'원본' if name == 'before' else '시범'} {labels[name][ci] if ci < len(labels[name]) else ci}", fill='black', font=ImageFont.truetype('malgun.ttf', 20))
    out.save(os.path.join(V2, f'poses_{kind}_dpr3.png'))

# real-size side-by-side video (CSS px, no downscale)
import av
for kind in ('food', 'water'):
    seqs = []
    for name in ('before', 'after'):
        c = av.open(os.path.join(V2, kind, f'{name}.mp4')); seqs.append([f.to_image() for f in c.decode(video=0)]); c.close()
    n = min(map(len, seqs)); w, h = seqs[0][0].size
    path = os.path.join(V2, f'{kind}_before_vs_after.mp4'); out = av.open(path, 'w')
    st = out.add_stream('libx264', rate=30); st.width, st.height = w * 2 + 4, h; st.pix_fmt = 'yuv420p'; st.options = {'crf': '16'}
    for i in range(n):
        im = Image.new('RGB', (w * 2 + 4, h), 'white'); im.paste(seqs[0][i], (0, 0)); im.paste(seqs[1][i], (w + 4, 0))
        for p in st.encode(av.VideoFrame.from_image(im)): out.mux(p)
    for p in st.encode(): out.mux(p)
    out.close(); print('wrote', path, n, 'frames', w, 'x', h)
print(open(os.path.join(V2, 'pose_check.md'), encoding='utf-8').read())
