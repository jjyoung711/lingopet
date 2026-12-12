"""198단계: 기타 동물 3종 (카피바라 capybara · 판다 panda · 레서판다 red_panda) — Daneokkot_Other_Animals 패키지 → 앱 그림·자리표

   유아기(baby)·청년기(young) 모두 '그림 칸' 방식(baby.js)으로 그림. 한 칸 256(원본 512의 절반), 바닥선 218(원본 436)
   · art/<id>-b.webp · art/<id>-y.webp   8열 × 15줄 = 114컷 (표정 24 · 밥/물 16 · 목욕/잠 16 · 실내 걷기 좌우 16 · 놀이 6 · 쓰다듬기 4 · 응원/DJ/기차 24 · 응원2 8)
   · art/<id>-bw.webp · art/<id>-yw.webp 산책 6×6 (걷기·냄새·대변·소변·점프·빙글, 하네스는 그림에 있음)
   · pets/<id>.webp                      청년기 표정 3×2(512) — 예전 그림 경로(목록 그림·장식 미리보기 등)와 PET_MANIFEST 자리용
   · grad/t-<id>.webp · grad/c-<id>.webp 졸업 여행 칸·교실 칸 (청년기)
   결과 자리표: src/other_meta.js (OTHER_META: BABY_META.pets 와 같은 모양으로 키 'capybara'(유아) · 'capybara@y'(청년))"""
import base64, io, json, os, sys
from PIL import Image
SRC = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/other_animals/'
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = HERE + '/..'
M = json.load(open(SRC + 'manifest.json'))
IDS = ['capybara', 'panda', 'red_panda']
S, FL, COLS = 256, 218, 8
for d in ('art', 'pets', 'grad'): os.makedirs(HERE + '/' + d, exist_ok=True)
# 한 장에 넣을 칸: (아틀라스, 번호들)
PLAN = [('expression', range(24)), ('meals', range(16)), ('care', range(16)), ('motion', range(8, 24)), ('enrich', [0, 1, 2, 3, 12, 14]), ('toys', range(4)), ('performance', range(24)), ('extras', range(8, 16))]
BASE = {}; n = 0
for a, idx in PLAN:
    for i in idx: BASE[(a, i)] = n; n += 1
assert n == 114
ROWS = (n + COLS - 1) // COLS
F = lambda a, i: BASE[(a, i)]
def bbox(im):
    return im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox() or (0, 0, S, S)
OUTMETA = {}
def frames_of(st, atlas):
    A = st['atlases'][atlas]; return Image.open(SRC + A['path']).convert('RGBA'), A['frames']
for pid in IDS:
    P = M['pets'][pid]
    for stage in ('baby', 'young'):
        st = P['stages'][stage]; key = pid if stage == 'baby' else pid + '@y'
        sheet = Image.new('RGBA', (COLS * S, ROWS * S)); ink = [None] * n; hide = []; pts = [None] * n
        cache = {}
        for (a, i), k in BASE.items():
            if a not in cache: cache[a] = frames_of(st, a)
            im, fr = cache[a]; x, y, w, h = fr[i]['rect']
            cell = im.crop((x, y, x + w, y + h)).resize((S, S), Image.LANCZOS)
            sheet.alpha_composite(cell, ((k % COLS) * S, (k // COLS) * S))
            ink[k] = list(bbox(cell))
            if not fr[i].get('showHead', True) or not fr[i].get('showNeck', True): hide.append(k)
            q = fr[i].get('p', {}); pts[k] = {nm: [round(v[0] / 2, 1), round(v[1] / 2, 1)] for nm, v in q.items()} if q else None
            if fr[i].get('headWidth'): pts[k]['hw'] = round(fr[i]['headWidth'] / 2, 1)
        src = f'art/{pid}-{stage[0]}.webp'; sheet.save(HERE + '/' + src, 'WEBP', quality=84, alpha_quality=90, method=6)
        # 산책 6×6: 0~5 걷기 · 6~11 냄새 · 12~17 대변 · 18~23 소변 · 24~29 점프 · 30~35 빙글 (산책 화면 순서와 같음)
        wim, wfr = frames_of(st, 'walk'); W = Image.new('RGBA', (6 * S, 6 * S)); wink = []; tips = []
        for k in range(36):
            x, y, w, h = wfr[k]['rect']; cell = wim.crop((x, y, x + w, y + h)).resize((S, S), Image.LANCZOS)
            W.alpha_composite(cell, ((k % 6) * S, (k // 6) * S)); b = bbox(cell); wink.append(b)
            lr = wfr[k].get('p', {}).get('leadRing') or [(b[0] + b[2]) / 2 * 2, (b[1] + b[3]) / 2 * 2]
            tips.append([round(lr[0] / 2, 1), round(lr[1] / 2, 1), -0.45, -0.89, 6, 0])
        wsrc = f'art/{pid}-{stage[0]}w.webp'; W.save(HERE + '/' + wsrc, 'WEBP', quality=84, alpha_quality=90, method=6)
        e0 = ink[0]; ih = FL - e0[1]
        walk = {'cell': S, 'm': 0, 'ax': [round((q[0] + q[2]) / 2, 1) for q in wink], 'gy': [FL] * 6, 'bw': wink[1][2] - wink[1][0],
                'fh': round(ih / (0.72 if stage == 'baby' else 1.0), 1), 'tip': tips, 'pee': [round(wink[21][0] + 12, 1), FL]}
        e = lambda i: F('expression', i); ml = lambda i: F('meals', i); cr = lambda i: F('care', i); mo = lambda i: F('motion', i); pf = lambda i: F('performance', i); ex = lambda i: F('extras', i)
        expr = {'normal': e(0), 'happy': e(3), 'lonely': e(9), 'sad': e(8), 'hungry': e(10), 'thirsty': e(11), 'dirty': e(12), 'tired': e(14), 'love': e(22)}
        seq = {'sit': [e(0)], 'blink': [e(0), e(1), e(2), e(1), e(0)], 'smile': [e(0), e(3), e(3)], 'wave': [e(4), e(5), e(4), e(5), e(0)], 'tilt': [e(0), e(6), e(0), e(7), e(0)],
               'sleep': [cr(11), cr(12)], 'lie': [cr(11)], 'wake': [cr(13), cr(14), cr(15), e(0)],
               'walk': [mo(i) for i in range(8, 16)], 'walkL': [mo(i) for i in range(16, 24)],
               'eat': [ml(0), ml(2), ml(3), ml(4), ml(5), ml(7)], 'drink': [ml(8), ml(10), ml(11), ml(12), ml(13), ml(15)],
               'wet': [cr(0)], 'foam': [cr(1)], 'scrub': [cr(2), cr(3)], 'rinse': [cr(4)], 'dry': [cr(7)], 'towel': [cr(6)], 'shake': [cr(5)]}
        ms = {'blink': 120, 'smile': 230, 'wave': 230, 'tilt': 230, 'sleep': 660, 'walk': 115, 'walkL': 115, 'wake': 315}
        cheer = {'muscle': pf(0), 'win': pf(1), 'pom': pf(4), 'jump': pf(2), 'cheer': pf(8)}
        dj = [pf(i) for i in range(12, 20)]
        r20 = ink[pf(20)]
        ride = {'p0': pf(20), 'p1': pf(22), 'cut': round(r20[3] / S, 4), 'cx': round((r20[0] + r20[2]) / 2 / S, 4)}
        def mouth(k):
            q = pts[k] or {}; return q.get('mouth')
        e0p = pts[e(0)] or {}
        head = None
        if e0p.get('bandLeft') and e0p.get('bandRight'):
            hx = (e0p['bandLeft'][0] + e0p['bandRight'][0]) / 2; hy = (e0p.get('crown', e0p['bandLeft'])[1] + (e0p.get('mouth') or e0p['neckFront'])[1]) / 2
            head = [round(hx, 1), round(hy, 1), round(e0p.get('hw', 80) / 2, 1)]
        OUTMETA[key] = {'src': src, 'cols': COLS, 'rows': ROWS, 'cell': S, 'floor': FL, 'ink': ink, 'ref': [min(ink[e(i)][0] for i in (0, 3, 8, 9, 10, 11, 12, 14)), min(ink[e(i)][1] for i in (0, 3, 8, 9, 10, 11, 12, 14)), max(ink[e(i)][2] for i in (0, 3, 8, 9, 10, 11, 12, 14)), FL],
                        'expr': expr, 'seq': seq, 'ms': ms, 'cheer': cheer, 'dj': dj, 'ride': ride, 'walk': dict(walk, img=wsrc), 'K': 0.7 if stage == 'baby' else 1.0,
                        'water': 'bowl', 'hide': sorted(set(hide)), 'head': head, 'mouth': {'eat': mouth(ml(2)), 'drink': mouth(ml(10))}, 'eatF': ml(2), 'drinkF': ml(10), 'wakeF': cr(15)}
        print(key, os.path.getsize(HERE + '/' + src) // 1024, 'KB', os.path.getsize(HERE + '/' + wsrc) // 1024, 'KB', 'hide', len(hide))
    # 청년기 표정 3×2 (512) — PET_MANIFEST 자리와 예전 경로용
    st = P['stages']['young']; im, fr = frames_of(st, 'expression')
    LAY = {'normal': (0, 0, 0), 'happy': (1, 0, 3), 'dirty': (2, 0, 12), 'hungry': (0, 1, 10), 'thirsty': (1, 1, 11), 'lonely': (2, 1, 9)}
    big = Image.new('RGBA', (1536, 1024)); bbs = {}
    for nm, (c, r, i) in LAY.items():
        x, y, w, h = fr[i]['rect']; cell = im.crop((x, y, x + w, y + h)); big.alpha_composite(cell, (c * 512, r * 512)); bbs[nm] = bbox(cell)
    big.save(HERE + f'/pets/{pid}.webp', 'WEBP', quality=84, alpha_quality=90, method=6)
    sm = big.resize((768, 512), Image.LANCZOS); bio = io.BytesIO(); sm.save(bio, 'WEBP', quality=80, method=6)
    q0 = fr[0]['p']; ql = fr[9]['p']; hw = fr[0].get('headWidth', 160)
    b0 = bbs['normal']
    man = {'file': f'pets/{pid}.webp', 'box': [b0[0], b0[1], b0[2], 436], 'off': {k: [0, 0] for k in LAY}, 'ext': [min(b[0] for b in bbs.values()), min(b[1] for b in bbs.values()), max(b[2] for b in bbs.values())],
           'neck': [q0['neckFront'][0], q0['neckFront'][1], round(hw * 0.55)], 'neckL': [ql['neckFront'][0], ql['neckFront'][1], round(hw * 0.55)],
           'head': [round((q0['bandLeft'][0] + q0['bandRight'][0]) / 2), round((q0['crown'][1] + q0['mouth'][1]) / 2), round(hw / 2)], 'v': 2}
    OUTMETA['_man_' + pid] = man; OUTMETA['_small_' + pid] = base64.b64encode(bio.getvalue()).decode()
    # 졸업: t-(여행 400칸 4×2) · c-(교실 256칸 5×5)
    gim, gfr = frames_of(st, 'graduation'); dim, dfr = frames_of(st, 'departure')
    gs = st['scenes']['graduationScenes']; sim = Image.open(SRC + gs['path']).convert('RGBA')
    def g(i, size): x, y, w, h = gfr[i]['rect']; return gim.crop((x, y, x + w, y + h)).resize((size, size), Image.LANCZOS)
    def dcell(i): x, y, w, h = dfr[i]['rect']; return dim.crop((x, y, x + w, y + h)).resize((400, 400), Image.LANCZOS)
    x, y, w, h = gs['frames'][2]['rect']; framed = sim.crop((x, y, x + w, y + h))
    T = Image.new('RGBA', (1600, 800))
    for c, gi in enumerate([0, 1, 2, 3]): T.alpha_composite(g(gi, 400), (400 * c, 0))
    T.alpha_composite(g(4, 400), (0, 400)); T.alpha_composite(dcell(0), (400, 400)); T.alpha_composite(dcell(1), (800, 400)); T.alpha_composite(framed.resize((400, 400), Image.LANCZOS), (1200, 400))
    T.save(HERE + f'/grad/t-{pid}.webp', 'WEBP', quality=84, method=6)
    Cs = Image.new('RGBA', (1280, 1280))
    for r in range(4):
        for c in range(5): Cs.alpha_composite(g(5 + c + 5 * r, 256), (256 * c, 256 * r))
    Cs.alpha_composite(framed.resize((256, 256), Image.LANCZOS), (0, 1024))
    Cs.save(HERE + f'/grad/c-{pid}.webp', 'WEBP', quality=84, method=6)
# 장식 기준점 (청년기 평소 칸, 512 좌표) — acc.js의 ACC_ANCHOR와 같은 모양
ANC = {}
for pid in IDS:
    fr = M['pets'][pid]['stages']['young']['atlases']['expression']['frames']; q0 = fr[0]['p']; a0 = fr[0].get('angle', 0)
    e = {}
    for nm, i in (('normal', 0), ('happy', 3), ('dirty', 12), ('hungry', 10), ('thirsty', 11), ('lonely', 9)):
        q = fr[i]['p']; e[nm] = [round(q['crown'][0] - q0['crown'][0], 1), round(q['crown'][1] - q0['crown'][1], 1), round(fr[i].get('angle', 0) - a0, 1), round(fr[i].get('headWidth', 1) / max(1, fr[0].get('headWidth', 1)), 3), 0]
    ANC[pid] = {'c': q0['crown'], 's': q0['sideFur'], 'n': q0['neckFront'], 'w': fr[0].get('headWidth', 160), 'o': [round((q0['bandLeft'][0] + q0['bandRight'][0]) / 2, 1), round((q0['crown'][1] + q0['neckFront'][1]) / 2, 1)], 'e': e, 'f': {}}
open(ROOT + '/src/other_meta.js', 'w', encoding='utf-8').write('  /* 198단계: 기타 동물 3종 그림 자리표 (build/make_other.py가 만듦) — 유아 키 = 품종, 청년 키 = 품종@y */\n  const OTHER_META = ' + json.dumps({k: v for k, v in OUTMETA.items() if not k.startswith('_')}, ensure_ascii=False, separators=(',', ':')) + ';\n  const OTHER_ANC = ' + json.dumps(ANC, separators=(',', ':')) + ';\n')
json.dump({k[5:]: v for k, v in OUTMETA.items() if k.startswith('_man_')}, open(HERE + '/other_manifest.json', 'w'), separators=(',', ':'))
json.dump({k[7:]: v for k, v in OUTMETA.items() if k.startswith('_small_')}, open(HERE + '/other_small.json', 'w'))
print('meta', os.path.getsize(ROOT + '/src/other_meta.js') // 1024, 'KB')
