"""tables.json (extract_text.py) → build/nomusa/tab/<과목>/<연도>-<순번>.webp
   폰 화면 폭(340px)에 맞춰 큰 글씨로 그린 표 그림 · 3배 해상도 (앱에서 누르면 크게)"""
import json, os, html, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..')
T = json.load(open(os.path.join(HERE, 'tables.json'), encoding='utf-8'))
CSS = """*{box-sizing:border-box}body{margin:0;background:#fff;font-family:'Noto Sans CJK KR','Noto Sans KR',sans-serif;-webkit-font-smoothing:antialiased}
.w{width:340px;padding:4px;background:#fff}
table{width:100%;border-collapse:separate;border-spacing:3px}
.n5 td,.n5 th{font-size:14px;padding:9px 3px}
td,th{padding:9px 5px;font-size:15px;line-height:1.35;color:#1F2937;text-align:center;word-break:keep-all;overflow-wrap:break-word;border-radius:6px;background:#F3F6F9;font-weight:500}
th{background:#DFE8F1;font-weight:800;color:#24364B}
.l{text-align:left;padding-left:9px}"""
def table_html(t):
    rows = []; head_done = False
    for i, r in enumerate(t['rows']):
        sub = i > 0 and not head_done and r and r[0]['c'] == 0 and not r[0]['t'] and any(c['head'] for c in t['rows'][i - 1])     # 머리줄 바로 아래 '빈칸 + 8%·10%' 줄도 머리
        cells = []
        for c in r:
            tag = 'th' if c['head'] or sub else 'td'
            att = (f' colspan="{c["cs"]}"' if c['cs'] > 1 else '') + (f' rowspan="{c["rs"]}"' if c['rs'] > 1 else '') + (' class="l"' if c['left'] else '')
            cells.append(f'<{tag}{att}>{html.escape(c["t"])}</{tag}>')
        if not any(c['head'] for c in r) and not sub: head_done = True
        rows.append('<tr>' + ''.join(cells) + '</tr>')
    return f'<table class="{"n5" if len(t["widths"]) >= 4 else ""}">{"".join(rows)}</table>'
only = set(sys.argv[1:])
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 360, 'height': 800}, device_scale_factor=3)
    for t in T:
        if only and t['id'] not in only: continue
        pg.set_content(f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><div class="w">{table_html(t)}</div>')
        pg.wait_for_timeout(50)
        png = pg.locator('.w').screenshot()
        im = Image.open(io.BytesIO(png)).convert('RGB')
        dst = os.path.join(OUT, t['img']); os.makedirs(os.path.dirname(dst), exist_ok=True)
        im.save(dst, 'WEBP', quality=82, method=6)
        t['w'], t['h'] = im.width, im.height
        print(t['id'], im.size, os.path.getsize(dst))
    b.close()
# 표 크기를 과목 JSON에도 적어 둔다 (자리 미리 잡기)
size = {t['img']: (t.get('w'), t.get('h')) for t in T}
for k in ('l1', 'l2', 'cv', 'si', 'bz'):
    f = os.path.join(OUT, 'nomusa', f'{k}.json'); d = json.load(open(f, encoding='utf-8')); ch = False
    for it in d['items']:
        for tb in it.get('tab', []):
            w, h = size.get(tb['img'], (None, None))
            if w: tb['w'], tb['h'] = w, h; ch = True
    if ch: json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
