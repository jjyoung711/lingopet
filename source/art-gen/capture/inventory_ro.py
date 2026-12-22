"""rollout: species x stage inventory of the art/anchors each action needs (files only, no browser).
Usage: python inventory_ro.py <trial_root> <out.json>   (never overwrites)"""
import sys, os, json, re
T, OUT = sys.argv[1:3]; assert not os.path.exists(OUT)
A = lambda *p: os.path.join(T, 'assets', *p)
feed = json.load(open(A('room-feed', 'frames.json'), encoding='utf-8'))['actions']
lm_src = open(A('room-motion', 'landmarks.js'), encoding='utf-8').read()
lm = json.loads(lm_src[lm_src.index('{'):lm_src.rindex('}') + 1])
bath = os.listdir(A('bathroom', 'pets'))
clips = open(os.path.join(T, 'source', 'src', 'clip_meta.js'), encoding='utf-8').read()
clip_ids = set(re.findall(r'"([a-z_]+)": \{"img": "clips/', clips))
muzzles = set(f[:-5] for f in os.listdir(A('room-motion', 'muzzles')))
species = sorted({k.split('@')[0] for k in feed})
rows = []
for sp in species:
    for st, b in (('young', 'y'), ('baby', 'b')):
        L = lm.get(f'{sp}@{st}', {})
        rows.append({
            'species': sp, 'stage': st,
            'bath_sheet': f'{sp}-{st}.webp' in bath, 'bath_hd': f'{sp}-{st}@hd.webp' in bath,
            'feed_frames': f'{sp}@{st}' in feed, 'feed_new_head_down_poses': sp == 'maltese' and st == 'young',
            'mouth_landmark': bool(L.get('mouth')), 'open_mouth_art': bool(L.get('openMouth')) and sp in muzzles,
            'pacifier': bool(L.get('pacifier')), 'clip_sheet': sp in clip_ids,
            'turn': 'trial 3-pose' if (sp == 'maltese' and st == 'young') else 'plain flip',
            'missing': [m for m, ok in (
                ('HD bath sheet', f'{sp}-{st}@hd.webp' in bath),
                ('head-down feed poses + jaw/tongue frames', sp == 'maltese' and st == 'young'),
                ('3-5 pose stepping turn', False),
                ('accessory anchors on clip frames (bed/nap clip)', False)) if not ok]})
json.dump({'species': species, 'count': len(rows), 'rows': rows}, open(OUT, 'w', encoding='utf-8'), indent=1)
print(len(species), 'species', len(rows), 'rows')
