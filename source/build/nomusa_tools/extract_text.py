"""공인노무사 1차 기출 — 사용자가 다시 준 '텍스트판' (카카오톡 zip: 과목별 텍스트 PDF 5 + 문제만 850문항 .txt)
   문제·보기·선택지 = .txt 글자 그대로 · 표 = 텍스트 PDF의 칸(사각형)으로 표 구조를 읽어 그림으로 (render_tables.py)
   해설·공식 정답·현행 확인·근거 = 텍스트 PDF
   실행: python3 -I extract_text.py <텍스트 PDF 폴더> <문제 .txt>
   결과: build/nomusa/<과목>.json · build/nomusa_tools/tables.json (표 그림 만들 자료)"""
import pymupdf, sys, os, re, json, difflib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parse_txt import parse as parse_txt
SRC, TXT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'nomusa')
SUBJ = {'노동법(1)': 'l1', '노동법(2)': 'l2', '민법': 'cv', '사회보험법': 'si', '경영학개론': 'bz'}
CIRC = '①②③④⑤'
problems = []

def page_lines(page):
    out = []
    for b in page.get_text('dict')['blocks']:
        if b['type'] != 0: continue
        for l in b['lines']:
            t = ''.join(s['text'] for s in l['spans']).strip()
            if not t: continue
            s0 = max(l['spans'], key=lambda s: len(s['text'].strip()))
            out.append({'x': l['bbox'][0], 'y': l['bbox'][1], 'y2': l['bbox'][3], 'x2': l['bbox'][2], 'size': round(s0['size'], 1), 'bold': 'Bold' in s0['font'], 't': t})
    out.sort(key=lambda L: (round(L['y']), L['x']))
    return out

def read_table(page, y0, y1):
    """문제 구역의 표: 칸 = 채워진 사각형. 칸 경계로 격자를 만들고 칸마다 글자를 넣는다."""
    rects = []
    for d in page.get_drawings():
        r = d['rect']
        if not (y0 < r.y0 < y1): continue
        if not any(it[0] == 're' for it in d['items']): continue
        rects.append((r, d.get('fill')))
    if not rects: return None
    def snap(vals):
        vals = sorted(vals); out = []
        for v in vals:
            if not out or v - out[-1] > 2.5: out.append(v)
        return out
    xs = snap([r.x0 for r, _ in rects] + [r.x1 for r, _ in rects])
    ys = snap([r.y0 for r, _ in rects] + [r.y1 for r, _ in rects])
    near = lambda arr, v: min(range(len(arr)), key=lambda i: abs(arr[i] - v))
    words = page.get_text('words')       # x0,y0,x1,y1,word,block,line,wno
    cells = []
    fills = sorted({tuple(round(c, 3) for c in f) for _, f in rects if f})
    for r, f in rects:
        c0, c1, r0, r1 = near(xs, r.x0), near(xs, r.x1), near(ys, r.y0), near(ys, r.y1)
        ws = [w for w in words if r.x0 - 1 <= (w[0] + w[2]) / 2 <= r.x1 + 1 and r.y0 - 1 <= (w[1] + w[3]) / 2 <= r.y1 + 1]
        lines = {}
        for w in ws: lines.setdefault((w[5], w[6]), []).append(w)
        rows = sorted(lines.values(), key=lambda L: (min(w[1] for w in L), min(w[0] for w in L)))
        text = ' '.join(' '.join(w[4] for w in sorted(L, key=lambda w: w[0])) for L in rows)
        if ws:
            lx = min(w[0] for w in ws); rx = max(w[2] for w in ws)
            left = (lx - r.x0) < 14 and abs((lx - r.x0) - (r.x1 - rx)) > 8
        else: left = False
        cells.append({'r': r0, 'c': c0, 'rs': max(1, r1 - r0), 'cs': max(1, c1 - c0), 't': text, 'left': left,
                      'fill': tuple(round(c, 3) for c in f) if f else None})
    # 머리줄: 맨 위에서부터 이어지는 '가장 진한 채움색' 줄 — 그 색이 아래 줄에 또 나오면(줄무늬 표) 머리줄 없음
    nrow = len(ys) - 1; ncol = len(xs) - 1
    dark = min(fills, key=lambda f: sum(f)) if len(fills) > 1 else None
    rowdark = [bool(dark) and all(c['fill'] == dark for c in cells if c['r'] == i) for i in range(nrow)]
    lead = 0
    while lead < nrow and rowdark[lead]: lead += 1
    if any(rowdark[lead:]): lead = 0
    for c in cells: c['head'] = c['r'] < lead
    widths = [round(xs[i + 1] - xs[i], 1) for i in range(ncol)]
    grid = [sorted([{k: c[k] for k in ('c', 'rs', 'cs', 't', 'left', 'head')} for c in cells if c['r'] == i], key=lambda c: c['c']) for i in range(nrow)]
    return {'rows': grid, 'widths': widths, 'bbox': [xs[0], ys[0], xs[-1], ys[-1]]}

def norm(s): return re.sub(r'[\s\.\,\'"“”‘’()\[\]·…\-–—]', '', s)

def parse_pdf(path):
    doc = pymupdf.open(path); items = []; subj = None
    for pno in range(len(doc)):
        page = doc[pno]; lines = page_lines(page)
        head = next((L for L in lines if L['y'] < 40 and L['x'] < 100), None)
        m = head and re.match(r'(\d{4})년 · 제(\d+)회 / (.+)$', head['t'])
        if not m: continue
        year, rnd, sname = int(m[1]), int(m[2]), m[3].strip()
        subj = subj or sname
        right = next((L for L in lines if L['y'] < 40 and L['x'] > 300), None)
        mr = right and re.match(r'(\S+교시|1차)?\s*(\S+형)?\s*/\s*원문\s*(\d+)번', right['t'])
        if not mr: problems.append(f'{year} 원문 번호 읽기 실패 {right and right["t"]!r}')
        qn = next((L for L in lines if re.match(r'문제 \d+ / \d+', L['t'])), None)
        seq, tot = map(int, re.findall(r'\d+', qn['t'])[:2])
        lab = next((L for L in lines if L['t'] in ('공식 정답', '복수 정답', '전항 정답')), None)
        if not lab: problems.append(f'{sname} {year} {seq}: 정답 라벨 없음'); continue
        ans_t = ' '.join(L['t'] for L in lines if abs(L['y'] - lab['y']) < 8 and L is not lab and L['x'] < 470 and any(c in CIRC for c in L['t'])).strip()
        ans = [CIRC.index(c) + 1 for c in ans_t if c in CIRC]
        kind = {'공식 정답': '', '복수 정답': 'multi', '전항 정답': 'all'}[lab['t']]
        allok = kind == 'all'
        if not ans and not allok: problems.append(f'{sname} {year} {seq}: 정답 읽기 실패 {ans_t!r}')
        # 문제 구역 글자 (확인용) · 표
        qtext = ' '.join(L['t'] for L in lines if qn['y2'] + 4 < L['y'] < lab['y'] - 14 and L['t'] not in ('내 답',) and not re.fullmatch(r'[①②③④⑤ ]+', L['t']))
        tab = read_table(page, qn['y2'] + 4, lab['y'] - 14)
        # 해설 구역 (extract.py와 같음)
        y0 = lab['y'] + 20
        def find(t): return next((L for L in lines if L['t'].startswith(t) and L['y'] > y0), None)
        now_l, ref_l, memo_l = find('현행 확인'), find('근거·참고'), find('복습 메모')
        foot = min([L['y'] for L in lines if L['y'] > 780] or [790])
        memo_y = memo_l['y'] if memo_l else foot
        end_expl = now_l['y'] if now_l else ref_l['y'] if ref_l else memo_y
        body = sorted([L for L in lines if y0 < L['y'] < end_expl - 2], key=lambda L: (L['y'], L['x']))
        title = body[0]['t'] if body and body[0]['size'] >= 12 else ''
        if title: body = body[1:]
        else: problems.append(f'{sname} {year} {seq}: 제목 없음')
        dots = [dr['rect'] for dr in page.get_drawings() if dr['rect'].width < 6 and dr['rect'].height < 6 and dr['rect'].x0 < 56 and y0 < dr['rect'].y0 < end_expl]
        paras, pts = [], []; cur = None; last = None
        for L in body:
            is_pt = L['x'] >= 52
            starts = any(abs((r.y0 + r.y1) / 2 - (L['y'] + L['y2']) / 2) < 6 for r in dots)
            if is_pt:
                if starts or cur is None or cur[0] != 'p' or (last and L['y'] - last['y'] > 19.5): cur = ['p', L['t']]; pts.append(cur)
                else: cur[1] += ('' if cur[1].endswith(('-', '/')) else ' ') + L['t']
            else:
                if cur is None or cur[0] != 'a' or (last and L['y'] - last['y'] > 19.5): cur = ['a', L['t']]; paras.append(cur)
                else: cur[1] += ' ' + L['t']
            last = L
        now = [L['t'] for L in lines if now_l and now_l['y'] + 4 < L['y'] < (ref_l['y'] if ref_l else memo_y) - 2]
        refs = []
        links = [ln for ln in page.get_links() if ln.get('uri')]
        qnet = next((ln['uri'] for ln in links if 'q-net' in ln['uri']), '')
        if ref_l:
            for L in lines:
                if ref_l['y'] - 2 <= L['y'] < memo_y - 2 and L['x'] > 80:
                    u = next((ln['uri'] for ln in links if 'q-net' not in ln['uri'] and abs(ln['from'].y0 - L['y']) < 5), '')
                    refs.append({'t': L['t'], 'u': u})
        k = SUBJ.get(sname)
        items.append({'id': f'{k}-{year}-{seq:02d}', 'y': year, 'r': rnd, 'ses': (mr and mr[1]) or '', 'book': (mr and mr[2]) or '', 'no': int(mr[3]) if mr else seq, 'seq': seq, 'tot': tot,
                      'ans': ans, 'all': allok, 'kind': kind, 'at': ans_t, 'title': title, 'body': [p[1] for p in paras], 'pts': [p[1] for p in pts], 'now': now, 'refs': refs, 'qnet': qnet,
                      'page': pno + 1, '_qtext': qtext, '_tab': tab})
    return subj, items

txt = {(t['k'], t['y'], t['no']): t for t in parse_txt(TXT)[0]}
used = set(); tables = []; summary = {}
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.pdf'): continue
    sname, items = parse_pdf(os.path.join(SRC, f))
    if sname not in SUBJ: continue
    k = SUBJ[sname]
    for it in items:
        t = txt.get((k, it['y'], it['no']))
        if not t: problems.append(f'{it["id"]}: 텍스트에 없음'); continue
        used.add((k, it['y'], it['no']))
        # 확인: 텍스트의 문제 글자와 PDF 문제 구역 글자가 같은 문항인지
        a = norm(t['stem'] + ''.join(ln for ln in t['body'] if '|' not in ln) + ''.join(o for o in t['opts'] if '|' not in o))
        b = norm(re.sub(r'^\d+\.', '', re.sub('[①②③④⑤|]', '', it['_qtext'])))
        ratio = difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()
        if ratio < 0.93: problems.append(f'{it["id"]}: 텍스트·PDF 문제 글자 차이 {ratio:.2f}')
        # 보기 상자: 표 줄('|')은 표 그림 자리 하나로
        bx, intab = [], False
        for ln in t['body']:
            if '|' in ln:
                if not intab: bx.append({'tab': 0}); intab = True
            else: bx.append(ln); intab = False
        has_tab_txt = any('|' in ln for ln in t['body']) or any('|' in o for o in t['opts'])
        tab = it.pop('_tab'); it.pop('_qtext')
        if has_tab_txt != bool(tab): problems.append(f'{it["id"]}: 표 {has_tab_txt} / PDF 칸 {bool(tab)}')
        if tab and not any(isinstance(x, dict) for x in bx): bx.insert(0, {'tab': 0})      # 선택지가 표 안에 있는 문항
        q = {'q': t['stem'], 'bx': bx, 'op': [re.sub(r'\s*\|\s*', ' · ', o) for o in t['opts']]}
        if tab:
            name = f'nomusa/tab/{k}/{it["y"]}-{it["seq"]:02d}.webp'
            q['tab'] = [{'img': name}]
            tables.append({'id': it['id'], 'img': name, **tab, 'txt': [ln for ln in t['body'] if '|' in ln] + [o for o in t['opts'] if '|' in o]})
        it.update(q)
    json.dump({'v': 2, 'k': k, 'name': sname, 'src': '한국산업인력공단 큐넷 공인노무사 1차 시험문제지 및 최종정답 (공공누리 제1유형) · 문제 글자·해설: 사용자 제공 학습자료',
               'items': items}, open(f'{OUT}/{k}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    summary[sname] = {'n': len(items), 'tab': sum(1 for i in items if i.get('tab')), 'box': sum(1 for i in items if i.get('bx')), 'multi': sum(1 for i in items if len(i['ans']) > 1), 'all': sum(1 for i in items if i['all'])}
miss = set(txt) - used
if miss: problems.append(f'PDF에 없는 텍스트 문항 {len(miss)}: {sorted(miss)[:5]}')
json.dump(tables, open(os.path.join(HERE, 'tables.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps(summary, ensure_ascii=False, indent=1))
print('\n'.join(problems[:60])); print(len(problems), 'problems')
