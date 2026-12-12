"""169단계: 일본어 Vocabulary — ja-vocab/vocabulary.ja.json(7 주제 · 9 묶음 · 127 낱말) + 그림 135장 → 앱 자료
   · 그림: 512×512 투명 PNG → 묶음마다 한 장(jv/<묶음>.webp, 칸 384px, 5열) — 아티팩트 파일 수 한도 때문에 묶어 둠. 여백 그대로, 화면에서는 그림 칸 안에 contain
   · src/ja_vocab_data.js: JA_VOCAB = { cats, decks, words } (고정 id · 표기 · 읽기 · 조립 가나 · 박 · 뜻 · 허용 답 · 그림 경로)"""
import json, os, sys
from PIL import Image
SRC = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/ja_vocab_src/ja-vocab/'
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/jv/'
d = json.load(open(SRC + 'vocabulary.ja.json', encoding='utf-8'))
CELL, COLS = 384, 5
SHEETS = {}
def conv(rel):
    src = SRC + rel; assert os.path.exists(src), src
    deck = rel.split('art/', 1)[1].split('/')[0]; L = SHEETS.setdefault(deck, [])
    im = Image.open(src).convert('RGBA'); assert im.size == (512, 512), (rel, im.size)
    L.append(im.resize((CELL, CELL), Image.LANCZOS)); k = len(L) - 1
    return [deck, (k % COLS) * CELL, (k // COLS) * CELL]
words = []; nimg = 0
for w in d['words']:
    imgs = [conv(w['image'])] + [conv(x) for x in w.get('imageVariants', [])]; nimg += len(imgs)
    words.append({'id': w['id'], 'deck': w['deck'], 'order': w['order'], 'kind': w['kind'], 'written': w['written'], 'reading': w['reading'], 'kana': w['practiceKana'],
                  'mora': w['moraTiles'], 'en': w['meaning']['en'], 'ko': w['meaning']['ko'], 'romaji': w['romaji'], 'tts': w['ttsText'],
                  'readings': w['acceptedReadings'], 'forms': w['acceptedForms'], 'img': imgs, **({'value': w['value']} if 'value' in w else {})})
words.sort(key=lambda w: ([x['id'] for x in d['decks']].index(w['deck']), w['order']))
import shutil
for deck, L in SHEETS.items():
    if os.path.isdir(OUT + deck): shutil.rmtree(OUT + deck)      # 예전 낱장 그림은 지움
    rows = (len(L) + COLS - 1) // COLS; sheet = Image.new('RGBA', (COLS * CELL, rows * CELL), (0, 0, 0, 0))
    for k, im in enumerate(L): sheet.alpha_composite(im, ((k % COLS) * CELL, (k // COLS) * CELL))
    sheet.save(OUT + deck + '.webp', 'WEBP', quality=84, method=6)
for w in words: w['img'] = [['jv/' + d + '.webp', x, y] for d, x, y in w['img']]
SIZE = {d: [COLS * CELL, ((len(L) + COLS - 1) // COLS) * CELL] for d, L in SHEETS.items()}
cats = [{'id': c['id'], 'en': c['title']['en'], 'ko': c['title']['ko'], 'ja': c['title']['ja'], 'decks': c['decks']} for c in d['categories']]
decks = [{'id': k['id'], 'cat': k['category'], 'en': k['title']['en'], 'ko': k['title']['ko'], 'ja': k['title']['ja'], 'n': k['wordCount']} for k in d['decks']]
for k in decks: assert sum(1 for w in words if w['deck'] == k['id']) == k['n'], k
assert len(words) == 127 and len({w['id'] for w in words}) == 127 and nimg == 135, (len(words), nimg)
js = '  /* make_ja_vocab.py: 일본어 Vocabulary 자료 (7 주제 · 9 묶음 · 127 낱말 · 그림 135장) */\n  const JA_VOCAB = ' + json.dumps({'cats': cats, 'decks': decks, 'words': words, 'cell': CELL, 'size': SIZE}, ensure_ascii=False) + ';\n'
open(HERE + '/../src/ja_vocab_data.js', 'w', encoding='utf-8').write(js)
print('words', len(words), 'images', nimg, 'decks', [(k['id'], k['n']) for k in decks])
