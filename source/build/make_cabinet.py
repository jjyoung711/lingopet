"""295단계: 진열장(Display Cabinet) 자료 — packs/display_cabinets/assets/display-cabinets/manifest.json → src/cabinet_meta.js
   · 18테마: 이름(nameEn) · 상점 필터(shopStyle) · 그림 · 여섯 칸(safeRect [왼, 위, 폭, 높이] · anchor [가운데 x, 선반 바닥 y], 그림 비율 0~1)
   · 전시품(조각상·트로피) 그림의 실제 보이는 영역(투명 여백 제외) → 선반 바닥에 닿게 놓을 때 씀
   그림·숫자를 확인하고 이상하면 멈춤 (앱은 값을 지어내지 않음)"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
PACK = os.path.join(HERE, '..', 'packs', 'display_cabinets', 'assets', 'display-cabinets')
OUT = os.path.join(HERE, '..', 'src', 'cabinet_meta.js')
THEMES = ('basic', 'modern', 'gothic', 'baroque', 'dancheong', 'royal', 'princess', 'space', 'brick_pop', 'cozy_cabin', 'pure_white', 'jungle_haven',
          'default', 'oak', 'forest', 'ribbon', 'lavender', 'moon')
SLOT_IDS = ['r1c1', 'r1c2', 'r2c1', 'r2c2', 'r3c1', 'r3c2']
DISPLAY = ['gift/friends_marble.webp', 'gift/puppies_marble.webp']      # 전시할 수 있는 보상 그림 (FURN_GIFTS의 display)


def fail(msg): sys.exit('display cabinets: ' + msg)


def num(v): return isinstance(v, (int, float)) and 0 <= v <= 1


def main():
    m = json.load(open(os.path.join(PACK, 'manifest.json'), encoding='utf-8'))
    W, H = m['canvas']['width'], m['canvas']['height']
    if (W, H) != (512, 640) or m['layout']['columns'] != 2 or m['layout']['rows'] != 3: fail('canvas/layout changed')
    out = []
    for t in m['themes']:
        if t['id'] not in THEMES: fail('unknown theme ' + t['id'])
        im = Image.open(os.path.join(PACK, t['image']))
        if im.size != (W, H) or im.mode != 'RGBA': fail(t['image'] + ' must be 512x640 RGBA')
        if [s['id'] for s in t['slots']] != SLOT_IDS: fail(t['id'] + ' slot order')
        slots = []
        for s in t['slots']:
            l, tp, w, h = s['safeRect']; ax, ay = s['anchor']
            if not all(num(v) for v in (l, tp, w, h, ax, ay)) or l + w > 1.0001 or tp + h > 1.0001: fail(t['id'] + ' ' + s['id'] + ' out of range')
            if not (l - 1e-4 <= ax <= l + w + 1e-4 and tp - 1e-4 <= ay <= tp + h + 1e-4): fail(t['id'] + ' ' + s['id'] + ' anchor outside safe rect')
            slots.append([round(v, 5) for v in (l, tp, w, h, ax, ay)])
        out.append({'id': t['id'], 'name': t['nameEn'], 'ko': t.get('nameKo', ''), 'style': t['shopStyle'], 'img': 'assets/display-cabinets/' + t['image'], 'slots': slots})
    if sorted(x['id'] for x in out) != sorted(THEMES): fail('theme set changed')
    ink = {}
    for p in DISPLAY:
        im = Image.open(os.path.join(HERE, p)).convert('RGBA'); a = im.split()[3].point(lambda v: 255 if v > 24 else 0); bb = a.getbbox()
        if not bb: fail('empty picture ' + p)
        ink[p] = [round(bb[0] / im.width, 4), round(bb[1] / im.height, 4), round(bb[2] / im.width, 4), round(bb[3] / im.height, 4), im.width, im.height]
    js = ('  /* 295단계: 진열장 18테마 (build/make_cabinet.py가 manifest.json에서 만듦) — slots: [safeRect 왼·위·폭·높이, anchor x·y] (그림 비율) · ink: 전시품의 보이는 영역 */\n'
          f'  const CAB_META = {json.dumps({"size": [W, H], "slotIds": SLOT_IDS, "themes": out, "ink": ink}, ensure_ascii=False, separators=(",", ":"))};\n')
    open(OUT, 'w', encoding='utf-8').write(js)
    print(f'cabinet meta: {len(out)} themes, {len(ink)} displayable pictures')


if __name__ == '__main__':
    main()
