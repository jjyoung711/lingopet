"""160단계: SNU Korean+ 4-2~8-2 어휘 123개 + 기존 그림 6개 교체 (wordart_snu_src/vocabulary.json, sheets_only)
   · 시트(2048, 3×3)에서 atlas.rect 칸을 원본 픽셀 그대로 잘라 → 투명 둘레를 걷어 extract_to에 저장 (원본 크기)
   · 앱 규격(19단계 make_wordart.py와 같음): 긴 변 360px 이하 + 둘레 3px → 시트마다 한 장으로 다시 붙임 wordart/bNN.webp (b19부터)
   · 단어 → 그림: 새 단어는 '한국어|영어 뜻'으로 (같은 꼴 다른 뜻과 섞이지 않게), 교체 6개는 기존 키 그대로
   · 실례합니다는 Basic Expressions 장면 그림(basic/be07.webp 규격: 둘레 6px) → basic/be07r.webp
   · 다시 돌려도 같은 결과 (만든 파일을 덮어씀) → ../src/wordart_snu.js"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__)); S = HERE + '/wordart_snu_src/'; OUT = HERE + '/wordart/'
J = json.load(open(S + 'vocabulary.json', encoding='utf-8'))
assert J['layout'] == 'sheets_only' and J['add_count'] == 123
MAXD, PAD, GAP = 360, 3, 10
THEME = {'4-2': ('장소', 'Places'), '5-1': ('맛 · 한식', 'Taste & Korean Food'), '5-2': ('메뉴 · 숫자', 'Menu & Numbers'), '6-1': ('요일 · 때', 'Days & Time'),
         '6-2': ('날짜 · 활동', 'Dates & Activities'), '7-1': ('하루 일과', 'Daily Routine'), '7-2': ('운동 · 여가', 'Sports & Free Time'), '8-1': ('날씨 · 계절', 'Weather & Seasons'), '8-2': ('형용사', 'Adjectives')}
TINT = ['#EAF2FF', '#FFF2E3', '#EAF7EF', '#F3EEFF', '#FFEFF1', '#FFF7DE', '#E6F6F5']
COUNT = {'4-2': 14, '5-1': 19, '5-2': 7, '6-1': 18, '6-2': 22, '7-1': 14, '7-2': 10, '8-1': 10, '8-2': 9}
sheets = []
for l in J['lessons'] + [{'unit': 'replace', 'items': J['replacements']}]:
    for w in l['items']:
        if w['atlas']['path'] not in sheets: sheets.append(w['atlas']['path'])
BATCH = {p: 'b%02d' % (19 + i) for i, p in enumerate(sheets)}      # 시트 순서대로 b19, b20, …
cache = {}
def cell(w):
    p, r = w['atlas']['path'], w['atlas']['rect']
    if p not in cache: cache[p] = Image.open(S + p).convert('RGBA')
    im = cache[p].crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h'])); a = np.array(im); al = a[..., 3]
    lab, n = ndi.label(ndi.binary_dilation(al > 30, iterations=2)); area = ndi.sum(al > 30, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i in range(n) if area[i] >= 25]) & (al > 0)
    ys, xs = np.where(keep); assert len(ys), (w['korean'], 'empty cell')
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    cut = a[y0:y1, x0:x1].copy(); cut[..., 3] = np.where(keep[y0:y1, x0:x1], cut[..., 3], 0)
    k = int(round(r['y'] / (2048 / 3))) * 3 + int(round(r['x'] / (2048 / 3))) + 1      # 칸 번호 1~9 (왼→오, 위→아래)
    return Image.fromarray(cut, 'RGBA'), k
sizes, rects, words, made, lessons = {}, {}, {}, {}, []
def put(w):
    pic, k = cell(w); cid = f"{BATCH[w['atlas']['path']]}-{k}"
    ex = S + w['extract_to']; os.makedirs(os.path.dirname(ex), exist_ok=True); pic.save(ex)      # 원본 픽셀 그대로
    s = min(1.0, MAXD / max(pic.size)); p = pic.resize((round(pic.width * s), round(pic.height * s)), Image.LANCZOS) if s < 1 else pic
    o = Image.new('RGBA', (p.width + 2 * PAD, p.height + 2 * PAD), (0, 0, 0, 0)); o.paste(p, (PAD, PAD)); made[cid] = o; sizes[cid] = o.size
    return cid, pic
for i, l in enumerate(J['lessons']):
    u = l['unit']; assert len(l['items']) == COUNT[u], (u, len(l['items']))
    ws = []
    for w in sorted(l['items'], key=lambda x: x['order']):
        cid, _ = put(w); words[w['korean'] + '|' + w['english']] = cid; ws.append({'ko': w['korean'], 'en': w['english'], 'art': 'wa:' + cid})
    lessons.append({'id': u, 'name': u, 'theme': THEME[u][0], 'en': THEME[u][1], 'tint': TINT[i % len(TINT)], 'words': ws})
be = None
for w in J['replacements']:
    cid, pic = put(w)
    if w['korean'] == '실례합니다':      # 기본 표현 장면 그림 (basic 규격: 원본 픽셀, 둘레 6px · 기존 be07과 같은 크기쯤)
        s = min(1.0, 380 / max(pic.size)); p = pic.resize((round(pic.width * s), round(pic.height * s)), Image.LANCZOS) if s < 1 else pic
        o = Image.new('RGBA', (p.width + 12, p.height + 12), (0, 0, 0, 0)); o.paste(p, (6, 6)); o.save(HERE + '/basic/be07r.webp', quality=90, method=6); be = ['basic/be07r.webp', list(o.size)]
    else: words[w['korean']] = cid                      # 기존 단어의 그림 키 그대로 (짜다·여기·저기·거기·아르바이트하다)
# 시트마다 한 장으로 다시 붙임 (빈칸은 건너뜀)
for p, b in BATCH.items():
    ids = sorted([c for c in made if c.startswith(b + '-')], key=lambda c: int(c.split('-')[1]))
    cw = max(sizes[i][0] for i in ids) + GAP; ch = max(sizes[i][1] for i in ids) + GAP; rows = (max(int(c.split('-')[1]) for c in ids) + 2) // 3
    sheet = Image.new('RGBA', (cw * 3, ch * rows), (0, 0, 0, 0))
    for c in ids:
        k = int(c.split('-')[1]) - 1; x, y = (k % 3) * cw + GAP // 2, (k // 3) * ch + GAP // 2
        sheet.paste(made[c], (x, y)); rects[c] = [sheet.width, sheet.height, x, y, made[c].width, made[c].height]
    sheet.save(OUT + b + '.webp', 'WEBP', quality=86, method=6)
js = ('  /* 160단계: SNU Korean+ 4-2~8-2 (어휘 123개) + 기존 그림 6개 교체 — make_wordart_snu.py가 만듦 (다시 돌려도 같은 결과) */\n'
      '  const SNU_MORE = ' + json.dumps(lessons, ensure_ascii=False) + ';\n'
      '  (() => { const have = new Set(TOPICS.map((t) => t.id)); SNU_MORE.forEach((t) => { if (!have.has(t.id)) { TOPICS.push(t); have.add(t.id); } }); })();      // 이미 있는 단원은 건드리지 않음 (중복 없음)\n'
      '  Object.assign(WORDART_RECT, ' + json.dumps(rects) + ');\n'
      '  Object.assign(WORDART_WORDS, ' + json.dumps(words, ensure_ascii=False) + ');\n'
      '')
open(HERE + '/../src/wordart_snu.js', 'w', encoding='utf-8').write(js)
# 실례합니다: 기본 표현 카드 그림만 바꿈 (문장·소리·기록은 그대로) — 일본어 失礼します 카드도 같은 그림을 씀
bp = HERE + '/../src/basic_exp.js'; bs = open(bp, encoding='utf-8').read()
import re as _re
m = _re.search(r'(\{"ko": "실례합니다\.", [^}]*?"img": ")([^"]+)(", "wh": \[)(\d+, \d+)(\])', bs); assert m, 'BASIC_EXP 실례합니다 not found'
bs = bs[:m.start()] + m.group(1) + be[0] + m.group(3) + f'{be[1][0]}, {be[1][1]}' + m.group(5) + bs[m.end():]
open(bp, 'w', encoding='utf-8').write(bs); print('basic_exp 실례합니다 →', be)
print('batches', len(BATCH), 'pictures', len(made), 'words', len(words), 'bundle KB', sum(os.path.getsize(OUT + b + '.webp') for b in BATCH.values()) // 1024, 'be', be)
print({p: b for p, b in BATCH.items()})
