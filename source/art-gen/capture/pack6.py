"""round-06: labelled JPG sheets for the review upload (real DPR3 pixels unless a sheet says 'scaled'), each <= 480 KB.
Usage: python pack6.py <r6_dir> <out_dir>   (never overwrites)"""
import sys, os, json, glob, io
import av
from PIL import Image, ImageDraw, ImageFont

R, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
try: F = ImageFont.truetype('arial.ttf', 15)
except Exception: F = ImageFont.load_default()

def J(d): return json.load(open(glob.glob(os.path.join(R, d, '*.json'))[0], encoding='utf-8'))
def im(d, f): return Image.open(os.path.join(R, d, f)).convert('RGB')
def rel(img, box): w, h = img.size; return img.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))

def sheet(name, title, rows, scale=1.0):
    """rows: list of lists of (PIL image, label). Images pasted at native size (scale 1) under a label line."""
    out = os.path.join(OUT, name); assert not os.path.exists(out), 'never overwrite: ' + out
    rows = [[(i if scale == 1 else i.resize((max(1, int(i.width * scale)), max(1, int(i.height * scale))), Image.LANCZOS), l) for i, l in r] for r in rows if r]
    LH = 20; W = max(sum(i.width + 6 for i, _ in r) for r in rows) + 6
    H = 28 + sum(max(i.height for i, _ in r) + LH + 6 for r in rows)
    S = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(S); d.text((6, 6), title, fill='black', font=F); y = 28
    for r in rows:
        x = 6
        for i, l in r: d.text((x, y), l, fill=(40, 40, 40), font=F); S.paste(i, (x, y + LH)); x += i.width + 6
        y += max(i.height for i, _ in r) + LH + 6
    for q in (88, 80, 72, 64, 56, 48):
        b = io.BytesIO(); S.save(b, 'JPEG', quality=q, optimize=True)
        if b.tell() <= 480_000: open(out, 'wb').write(b.getvalue()); print(name, S.size, b.tell(), 'q', q); return
    raise SystemExit('too big: ' + name)

def vframes(d, mp4, times, box):
    c = av.open(os.path.join(R, d, mp4)); want = list(times); got = []
    for f in c.decode(video=0):
        t = float(f.pts * f.time_base)
        if want and t >= want[0]: want.pop(0); got.append((rel(f.to_image(), box), f'{t:.2f}s'))
    return got

FOOD = ['rest', 'lower1', 'lower2', 'lower3', 'contact', 'tongue_out', 'chew_up', 'chew_down', 'swallow']
WATER = ['rest', 'lower1', 'lower2', 'lower3', 'contact', 'lap_down', 'lap_up', 'tongue_in', 'swallow']

# 1. young eat/drink: every pose held (stills run, poses slowed x18 for the screenshot only), head + bowl, DPR3 1:1
D = J('feed8'); rows = []
for kind, names in (('eat', FOOD), ('drink', WATER)):
    rows.append([(rel(im('feed8', s[0]), (.3, .3, 1, .95)), f'{kind} {s[2]} {names[s[2]]}') for s in D['feed_shots'] if s[1] == kind and s[2] in (0, 3, 4, 5, 6, 7, 8) and s[2] == s[3]])
sheet('feed_young_contact_dpr3.jpg', 'young eat (jaw chew) / drink (tongue lap + ripple) - each pose held, DPR3 real pixels, top hat + bandana', rows)

# 2. exact mouth/bowl contact crops cut from the uninterrupted screencast (normal speed run)
D = J('feed2'); sheet('feed_contact_from_screencast_dpr3.jpg', 'mouth-bowl contact, cut from the uninterrupted screencast (normal speed), 80x60 css px around mouth+bowl, DPR3',
    [[(im('feed2', c[0]), f'{c[1]} f{c[2]} gap {c[3]}px') for c in D['contact_crops']]])

# 3. toys held by the jaw (young): nose/upper lip drawn over the toy
D = J('play7'); P = D['play_shots']
sheet('play_toy_in_mouth_dpr3.jpg', 'young play: ball / tug rope held by the jaw (upper lip over the toy), DPR3 real pixels',
    [[(rel(im('play7', s[0]), (.1, .15, .9, .7)), f'{s[2]} #{k}') for k, s in enumerate(P) if s[1] == ti][:6] for ti in (0, 1)])

# 4. obstacle routes (video frames, fixed viewport, scaled x0.5): toybox between pet and house; bed between pet and house
rows = []
for d, lab in (('obst', 'young: toybox blocks'), ('obst2_y', 'young: bed blocks'), ('baby_obstacle', 'baby: toybox blocks'), ('baby_obst2', 'baby: bed blocks')):
    fr = vframes(d, 'obstacle_run1.mp4', [2.5, 3.5, 4.5, 5.5, 7, 9, 14.5, 15.5, 17, 20, 24], (0, .52, 1, .82))
    rows.append([(i, f'{lab} {t}' if k == 0 else t) for k, (i, t) in enumerate(fr)])
sheet('obstacle_routes_frames.jpg', 'obstacle routes from the raw MP4 (scaled x0.6): pet steps in front of the solid piece, enters house, returns; lamp drawn in front', rows, .6)

# 5. accessory matrix
rows = []
for d in ('clip', 'band', 'fruit', 'beret_check', 'collar'):
    D = J('accm/' + d); fs = [s for s in D['feed_shots'] if s[1] in ('eat', 'drink')]
    pick = ([(rel(im('accm/' + d, D['feed_shots'][0][0]), (0, 0, 1, 1)), f'{d} room')] + [(rel(im('accm/' + d, s[0]), (0, 0, 1, 1)), f'{s[1]} f{s[2]}') for s in fs[:2]] +
            [(rel(im('accm/' + d, s[0]), (0, 0, 1, 1)), f'play {s[2]}') for s in D['play_shots'][1:3]])
    rows.append(pick)
sheet('accessory_matrix.jpg', 'accessory types (young): clip / band / fruit / beret+check / old collar - room, eat/drink, play (scaled x0.6)', rows, .6)

# 6. bath, dryer only (no towel - user decision), young and baby
for d, tag in (('nt_y', 'young'), ('nt_b', 'baby')):
    fs = sorted(f for f in os.listdir(os.path.join(R, d)) if f.startswith('bath_') and f.endswith('.png'))
    pick = [f for f in fs if any(k in f for k in ('enter', 'splashA', 'land', 'soap_idle_0.6', 'soap_idle_1', 'rinse_idle_0.3', 'rinse_idle_1'))] + [f for f in fs if 'dry' in f or 'done' in f]
    sheet(f'bath_{tag}_dryer_only_dpr3.jpg', f'{tag} bath: accessories hidden whole flow, foam on body, rinse, dryer drops blown off, clean end (no towel) - scaled x0.5',
          [[(im(d, f), f.split('_', 2)[2][:-4]) for f in pick[i:i + 6]] for i in range(0, len(pick), 6)], .5)

# 7. baby regression: feed, turn
D = J('baby_feed'); E = J('baby_turn')
sheet('baby_regression.jpg', 'baby (stage forced): eat / drink / play / turn poses (old feeding art for baby - see limits), scaled x0.7',
      [[(im('baby_feed', s[0]), f'{s[1]} {s[2]}') for s in D['feed_shots'][:9]],
       [(im('baby_feed', s[0]), f'play {s[2]}') for s in D['play_shots'][:6]],
       [(im('baby_turn', s[0]), s[0][:-4]) for s in E['turn_shots'][:9]]], .7)

# 8. regression flagged frames (8 runs): pet box crop with run time
M = os.path.join(R, 't8y', 'miss'); fs = sorted(os.listdir(M))
sheet('regression_flagged_frames.jpg', '8 regression runs: every frame the detector flagged "pet missing" (all at the turn, ~2.5 s) - pet visible in all; crop scaled x0.5',
      [[(rel(Image.open(os.path.join(M, f)).convert('RGB'), (.2, .55, .8, .78)), f[5:-4] + 's') for f in fs]], .5)
