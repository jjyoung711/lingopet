"""Art gate: every pet picture cell the game shows is compared with that pet's home picture.

Fails when a cell's fur colour or drawn size is off by more than the limit AND worse than the known list
(baseline.json), when a recorded picture file is gone, or when a pet picture file appears that was never
recorded in the game. The known list only shrinks: redraw a picture and run --update.

  gate.py                 check, exit 1 on failure (no browser, a few minutes)
  gate.py --update        rewrite baseline.json from the art as it is now. Refuses when a cell is off the limit and
                          new to the list, or worse than its known value. After looking at the cells it names:
                          --accept-new    unchanged pictures that a wider recording showed for the first time
                          --accept-worse  everything (only when the owner has seen the cells and said yes)
  gate.py --map OUTDIR    add recordings made by record.py (or screens/farm.py, screens/cheer.py) to map.json (a cell keeps the largest on-screen size seen;
                          delete map.json first when code made a pet smaller), then
                          run --update (which still refuses anything worse). Needed after code changes a pet's size /
                          placement or a new picture is wired in. OUTDIR may hold any number of pets.
Needs: pillow numpy scipy."""
import sys, os, re, json, glob, collections
import numpy as np
from PIL import Image
from scipy.cluster.vq import kmeans2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..', '..')) + '/'
# pet pictures (same list the recorder keeps)
PET = re.compile(r'^(pets|baby|clips|play|walk|hero|cheer|dj|grad)/[^/]+\.(webp|png)$|^art/[a-z_]+-(y|b|yw|bw)\.webp$|^journey/|^assets/(trial/|room-idle-hd/|room-motion/muzzles|club/pets|club/roulette/motion/|pet-pickup/pets|farm/pets|hamster-sand-bath/|yard-play/pets)|^enrichment/atlases/')
TH = {'room': 1.2, 'bath': 1.2, 'sand': 1.2, 'walk': 2.5, 'picnic': 2.5, 'club': 2.5, 'sheet': 2.5, 'farm': 2.5, 'cheer': 2.5}   # in-place swaps show at 1.2, other screens at 2.5
SIZE = {'room': (.80, 1.22), 'sand': (.80, 1.22), 'bath': (.80, 1.15)}                  # body size on screen relative to home
TOL_D, TOL_S = .3, .03

def scene(a):
    for p, s in (('bath', 'bath'), ('out-', 'walk'), ('picnic-club', 'club'), ('picnic', 'picnic'), ('farm', 'farm'), ('cheer', 'cheer'), ('dj', None), ('grad', None), ('journey', None)):
        if a.startswith(p): return s
    return 'sand' if a == 'sand-bath' else 'room'

# ---- colour: main fur colour blobs of the home picture vs the nearest blob in the other picture (area weighted dE)
def lab(p):
    p = p / 255.; p = np.where(p <= .04045, p / 12.92, ((p + .055) / 1.055) ** 2.4)
    x = p @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / np.array([.9505, 1, 1.089])
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def pal(im, k=7):
    s = 220 / max(im.size); a = np.asarray(im.resize((round(im.width * s), round(im.height * s)), Image.BOX)).astype(float)
    p = lab(a[a[..., 3] > 250][:, :3]); p = p[p[:, 0] > 38]; c, l = kmeans2(p, k, seed=3, minit='++'); return c, np.bincount(l, minlength=k) / len(l)
def dist(A, B):
    (c, w), (d, v) = A, B; s = t = 0
    for x, y in zip(c, w):
        if y < .08: continue
        s += min(np.linalg.norm((d[i] - x) * [.7, 1, 1]) for i in range(len(v)) if v[i] > .03) * y; t += y
    return round(float(s / t), 1)

_im = {}
def crop(src, c):
    if src not in _im:
        if len(_im) > 6: _im.clear()
        _im[src] = Image.open(ROOT + src).convert('RGBA')
    return _im[src].crop((c[0], c[1], c[0] + c[2], c[1] + c[3]))
def area(im): return int((np.asarray(im)[..., 3] > 128).sum())

def build_map(outdir):
    M = {}
    for f in sorted(glob.glob(os.path.join(outdir, '*.json'))):
        j = json.load(open(f)); E = collections.defaultdict(lambda: {'acts': set(), 'k': [], 'n': 0, 'tag': ''})
        for key, v in j['m'].items():
            a, s, c, t = key.split('|')
            if a == 'boot' or not PET.match(s) or 'hands.webp' in s or t.startswith(('pet-head', 'pet-mini', 'hud')): continue
            sc = 'walk' if t.startswith('canvas.wk') else scene(a)
            if sc is None or (sc in ('farm', 'cheer') and not t.startswith(('fm-', 'ch-'))): continue      # DJ / graduation / journey stay whole-sheet checks (sunglasses, uniforms and the wagon hide the body); on the farm and cheer screens only that screen's own pet element counts
            e = E[(sc, s, tuple(int(x) for x in c.split(',')))]
            e['acts'].add(a); e['k'] += [k for k in v['ks'] if k[0] > 0]; e['n'] += v['n']; e['tag'] = t
        room = [(e['n'], s, c) for (sc, s, c), e in E.items() if sc == 'room' and 'room-idle' in e['acts'] and e['tag'].startswith('pet-spr')]
        if not room:                                                                                                      # a screens/ recording (farm, cheer): no room in it, the pet keeps its recorded home
            M[j['pet']] = {'home': None, 'cells': [[sc, s, list(c), *([round(v, 4) for v in max(e['k'])[:2]] if e['k'] else [0, 0])] for (sc, s, c), e in sorted(E.items())]}; continue
        _, hs, hc = max(room)                                                                                             # home = the cell shown longest while idle
        big = lambda e: [round(v, 4) for v in max(e['k'])[:2]] if e['k'] else [0, 0]     # a cell's size = the largest it is drawn (beds etc. shrink it on purpose, and which of those a run visits varies)
        M[j['pet']] = {'home': [hs, list(hc), round(float(np.median([k[0] for k in E[('room', hs, hc)]['k']])), 4)],
                       'cells': [[sc, s, list(c), *big(e)] for (sc, s, c), e in sorted(E.items()) if (s, c) != (hs, hc)]}
    return M

def measure(M):
    out = {}
    for pet, m in M.items():
        hs, hc, hk = m['home']; home = crop(hs, hc); H = pal(home); A0 = area(home) * hk * hk
        for sc, s, c, k, ky in m['cells']:
            if not os.path.exists(ROOT + s): out[f'{pet}|{sc}|{s}|{",".join(map(str, c))}'] = 'missing'; continue
            cell = crop(s, c); b = cell.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()
            if not b or (b[2] - b[0]) * (b[3] - b[1]) < .01 * c[2] * c[3]: continue                      # empty cell
            try: P = pal(cell); d = dist(H, P) if sc in ('walk', 'farm', 'cheer') else max(dist(H, P), dist(P, H))          # walk / farm / cheer cells carry a harness, tools or pom-poms: one way only
            except Exception: d = None
            out[f'{pet}|{sc}|{s}|{",".join(map(str, c))}'] = [d, round(float(np.sqrt(area(cell) * k * (ky or k) / A0)), 3) if sc in SIZE and k else None]
    return out

def owner(f, M):
    """pet of a picture the recorder does not see (farm, graduation, cheer, DJ, journey, club roulette): read from its path"""
    m = re.match(r'assets/farm/pets/motion/([a-z_]+)-(young|baby)/', f) or re.match(r'assets/club/roulette/motion/([a-z_]+)/(adult|baby)\.', f) or re.match(r'(?:assets/farm/pets/idle|cheer|dj|grad|play|journey/ride2|pets|clips)/(?:[ct]-)?([a-z_]+?)(?:-(young|baby|y|b))?\.(?:webp|png)$', f)
    pet = m and f"{m[1]}@{'baby' if m[2] in ('baby', 'b') else 'young'}"; return pet if pet in M else None
def sheets(M, files):
    """whole-sheet colour for those pictures: every main fur colour of the home picture must be in the sheet (props add colours, so one way)"""
    out = {}; H = {}
    for f in sorted(files):
        pet = owner(f, M)
        if not pet: continue
        if pet not in H: hs, hc, _ = M[pet]['home']; H[pet] = pal(crop(hs, hc))
        try: out[f'{pet}|sheet|{f}|all'] = [dist(H[pet], pal(Image.open(ROOT + f).convert('RGBA'))), None]
        except Exception: pass
    return out

def off(sz, sc): lo, hi = SIZE[sc]; return max(lo - sz, sz - hi, 0)
def compare(cur, base):
    bad = []
    for key, v in cur.items():
        sc = key.split('|')[1]; b = base.get(key)
        if v == 'missing': bad.append((key, 'picture file is gone')); continue
        d, sz = v; bd, bs = b if isinstance(b, list) else (None, None)
        if d is not None and d >= TH[sc] and (bd is None or d > bd + TOL_D): bad.append((key, f'colour {d}' + (f' (known {bd})' if bd is not None else ' (new)')))
        if sz is not None and off(sz, sc) > 0 and (bs is None or off(sz, sc) > off(bs, sc) + TOL_S): bad.append((key, f'size {round(sz * 100)}% of home' + (f' (known {round(bs * 100)}%)' if bs is not None else ' (new)')))
    return bad
def pet_files():
    out = set()
    for d, _, fs in os.walk(ROOT):
        r = os.path.relpath(d, ROOT).replace(os.sep, '/')
        if r.startswith(('.git', 'source', 'node_modules')): continue
        out |= {p for p in ((r + '/' if r != '.' else '') + f for f in fs) if PET.match(p) and p.endswith(('.webp', '.png'))}
    return out

def main():
    a = sys.argv[1:]; mp, bp = os.path.join(HERE, 'map.json'), os.path.join(HERE, 'baseline.json')
    if '--map' in a:
        # which cells show up varies a little from run to run (random idle clips), so recordings add to the map; delete map.json first to start clean
        new = build_map(a[a.index('--map') + 1]); old = json.load(open(mp)) if os.path.exists(mp) else {}
        for pet, m in new.items():
            if m['home'] is None:
                if pet not in old: sys.exit(pet + ': record it with record.py first')
                m['home'] = old[pet]['home']; m['cells'] = [c for c in m['cells'] if (c[1], c[2]) != (m['home'][0], m['home'][1])]
            was = {(c[0], c[1], tuple(c[2])): c for c in old.get(pet, {}).get('cells', [])}; seen = set()
            for c in m['cells']:
                k = (c[0], c[1], tuple(c[2])); seen.add(k)
                if k in was and was[k][3] > c[3]: c[3:] = was[k][3:]
            m['cells'] += [c for k, c in was.items() if k not in seen and k[1:] != (m['home'][0], tuple(m['home'][1])) and os.path.exists(ROOT + c[1])]; m['cells'].sort()
        json.dump({**old, **new}, open(mp, 'w'), separators=(',', ':')); a.append('--update')
    M = json.load(open(mp)); cur = measure(M); used = {m['home'][0] for m in M.values()} | {c[1] for m in M.values() for c in m['cells']}
    cur.update(sheets(M, pet_files() - used)); used |= {k.split('|')[2] for k in cur}
    if '--update' in a:
        old = json.load(open(bp)) if os.path.exists(bp) else None
        worse = compare(cur, old['cells']) if old and '--accept-worse' not in a else []
        if '--accept-new' in a: worse = [w for w in worse if not w[1].endswith('(new)')]
        if worse:
            for k, w in worse[:60]: print('WORSE', k, w)
            sys.exit(f'{len(worse)} cells are new or worse than the known list; look at them, then add --accept-new / --accept-worse')
        json.dump({'cells': {k: v for k, v in cur.items() if v != 'missing'}, 'unrecorded': sorted(pet_files() - used)}, open(bp, 'w'), separators=(',', ':'))
        over = sum(1 for k, v in cur.items() if v != 'missing' and ((v[0] or 0) >= TH[k.split('|')[1]] or (v[1] is not None and off(v[1], k.split('|')[1]) > 0)))
        print(f'baseline written: {len(cur)} cells, {over} still over the limit (known list)'); return
    base = json.load(open(bp)); bad = compare(cur, base['cells'])
    bad += [(f, 'pet picture never recorded in the game: run record.py for its pet, then gate.py --map') for f in sorted(pet_files() - used - set(base['unrecorded']))]
    g = collections.OrderedDict()
    for k, w in bad: g.setdefault('|'.join(k.split('|')[:3]), []).append(w)
    for k, ws in g.items(): print('FAIL', k, f'{len(ws)} cell(s):', '; '.join(ws[:4]) + (' …' if len(ws) > 4 else ''))
    known = sum(1 for k, v in cur.items() if v != 'missing' and ((v[0] or 0) >= TH[k.split('|')[1]] or (v[1] is not None and off(v[1], k.split('|')[1]) > 0)))
    print(f'art gate: {len(M)} pets, {len(cur)} cells checked, {known} on the known list, {len(bad)} new or worse'); sys.exit(1 if bad else 0)
if __name__ == '__main__': main()
