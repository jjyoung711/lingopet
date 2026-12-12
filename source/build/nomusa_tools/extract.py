"""공인노무사 1차 기출 PDF(사용자가 준 Mung.zip: 과목별 2022~2026 · 문항 한 쪽 = 원문 그림 + 공식 정답 + 해설 + 현행 확인 + 근거 링크) → 앱 자료
   결과: build/nomusa/<과목>.json · build/nomusa/img/<과목>/<연도>-<순번>.webp   (실행: python3 -I extract.py <pdf들이 있는 폴더>)"""
import pymupdf, sys, os, re, json, io, hashlib
from PIL import Image
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nomusa')
SUBJ = {'노동법(1)': 'l1', '노동법(2)': 'l2', '민법': 'cv', '사회보험법': 'si', '경영학개론': 'bz'}
CIRC = '①②③④⑤'
problems = []
def parse_pdf(path):
    doc = pymupdf.open(path); items = []; subj = None
    for pno in range(len(doc)):
        page = doc[pno]; d = page.get_text('dict')
        lines = []
        for b in d['blocks']:
            if b['type'] != 0: continue
            for l in b['lines']:
                t = ''.join(s['text'] for s in l['spans']).strip()
                if not t: continue
                s0 = max(l['spans'], key=lambda s: len(s['text'].strip()))
                lines.append({'x': l['bbox'][0], 'y': l['bbox'][1], 'y2': l['bbox'][3], 'x2': l['bbox'][2], 'size': round(s0['size'], 1), 't': t})
        lines.sort(key=lambda L: (round(L['y']), L['x']))
        head = next((L for L in lines if L['y'] < 40 and L['x'] < 100), None)
        m = head and re.match(r'(\d{4})년 · 제(\d+)회 / (.+)$', head['t'])
        if not m: continue      # 표지·목차·출처·정답표
        year, rnd, sname = int(m[1]), int(m[2]), m[3].strip()
        subj = subj or sname
        right = next((L for L in lines if L['y'] < 40 and L['x'] > 300), None)
        mr = right and re.match(r'(\S+교시|1차)?\s*(\S+형)?\s*/\s*원문\s*(\d+)번', right['t'])      # 2024~: '1교시 A형' · 2022~2023: '1차 A형'
        if not mr: problems.append(f'{year} 원문 번호 읽기 실패 {right and right["t"]!r}')
        qn = next((L for L in lines if re.match(r'문제 \d+ / \d+', L['t'])), None)
        seq, tot = map(int, re.findall(r'\d+', qn['t'])[:2])
        # 원문 그림
        imgs = page.get_images(full=True)
        if len(imgs) != 1: problems.append(f'{sname} {year} {seq}: 그림 {len(imgs)}개')
        pix = doc.extract_image(imgs[0][0]); im = Image.open(io.BytesIO(pix['image'])).convert('L')
        ibox = page.get_image_rects(imgs[0][0])[0]
        # 공식 정답 (같은 줄 · 라벨 오른쪽)
        lab = next((L for L in lines if L['t'] in ('공식 정답', '복수 정답', '전항 정답')), None)      # 복수정답·전항정답은 라벨이 다름
        if not lab:
            print('NO-ANSWER-LABEL', path, pno + 1, [L['t'][:40] for L in lines if 60 < L['y'] < 420][:14]); continue
        ans_t = ' '.join(L['t'] for L in lines if abs(L['y'] - lab['y']) < 8 and L is not lab and L['x'] < 470 and any(c in CIRC for c in L['t'])).strip()
        ans = [CIRC.index(c) + 1 for c in ans_t if c in CIRC]
        allok = lab['t'] == '전항 정답'
        kind = {'공식 정답': '', '복수 정답': 'multi', '전항 정답': 'all'}[lab['t']]
        if not ans and not allok: problems.append(f'{sname} {year} {seq}: 정답 읽기 실패 {ans_t!r}')
        # 해설 구역들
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
        # 글머리표(작은 동그라미) 위치
        dots = [dr['rect'] for dr in page.get_drawings() if dr['rect'].width < 6 and dr['rect'].height < 6 and dr['rect'].x0 < 56 and y0 < dr['rect'].y0 < end_expl]
        paras, pts = [], []
        cur = None; last = None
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
        now = []
        if now_l:
            for L in lines:
                if now_l['y'] + 4 < L['y'] < (ref_l['y'] if ref_l else memo_y) - 2: now.append(L['t'])
        refs = []
        links = [ln for ln in page.get_links() if ln.get('uri')]
        qnet = next((ln['uri'] for ln in links if 'q-net' in ln['uri']), '')
        if ref_l:
            for L in lines:
                if ref_l['y'] - 2 <= L['y'] < memo_y - 2 and L['x'] > 80:
                    u = next((ln['uri'] for ln in links if 'q-net' not in ln['uri'] and abs(ln['from'].y0 - L['y']) < 5), '')
                    refs.append({'t': L['t'], 'u': u})
        k = SUBJ.get(sname)
        if not k: problems.append('모르는 과목 ' + sname); continue
        os.makedirs(f'{OUT}/img/{k}', exist_ok=True)
        name = f'{year}-{seq:02d}.webp'
        w = 1000; im2 = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS) if im.width > w else im
        im2.save(f'{OUT}/img/{k}/{name}', 'WEBP', quality=62, method=6)
        items.append({'id': f'{k}-{year}-{seq:02d}', 'y': year, 'r': rnd, 'ses': (mr and mr[1]) or '', 'book': (mr and mr[2]) or '', 'no': int(mr[3]) if mr else seq, 'seq': seq, 'tot': tot,
                      'img': f'nomusa/img/{k}/{name}', 'iw': im2.width, 'ih': im2.height, 'ans': ans, 'all': allok, 'kind': kind, 'at': ans_t,
                      'title': title, 'body': [p[1] for p in paras], 'pts': [p[1] for p in pts], 'now': now, 'refs': refs, 'qnet': qnet, 'page': pno + 1})
    return subj, items
os.makedirs(OUT, exist_ok=True)
summary = {}
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.pdf'): continue
    sname, items = parse_pdf(os.path.join(SRC, f))
    k = SUBJ[sname]
    json.dump({'v': 1, 'k': k, 'name': sname, 'src': '한국산업인력공단 큐넷 공인노무사 1차 시험문제지 및 최종정답 (공공누리 제1유형) · 해설: 사용자 제공 학습자료', 'items': items}, open(f'{OUT}/{k}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    by = {}
    for it in items: by[it['y']] = by.get(it['y'], 0) + 1
    summary[sname] = {'n': len(items), 'years': by, 'multi': sum(1 for it in items if len(it['ans']) > 1), 'all': sum(1 for it in items if it['all']), 'now': sum(1 for it in items if it['now']), 'refs': sum(len(it['refs']) for it in items)}
print(json.dumps(summary, ensure_ascii=False, indent=1))
print('\n'.join(problems[:40])); print(len(problems), 'problems')
