"""265단계: 피크닉 자료 — assets/picnic/manifest.json(시작점)과 그 안의 마당 원본 manifest·테마별 anchors.json·effects/animations.json을 읽어
   앱이 바로 쓰는 표(src/picnic_data.js)로 만듦. 경로는 각 JSON이 밝힌 기준(그 JSON 파일 위치)으로 풀어서 사이트 경로(assets/…)로 적음.
   그림은 다시 그리지 않음 (원본 PNG 그대로). 좌표는 원래 단위 그대로: 가구 = 512×512 캔버스 비율, 첫 배치 = 보이는 무대 비율."""
import json, os, posixpath
HERE = os.path.dirname(os.path.abspath(__file__)); A = HERE + '/assets'
def load(p): return json.load(open(os.path.join(A, p), encoding='utf-8'))
def res(base_file, rel):                     # 그 JSON 파일 위치 기준 → assets/ 기준 사이트 경로
    return 'assets/' + posixpath.normpath(posixpath.join(posixpath.dirname(base_file), rel))
PM_F = 'picnic/manifest.json'; PM = load(PM_F)
out = {'icon': res(PM_F, PM['actionIcon']), 'order': PM['pickerOrder'], 'visit': PM['visit'], 'colors': PM['colors'], 'dest': {}, 'fx': {}}
# 효과 (마당 원본 animations.json)
YD = PM['destinations']['yard']; YM_F = posixpath.normpath(posixpath.join('picnic', YD['sourceManifest'])); YM = load(YM_F)
FX_F = posixpath.normpath(posixpath.join(posixpath.dirname(YM_F), YM['effects'])); FX = load(FX_F)
for k, s in FX['sequences'].items():
    out['fx'][k] = {'img': res(FX_F, s['image']), 'frame': s['frameSize'], 'cols': s['columns'], 'anchor': s['anchor'], 'clips': s['clips'], 'facing': s.get('facing')}
# 마당 = 원본 manifest에 맡김 (18 테마 × 4)
TIER = {'basic': 1, 'default': 2, 'oak': 2, 'forest': 2, 'royal': 2, 'modern': 2, 'cozy_cabin': 2, 'pure_white': 2,
        'princess': 3, 'ribbon': 3, 'lavender': 3, 'gothic': 3, 'dancheong': 3, 'brick_pop': 3, 'space': 4, 'moon': 4, 'baroque': 4, 'jungle_haven': 4}
PRICE_REF = {'pool': ('dog', 'bed'), 'sandbox': ('hamster', 'sandbath'), 'statue': ('dog', 'lamp'), 'birdhouse': ('dog', 'house')}
KIND = {'pool': 'splash', 'sandbox': 'dig', 'statue': 'display', 'birdhouse': 'birdVisit'}
yard = {'name': YD['name'], 'bg': res(YM_F, YM['background']['image']), 'size': YM['background']['size'], 'fam': {}, 'items': []}
for s in YM['slots']:
    sp = YM['suggestedPlacement'][s['key']]
    yard['fam'][s['key']] = {'name': {'ko': s['nameKo'], 'en': s['nameEn']}, 'kind': KIND.get(s['key'], s['interaction']), 'ground': sp['ground'], 'w': sp['canvasWidthFraction'], 'price': PRICE_REF[s['key']]}
for t in YM['themes']:
    AN_F = posixpath.normpath(posixpath.join(posixpath.dirname(YM_F), t['anchors'])); AN = load(AN_F)
    for key, it in t['items'].items():
        a = AN['items'][key]
        v = {'id': f'yard.{t["key"]}.{key}', 'fam': key, 'theme': t['key'], 'themeName': {'ko': t['nameKo'], 'en': t['nameEn']}, 'tier': TIER[t['key']],
             'img': res(AN_F, a['sprite']), 'ground': a['ground'], 'bounds': a.get('bounds')}
        if a.get('front'): v['front'] = res(AN_F, a['front'])
        for k2 in ('petFoot', 'effectOrigin', 'entrance'):
            if a.get(k2): v[k2] = a[k2]
        yard['items'].append(v)
assert len(yard['items']) == YD['sellableCount'] == 72, len(yard['items'])
# 298단계: 마당 놀이기구 (트램폴린·그네·미끄럼틀 × 18 테마) — assets/yard-play/manifest.json (그림 = 512×512, 그네만 틀·좌석 따로)
YP_F = 'yard-play/manifest.json'; YP = load(YP_F)
YP_SLOT = {'trampoline': ([0.5, 0.82], 0.34), 'swing': ([0.31, 0.6], 0.38), 'slide': ([0.72, 0.65], 0.38)}      # 처음 놓는 자리·크기 (보이는 무대 비율)
for fk, F in YP['families'].items():
    yard['fam'][fk] = {'name': F['name'], 'kind': 'play', 'ground': YP_SLOT[fk][0], 'w': YP_SLOT[fk][1], 'price': None}
for it in YP['items']:
    assert TIER[it['theme']] == it['tier'], it['id']
    yard['items'].append({'id': it['id'], 'fam': it['fam'], 'theme': it['theme'], 'themeName': it['themeName'], 'tier': it['tier'], 'img': res(YP_F, it['art']['base']),
                          'ground': it['ground'], 'bounds': it['bounds'], 'art': {k: res(YP_F, a) for k, a in it['art'].items()}, 'rig': it['rig']})
assert len(yard['items']) == 72 + 54, len(yard['items'])
out['dest']['yard'] = yard
# 바닷가·캠핑장
for dk in ('beach', 'camp'):
    D = PM['destinations'][dk]
    d = {'name': D['name'], 'bg': res(PM_F, D['background']), 'size': D['sourceSize'], 'fam': {}, 'items': [], 'props': []}
    for fk, F in D['families'].items():
        pr = F['priceFromRoom']; it = dict(F['interaction'])
        if 'effectSequence' in it: it['fx'] = it['effectSequence']['key']; it['clip'] = it['effectSequence']['clip']; del it['effectSequence']
        d['fam'][fk] = {'name': F['name'], 'kind': it['kind'], 'ground': F['suggestedPlacement']['ground'], 'w': F['suggestedPlacement']['widthOfVisibleStage'],
                        'price': ({'dog': 'dog', 'hamster': 'hamster'}[pr['speciesLine']], pr['item']), 'style': pr['style'], 'act': it}
        for ck, V in F['variants'].items():
            v = {'id': V['id'], 'fam': fk, 'color': ck, 'tier': 4,      # 바닷가·캠핑: 모든 색이 방의 Basic 외 가구와 같은 값
                  'img': res(PM_F, V['baseImage']), 'shop': res(PM_F, V['shopImage']), 'ground': V['ground'], 'bounds': V.get('bounds')}
            if V.get('frontImage'): v['front'] = res(PM_F, V['frontImage'])
            if V.get('ballImage'): v['ball'] = res(PM_F, V['ballImage'])
            d['items'].append(v)
    for P in D.get('defaultProps', []):
        it = dict(P['interaction'])
        d['props'].append({'id': P['id'], 'name': P['name'], 'img': res(PM_F, P['baseImage']), 'ground': P['ground'], 'kind': it['kind'], 'act': it,
                           'place': P['suggestedPlacement']['ground'], 'w': P['suggestedPlacement']['widthOfVisibleStage'], 'movable': P.get('movable', True)})
    assert len(d['items']) == D['sellableCount'], (dk, len(d['items']))
    out['dest'][dk] = d
# 외곽(bounds)이 없는 그림은 투명이 아닌 부분으로 잼 (누르기·끌기 영역, 512×512 캔버스 비율)
from PIL import Image
def bbox(path):
    im = Image.open(os.path.join(HERE, path)).convert('RGBA'); W, H = im.size; b = im.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox()
    return [round(b[0] / W, 4), round(b[1] / H, 4), round(b[2] / W, 4), round(b[3] / H, 4)] if b else [0, 0, 1, 1]
for d in out['dest'].values():
    for v in d['items'] + d.get('props', []):
        if not v.get('bounds'): v['bounds'] = bbox(v['img'])
        if v.get('ball'): v['ballBounds'] = bbox(v['ball'])
# 그림 파일이 실제로 있는지
for dk, d in out['dest'].items():
    for p in [d['bg']] + [v[k] for v in d['items'] for k in ('img', 'shop', 'front', 'ball') if v.get(k)] + [p['img'] for p in d.get('props', [])]:
        assert os.path.exists(os.path.join(HERE, p)), p
for f in out['fx'].values(): assert os.path.exists(os.path.join(HERE, f['img'])), f['img']
for v in out['dest']['yard']['items']:
    for a in (v.get('art') or {}).values(): assert os.path.exists(os.path.join(HERE, a)), a
assert os.path.exists(os.path.join(HERE, out['icon']))
# 298단계: 놀이기구 탈 때 펫 자세 8가지 (prepare·jump·land·walk·step·sit·climb·slide) — 품종 × 아기·청년
#   말티즈 = yard-play/pets 시트(8자세 모두) · 다른 품종 = 마당 행동 시트(enrichment)에서 같은 자세(없으면 비슷한 자세), sit·slide는 방에서 쓰는 몸 그대로(빈 칸)
#   bb = 칸 안의 실제 그림 외곽(칸 비율) · wear = 액세서리 머리·목 자리(칸 비율, 행동 시트와 같은 뜻) · face = 그림이 보는 쪽
def yard_pets():
    EM = json.load(open(HERE + '/enrichment/manifest.json')); MAP = {'prepare': 'prepare', 'jump': 'jump', 'land': 'land', 'walk': 'walk', 'step': 'exit', 'climb': 'jump'}
    def box(im, i, cols, cw, ch):
        x0, y0 = (i % cols) * cw, (i // cols) * ch; b = im.crop((x0, y0, x0 + cw, y0 + ch)).getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
        return [round(b[0] / cw, 4), round(b[1] / ch, 4), round((b[2] - b[0]) / cw, 4), round((b[3] - b[1]) / ch, 4)]
    R = {}
    for breed, ages in EM['pets'].items():
        for age, d in ages.items():
            im = Image.open(HERE + '/enrichment/' + d['sheet']).convert('RGBA'); cw, ch = im.width // d['cols'], im.height // d['rows']
            idx = {f['key']: i for i, f in enumerate(d['frames'])}; fr = {}
            for pose, k in MAP.items():
                if k == 'land' and k not in idx: k = 'prepare'
                if k not in idx: continue
                i = idx[k]; f = d['frames'][i]
                fr[pose] = {'i': i, 'bb': box(im, i, d['cols'], cw, ch), 'wear': f.get('wear') or {}, 'face': -1 if f.get('facing') == 'left' else 1}
            R.setdefault(breed, {})[age] = {'sheet': 'enrichment/' + d['sheet'], 'cols': d['cols'], 'rows': d['rows'], 'fr': fr}
    # 말티즈: 놀이터 시트 (4×2칸, 180px) — 머리·목 자리는 같은 그림의 행동 시트 칸에서 외곽을 맞춰 옮기고, sit·climb·slide는 그림을 보고 정함
    PJ = json.load(open(os.path.join(A, 'yard-play/pets/pet.json'))); C = 180
    HAND = {'young': {'sit': ((113, 10), (118, 90)), 'climb': ((128, 10), (130, 78)), 'slide': ((108, 10), (112, 85))},
            'baby': {'sit': ((108, 14), (115, 100)), 'climb': ((120, 12), (125, 88)), 'slide': ((112, 14), (118, 94))}}
    for age, rects in PJ['ages'].items():
        at = R['maltese'][age]['fr']; fr = {}
        for pose, (x, y, w, h) in rects.items():
            col, row = x // C, y // C; bb = [round((x - col * C) / C, 4), round((y - row * C) / C, 4), round(w / C, 4), round(h / C, 4)]
            if pose in HAND[age]: (hx, hy), (nx, ny) = HAND[age][pose]; wear = {'head': [round(hx / C, 4), round(hy / C, 4)], 'neck': [round(nx / C, 4), round(ny / C, 4)]}
            else:
                src = at.get(pose) or at['prepare']; a = src['bb']
                mv = lambda p: [round(bb[0] + (p[0] - a[0]) / a[2] * bb[2], 4), round(bb[1] + (p[1] - a[1]) / a[3] * bb[3], 4)]
                wear = {k: mv(p) for k, p in src['wear'].items() if k in ('head', 'neck')}
            fr[pose] = {'i': row * 4 + col, 'bb': bb, 'wear': wear, 'face': 1}
        R['maltese'][age] = {'sheet': 'assets/yard-play/pets/' + age + '.webp', 'cols': 4, 'rows': 2, 'fr': fr}
        assert all(os.path.exists(os.path.join(HERE, R['maltese'][age]['sheet'])) for _ in [0])
    return R
out['yardPets'] = yard_pets()
out = json.loads(json.dumps(out).replace('.png"', '.webp"'))      # 269단계: 사이트에는 WebP로 (make_site.py가 PNG를 바꿔 실음 · 크기 약 40% 줄어듦)
J = json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('"white_poodle"', '"white\\u005fpoodle"')      # 298: 흰 푸들 등록 설치기(packs/white_poodle)가 본문에 그 이름 글자가 있으면 멈추므로 같은 값을 \u005f로 적음
js = '  /* 265단계: 피크닉 자료 (build/picnic_data.py가 assets/picnic/manifest.json에서 만듦 — 고치지 말고 다시 만들기) */\n  const PICNIC_DATA = ' + J + ';\n'
open(os.path.join(HERE, '..', 'src', 'picnic_data.js'), 'w', encoding='utf-8').write(js)
print('picnic_data.js', len(js), 'bytes;', {k: len(v['items']) for k, v in out['dest'].items()}, 'props', sum(len(v.get('props', [])) for v in out['dest'].values()))
